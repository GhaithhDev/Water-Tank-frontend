/**
 * An icon that points "forward" or "back" in reading order. Arrows and
 * chevrons are mirrored in right-to-left layouts so "back" points right in
 * Arabic. Non-directional icons should use Ionicons directly.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { I18nManager, StyleSheet } from 'react-native';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface DirectionalIconProps {
  name: IoniconName;
  size: number;
  color: string;
}

export function DirectionalIcon({ name, size, color }: DirectionalIconProps) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={color}
      style={I18nManager.isRTL ? styles.mirrored : undefined}
    />
  );
}

const styles = StyleSheet.create({
  mirrored: { transform: [{ scaleX: -1 }] },
});
