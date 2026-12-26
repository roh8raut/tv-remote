// Circular D-pad: four press zones (up / right / down / left) clipped to a
// circle, with a round button in the centre (used for "switch to PC").

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChevronDownIcon, ChevronUpIcon } from '@/components/icons';
import { Colors } from '@/theme';

export const DPAD_SIZE = 200;
const SIZE = DPAD_SIZE;
const THIRD = SIZE / 3;
const CENTER = 80;

type Props = {
  onUp: () => void;
  onRight: () => void;
  onDown: () => void;
  onLeft: () => void;
  onCenter: () => void;
  centerIcon: ReactNode;
  centerLabel: string;
  centerAccessibilityLabel: string;
  disabled?: boolean;
};

export function Dpad({
  onUp,
  onRight,
  onDown,
  onLeft,
  onCenter,
  centerIcon,
  centerLabel,
  centerAccessibilityLabel,
  disabled = false,
}: Props) {
  const zone = (
    style: object,
    onPress: () => void,
    label: string,
    rotate: string | null,
    icon: ReactNode,
  ) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.zone, style, pressed && !disabled && styles.zonePressed]}>
      <View style={rotate ? { transform: [{ rotate }] } : undefined}>{icon}</View>
    </Pressable>
  );

  return (
    <View style={[styles.circle, disabled && styles.disabled]}>
      {zone({ top: 0, left: 0, right: 0, height: THIRD }, onUp, 'Navigate up', null, <ChevronUpIcon size={26} />)}
      {zone({ bottom: 0, left: 0, right: 0, height: THIRD }, onDown, 'Navigate down', null, <ChevronDownIcon size={26} />)}
      {zone({ top: THIRD, bottom: THIRD, left: 0, width: THIRD }, onLeft, 'Navigate left', '-90deg', <ChevronUpIcon size={26} />)}
      {zone({ top: THIRD, bottom: THIRD, right: 0, width: THIRD }, onRight, 'Navigate right', '90deg', <ChevronUpIcon size={26} />)}

      <Pressable
        onPress={onCenter}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={centerAccessibilityLabel}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [styles.center, pressed && !disabled && styles.centerPressed]}>
        {centerIcon}
        <Text style={styles.centerLabel}>{centerLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  disabled: {
    opacity: 0.4,
  },
  zone: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zonePressed: {
    backgroundColor: Colors.surfacePress,
  },
  center: {
    position: 'absolute',
    top: (SIZE - CENTER) / 2,
    left: (SIZE - CENTER) / 2,
    width: CENTER,
    height: CENTER,
    borderRadius: CENTER / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  centerPressed: {
    backgroundColor: Colors.surfacePress,
    transform: [{ scale: 0.97 }],
  },
  centerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
});
