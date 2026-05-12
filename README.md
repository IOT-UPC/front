# PSYMED — Cliente Web (Angular)

Documentación del **frontend** del ecosistema PSYMED (gestión psiquiátrica, pacientes, citas y, en integración futura, telemetría IoT vista desde la aplicación web). El contrato REST detallado de cada endpoint debe mantenerse en el **repositorio del API/backend** correspondiente.

---

## 1. Documentación general

### 1.1. Propósito

Esta SPA permite a **pacientes** y **profesionales** usar la plataforma vía navegador: identidad y acceso, perfiles y seguimiento (estado de ánimo, funciones biológicas, citas y medicamentos, según módulos implementados). El profesional debe poder supervisar información clínica y, cuando exista canal de datos IoT/agregador, métricas fisiológicas y alertas coherentes con el dispositivo (por ejemplo pulsaciones y temperatura superficial publicadas desde el borde).

### 1.2. Stack técnico

| Área | Tecnología |
|------|-------------|
| Framework | Angular 18 (application builder, standalone components donde aplique) |
| Estado global (auth, etc.) | NgRx Store |
| HTTP | Angular `HttpClient` (interceptores JWT / errores) |
| UI | Angular Material (`@angular/material`, CDK), estilos en `styles.css` |
| i18n | `@ngx-translate/core` |
| Visualización opcional | Chart.js, ApexCharts, ng2-charts |

### 1.3. Requisitos previos

- Node.js compatible con Angular 18 (LTS recomendado)
- npm

### 1.4. Instalación y arranque

```bash
npm install
npm start
```

Por defecto la aplicación se sirve en `http://localhost:4200` (ajustar según `angular.json`).

### 1.5. Scripts útiles

| Script | Descripción |
|--------|-------------|
| `npm start` | Servidor de desarrollo (`ng serve`) |
| `npm run build` | Build de producción |
| `npm run watch` | Build en modo observación (desarrollo) |
| `npm test` | Pruebas unitarias (Karma / Jasmine) |

### 1.6. Configuración de entorno

Los ficheros bajo `src/environments/` definen `apiUrl` y flags de producción. Unifica la URL base con el despliegue real del backend y los interceptores que añaden el token JWT.

### 1.7. Organización típica del código (`src/app`)

- **`app.*`**: raíz, routing, shell y arranque de traducciones / token persistido.
- **`store/`**: estado global (por ejemplo `auth`: acciones, reducer, selectores).
- **`shared/`**: modelos de dominio compartidos (`model/`), servicios base HTTP (`BaseService`), componentes reutilizables.
- **Módulos o features por dominio**: citas y administración, pacientes, notas de sesión, gestión de usuarios, componentes públicos (toolbar, etc.).
- **`interceptors/`**: seguridad, JWT, manejo de errores.
- **`guards/`**: control de rutas por rol.

### 1.8. Buenas prácticas del repositorio

- Servicios con responsabilidad clara; reutilizar `BaseService` para CRUD genérico cuando el recurso sea uniforme.
- Componentes presentacionales donde sea posible; contenedores que orquesten datos y side effects.
- Pruebas en servicios y lógica crítica.
- No acoplar la UI a detalles de transporte: conviene evolucionar hacia interfaces de “repositorio” en el núcleo de la feature y adaptadores HTTP (ver diagrama siguiente).

### 1.9. Integración IoT (visión alineada con el dispositivo)

El hardware puede monitorear **frecuencia cardiaca** y **temperatura superficial**, usar **buzzer** (p. ej. GPIO 14) y **motor háptico** (p. ej. GPIO 27) ante crisis y publicar datos a un receptor HTTP tipo mock (p. ej. Beeceptor) en intervalos del orden de segundos. La **LCD local** muestra BPM y temperatura en tiempo real; el **frontend web** muestra la misma lógica de información consumiendo el agregador o API que consolidé esos eventos.

---

## 2. Diagrama de clases (Clean Architecture orientada al cliente)

El diagrama es **orientativo**: el código actual puede no reflejar aún todas las interfaces; sirve como guía para aislar dominio y casos de uso del adaptador Angular/HTTP.

```mermaid
classDiagram
direction TB

%% ---------- DOMAIN ----------
namespace Domain_Entities {

    class VitalSignReading {
        +timestamp: DateTime
        +heartRateBpm: number
        +surfaceTemperatureC: number
        +deviceId: string
    }

    class ActuatorFeedback {
        +pinBuzzer: string
        +pinMotor: string
        +soundActive: boolean
        +hapticsActive: boolean
        +notes: string
    }

    class CrisisSignals {
        +isCrisisLikely(): boolean
    }

    class PatientAggregate {
        +clinicalRef: string
        +baselineIfAny: string
    }
}

%% ---------- APPLICATION ----------
namespace Application_ports {

    class ITelemetryStreamPort {
        <<interface>>
        +observeVitals(window)
        +fetchRecentSamples(limit)
    }

    class IPatientClinicalPort {
        <<interface>>
        +getPatientContext()
    }

    class ILoggerPort {
        <<interface>>
        +info(msg: string)
    }

    class ObserveRealtimeVitalsUseCase {
        -telemetry: ITelemetryStreamPort
        -logger: ILoggerPort
        +execute()
    }

    class ResolveCrisisPresentationUseCase {
        -signals: CrisisSignals
        +execute(reading)
    }

    class TelemetryToClinicalReportMapper {
        +toBacklogAndReportShape(reading)
    }
}

%% ---------- INFRASTRUCTURE ----------
namespace Infrastructure_adapters {

    class BeeceptorPollingAdapter {
        -http: HttpClient
        +observeVitals()
    }

    class LegacyPatientRestAdapter {
        -baseService: BaseHttpService
        +getPatientContext()
    }

    class NgRxTelemetryStoreFacade {
        -store: NgRxState
        +dispatchIngestionActions()
        +selectors()
    }
}

BeeceptorPollingAdapter ..|> ITelemetryStreamPort : implements
LegacyPatientRestAdapter ..|> IPatientClinicalPort : implements

%% ---------- PRESENTATION ----------
namespace Presentation_web {

    class VitalMonitoringPageComponent {
        -useCaseObserve: ObserveRealtimeVitalsUseCase
        -crisisUi: ResolveCrisisPresentationUseCase
        -patientPort: IPatientClinicalPort
        +ngOnInit()
    }

    class VitalGaugesPresenterComponent {
        +inputs()
        +outputs()
    }

    class CrisisBannerPresenterComponent {
        +inputs()
    }

    class VitalsPresentationModel {
        +bpmText: string
        +temperatureText: string
        +timestampText: string
        +badgeCrisis: boolean
        +motorIconState: string
        +buzzerIconState: string
    }
}

VitalMonitoringPageComponent --> VitalGaugesPresenterComponent : binds
VitalMonitoringPageComponent --> CrisisBannerPresenterComponent : binds
VitalMonitoringPageComponent --> VitalsPresentationModel : builds

%% ---------- EDGE DISPLAY ----------
namespace Edge_local_UI {

    class LcdHudRenderer {
        +render()
    }
}

VitalsPresentationModel <.. VitalMonitoringPageComponent : projects
VitalsPresentationModel <.. LcdHudRenderer : shared contract

ObserveRealtimeVitalsUseCase --> ITelemetryStreamPort
ObserveRealtimeVitalsUseCase --> VitalSignReading : emits

ResolveCrisisPresentationUseCase --> CrisisSignals
ResolveCrisisPresentationUseCase --> ActuatorFeedback : readonly

BeeceptorPollingAdapter --> ObserveRealtimeVitalsUseCase : injected

VitalMonitoringPageComponent --> ObserveRealtimeVitalsUseCase
VitalMonitoringPageComponent --> ResolveCrisisPresentationUseCase

TelemetryToClinicalReportMapper --> VitalSignReading : reads

BeeceptorPollingAdapter ..> TelemetryToClinicalReportMapper : preview payloads

LegacyPatientRestAdapter ..> VitalMonitoringPageComponent : header context

NgRxTelemetryStoreFacade ..> VitalMonitoringPageComponent : optional shared stream
```

**Flujo resumido hacia lo que ve el usuario:** un adaptador de infraestructura expone lecturas (`VitalSignReading`). Los casos de uso aplican reglas y producen un `VitalsPresentationModel`. La página Angular suscribe el flujo y delega la visualización a componentes presentacionales (gráficos, badges de crisis); la LCD física puede reflejar el mismo modelo desde el firmware sin duplicar reglas en el servidor.

---

## 3. Historias de usuario del cliente web

Solo incluyen comportamiento que debe cubrir esta **SPA en navegador** (Angular). No se documentan páginas de marketing tipo landing fuera del alcance de esta app, ni clientes exclusivamente nativos ni flujos que solo ejecuta el firmware del wearable (salvo cuando el mismo dato debe **mostrarse o confirmarse** en esta web). Criterios en formato **Given–When–Then**, sin especificar elementos visuales concretos.

---

### EP01 — Gestión de Identidad y Acceso

Registro e inicio de sesión de pacientes y profesionales, recuperación de contraseña y asignación de roles.

#### US01 — Registrar profesional de salud mental

Como profesional de la salud mental, quiero registrarme con mis credenciales para poder acceder a las funcionalidades específicas y gestionar la información de mis pacientes.

**Escenario 1: Registro exitoso** — Dado que el profesional proporciona toda la información requerida, cuando el sistema valida los datos ingresados, entonces el sistema registra al profesional de forma segura y le asigna el rol correspondiente.

**Escenario 2: Información incompleta** — Dado que el profesional no proporciona toda la información requerida, cuando el sistema valida los datos, entonces el sistema rechaza el registro e informa qué campos son obligatorios y están pendientes.

**Escenario 3: Credenciales duplicadas** — Dado que el profesional utiliza credenciales ya registradas en el sistema, cuando el sistema valida los datos, entonces el sistema rechaza el registro e informa que las credenciales ya existen, sugiriendo la recuperación de acceso.

#### US02 — Iniciar sesión como paciente

Como paciente, quiero iniciar sesión en la plataforma para acceder a mi información personal y al seguimiento de mi tratamiento.

**Escenario 1: Inicio de sesión exitoso** — Dado que el paciente proporciona credenciales válidas, cuando el sistema las valida, entonces el sistema autentica al paciente y le concede acceso a su panel de control.

**Escenario 2: Credenciales inválidas** — Dado que el paciente proporciona credenciales incorrectas, cuando el sistema las valida, entonces el sistema rechaza el acceso e informa que las credenciales son incorrectas.

**Escenario 3: Recuperación de contraseña** — Dado que el paciente ha olvidado su contraseña, cuando el paciente solicita el restablecimiento, entonces el sistema envía un enlace de restablecimiento al correo electrónico registrado.

#### US03 — Iniciar sesión como profesional

Como profesional de la salud mental, quiero iniciar sesión en la plataforma para gestionar la información de mis pacientes y acceder a las herramientas de seguimiento.

**Escenario 1: Inicio de sesión exitoso** — Dado que el profesional proporciona credenciales válidas, cuando el sistema las valida, entonces el sistema autentica al profesional y le concede acceso con el rol correspondiente.

**Escenario 2: Credenciales inválidas** — Dado que el profesional proporciona credenciales incorrectas, cuando el sistema las valida, entonces el sistema rechaza el acceso e informa que las credenciales son incorrectas.

**Escenario 3: Recuperación de contraseña** — Dado que el profesional ha olvidado su contraseña, cuando el profesional solicita el restablecimiento, entonces el sistema envía un enlace de restablecimiento al correo electrónico registrado.

#### US04 — Registrar información personal del paciente

Como profesional de la salud mental, quiero registrar la información personal del paciente para contar con una referencia detallada y precisa de sus datos en cada consulta.

**Escenario 1: Registro exitoso** — Dado que el profesional proporciona todos los datos obligatorios del paciente, cuando el sistema valida la información, entonces el sistema almacena los datos del paciente y los asocia al perfil correspondiente.

**Escenario 2: Información incompleta** — Dado que el profesional omite algún campo obligatorio, cuando el sistema valida la información, entonces el sistema rechaza el registro e informa cuáles son los campos pendientes.

---

### EP02 — Seguimiento Emocional y Biológico

Registro y visualización del estado de ánimo y funciones biológicas.

#### US05 — Visualizar estado de ánimo del paciente *(profesional)*

Como profesional de la salud mental, quiero visualizar el estado de ánimo actual de mi paciente para evaluar su condición emocional en cada consulta.

**Escenario 1** — Dado que el paciente ha registrado su estado de ánimo durante el día en curso, cuando el profesional consulta el perfil del paciente, entonces el sistema muestra el estado de ánimo registrado para esa fecha.

**Escenario 2** — Dado que el paciente no ha registrado ningún estado de ánimo durante el día en curso, cuando el profesional consulta el perfil del paciente, entonces el sistema informa que no existen datos de estado de ánimo para ese día.

#### US06 — Registrar estado de ánimo *(paciente)*

Como paciente, quiero registrar mi estado de ánimo para que mi profesional conozca mi condición emocional actual.

**Escenario 1** — Dado que el paciente selecciona una opción de estado emocional, cuando el sistema recibe el registro, entonces el sistema actualiza el estado emocional en el perfil del paciente con la fecha y hora correspondientes.

**Escenario 2** — Dado que el paciente tiene registros de estado emocional previos, cuando el paciente consulta su historial, entonces el sistema muestra los registros ordenados cronológicamente.

#### US07 — Registrar funciones biológicas *(paciente)*

Como paciente, quiero registrar la calidad de mis funciones biológicas (sueño, hambre, energía, hidratación) para que mi profesional conozca mi estado de salud actual.

**Escenario 1** — Dado que el paciente selecciona un nivel para cada función biológica en escala del 1 al 5, cuando el sistema recibe los valores, entonces el sistema almacena los registros asociados al perfil del paciente con la fecha y hora correspondientes.

---

### EP03 — Gestión de Medicamentos

Registro por el profesional y consulta por el paciente.

#### US08 — Registrar medicamentos del paciente

Como profesional de la salud mental, quiero registrar los medicamentos prescritos al paciente para realizar un seguimiento adecuado de su tratamiento farmacológico.

**Escenario 1** — Dado que el profesional proporciona todos los datos requeridos del medicamento, cuando el sistema valida la información, entonces el sistema almacena el medicamento y lo asocia al perfil del paciente.

**Escenario 2** — Dado que el profesional omite algún campo obligatorio, cuando el sistema valida la información, entonces el sistema rechaza el registro e informa cuáles son los campos pendientes.

#### US09 — Consultar medicamentos asignados *(paciente)*

Como paciente, quiero consultar los medicamentos que mi profesional me ha asignado para conocer cuáles debo consumir y en qué condiciones.

**Escenario 1** — Dado que el paciente tiene medicamentos registrados en su perfil, cuando el paciente consulta su lista de medicamentos, entonces el sistema muestra cada medicamento con su nombre, motivo, intervalo y cantidad.

---

### EP04 — Gestión de Citas

Creación por el profesional y consulta por el paciente.

#### US10 — Crear cita médica

Como profesional de la salud, quiero programar citas para mis pacientes para organizar el calendario de consultas.

**Escenario 1** — Dado que el profesional proporciona los datos requeridos de la cita (fecha, hora y duración), cuando el sistema valida la información, entonces el sistema registra la cita y la asocia al perfil del paciente.

#### US11 — Consultar citas médicas programadas *(paciente)*

Como paciente, quiero consultar mis citas médicas programadas para saber en qué fechas debo asistir a consulta.

**Escenario 1** — Dado que el paciente tiene citas registradas en el sistema, cuando el paciente consulta su agenda de citas, entonces el sistema muestra cada cita con su fecha, hora, duración e identificador del profesional asignado.

---

### EP10 — Dispositivos IoT (solo lectura desde la SPA)

Escenarios que tienen vista en navegador; el **emparejamiento por radio de corto alcance** suele vivir fuera del front web.

#### US22 — Consultar estado del dispositivo IoT *(paciente, web)*

Como paciente, quiero consultar el estado de conexión de mi pulsera asociada a mi perfil para asegurarme de que el monitoreo está activo cuando uso la aplicación web.

**Escenario 1: Consulta exitosa** — Dado que el paciente tiene una pulsera enlazada a su cuenta en el servidor, cuando el paciente accede a la sección de dispositivos en la SPA, entonces el sistema muestra el estado de conexión, el porcentaje de batería y la marca temporal de la última sincronización.

---

### EP11 — Monitoreo fisiológico IoT *(vistas y alertas en la SPA)*

Visualización temporal para profesional y paciente; superficie para **avisos** cuando el servidor registra episodios.

#### US23 — Visualizar métricas fisiológicas del paciente *(profesional)*

Como profesional de la salud mental, quiero visualizar las tendencias de frecuencia cardiaca y variabilidad de la frecuencia cardiaca de mi paciente en distintos períodos para evaluar su respuesta fisiológica al estrés y la efectividad del tratamiento.

**Escenario 1: Visualización de tendencias** — Dado que el paciente tiene datos fisiológicos registrados, cuando el profesional selecciona el período de visualización en la SPA, entonces el sistema presenta gráficos de frecuencia cardiaca y variabilidad de la frecuencia cardiaca para el período elegido, con anotaciones de eventos relevantes cuando existan.

**Escenario 2: Sin datos disponibles** — Dado que el paciente no tiene datos fisiológicos registrados, cuando el profesional accede a la sección de métricas en la SPA, entonces el sistema informa que no existen datos disponibles para ese paciente.

#### US24 — Consultar tendencias fisiológicas personales *(paciente, web)*

Como paciente, quiero consultar mis propias tendencias de frecuencia cardiaca y variabilidad de la frecuencia cardiaca en la aplicación web para tomar conciencia de las respuestas fisiológicas de mi cuerpo.

**Escenario 1** — Dado que el paciente tiene datos fisiológicos registrados, cuando el paciente accede a la sección de métricas personales en la SPA, entonces el sistema presenta gráficos diarios y semanales de frecuencia cardiaca y variabilidad de la frecuencia cardiaca.

**Escenario 2** — Dado que el paciente selecciona un rango de fechas pasado en la SPA, cuando el sistema procesa la solicitud, entonces los gráficos se actualizan con los datos del período seleccionado.

#### US25 — Recibir alertas por episodio de estrés crítico *(profesional y paciente, web)*

Como profesional de la salud mental, quiero recibir una notificación cuando un paciente experimenta un episodio de estrés sostenido para poder contactarlo de forma proactiva. Como paciente, quiero ser informado de que mi profesional ha sido notificado.

**Escenario 1: Notificación al profesional** — Dado que el sistema detecta un episodio de estrés sostenido en el paciente, cuando el sistema genera la alerta, entonces el sistema envía una notificación al profesional a través de los canales configurados en la aplicación web, incluyendo los datos relevantes del episodio.

**Escenario 2: Confirmación al paciente** — Dado que la alerta ha sido enviada al profesional, cuando el sistema confirma el envío, entonces el sistema notifica al paciente desde la SPA de que su profesional ha sido informado del episodio.

**Escenario 3: Preferencias del profesional** — Dado que el profesional ha definido sus preferencias de notificación en la aplicación web, cuando el sistema genera una alerta, entonces el sistema presenta la notificación solo mediante los medios habilitados en ese perfil.

#### US27 — Notificar al profesional ante cada activación de intervención háptica *(profesional, web)*

Como profesional de la salud mental, quiero recibir una notificación cada vez que la pulsera de un paciente activa una intervención háptica y auditiva, con los datos fisiológicos del momento, para monitorear la frecuencia de los episodios y ajustar el tratamiento.

**Escenario 1** — Dado que la pulsera del paciente activa una intervención háptica y auditiva, cuando el sistema registra el evento, entonces el sistema notifica al profesional desde la SPA (o centro de mensajes enlazado) con tipo de episodio, hora, frecuencia cardiaca, variabilidad de la frecuencia cardiaca y temperatura superficial del momento cuando estén disponibles.

**Escenario 2** — Dado que se han registrado eventos de intervención para un paciente, cuando el profesional consulta el historial de eventos en la aplicación web, entonces el sistema muestra cada evento con fecha, hora, tipo de episodio, parámetros fisiológicos y estado de la intervención activada.

#### US28 — Visualizar tendencias de temperatura superficial *(profesional)*

Como profesional de la salud mental, quiero visualizar las tendencias de temperatura superficial del paciente junto con la frecuencia cardiaca y la variabilidad de la frecuencia cardiaca para identificar patrones asociados a la activación del sistema nervioso simpático.

**Escenario 1: Dashboard** — Dado que el paciente tiene datos de temperatura superficial registrados, cuando el profesional accede a la sección de métricas fisiológicas en la SPA, entonces el sistema presenta un gráfico de temperatura superficial junto con frecuencia cardiaca y variabilidad cuando existan esos datos.

**Escenario 2: Evento de estrés** — Dado que se ha registrado un evento de estrés en el sistema, cuando el profesional consulta los datos del período correspondiente en la SPA, entonces el sistema muestra la temperatura superficial registrada durante el evento.

**Escenario 3: Umbral configurado** — Dado que el profesional configuró un umbral de alerta para temperatura superficial, cuando una variación respecto a la referencia supera el umbral en el tiempo definido por la política del producto y la consulta a la API refleja ese estado, entonces la SPA muestra la alerta de posible episodio de ansiedad asociado.

---

### EP12 — Privacidad y cumplimiento

#### US29 — Aceptar términos y consentimiento informado

Como paciente, quiero leer y aceptar los términos de uso y el consentimiento para el tratamiento de mis datos de salud antes de utilizar la plataforma.

**Escenario 1: Aceptación obligatoria** — Dado que el paciente se registra por primera vez o debe renovar consentimiento según política del producto, cuando el paciente intenta usar la SPA sin haber marcado la aceptación cuando es requerida, entonces la aplicación impide completar ese flujo hasta que el paciente confirme su aceptación.

**Escenario 2: Registro del consentimiento** — Dado que el paciente acepta los términos desde la SPA, cuando el paciente confirma, entonces la aplicación envía fecha, hora y versión del documento junto con la aceptación para asociarlos al perfil conforme al flujo de la API.

#### US30 — Consultar trazabilidad de accesos *(vista profesional/administrativa en la SPA)*

Como profesional de la salud (o perfil autorizado definido por el producto), quiero que cuando acceda al historial clínico o a datos fisiológicos ese acceso sea trazable, y donde el producto lo permita, **consultar** el listado desde la aplicación web para cumplimiento.

**Escenario 1** — Dado que un profesional autorizado abre el historial o datos fisiológicos de un paciente desde la SPA, cuando el servidor procesa esa consulta conforme al contrato disponible, entonces queda registrado el vínculo entre el profesional consultante y el recurso revisado conforme lo exponga la API.

**Escenario 2** — Dado que existe un rol o pantalla de reporte de auditoría definida en el despliegue, cuando ese usuario autorizado solicita el reporte, entonces la SPA muestra una lista ordenada cronológicamente según los datos que entregue el servidor.

---

### EP13 — Recordatorios en sesión *(paciente, web)*

Recordatorios **visibles o confirmables dentro de la SPA** (el disparo puntual puede apoyarse en el mismo sesión iniciada).

#### US31 — Recibir recordatorio de toma de medicamento *(paciente, web)*

Como paciente, quiero que la aplicación web me muestre (o canalice según soporte del navegador) un recordatorio a la hora programada para tomar mi medicamento para no olvidar mi tratamiento.

**Escenario 1** — Dado que el profesional registró un medicamento con horario para el paciente, cuando llega esa hora, entonces la SPA muestra u ofrece el recordatorio con el nombre del medicamento y la dosis.

**Escenario 2** — Dado que el paciente recibe el recordatorio en sesión iniciada en la SPA, cuando el paciente confirma la toma, entonces el sistema registra la confirmación para reflejarla en vistas del profesional.

#### US32 — Recibir recordatorio de cita médica *(paciente, web)*

Como paciente, quiero recibir recordatorios anticipados sobre mis citas médicas cuando uso la aplicación web para asegurar mi asistencia.

**Escenario 1** — Dado que existe una cita para el día siguiente, cuando llega el instante configurado por la regla de negocio (p. ej. 24 h antes), entonces la aplicación informa fecha y hora de la cita de forma persistente hasta ser reconocido o mediante el mecanismo de aviso disponible.

**Escenario 2** — Análogo para aviso cercano (p. ej. 1 h antes) para citas del mismo día.

---

### Priorización orientativa (solo historias incluidas en esta sección)

| Orden | ID | Alcance SPA |
|------:|-----|-------------|
| 1 | US23 | Métricas fisiológicas (profesional) |
| 2 | US25 | Alertas por estrés crítico |
| 3 | US28 | Temperatura superficial y correlación |
| 4 | US27 | Alertas ante intervención háptica en dispositivo |
| 5 | US24 | Tendencias fisiológicas (paciente) |
| 6 | US06 | Estado de ánimo (paciente) |
| 7 | US07 | Funciones biológicas (paciente) |
| 8 | US04 | Datos del paciente (profesional) |
| 9 | US01 | Registro profesional |
|10 | US30 | Consulta/use de auditoría en UI |
|11 | US05 | Ver estado de ánimo (profesional) |
|12 | US08 / US09 | Medicamentos profesional/paciente |
|13 | US02 / US03 | Inicios de sesión |
|14 | US29 | Consentimiento en arranque o registro |
|15 | US31 / US32 | Recordatorios visibles desde la SPA |
|16 | US10 / US11 | Citas crear/consultar |
|17 | US22 | Estado del dispositivo IoT |

---

**Última revisión recomendada del README:** cada vez que se añadan pantallas IoT web, rutas Angular o cambios en `environment.ts`, actualizar las secciones 1.x y validar que el diagrama de clases siga representando el diseño dirigido por interfaces entre dominio / aplicación / infraestructura / presentación.
