// Port of the <Card> button in web/src/App.tsx: an icon over a label,
// pressed state = lighter surface + slight scale, disabled = 40% opacity.

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius } from '@/theme';

type Props = {
  onPress: () => void;
  icon: ReactNode;
  label: string;
  accessibilityLabel: string;
  disabled: boolean;
  tint?: string;
  style?: StyleProp<ViewStyle>;
};

export function Card({ onPress, icon, label, accessibilityLabel, disabled, tint, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.card,
        style,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon}
      <Text style={[styles.label, tint ? { color: tint } : null]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 82,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
  },
  pressed: {
    backgroundColor: Colors.surfacePress,
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
});
