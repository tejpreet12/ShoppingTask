import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { ProductSnapshot } from '../../types/product';

interface FavouritesState {
  /** Ordered list of favourited product snapshots (newest first). */
  items: ProductSnapshot[];
}

const initialState: FavouritesState = {
  items: [],
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Add if absent, remove if already favourited. */
    toggleFavourite(state, action: PayloadAction<ProductSnapshot>) {
      const exists = state.items.some(p => p.id === action.payload.id);
      state.items = exists
        ? state.items.filter(p => p.id !== action.payload.id)
        : [action.payload, ...state.items];
    },
    addFavourite(state, action: PayloadAction<ProductSnapshot>) {
      if (!state.items.some(p => p.id === action.payload.id)) {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<number>) {
      state.items = state.items.filter(p => p.id !== action.payload);
    },
  },
});

export const { toggleFavourite, addFavourite, removeFavourite } =
  favouritesSlice.actions;

export const selectFavourites = (state: RootState) => state.favourites.items;
export const selectFavouritesCount = (state: RootState) =>
  state.favourites.items.length;
export const selectIsFavourite = (id: number) => (state: RootState) =>
  state.favourites.items.some(p => p.id === id);

export default favouritesSlice.reducer;
