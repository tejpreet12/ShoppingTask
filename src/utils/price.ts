/**
 * Pure pricing helpers — no React, easily unit-testable.
 */

/** Final unit price after applying the discount percentage. */
export const discountedPrice = (
  price: number,
  discountPercentage: number,
): number => {
  const discounted = price * (1 - discountPercentage / 100);
  return Math.round(discounted * 100) / 100;
};

/** Format a number as a currency string. */
export const formatMoney = (value: number, currency = '$'): string =>
  `${currency}${value.toFixed(2)}`;

export interface CartLine {
  price: number;
  discountPercentage: number;
  quantity: number;
}

export interface CartTotals {
  /** Sum of original prices × quantity (before discount). */
  subtotal: number;
  /** Total money saved via discounts. */
  discount: number;
  /** Amount actually payable (subtotal − discount). */
  total: number;
  /** Total number of units across all lines. */
  itemCount: number;
}

/** Aggregate the price split for a set of cart lines. */
export const calcCartTotals = (lines: CartLine[]): CartTotals => {
  return lines.reduce<CartTotals>(
    (acc, line) => {
      const gross = line.price * line.quantity;
      const net = discountedPrice(line.price, line.discountPercentage) * line.quantity;
      acc.subtotal += gross;
      acc.discount += gross - net;
      acc.total += net;
      acc.itemCount += line.quantity;
      return acc;
    },
    { subtotal: 0, discount: 0, total: 0, itemCount: 0 },
  );
};
