import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { ProductSnapshot } from '../../types/product';
import { calcCartTotals } from '../../utils/price';

export interface CartItem extends ProductSnapshot {
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /**
     * Add a product to the cart. If already present, increase quantity.
     * Quantity is clamped to the product's stock ceiling.
     */
    addToCart(
      state,
      action: PayloadAction<{ product: ProductSnapshot; quantity: number }>,
    ) {
      const { product, quantity } = action.payload;
      const existing = state.items.find(i => i.id === product.id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock);
      } else {
        state.items.unshift({
          ...product,
          quantity: Math.min(quantity, product.stock),
        });
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter(i => i.id !== action.payload);
    },
    incrementQty(state, action: PayloadAction<number>) {
      const item = state.items.find(i => i.id === action.payload);
      if (item && item.quantity < item.stock) {
        item.quantity += 1;
      }
    },
    /** Decrease quantity, but never below the product's minimum order quantity. */
    decrementQty(state, action: PayloadAction<number>) {
      const item = state.items.find(i => i.id === action.payload);
      if (item && item.quantity > item.minimumOrderQuantity) {
        item.quantity -= 1;
      }
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQty,
  decrementQty,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0);

export const selectIsInCart = (id: number) => (state: RootState) =>
  state.cart.items.some(i => i.id === id);

export const selectCartTotals = createSelector([selectCartItems], items =>
  calcCartTotals(items),
);

export default cartSlice.reducer;
