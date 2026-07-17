import { RouteProp, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScaledSheet } from 'react-native-size-matters';
import { useGetProductByIdQuery } from '../api/apiSlice';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import Icon from '../components/Icon';
import QuantitySelector from '../components/QuantitySelector';
import RatingStars from '../components/RatingStars';
import { addToCart, selectIsInCart } from '../features/cart/cartSlice';
import {
  selectIsFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { toSnapshot } from '../types/product';
import { discountedPrice, formatMoney } from '../utils/price';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ProductDetail'>>();
  const { productId } = route.params;
  const dispatch = useAppDispatch();

  const { data: product, isLoading, isError } = useGetProductByIdQuery(productId);
  const isFavourite = useAppSelector(selectIsFavourite(productId));
  const inCart = useAppSelector(selectIsInCart(productId));

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Initialise quantity to the product's minimum order quantity once loaded.
  React.useEffect(() => {
    if (product) {
      setQuantity(product.minimumOrderQuantity || 1);
    }
  }, [product]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isError || !product) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Could not load this product.</Text>
      </View>
    );
  }

  const finalPrice = discountedPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;
  const minQty = product.minimumOrderQuantity || 1;

  const handleAddToCart = () => {
    if (outOfStock) {
      Alert.alert('Out of stock', 'This product is currently unavailable.');
      return;
    }
    if (quantity < minQty) {
      Alert.alert(
        'Minimum order quantity',
        `You must add at least ${minQty} unit(s) of this product.`,
      );
      return;
    }
    if (quantity > product.stock) {
      Alert.alert(
        'Not enough stock',
        `Only ${product.stock} unit(s) are available.`,
      );
      return;
    }
    dispatch(addToCart({ product: toSnapshot(product), quantity }));
    Alert.alert('Added to cart', `${quantity} × ${product.title}`);
  };

  const description =
    expanded || product.description.length <= 120
      ? product.description
      : `${product.description.slice(0, 120)}...`;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Image carousel */}
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e =>
              setCarouselIndex(
                Math.round(e.nativeEvent.contentOffset.x / width),
              )
            }>
            {product.images.map((uri, i) => (
              <Image
                key={i}
                source={{ uri }}
                style={styles.carouselImage}
                resizeMode="contain"
              />
            ))}
          </ScrollView>
          {product.images.length > 1 && (
            <View style={styles.dots}>
              {product.images.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, i === carouselIndex && styles.dotActive]}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{product.title}</Text>
          {!!product.brand && <Text style={styles.brand}>{product.brand}</Text>}

          <View style={styles.ratingRow}>
            <RatingStars rating={product.rating} />
            <Text style={styles.availability}>{product.availabilityStatus}</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatMoney(finalPrice)}</Text>
            {product.discountPercentage > 0 && (
              <>
                <Text style={styles.original}>{formatMoney(product.price)}</Text>
                <Text style={styles.discount}>
                  {Math.round(product.discountPercentage)}% OFF
                </Text>
              </>
            )}
          </View>

          {/* Collapsible description */}
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{description}</Text>
          {product.description.length > 120 && (
            <TouchableOpacity onPress={() => setExpanded(v => !v)}>
              <Text style={styles.readMore}>
                {expanded ? 'Show less' : 'Read more'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Info rows */}
          <InfoRow label="Warranty" value={product.warrantyInformation} />
          <InfoRow label="Return Policy" value={product.returnPolicy} />
          <InfoRow label="Shipping" value={product.shippingInformation} />
          <InfoRow
            label="Stock"
            value={`${product.stock} available · min order ${minQty}`}
          />

          {/* Quantity + actions */}
          <Text style={styles.sectionTitle}>Quantity</Text>
          <QuantitySelector
            quantity={quantity}
            onIncrement={() =>
              setQuantity(q => Math.min(q + 1, product.stock))
            }
            onDecrement={() => setQuantity(q => Math.max(q - 1, minQty))}
            canDecrement={quantity > minQty}
            canIncrement={quantity < product.stock}
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.addBtn, outOfStock && styles.disabledBtn]}
              onPress={handleAddToCart}
              disabled={outOfStock}>
              <Text style={styles.addBtnText}>
                {outOfStock ? 'Out of Stock' : inCart ? 'Add More to Cart' : 'Add to Cart'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.favBtn}
              onPress={() => dispatch(toggleFavourite(toSnapshot(product)))}>
              <Icon
                name={isFavourite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavourite ? colors.danger : colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Reviews */}
          <Text style={styles.sectionTitle}>
            Reviews ({product.reviews.length})
          </Text>
          {product.reviews.map((r, i) => (
            <View key={i} style={styles.review}>
              <View style={styles.reviewHead}>
                <Text style={styles.reviewer}>{r.reviewerName}</Text>
                <RatingStars rating={r.rating} showValue={false} />
              </View>
              <Text style={styles.reviewComment}>{r.comment}</Text>
              <Text style={styles.reviewDate}>
                {new Date(r.date).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = ScaledSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger },
  scroll: { paddingBottom: '32@vs' },
  carouselImage: { width, height: '300@vs', backgroundColor: '#fff' },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: '6@s',
    marginTop: '8@vs',
  },
  dot: {
    width: '7@s',
    height: '7@s',
    borderRadius: '4@ms',
    backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.primary },
  body: { padding: '16@s' },
  title: { fontSize: '20@ms', fontWeight: '700', color: colors.text },
  brand: { fontSize: '14@ms', color: colors.textMuted, marginTop: '2@vs' },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '8@vs',
  },
  availability: { fontSize: '12@ms', color: colors.success, fontWeight: '600' },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: '8@s',
    marginTop: '12@vs',
  },
  price: { fontSize: '24@ms', fontWeight: '800', color: colors.text },
  original: {
    fontSize: '15@ms',
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  discount: { fontSize: '13@ms', color: colors.discount, fontWeight: '700' },
  sectionTitle: {
    fontSize: '16@ms',
    fontWeight: '700',
    color: colors.text,
    marginTop: '20@vs',
    marginBottom: '6@vs',
  },
  description: { fontSize: '14@ms', color: colors.text, lineHeight: '20@ms' },
  readMore: { color: colors.primary, fontWeight: '600', marginTop: '4@vs' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: '8@vs',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: '12@s',
  },
  infoLabel: { fontSize: '13@ms', color: colors.textMuted, flex: 1 },
  infoValue: { fontSize: '13@ms', color: colors.text, flex: 2, textAlign: 'right' },
  actions: { flexDirection: 'row', gap: '12@s', marginTop: '16@vs', alignItems: 'center' },
  addBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: '14@vs',
    borderRadius: '10@ms',
    alignItems: 'center',
  },
  disabledBtn: { backgroundColor: colors.textMuted },
  addBtnText: { color: '#fff', fontSize: '16@ms', fontWeight: '700' },
  favBtn: {
    width: '52@s',
    height: '52@vs',
    borderRadius: '10@ms',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  review: {
    backgroundColor: colors.surface,
    borderRadius: '10@ms',
    padding: '12@s',
    marginBottom: '8@vs',
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: '4@vs',
  },
  reviewer: { fontSize: '14@ms', fontWeight: '600', color: colors.text },
  reviewComment: { fontSize: '13@ms', color: colors.text, marginBottom: '4@vs' },
  reviewDate: { fontSize: '11@ms', color: colors.textMuted },
});
