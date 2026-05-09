
export class AppointmentService {
  schedule(app: Appointment) {
    return this.http.post('/api/appointments', app);
  }
}


sendReminder(id: string) { return this.http.post('/api/reminders', { id }); }

