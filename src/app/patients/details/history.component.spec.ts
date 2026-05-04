
describe('HistoryComponent', () => {
  it('should render events', () => {
    const comp = new PatientHistoryComponent();
    expect(comp.events.length).toBeGreaterThan(0);
  });
});

