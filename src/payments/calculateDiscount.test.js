const { calculateDiscount } = require('./calculateDiscount');

test('applies no discount when percent is 0', () => {
  expect(calculateDiscount(100, 0)).toBe(100); // This passes
});

test('applies 10 percent discount correctly', () => {
  // The function correctly returns the price after the discount, so the expected value is 90.
  expect(calculateDiscount(100, 10)).toBe(90);
});
