
export class PatientStore {
  private patientsSubject = new BehaviorSubject<Patient[]>([]);
  patients$ = this.patientsSubject.asObservable();
  setPatients(list: Patient[]) { this.patientsSubject.next(list); }
}

