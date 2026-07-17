import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScaledSheet } from 'react-native-size-matters';
import {
  useGetCategoriesQuery,
  useGetProductsByCategoryInfiniteQuery,
  useGetProductsInfiniteQuery,
  useSearchProductsInfiniteQuery,
} from '../api/apiSlice';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import SortControl from '../components/SortControl';
import {
  selectFavourites,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { toSnapshot } from '../types/product';
import { sortProducts, SortKey } from '../utils/sort';
import { useDebounce } from '../utils/useDebounce';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const ALL = 'all';

export default function ProductListScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);

  const [category, setCategory] = useState<string>(ALL);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const debouncedSearch = useDebounce(search.trim());

  const isSearching = debouncedSearch.length > 0;
  const isCategory = category !== ALL;

  const { data: categories } = useGetCategoriesQuery();

  // Only one of these three actually fires — the others are skipped.
  const allQuery = useGetProductsInfiniteQuery(undefined, {
    skip: isSearching || isCategory,
  });
  const categoryQuery = useGetProductsByCategoryInfiniteQuery(category, {
    skip: isSearching || !isCategory,
  });
  const searchQuery = useSearchProductsInfiniteQuery(debouncedSearch, {
    skip: !isSearching,
  });

  const active = isSearching ? searchQuery : isCategory ? categoryQuery : allQuery;
  const {
    isLoading,
    isError,
    refetch,
    isFetching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = active;

  const products = useMemo(() => {
    // Flatten all loaded pages into a single list, then sort (loaded items only).
    const list = active.data?.pages.flatMap(p => p.products) ?? [];
    return sortProducts(list, sortKey);
  }, [active.data, sortKey]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const favIds = useMemo(() => new Set(favourites.map(f => f.id)), [favourites]);

  const header = (
    <View>
      <SearchBar value={search} onChangeText={setSearch} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}>
        {[{ slug: ALL, name: 'All' }, ...(categories ?? [])].map(cat => {
          const activeChip = cat.slug === category;
          return (
            <TouchableOpacity
              key={cat.slug}
              style={[styles.chip, activeChip && styles.chipActive]}
              onPress={() => {
                setCategory(cat.slug);
                setSearch('');
              }}>
              <Text style={[styles.chipText, activeChip && styles.chipTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <SortControl value={sortKey} onChange={setSortKey} />
      <Text style={styles.count}>
        {products.length} product{products.length === 1 ? '' : 's'}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Text style={styles.errorText}>Could not load products.</Text>
        <TouchableOpacity style={styles.retry} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={products}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.column}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        // Spinner reflects a first-page refresh, not "load more".
        refreshing={isFetching && !isFetchingNextPage}
        onRefresh={refetch}
        ListEmptyComponent={
          <Text style={styles.empty}>No products found.</Text>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator style={styles.footer} color={colors.primary} />
          ) : null
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isFavourite={favIds.has(item.id)}
            onToggleFavourite={() => dispatch(toggleFavourite(toSnapshot(item)))}
            onPress={() =>
              navigation.navigate('ProductDetail', { productId: item.id })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = ScaledSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  listContent: { paddingHorizontal: '6@s', paddingBottom: '24@vs' },
  column: { justifyContent: 'space-between' },
  chips: { paddingHorizontal: '12@s', paddingVertical: '6@vs', gap: '8@s' },
  chip: {
    paddingHorizontal: '14@s',
    paddingVertical: '7@vs',
    borderRadius: '18@ms',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: '13@ms', color: colors.text },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  count: { paddingHorizontal: '14@s', paddingVertical: '4@vs', color: colors.textMuted, fontSize: '12@ms' },
  empty: { textAlign: 'center', marginTop: '40@vs', color: colors.textMuted },
  footer: { paddingVertical: '20@vs' },
  errorText: { color: colors.danger, marginBottom: '12@vs', fontSize: '15@ms' },
  retry: {
    backgroundColor: colors.primary,
    paddingHorizontal: '20@s',
    paddingVertical: '10@vs',
    borderRadius: '8@ms',
  },
  retryText: { color: '#fff', fontWeight: '600' },
});
