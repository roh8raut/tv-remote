// Port of <Header> in web/src/App.tsx, plus a settings button for the bridge
// address (the one thing the PWA never needed).

import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LogoIcon, SlidersIcon } from '@/components/icons';
import type { Status } from '@/lib/remote';
import { Colors, Radius } from '@/theme';

const STATUS_TEXT: Record<Status, string> = {
  connected: 'Online',
  connecting: 'Connecting',
  disconnected: 'Offline',
  unauthorized: 'Authorize',
};

type Props = {
  status: Status;
  onRefresh: () => void;
  onSettings: () => void;
};

export function RemoteHeader({ status, onRefresh, onSettings }: Props) {
  const online = status === 'connected';
  const text = STATUS_TEXT[status];

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <LinearGradient
          colors={[Colors.accent, '#5b7cfa']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logo}>
          <LogoIcon />
        </LinearGradient>
        <View>
          <Text style={styles.eyebrow}>LUMO REMOTE</Text>
          <Text style={styles.title}>TV Remote</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onRefresh}
          accessibilityRole="button"
          accessibilityLabel={`Status: ${text}. Tap to refresh.`}
          style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
          <View style={[styles.dot, online ? styles.dotOn : styles.dotOff]} />
          <Text style={[styles.pillText, { color: online ? Colors.online : Colors.danger }]}>
            {text}
          </Text>
        </Pressable>

        <Pressable
          onPress={onSettings}
          accessibilityRole="button"
          accessibilityLabel="Bridge settings"
          hitSlop={8}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
          <SlidersIcon size={18} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    paddingBottom: 6,
    paddingHorizontal: 2,
    gap: 8,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.accent,
    shadowOpacity: 0.45,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.6,
    color: Colors.muted,
    fontWeight: '700',
    lineHeight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 23,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface2,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotOn: {
    backgroundColor: Colors.onlineDot,
    shadowColor: Colors.onlineDot,
    shadowOpacity: 1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  dotOff: {
    backgroundColor: Colors.danger,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
});
