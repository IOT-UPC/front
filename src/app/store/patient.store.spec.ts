
describe('PatientStore', () => {
  it('should emit new values', (done) => {
    const store = new PatientStore();
    store.setPatients([{id:'1'}]);
    store.patients$.subscribe(p => { expect(p.length).toBe(1); done(); });
  });
});

