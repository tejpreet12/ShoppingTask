/**
 * Domain types mirroring the DummyJSON products API.
 * https://dummyjson.com/docs/products
 */

export interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface Dimensions {
  width: number;
  height: number;
  depth: number;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string;
  sku: string;
  weight: number;
  dimensions: Dimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  returnPolicy: string;
  minimumOrderQuantity: number;
  reviews: Review[];
  images: string[];
  thumbnail: string;
}

export interface Category {
  slug: string;
  name: string;
  url: string;
}

/** Shape of the list endpoints: /products, /products/search, /products/category/:slug */
export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Minimal snapshot persisted in the favourites/cart slices so those screens can
 * render without a network round-trip.
 */
export interface ProductSnapshot {
  id: number;
  title: string;
  thumbnail: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  minimumOrderQuantity: number;
}

export const toSnapshot = (p: Product | ProductSnapshot): ProductSnapshot => ({
  id: p.id,
  title: p.title,
  thumbnail: p.thumbnail,
  price: p.price,
  discountPercentage: p.discountPercentage,
  rating: p.rating,
  stock: p.stock,
  minimumOrderQuantity: p.minimumOrderQuantity,
});
