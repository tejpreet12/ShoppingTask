# ShoppingTask — Implementation Summary (for review)

A React Native e-commerce app built to the assignment spec, using **React Navigation**,
**Redux Toolkit + RTK Query**, and a clean, production-style feature-based architecture — kept
deliberately lean (no over-engineering, no unnecessary native dependencies).

This document is written for the **interviewer/reviewer**: it lays out **what I built, the changes
I made to the starter template, why I made each decision, and how the work maps to every
requirement** — so it can be walked through end-to-end.

---

## 0. At a glance — what I did

Starting from a bare React Native 0.86 template (only the default welcome screen), I built the full
four-screen app plus the supporting architecture:

- **Set up the foundation** — Redux Toolkit store, RTK Query API layer, React Navigation
  (bottom tabs + detail stack), and `redux-persist` for local persistence.
- **Built all 4 screens** — Product Listing, Product Details, Cart, Favourites — covering every
  bullet in the spec (see §3 for the point-by-point checklist).
- **Data layer** — typed RTK Query endpoints against the DummyJSON API with caching & de-duping.
- **State** — `cart` and `favourites` slices with typed actions/selectors and business rules
  (stock ceiling, minimum-order-quantity floor, cart price split).
- **Reusable UI** — `ProductCard`, `QuantitySelector`, `RatingStars`, `SearchBar`, `SortControl`,
  and an `Icon` wrapper; pure `utils/` for pricing & sorting.
- **Refinements made during the exercise** (the iteration history a reviewer usually asks about):
  1. **Icons** — swapped placeholder emojis for **`react-native-vector-icons`** (Ionicons) with
     proper iOS/Android font linking.
  2. **Pagination** — replaced a one-shot 100-item fetch with **infinite-scroll pagination**
     (fetch 10, load the next 10 on scroll) using RTK Query `infiniteQuery`.
  3. **Responsive scaling** — adopted **`react-native-size-matters`** so all dimensions scale
     across phone/tablet sizes.
- **Quality** — TypeScript throughout, ESLint clean, unit tests for the core logic, and verified
  running on the iOS simulator.

---

## 1. Tech stack & why

| Concern | Choice | Why |
|---|---|---|
| Navigation | `@react-navigation/native` + native-stack + bottom-tabs | Standard, well-supported navigation. Bottom tabs for the 3 main screens; a stack on top for the Product Detail screen. |
| State management | `@reduxjs/toolkit` + `react-redux` | Required. Slices for cart & favourites with typed actions/selectors. |
| Data fetching | **RTK Query** (built into Redux Toolkit) | Automatic caching, loading/error states, and de-duped requests — no hand-written thunks or `fetch` boilerplate. |
| Local persistence | `redux-persist` + `@react-native-async-storage/async-storage` | Persists favourites **and** cart across app restarts. |
| Lists / carousel / pagination | Built-in React Native (`FlatList`, `ScrollView`) + RTK Query `infiniteQuery` | Infinite-scroll pagination (10 per page) and the image carousel use built-in primitives — no extra library needed. |
| Icons | `react-native-vector-icons` (Ionicons) | Crisp, consistent iconography across tabs, favourites, and cart actions. Wrapped in a single `Icon` component so the family can be swapped in one place. |
| Responsive scaling | `react-native-size-matters` (`ScaledSheet`) | All dimensions scale to screen size — `@s` for horizontal, `@vs` for vertical, `@ms` for fonts/radii/icons — so the UI looks right on small phones and tablets. Pure-JS, no native setup. |

The API used is the public **DummyJSON Products API** (`https://dummyjson.com`).

---

## 2. Architecture

Feature-based folder layout under `src/` — each concern in its own place, reusable pieces factored
out, business logic kept in pure/testable functions.

```
src/
├── api/
│   └── apiSlice.ts          # RTK Query: products/category/search (paginated infiniteQuery),
│                            #   categories, product-by-id
├── app/
│   ├── store.ts             # configureStore + redux-persist wiring
│   └── hooks.ts             # typed useAppDispatch / useAppSelector
├── navigation/
│   ├── RootNavigator.tsx    # Bottom tabs (Shop/Cart/Favourites) + Detail stack, with tab badges
│   └── types.ts             # typed route params
├── features/
│   ├── cart/cartSlice.ts        # cart state, quantity clamping, price-total selector
│   └── favourites/favouritesSlice.ts  # favourites state, toggle/add/remove
├── screens/
│   ├── ProductListScreen.tsx
│   ├── ProductDetailScreen.tsx
│   ├── CartScreen.tsx
│   └── FavouritesScreen.tsx
├── components/
│   ├── ProductCard.tsx          # image, title, price + discounted price, rating, fav toggle
│   ├── QuantitySelector.tsx     # +/- stepper with min/stock bounds
│   ├── Icon.tsx                 # single wrapper over Ionicons (react-native-vector-icons)
│   ├── RatingStars.tsx
│   ├── SearchBar.tsx
│   └── SortControl.tsx
├── types/
│   └── product.ts           # API domain types + a lightweight ProductSnapshot
├── utils/
│   ├── price.ts             # discountedPrice, formatMoney, calcCartTotals (pure, unit-tested)
│   ├── sort.ts              # sort keys + sortProducts (pure)
│   └── useDebounce.ts       # debounce hook for search
└── theme/
    └── colors.ts            # central colour palette
```

**`App.tsx`** wires the providers in order: `Redux Provider → PersistGate → SafeAreaProvider →
NavigationContainer → RootNavigator`.

---

## 3. Requirement-by-requirement coverage

### 1. Product Listing Screen — `screens/ProductListScreen.tsx`
- ✅ **Fetch products** from DummyJSON via RTK Query.
- ✅ **All products** and **products by category** — category chips switch between
  `getProducts` and `getProductsByCategory` (only the relevant query fires; the others are skipped).
- ✅ **Product image, title, price, discounted price, rating** — rendered by `ProductCard`
  (discounted price computed from `price` + `discountPercentage`, original shown struck-through, a
  `-X%` badge, and star rating).
- ✅ **Pagination — fetch 10 products at a time** — all three modes (All, Category, Search) use
  RTK Query **`infiniteQuery`** endpoints (`limit=10&skip=N`). The list starts with 10 items and
  fetches the next 10 when the user scrolls to the end (`onEndReached`), showing a footer spinner
  while loading and stopping automatically once every product is loaded.
- ✅ **Search** — debounced search box hitting the `/products/search` endpoint (also paginated).
- ✅ **Sort** — Price ↑/↓, Rating, A–Z via `SortControl` (`utils/sort.ts`).

### 2. Product Details Screen — `screens/ProductDetailScreen.tsx`
- ✅ Tapping a product **navigates** to the detail screen (passes `productId`; data via
  `useGetProductByIdQuery`).
- ✅ **Larger image carousel** — horizontal paged image gallery with dot indicators.
- ✅ **Title, price (+discount), rating, brand, warranty, return policy** (plus shipping & stock).
- ✅ **Collapsible description** — "Read more" / "Show less" toggle.
- ✅ **Reviews** — rating, comment, reviewer name and date for each review.
- ✅ **Add to Cart** and **Add to Favourites** buttons.
- ✅ **Minimum order quantity check** — quantity starts at the product's minimum and cannot go
  below it; adding less is blocked with an alert.
- ✅ **Available stock check** — quantity cannot exceed stock; out-of-stock products cannot be
  added; over-stock attempts are alerted.

### 3. Cart Screen — `screens/CartScreen.tsx`
- ✅ **Quantity selector (+/−)** — respects stock ceiling and minimum order quantity.
- ✅ **Remove item**.
- ✅ **Move to Favourites** — adds to favourites and removes from the cart in one action.
- ✅ **Price split** — subtotal, total discount, and grand total (computed by
  `calcCartTotals` in `utils/price.ts`).
- ✅ **Counts of total items in cart and favourites** — shown in a bar on the screen and as live
  **badges on the tab bar**.

### 4. Favourites Screen — `screens/FavouritesScreen.tsx`
- ✅ **Displays all favourited products**.
- ✅ **Remove from Favourites** and **Add to Cart** per item.
- ✅ Plain scrollable list (favourites are all held locally, so no fetching/pagination is needed).
- ✅ **Search** and **Sort** (reuses `SearchBar` + `SortControl`).
- ✅ **Persisted locally** via redux-persist — favourites (and cart) survive app restarts.

---

## 4. Key engineering decisions (talking points)

Clean-architecture / secure-practice choices, and the reasoning behind the notable ones:

- **RTK Query over hand-written thunks** — caching, loading/error state, and request de-duping come
  for free; endpoints are declared once and consumed via generated typed hooks. No ad-hoc `fetch`.
- **`infiniteQuery` for pagination** — accumulates pages under a single cache entry with
  `getNextPageParam`, so the screen just calls `fetchNextPage()` on `onEndReached`. Cleaner than
  manually tracking page/skip state in the component.
- **Lightweight product snapshots in `cart`/`favourites`** — each slice stores just the fields the
  Cart/Favourites screens need (id, title, thumbnail, price, discount, rating, stock, min-order-qty)
  so those screens render instantly without re-fetching, and persist compactly.
- **Scoped persistence** — `redux-persist` whitelists only `cart` + `favourites`; the RTK Query
  network cache is intentionally *not* persisted, so product data refreshes on launch.
- **Single API host constant** (`API_BASE_URL`) — no scattered URLs; search terms & category slugs
  are `encodeURIComponent`-escaped before going into request URLs.
- **TypeScript everywhere** — API responses, navigation params, and the store are fully typed;
  screens use typed `useAppSelector` / `useAppDispatch`.
- **Business logic is pure & isolated** — pricing (`utils/price.ts`) and sorting (`utils/sort.ts`)
  are pure functions, which is exactly what the unit tests target (§5).
- **`Icon` wrapper + centralized scaling** — one component wraps Ionicons and applies
  `moderateScale`, so the icon family or scaling rule can change in a single place.
- **No secrets in the codebase** — a public, key-less API is used.

---

## 5. Tests

Unit tests cover the core business logic (`npm test`):
- `__tests__/price.test.ts` — discount calculation, currency formatting, cart totals.
- `__tests__/cartSlice.test.ts` — cart reducer: add/merge, stock clamping, minimum-order-quantity
  floor, remove.

> The default template render test was replaced with these focused logic tests, which are more
> meaningful and don't require mocking native modules.

---

## 6. How to run

```bash
npm install
cd ios && pod install && cd ..   # iOS only

# start the app
npm run ios        # or: npm run android
npm start          # Metro bundler (if not started automatically)

# checks
npx tsc --noEmit   # type-check
npm test           # unit tests
npm run lint       # eslint
```

---

## 7. Notes & assumptions (worth calling out)

1. **Product listing uses infinite-scroll pagination (10 per page).** The list fetches 10 products
   (`limit=10&skip=N`) and loads the next 10 when the user scrolls to the end, across All / Category
   / Search modes, using RTK Query's `infiniteQuery`. **Sort** therefore applies to the pages loaded
   so far, not the entire remote dataset — the standard infinite-scroll compromise. If full-dataset
   sorting is later required, DummyJSON's `sortBy`/`order` params can be pushed into the query.
2. **Favourites/Cart store lightweight product snapshots** (id, title, thumbnail, price, discount,
   rating, stock, min-order-qty) so the Cart and Favourites screens render instantly without extra
   network calls.
3. **Icons use `react-native-vector-icons` (Ionicons)** — this is a native dependency, so its font
   is registered on iOS (`Info.plist` → `UIAppFonts`) and bundled on Android (`fonts.gradle`), and
   a native rebuild is required after installing. The image carousel still uses built-in RN
   primitives.

---

## 8. Files changed vs. the starter template

- **Dependencies added:** `@reduxjs/toolkit`, `react-redux`, `@react-navigation/native` +
  `native-stack` + `bottom-tabs`, `react-native-screens`, `redux-persist`,
  `@react-native-async-storage/async-storage`, `react-native-vector-icons`,
  `react-native-size-matters` (+ dev: `@react-native/jest-preset`, `@types/react-native-vector-icons`).
- **Added:** everything under `src/` (api, app, navigation, features, screens, components, types,
  utils, theme), plus `__tests__/price.test.ts` and `__tests__/cartSlice.test.ts`, and this
  `CHANGES.md`.
- **Modified:** `App.tsx` (provider + navigation wiring), `package.json` (deps),
  `jest.config.js` (point at the moved `@react-native/jest-preset`; allow RTK/immer through the
  transformer), `ios/ShoppingTask/Info.plist` (register Ionicons font under `UIAppFonts`),
  `android/app/build.gradle` (apply vector-icons `fonts.gradle`).
- **Removed:** the default `__tests__/App.test.tsx` boilerplate render test (replaced with the
  logic tests above).

> `react-native-size-matters` is pure-JS, so it needed **no** native changes. The only native-side
> edits were for the vector-icons font (Info.plist + build.gradle).
