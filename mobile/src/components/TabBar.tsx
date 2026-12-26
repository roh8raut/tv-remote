// Custom bottom tab bar: Remote · Trackpad · Settings.

import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  GearIcon,
  KeyboardIcon,
  RemoteIcon,
  TrackpadIcon,
  type IconProps,
} from '@/components/icons';
import { Colors } from '@/theme';

type TabMeta = {
  label: string;
  Icon: (props: IconProps) => React.JSX.Element;
};

const TABS: Record<string, TabMeta> = {
  index: { label: 'Remote', Icon: RemoteIcon },
  trackpad: { label: 'Trackpad', Icon: TrackpadIcon },
  keyboard: { label: 'Keyboard', Icon: KeyboardIcon },
  settings: { label: 'Settings', Icon: GearIcon },
};

export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const bottom = Math.max(insets.bottom, 10);

  return (
    <View style={[styles.bar, { paddingBottom: bottom }]}>
      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const color = focused ? Colors.accent : Colors.textMuted;

        return (
          <Pressable
            key={route.key}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            accessibilityRole="button"
            accessibilityLabel={meta.label}
            accessibilityState={{ selected: focused }}
            style={styles.item}>
            <meta.Icon size={22} color={color} />
            <Text style={[styles.label, { color }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(16,18,22,0.94)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingTop: 8,
  },
  item: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
