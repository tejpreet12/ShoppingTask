import React from 'react';
import { TextInput, View } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import { colors } from '../theme/colors';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChangeText, placeholder }: Props) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'Search products...'}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
    </View>
  );
}

const styles = ScaledSheet.create({
  container: { paddingHorizontal: '12@s', paddingVertical: '8@vs' },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: '10@ms',
    paddingHorizontal: '14@s',
    paddingVertical: '10@vs',
    fontSize: '15@ms',
    color: colors.text,
  },
});
