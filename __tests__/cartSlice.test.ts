/**
 * @format
 * Unit tests for the cart reducer — quantity clamping against stock / min order qty.
 */

import reducer, {
  addToCart,
  decrementQty,
  incrementQty,
  removeFromCart,
} from '../src/features/cart/cartSlice';
import type { ProductSnapshot } from '../src/types/product';

const product: ProductSnapshot = {
  id: 1,
  title: 'Test',
  thumbnail: '',
  price: 100,
  discountPercentage: 10,
  rating: 4.5,
  stock: 3,
  minimumOrderQuantity: 2,
};

const initial = { items: [] };

describe('cartSlice', () => {
  test('addToCart adds a new line clamped to stock', () => {
    const state = reducer(initial, addToCart({ product, quantity: 5 }));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(3); // clamped to stock
  });

  test('addToCart merges quantity for an existing product', () => {
    let state = reducer(initial, addToCart({ product, quantity: 2 }));
    state = reducer(state, addToCart({ product, quantity: 5 }));
    expect(state.items[0].quantity).toBe(3); // still clamped to stock
  });

  test('incrementQty stops at stock ceiling', () => {
    let state = reducer(initial, addToCart({ product, quantity: 2 }));
    state = reducer(state, incrementQty(1));
    state = reducer(state, incrementQty(1)); // would be 4, clamped
    expect(state.items[0].quantity).toBe(3);
  });

  test('decrementQty never drops below minimumOrderQuantity', () => {
    let state = reducer(initial, addToCart({ product, quantity: 2 }));
    state = reducer(state, decrementQty(1)); // min is 2, stays
    expect(state.items[0].quantity).toBe(2);
  });

  test('removeFromCart removes the line', () => {
    let state = reducer(initial, addToCart({ product, quantity: 2 }));
    state = reducer(state, removeFromCart(1));
    expect(state.items).toHaveLength(0);
  });
});
