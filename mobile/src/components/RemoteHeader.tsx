// Remote screen header: title, device name + tappable status row, gear button.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChevronDownIcon, GearIcon } from '@/components/icons';
import type { Status } from '@/lib/remote';
import { Colors } from '@/theme';

const STATUS_TEXT: Record<Status, string> = {
  connected: 'Connected',
  connecting: 'Connecting',
  disconnected: 'Offline',
  unauthorized: 'Authorize',
};

type Props = {
  deviceName: string;
  status: Status;
  onRefresh: () => void;
  onSettings: () => void;
};

export function RemoteHeader({ deviceName, status, onRefresh, onSettings }: Props) {
  const online = status === 'connected';
  const text = STATUS_TEXT[status];
  const statusColor = online
    ? Colors.success
    : status === 'connecting'
      ? Colors.textMuted
      : Colors.danger;

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        <Text style={styles.title}>Smart Monitor Remote</Text>
        <Pressable
          onPress={onRefresh}
          accessibilityRole="button"
          accessibilityLabel={`${deviceName}. Status: ${text}. Tap to refresh.`}
          hitSlop={8}
          style={({ pressed }) => [styles.subtitleRow, pressed && styles.pressed]}>
          <Text style={styles.device} numberOfLines={1}>
            {deviceName}
          </Text>
          <Text style={styles.sep}>•</Text>
          <View style={[styles.dot, { backgroundColor: statusColor }]} />
          <Text style={[styles.status, { color: statusColor }]}>{text}</Text>
          <ChevronDownIcon size={14} color={Colors.textMuted} />
        </Pressable>
      </View>

      <Pressable
        onPress={onSettings}
        accessibilityRole="button"
        accessibilityLabel="Settings"
        hitSlop={8}
        style={({ pressed }) => [styles.gear, pressed && styles.pressed]}>
        <GearIcon size={24} color={Colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 4,
    paddingBottom: 2,
  },
  left: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 25,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  device: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
    flexShrink: 1,
  },
  sep: {
    fontSize: 13,
    color: Colors.textFaint,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  status: {
    fontSize: 13,
    fontWeight: '600',
  },
  gear: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
