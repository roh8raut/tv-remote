// Settings tab: device name, bridge address, connection tips and about.

import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { defaultBridgeUrl, loadBridgeUrl, normalizeBridgeUrl, saveBridgeUrl } from '@/lib/bridge';
import { loadDeviceName, saveDeviceName } from '@/lib/prefs';
import { getStatus, type Status } from '@/lib/remote';
import { Colors, Layout, Radius } from '@/theme';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

const STATUS_TEXT: Record<Status, string> = {
  connected: 'Connected',
  connecting: 'Connecting',
  disconnected: 'Offline',
  unauthorized: 'Authorize',
};

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  const [value, setValue] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [deviceName, setDeviceName] = useState('');
  const [loadedDeviceName, setLoadedDeviceName] = useState('');
  const [deviceSaved, setDeviceSaved] = useState(false);

  const [status, setStatus] = useState<Status>('connecting');

  const detected = defaultBridgeUrl();

  const refreshStatus = useCallback(async () => {
    const url = await loadBridgeUrl();
    if (!url) {
      setStatus('disconnected');
      return;
    }
    const next = await getStatus(url).catch(() => 'disconnected' as Status);
    setStatus(next);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setSaved(false);
      setDeviceSaved(false);
      loadBridgeUrl().then((url) => {
        if (cancelled) return;
        setValue(url ?? '');
        setLoaded(true);
      });
      loadDeviceName().then((name) => {
        if (cancelled) return;
        setDeviceName(name);
        setLoadedDeviceName(name);
      });
      void refreshStatus();
      return () => {
        cancelled = true;
      };
    }, [refreshStatus]),
  );

  const saveBridge = async () => {
    Keyboard.dismiss();
    setError(null);
    try {
      const normalized = await saveBridgeUrl(value);
      setValue(normalized);
      setSaved(true);
      void refreshStatus();
    } catch (e) {
      setSaved(false);
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  const saveDevice = async () => {
    Keyboard.dismiss();
    const next = await saveDeviceName(deviceName);
    setDeviceName(next);
    setLoadedDeviceName(next);
    setDeviceSaved(next !== loadedDeviceName || deviceName.trim() !== next);
  };

  const preview = normalizeBridgeUrl(value);
  const normalizedChanged = preview !== null && preview !== value.trim();
  const statusColor =
    status === 'connected'
      ? Colors.success
      : status === 'connecting'
        ? Colors.textMuted
        : Colors.danger;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: 12 + insets.top, paddingBottom: 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Bridge, device and app info</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>DEVICE NAME</Text>
          <TextInput
            value={deviceName}
            onChangeText={(next) => {
              setDeviceName(next);
              setDeviceSaved(false);
            }}
            onBlur={() => void saveDevice()}
            onSubmitEditing={() => void saveDevice()}
            placeholder="Living Room Monitor"
            placeholderTextColor={Colors.textFaint}
            maxLength={32}
            returnKeyType="done"
            selectionColor={Colors.accent}
            style={styles.input}
            accessibilityLabel="Device name"
          />
          <View style={styles.feedbackRow}>
            <Text style={styles.hint}>Shown under the title on the Remote tab.</Text>
            {deviceSaved && <Text style={styles.saved}>Saved ✓</Text>}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>BRIDGE ADDRESS</Text>
          {loaded ? (
            <TextInput
              value={value}
              onChangeText={(next) => {
                setValue(next);
                setError(null);
                setSaved(false);
              }}
              placeholder="http://192.168.1.42:3000"
              placeholderTextColor={Colors.textFaint}
              keyboardType="url"
              textContentType="URL"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => void saveBridge()}
              selectionColor={Colors.accent}
              style={styles.input}
              accessibilityLabel="Bridge address"
            />
          ) : (
            <View style={[styles.input, styles.inputPlaceholder]} />
          )}

          {normalizedChanged && !error && (
            <Text style={styles.preview}>Will be saved as {preview}</Text>
          )}
          {error && (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          )}

          {detected && (
            <View style={styles.detectedRow}>
              <Text style={styles.hint}>
                Detected from Expo: <Text style={styles.code}>{detected}</Text>
              </Text>
              {loaded && value !== detected && (
                <Pressable
                  onPress={() => {
                    setValue(detected);
                    setError(null);
                    setSaved(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Use detected bridge address"
                  hitSlop={8}>
                  <Text style={styles.link}>Use this</Text>
                </Pressable>
              )}
            </View>
          )}

          <Pressable
            onPress={() => void saveBridge()}
            disabled={!loaded}
            accessibilityRole="button"
            accessibilityLabel="Save bridge address"
            style={({ pressed }) => [
              styles.saveButton,
              pressed && styles.savePressed,
              !loaded && styles.disabled,
            ]}>
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
          {saved && <Text style={styles.saved}>Saved ✓</Text>}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>HOW TO CONNECT</Text>
          <Text style={styles.tip}>
            1. Start the bridge on your Mac from the repo root:{'\n'}
            <Text style={styles.code}>M5_IP=192.168.1.42 npm start</Text>
          </Text>
          <Text style={styles.tip}>
            2. Find your Mac&apos;s Wi-Fi address:{'\n'}
            <Text style={styles.code}>ipconfig getifaddr en0</Text>
          </Text>
          <Text style={styles.tip}>
            3. Use port 3000, or whichever port your bridge runs on (e.g.{' '}
            <Text style={styles.code}>PORT=3100</Text>), like{' '}
            <Text style={styles.code}>http://192.168.1.42:3100</Text>. Both devices must be on the
            same Wi-Fi.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>ABOUT</Text>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Version</Text>
            <Text style={styles.aboutValue}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Bridge status</Text>
            <View style={styles.statusWrap}>
              <Text style={[styles.aboutValue, { color: statusColor }]}>
                {STATUS_TEXT[status]}
              </Text>
              <Pressable
                onPress={() => void refreshStatus()}
                accessibilityRole="button"
                accessibilityLabel="Refresh bridge status"
                hitSlop={8}
                style={({ pressed }) => pressed && styles.pressedText}>
                <Text style={styles.link}>Refresh</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    flex: 1,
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
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: Colors.textMuted,
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceHigh,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Colors.text,
  },
  inputPlaceholder: {
    opacity: 0.6,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  preview: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  error: {
    fontSize: 13,
    color: Colors.danger,
  },
  detectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  hint: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textMuted,
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.accent,
  },
  pressedText: {
    opacity: 0.6,
  },
  saveButton: {
    height: 52,
    borderRadius: Radius.button,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savePressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.4,
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  saved: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
  },
  tip: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.text,
  },
  code: {
    fontFamily: MONO,
    fontSize: 12,
    color: Colors.accent,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  aboutKey: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  aboutValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  statusWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
