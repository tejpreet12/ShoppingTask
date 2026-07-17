import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScaledSheet } from 'react-native-size-matters';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import Icon from '../components/Icon';
import SearchBar from '../components/SearchBar';
import SortControl from '../components/SortControl';
import { addToCart, selectCartCount } from '../features/cart/cartSlice';
import {
  removeFavourite,
  selectFavourites,
  selectFavouritesCount,
} from '../features/favourites/favouritesSlice';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { discountedPrice, formatMoney } from '../utils/price';
import { sortProducts, SortKey } from '../utils/sort';
import { useDebounce } from '../utils/useDebounce';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function FavouritesScreen() {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const favCount = useAppSelector(selectFavouritesCount);
  const cartCount = useAppSelector(selectCartCount);

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const debouncedSearch = useDebounce(search.trim());

  const products = useMemo(() => {
    const term = debouncedSearch.toLowerCase();
    const filtered = term
      ? favourites.filter(p => p.title.toLowerCase().includes(term))
      : favourites;
    return sortProducts(filtered, sortKey);
  }, [favourites, debouncedSearch, sortKey]);

  if (favourites.length === 0) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Icon name="heart-outline" size={48} color={colors.textMuted} />
        <Text style={styles.emptyText}>No favourites yet</Text>
      </SafeAreaView>
    );
  }

  const header = (
    <View>
      <View style={styles.countsBar}>
        <View style={styles.countItem}>
          <Icon name="heart" size={16} color={colors.danger} />
          <Text style={styles.countsText}>{favCount} favourites</Text>
        </View>
        <View style={styles.countItem}>
          <Icon name="cart" size={16} color={colors.text} />
          <Text style={styles.countsText}>{cartCount} in cart</Text>
        </View>
      </View>
      <SearchBar value={search} onChangeText={setSearch} />
      <SortControl value={sortKey} onChange={setSortKey} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={products}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>No matches.</Text>}
        renderItem={({ item }) => {
          const unit = discountedPrice(item.price, item.discountPercentage);
          return (
            <View style={styles.card}>
              <TouchableOpacity
                style={styles.rowTap}
                onPress={() =>
                  navigation.navigate('ProductDetail', { productId: item.id })
                }>
                <Image source={{ uri: item.thumbnail }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.price}>{formatMoney(unit)}</Text>
                </View>
              </TouchableOpacity>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.cartBtn}
                  onPress={() =>
                    dispatch(
                      addToCart({
                        product: item,
                        quantity: item.minimumOrderQuantity || 1,
                      }),
                    )
                  }>
                  <Icon name="cart-outline" size={16} color="#fff" />
                  <Text style={styles.cartBtnText}>Add to Cart</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => dispatch(removeFavourite(item.id))}>
                  <Icon name="trash-outline" size={16} color={colors.danger} />
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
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
  emptyText: { fontSize: '16@ms', color: colors.textMuted, marginTop: '8@vs' },
  listContent: { padding: '12@s' },
  countsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: '8@vs',
  },
  countItem: { flexDirection: 'row', alignItems: 'center', gap: '6@s' },
  countsText: { fontSize: '14@ms', fontWeight: '600', color: colors.text },
  card: {
    backgroundColor: colors.surface,
    borderRadius: '12@ms',
    padding: '10@s',
    marginBottom: '10@vs',
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowTap: { flexDirection: 'row' },
  image: { width: '70@s', height: '70@vs', borderRadius: '8@ms', backgroundColor: '#fff' },
  info: { flex: 1, marginLeft: '12@s', justifyContent: 'center' },
  title: { fontSize: '14@ms', fontWeight: '600', color: colors.text },
  price: { fontSize: '15@ms', fontWeight: '700', color: colors.text, marginTop: '4@vs' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '10@vs',
  },
  cartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: '6@s',
    backgroundColor: colors.primary,
    paddingHorizontal: '16@s',
    paddingVertical: '8@vs',
    borderRadius: '8@ms',
  },
  cartBtnText: { color: '#fff', fontWeight: '600', fontSize: '13@ms' },
  removeBtn: { flexDirection: 'row', alignItems: 'center', gap: '4@s' },
  removeText: { color: colors.danger, fontWeight: '600', fontSize: '13@ms' },
  empty: { textAlign: 'center', marginTop: '20@vs', color: colors.textMuted },
});
