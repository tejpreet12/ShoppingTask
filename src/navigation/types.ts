import type { NavigatorScreenParams } from '@react-navigation/native';

/** Screens reachable from the root stack. */
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  ProductDetail: { productId: number };
};

/** Bottom-tab screens. */
export type TabParamList = {
  Shop: undefined;
  Cart: undefined;
  Favourites: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
