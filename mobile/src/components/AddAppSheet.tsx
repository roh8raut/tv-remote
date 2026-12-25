// Bottom sheet listing apps hidden from Quick Launch so they can be re-added.

import { LinearGradient } from 'expo-linear-gradient';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRANDS } from '@/components/brandIcons';
import type { AppShortcut } from '@/lib/remote';
import { Colors, Radius } from '@/theme';

type Props = {
  visible: boolean;
  apps: AppShortcut[];
  onAdd: (id: string) => void;
  onClose: () => void;
};

function MiniBrand({ id, name }: { id: string; name: string }) {
  const brand = BRANDS[id];
  if (!brand) {
    return (
      <View style={[styles.mini, styles.miniFallback]}>
        <Text style={styles.miniLetter}>{name.slice(0, 1).toUpperCase()}</Text>
      </View>
    );
  }
  return (
    <LinearGradient
      colors={brand.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.mini}>
      <View style={styles.miniLogo}>{brand.icon}</View>
    </LinearGradient>
  );
}

export function AddAppSheet({ visible, apps, onAdd, onClose }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close Add App"
        />
        <View style={[styles.sheet, { paddingBottom: 20 + insets.bottom }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add App</Text>
          <Text style={styles.subtitle}>Apps hidden from Quick Launch</Text>

          {apps.length === 0 ? (
            <Text style={styles.empty}>All installed apps are already shown.</Text>
          ) : (
            <View style={styles.list}>
              {apps.map((app) => (
                <Pressable
                  key={app.id}
                  onPress={() => onAdd(app.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${app.name}`}
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
                  <MiniBrand id={app.id} name={app.name} />
                  <Text style={styles.rowName}>{app.name}</Text>
                  <View style={styles.plus}>
                    <Text style={styles.plusText}>+</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Done"
            style={({ pressed }) => [styles.done, pressed && styles.donePressed]}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: Colors.bgElev,
    borderTopLeftRadius: Radius.card,
    borderTopRightRadius: Radius.card,
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.surfacePress,
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
    marginTop: 4,
    marginBottom: 14,
  },
  empty: {
    fontSize: 14,
    color: Colors.textMuted,
    paddingVertical: 18,
  },
  list: {
    gap: 8,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.button,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rowPressed: {
    backgroundColor: Colors.surfacePress,
  },
  mini: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  miniFallback: {
    backgroundColor: Colors.surfaceHigh,
  },
  miniLetter: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  miniLogo: {
    transform: [{ scale: 0.42 }],
  },
  rowName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  plus: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    lineHeight: 20,
  },
  done: {
    height: 48,
    borderRadius: Radius.button,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donePressed: {
    backgroundColor: Colors.surfacePress,
  },
  doneText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
});
