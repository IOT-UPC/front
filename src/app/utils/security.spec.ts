
describe('Sanitize', () => { it('should strip scripts', () => { expect(sanitize('<script>')).toBe(''); }); });

