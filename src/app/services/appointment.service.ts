
export class AppointmentService {
  schedule(app: Appointment) {
    return this.http.post('/api/appointments', app);
  }
}

