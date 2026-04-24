
describe('PatientService', () => {
  it('should return empty array initially', () => {
    const service = new PatientService();
    expect(service.getPatients().length).toBe(0);
  });
});

