import React from 'react';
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
import QuantitySelector from '../components/QuantitySelector';
import {
  CartItem,
  decrementQty,
  incrementQty,
  removeFromCart,
  selectCartCount,
  selectCartItems,
  selectCartTotals,
} from '../features/cart/cartSlice';
import {
  addFavourite,
  selectFavouritesCount,
} from '../features/favourites/favouritesSlice';
import { colors } from '../theme/colors';
import { toSnapshot } from '../types/product';
import { discountedPrice, formatMoney } from '../utils/price';

export default function CartScreen() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const totals = useAppSelector(selectCartTotals);
  const cartCount = useAppSelector(selectCartCount);
  const favCount = useAppSelector(selectFavouritesCount);

  const moveToFavourites = (item: CartItem) => {
    dispatch(addFavourite(toSnapshot(item)));
    dispatch(removeFromCart(item.id));
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Icon name="cart-outline" size={48} color={colors.textMuted} />
        <Text style={styles.emptyText}>Your cart is empty</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.countsBar}>
        <View style={styles.countItem}>
          <Icon name="cart" size={16} color={colors.text} />
          <Text style={styles.countsText}>{cartCount} in cart</Text>
        </View>
        <View style={styles.countItem}>
          <Icon name="heart" size={16} color={colors.danger} />
          <Text style={styles.countsText}>{favCount} favourites</Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const unit = discountedPrice(item.price, item.discountPercentage);
          return (
            <View style={styles.card}>
              <Image source={{ uri: item.thumbnail }} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.lineTotal}>
                  {formatMoney(unit)} × {item.quantity} ={' '}
                  {formatMoney(unit * item.quantity)}
                </Text>

                <View style={styles.controls}>
                  <QuantitySelector
                    quantity={item.quantity}
                    onIncrement={() => dispatch(incrementQty(item.id))}
                    onDecrement={() => dispatch(decrementQty(item.id))}
                    canDecrement={item.quantity > item.minimumOrderQuantity}
                    canIncrement={item.quantity < item.stock}
                  />
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => moveToFavourites(item)}>
                    <Icon name="heart-outline" size={16} color={colors.primary} />
                    <Text style={styles.moveText}>Move to Favourites</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => dispatch(removeFromCart(item.id))}>
                    <Icon name="trash-outline" size={16} color={colors.danger} />
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>Price Details</Text>
            <Row label={`Subtotal (${totals.itemCount} items)`} value={formatMoney(totals.subtotal)} />
            <Row label="Discount" value={`- ${formatMoney(totals.discount)}`} highlight />
            <View style={styles.divider} />
            <Row label="Total" value={formatMoney(totals.total)} bold />
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  bold,
  highlight,
}: {
  label: string;
  value: string;
  bold?: boolean;
  highlight?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && styles.bold]}>{label}</Text>
      <Text
        style={[
          styles.rowValue,
          bold && styles.bold,
          highlight && { color: colors.discount },
        ]}>
        {value}
      </Text>
    </View>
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
  countsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: '10@vs',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  countItem: { flexDirection: 'row', alignItems: 'center', gap: '6@s' },
  countsText: { fontSize: '14@ms', fontWeight: '600', color: colors.text },
  listContent: { padding: '12@s' },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: '12@ms',
    padding: '10@s',
    marginBottom: '10@vs',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '80@s', height: '80@vs', borderRadius: '8@ms', backgroundColor: '#fff' },
  info: { flex: 1, marginLeft: '12@s' },
  title: { fontSize: '14@ms', fontWeight: '600', color: colors.text },
  lineTotal: { fontSize: '13@ms', color: colors.text, marginTop: '4@vs' },
  controls: { marginTop: '8@vs', flexDirection: 'row' },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: '10@vs',
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: '4@s' },
  moveText: { color: colors.primary, fontSize: '13@ms', fontWeight: '600' },
  removeText: { color: colors.danger, fontSize: '13@ms', fontWeight: '600' },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: '12@ms',
    padding: '16@s',
    marginTop: '4@vs',
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    fontSize: '16@ms',
    fontWeight: '700',
    color: colors.text,
    marginBottom: '10@vs',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: '4@vs',
  },
  rowLabel: { fontSize: '14@ms', color: colors.textMuted },
  rowValue: { fontSize: '14@ms', color: colors.text },
  bold: { fontWeight: '800', color: colors.text, fontSize: '16@ms' },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: '8@vs',
  },
});
