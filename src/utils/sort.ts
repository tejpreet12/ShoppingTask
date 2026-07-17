import type { Product, ProductSnapshot } from '../types/product';

export type SortKey =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'title-asc';

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Default' },
  { key: 'price-asc', label: 'Price ↑' },
  { key: 'price-desc', label: 'Price ↓' },
  { key: 'rating-desc', label: 'Rating' },
  { key: 'title-asc', label: 'A–Z' },
];

type Sortable = Product | ProductSnapshot;

/** Return a new, sorted copy of the list (never mutates the input). */
export function sortProducts<T extends Sortable>(list: T[], key: SortKey): T[] {
  const copy = [...list];
  switch (key) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating-desc':
      return copy.sort((a, b) => b.rating - a.rating);
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return copy;
  }
}
