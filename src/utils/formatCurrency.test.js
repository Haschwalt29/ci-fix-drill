const { formatCurrency } = require('./formatCurrency');

test('formats currency correctly', () => {
  // toBe compares object identity; compare the returned object's values with toEqual instead.
  expect(formatCurrency(10.005, 'USD')).toEqual({ amount: 10.01, currency: 'USD' });
});
