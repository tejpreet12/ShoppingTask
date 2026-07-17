import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Category,
  Product,
  ProductsResponse,
} from '../types/product';

/** Single source of truth for the API host. */
export const API_BASE_URL = 'https://dummyjson.com';

/** Number of products fetched per page (infinite scroll). */
export const PAGE_SIZE = 10;

/**
 * `skip` is the page param for all infinite lists. Returns the next skip value,
 * or `undefined` once every product has been loaded (stops fetching).
 */
const getNextPageParam = (
  lastPage: ProductsResponse,
  _allPages: ProductsResponse[],
  lastPageParam: number,
): number | undefined => {
  const next = lastPageParam + PAGE_SIZE;
  return next < lastPage.total ? next : undefined;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  endpoints: builder => ({
    getProducts: builder.infiniteQuery<ProductsResponse, void, number>({
      infiniteQueryOptions: { initialPageParam: 0, getNextPageParam },
      query: ({ pageParam }) => `/products?limit=${PAGE_SIZE}&skip=${pageParam}`,
    }),

    getCategories: builder.query<Category[], void>({
      query: () => '/products/categories',
    }),

    getProductsByCategory: builder.infiniteQuery<ProductsResponse, string, number>({
      infiniteQueryOptions: { initialPageParam: 0, getNextPageParam },
      // encodeURIComponent guards against malformed slugs in the URL path.
      query: ({ queryArg, pageParam }) =>
        `/products/category/${encodeURIComponent(queryArg)}?limit=${PAGE_SIZE}&skip=${pageParam}`,
    }),

    getProductById: builder.query<Product, number>({
      query: id => `/products/${id}`,
    }),

    searchProducts: builder.infiniteQuery<ProductsResponse, string, number>({
      infiniteQueryOptions: { initialPageParam: 0, getNextPageParam },
      query: ({ queryArg, pageParam }) =>
        `/products/search?q=${encodeURIComponent(queryArg)}&limit=${PAGE_SIZE}&skip=${pageParam}`,
    }),
  }),
});

export const {
  useGetProductsInfiniteQuery,
  useGetCategoriesQuery,
  useGetProductsByCategoryInfiniteQuery,
  useGetProductByIdQuery,
  useSearchProductsInfiniteQuery,
} = api;
