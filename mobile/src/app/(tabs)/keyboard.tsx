// Keyboard: an A–Z grid matching YouTube TV's on-screen keyboard. Tapping a
// letter makes the bridge move the TV's highlight there and press OK, so you
// never steer with the arrows. See server/keyboard.mjs for the assumptions.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { loadBridgeUrl } from '@/lib/bridge';
import { impactHaptic } from '@/lib/haptics';
import { tapKeyboardKey } from '@/lib/remote';
import { Colors, Layout, Radius } from '@/theme';

const ROWS = ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', "VWXYZ-'"];

export default function KeyboardScreen() {
  const insets = useSafeAreaInsets();
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBridgeUrl().then(setBaseUrl);
    }, []),
  );

  const tap = useCallback(
    async (key: string, preview: (t: string) => string) => {
      if (!baseUrl) {
        setError('Set the bridge address first');
        return;
      }
      try {
        await tapKeyboardKey(baseUrl, key);
        setError(null);
        setTyped(preview);
        impactHaptic();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'failed');
      }
    },
    [baseUrl],
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: 12 + insets.top, paddingBottom: 24 }]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Keyboard</Text>
        <Text style={styles.subtitle}>Open YouTube search on the TV, then tap letters here</Text>
      </View>

      <View style={styles.preview} accessibilityLabel={`Typed so far: ${typed || 'nothing'}`}>
        <Text style={styles.previewText}>{typed || 'Nothing typed yet'}</Text>
      </View>

      <View style={styles.card}>
        {ROWS.map((row) => (
          <View key={row} style={styles.row}>
            {row.split('').map((ch) => (
              <Key key={ch} label={ch} onPress={() => void tap(ch, (t) => t + ch.toLowerCase())} />
            ))}
          </View>
        ))}
        <View style={styles.row}>
          <Key label="Space" wide onPress={() => void tap('space', (t) => t + ' ')} />
          <Key label="⌫" wide onPress={() => void tap('backspace', (t) => t.slice(0, -1))} />
        </View>
        <View style={styles.row}>
          <Key label="Clear" wide onPress={() => void tap('clear', () => '')} />
          <Key label="Search" wide accent onPress={() => void tap('search', (t) => t)} />
        </View>
      </View>

      <Pressable
        onPress={() => void tap('reset', (t) => t)}
        accessibilityRole="button"
        accessibilityLabel="Re-sync highlight to A"
        style={({ pressed }) => [styles.reset, pressed && styles.resetPressed]}>
        <Text style={styles.resetText}>Highlight out of sync? Reset to A</Text>
      </Pressable>

      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </ScrollView>
  );
}

function Key({
  label,
  onPress,
  wide = false,
  accent = false,
}: {
  label: string;
  onPress: () => void;
  wide?: boolean;
  accent?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.key,
        wide && styles.keyWide,
        accent && styles.keyAccent,
        pressed && styles.keyPressed,
      ]}>
      <Text style={[styles.keyText, accent && styles.keyTextAccent]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: Layout.padH,
    gap: Layout.gap,
  },
  header: {
    gap: 4,
    paddingTop: 4,
    paddingBottom: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 25,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  preview: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  previewText: {
    fontSize: 17,
    color: Colors.text,
  },
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  key: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyWide: {
    flex: 1,
  },
  keyAccent: {
    backgroundColor: Colors.accent,
  },
  keyPressed: {
    backgroundColor: Colors.surfacePress,
  },
  keyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  keyTextAccent: {
    color: '#fff',
  },
  reset: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  resetPressed: {
    opacity: 0.6,
  },
  resetText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  error: {
    color: Colors.danger,
    textAlign: 'center',
    fontSize: 14,
  },
});
