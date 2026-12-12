import { InrCurrencyPipe } from './inr-currency.pipe';

describe('InrCurrencyPipe', () => {
  it('should format INR currency properly', () => {
    const pipe = new InrCurrencyPipe();
    expect(pipe.transform(5000)).toContain('5,000.00');
  });
});
