// Port of <AppTile> in web/src/App.tsx. Known brands get their gradient and
// logo; unknown ids fall back to a neutral tile showing the app's name.

import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { BRANDS } from '@/components/brandIcons';
import { Colors, Radius } from '@/theme';

type Props = {
  id: string;
  name: string;
  onPress: () => void;
  disabled: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppTile({ id, name, onPress, disabled, style }: Props) {
  const brand = BRANDS[id];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`Open ${name}`}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.tile,
        style,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {brand ? (
        <LinearGradient
          colors={brand.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fill}>
          <View style={styles.logo}>{brand.icon}</View>
          <Text style={[styles.name, { color: brand.fg }]} numberOfLines={1}>
            {name}
          </Text>
        </LinearGradient>
      ) : (
        <>
          <Text style={styles.fallbackCenter} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 96,
    borderRadius: Radius.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 11,
    shadowOffset: { width: 0, height: 8 },
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  disabled: {
    opacity: 0.45,
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    position: 'absolute',
    left: 16,
    bottom: 12,
    right: 16,
    fontSize: 10,
    letterSpacing: 1.4,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: Colors.text,
  },
  fallbackCenter: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
});
