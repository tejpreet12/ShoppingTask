import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import { colors } from '../theme/colors';

interface Props {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  canDecrement?: boolean;
  canIncrement?: boolean;
}

/** Reusable +/- stepper with disabled states at the bounds. */
export default function QuantitySelector({
  quantity,
  onIncrement,
  onDecrement,
  canDecrement = true,
  canIncrement = true,
}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, !canDecrement && styles.disabled]}
        onPress={onDecrement}
        disabled={!canDecrement}>
        <Text style={styles.symbol}>−</Text>
      </TouchableOpacity>
      <Text style={styles.qty}>{quantity}</Text>
      <TouchableOpacity
        style={[styles.button, !canIncrement && styles.disabled]}
        onPress={onIncrement}
        disabled={!canIncrement}>
        <Text style={styles.symbol}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = ScaledSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: '8@ms',
    overflow: 'hidden',
  },
  button: { paddingHorizontal: '14@s', paddingVertical: '6@vs', backgroundColor: colors.surface },
  disabled: { opacity: 0.35 },
  symbol: { fontSize: '18@ms', color: colors.text, fontWeight: '600' },
  qty: {
    minWidth: '36@s',
    textAlign: 'center',
    fontSize: '15@ms',
    fontWeight: '600',
    color: colors.text,
  },
});
