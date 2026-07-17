/**
 * @format
 * Unit tests for the pure pricing helpers.
 */

import { calcCartTotals, discountedPrice, formatMoney } from '../src/utils/price';

describe('price utils', () => {
  test('discountedPrice applies percentage and rounds to 2dp', () => {
    expect(discountedPrice(100, 10)).toBe(90);
    expect(discountedPrice(9.99, 0)).toBe(9.99);
    expect(discountedPrice(19.99, 15)).toBe(16.99);
  });

  test('formatMoney formats with currency and 2dp', () => {
    expect(formatMoney(5)).toBe('$5.00');
    expect(formatMoney(12.5, '€')).toBe('€12.50');
  });

  test('calcCartTotals aggregates subtotal, discount, total and item count', () => {
    const totals = calcCartTotals([
      { price: 100, discountPercentage: 10, quantity: 2 }, // net 90 each
      { price: 50, discountPercentage: 0, quantity: 1 }, // net 50
    ]);
    expect(totals.subtotal).toBe(250);
    expect(totals.discount).toBe(20);
    expect(totals.total).toBe(230);
    expect(totals.itemCount).toBe(3);
  });
});
