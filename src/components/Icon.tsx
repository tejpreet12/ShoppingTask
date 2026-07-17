import React from 'react';
import { moderateScale } from 'react-native-size-matters';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../theme/colors';

/** Ionicons names used across the app — keeps call-sites typo-safe. */
export type IconName =
  | 'storefront-outline'
  | 'cart'
  | 'cart-outline'
  | 'heart'
  | 'heart-outline'
  | 'trash-outline';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
}

/**
 * Thin wrapper over Ionicons so the rest of the app imports a single component
 * and the icon family can be swapped in one place.
 */
export default function Icon({ name, size = 22, color = colors.text }: Props) {
  return <Ionicons name={name} size={moderateScale(size)} color={color} />;
}
