import React from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import { colors } from '../theme/colors';
import { SORT_OPTIONS, SortKey } from '../utils/sort';

interface Props {
  value: SortKey;
  onChange: (key: SortKey) => void;
}

/** Horizontal chip row for choosing a sort order. */
export default function SortControl({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {SORT_OPTIONS.map(opt => {
        const active = opt.key === value;
        return (
          <TouchableOpacity
            key={opt.key}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onChange(opt.key)}>
            <Text style={[styles.label, active && styles.labelActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = ScaledSheet.create({
  row: { paddingHorizontal: '12@s', paddingVertical: '6@vs', gap: '8@s' },
  chip: {
    paddingHorizontal: '14@s',
    paddingVertical: '7@vs',
    borderRadius: '18@ms',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { fontSize: '13@ms', color: colors.text },
  labelActive: { color: '#fff', fontWeight: '600' },
});
