
export interface Patient {
  id: string;
  fullName: string;
  lastVisit: string;
  status: 'active' | 'archived';
}

export class PatientService {
  getPatients() { return []; }
  getPatientById(id: string) { return null; }
}


export interface Patient {
  id: string;
  fullName: string;
  lastVisit: string;
  status: 'active' | 'archived';
}

export class PatientService {
  getPatients() { return []; }
  getPatientById(id: string) { return null; }
}


archive(id: string) { return this.http.delete('/api/patients/' + id); }

