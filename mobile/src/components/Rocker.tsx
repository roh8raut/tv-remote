// Split rocker card: two stacked press targets sharing one rounded surface,
// with a small glyph in the divider between them.

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius } from '@/theme';

export type RockerHalf = {
  label: string;
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
};

type Props = {
  top: RockerHalf;
  bottom: RockerHalf;
  centerIcon: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Rocker({ top, bottom, centerIcon, disabled = false, style }: Props) {
  return (
    <View style={[styles.card, disabled && styles.disabled, style]}>
      <Pressable
        onPress={top.onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={top.accessibilityLabel}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [styles.half, pressed && !disabled && styles.halfPressed]}>
        {top.icon}
        <Text style={styles.label}>{top.label}</Text>
      </Pressable>

      <View style={styles.center}>{centerIcon}</View>

      <Pressable
        onPress={bottom.onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={bottom.accessibilityLabel}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [styles.half, pressed && !disabled && styles.halfPressed]}>
        {bottom.icon}
        <Text style={styles.label}>{bottom.label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 120,
    borderRadius: Radius.button,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  disabled: {
    opacity: 0.4,
  },
  half: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  halfPressed: {
    backgroundColor: Colors.surfacePress,
  },
  center: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: Colors.text,
  },
});
