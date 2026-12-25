// Flat quick-launch tile. Known brands get their gradient and logo; unknown
// ids fall back to a neutral tile showing the app's name. In edit mode a
// minus badge appears and tapping the tile hides the app.

import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { BRANDS } from '@/components/brandIcons';
import { Colors, Radius } from '@/theme';

type Props = {
  id: string;
  name: string;
  onPress: () => void;
  disabled: boolean;
  editing?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppTile({ id, name, onPress, disabled, editing = false, style }: Props) {
  const brand = BRANDS[id];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={editing ? `Hide ${name}` : `Open ${name}`}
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
        </LinearGradient>
      ) : (
        <Text style={styles.fallback} numberOfLines={1}>
          {name}
        </Text>
      )}

      {editing && (
        <View style={styles.badge} pointerEvents="none">
          <View style={styles.minus} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 68,
    borderRadius: Radius.tile,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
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
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.4,
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: Colors.text,
    paddingHorizontal: 8,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.bg,
  },
  minus: {
    width: 9,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#fff',
  },
});
