import React from 'react';
import { Text, View } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import { colors } from '../theme/colors';

interface Props {
  rating: number;
  showValue?: boolean;
}

/** Compact 5-star rating display with an optional numeric value. */
export default function RatingStars({ rating, showValue = true }: Props) {
  const rounded = Math.round(rating);
  const stars = '★★★★★'.slice(0, rounded) + '☆☆☆☆☆'.slice(0, 5 - rounded);

  return (
    <View style={styles.row}>
      <Text style={styles.stars}>{stars}</Text>
      {showValue && <Text style={styles.value}>{rating.toFixed(1)}</Text>}
    </View>
  );
}

const styles = ScaledSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  stars: { color: colors.star, fontSize: '13@ms', letterSpacing: 1 },
  value: { marginLeft: '4@s', fontSize: '12@ms', color: colors.textMuted },
});
