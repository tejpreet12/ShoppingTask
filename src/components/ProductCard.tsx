import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import type { Product, ProductSnapshot } from '../types/product';
import { colors } from '../theme/colors';
import { discountedPrice, formatMoney } from '../utils/price';
import Icon from './Icon';
import RatingStars from './RatingStars';

interface Props {
  product: Product | ProductSnapshot;
  onPress?: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
}

/** Grid card showing image, title, price + discounted price and rating. */
export default function ProductCard({
  product,
  onPress,
  isFavourite,
  onToggleFavourite,
}: Props) {
  const hasDiscount = product.discountPercentage > 0;
  const finalPrice = discountedPrice(product.price, product.discountPercentage);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.thumbnail }}
          style={styles.image}
          resizeMode="contain"
        />
        {onToggleFavourite && (
          <TouchableOpacity
            style={styles.favButton}
            onPress={onToggleFavourite}
            hitSlop={8}>
            <Icon
              name={isFavourite ? 'heart' : 'heart-outline'}
              size={18}
              color={isFavourite ? colors.danger : colors.textMuted}
            />
          </TouchableOpacity>
        )}
        {hasDiscount && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              -{Math.round(product.discountPercentage)}%
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {product.title}
      </Text>

      <RatingStars rating={product.rating} />

      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatMoney(finalPrice)}</Text>
        {hasDiscount && (
          <Text style={styles.original}>{formatMoney(product.price)}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = ScaledSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: '12@ms',
    padding: '10@s',
    margin: '6@s',
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageWrap: {
    height: '120@vs',
    borderRadius: '8@ms',
    backgroundColor: '#fff',
    marginBottom: '8@vs',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  favButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: '16@ms',
    padding: '4@s',
  },
  badge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: colors.danger,
    borderRadius: '6@ms',
    paddingHorizontal: '6@s',
    paddingVertical: '2@vs',
  },
  badgeText: { color: '#fff', fontSize: '11@ms', fontWeight: '700' },
  title: { fontSize: '14@ms', fontWeight: '600', color: colors.text, minHeight: '36@vs' },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: '4@vs', gap: '6@s' },
  price: { fontSize: '15@ms', fontWeight: '700', color: colors.text },
  original: {
    fontSize: '12@ms',
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
});
