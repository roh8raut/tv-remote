// Settings tab: device name, TV connection (direct in the standalone app,
// Mac bridge in Expo Go dev), connection tips and about.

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
import {
  STATUS_TEXT,
  getStatus,
  pairAgain,
  refreshStatus,
  subscribeStatus,
  transportMode,
  tvConfig,
  type Status,
} from '@/lib/remote';
import { normalizeTvAddress } from '@/lib/samsung';
import { Colors, Layout, Radius } from '@/theme';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const direct = transportMode === 'direct';

  const [value, setValue] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [deviceName, setDeviceName] = useState('');
  const [loadedDeviceName, setLoadedDeviceName] = useState('');
  const [deviceSaved, setDeviceSaved] = useState(false);

  const [status, setStatus] = useState<Status>('connecting');

  const detected = direct ? tvConfig.defaultTvIp() : defaultBridgeUrl();

  const refresh = useCallback(async () => {
    const next = await refreshStatus().catch(() => 'disconnected' as Status);
    setStatus(next);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const unsubscribe = subscribeStatus((next) => {
        if (!cancelled) setStatus(next);
      });
      setSaved(false);
      setDeviceSaved(false);
      (direct ? tvConfig.loadTvIp() : loadBridgeUrl()).then((url) => {
        if (cancelled) return;
        setValue(url ?? '');
        setLoaded(true);
      });
      loadDeviceName().then((name) => {
        if (cancelled) return;
        setDeviceName(name);
        setLoadedDeviceName(name);
      });
      getStatus()
        .then((next) => {
          if (!cancelled) setStatus(next);
        })
        .catch(() => {});
      return () => {
        cancelled = true;
        unsubscribe();
      };
    }, [direct]),
  );

  const saveAddress = async () => {
    Keyboard.dismiss();
    setError(null);
    try {
      const normalized = direct
        ? await tvConfig.saveTvIp(value)
        : await saveBridgeUrl(value);
      setValue(normalized);
      setSaved(true);
      const next = await getStatus().catch(() => 'disconnected' as Status);
      setStatus(next);
    } catch (e) {
      setSaved(false);
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  const handlePairAgain = async () => {
    setError(null);
    const next = await pairAgain().catch(() => 'disconnected' as Status);
    setStatus(next);
  };

  const saveDevice = async () => {
    Keyboard.dismiss();
    const next = await saveDeviceName(deviceName);
    setDeviceName(next);
    setLoadedDeviceName(next);
    setDeviceSaved(next !== loadedDeviceName || deviceName.trim() !== next);
  };

  const preview = direct ? normalizeTvAddress(value) : normalizeBridgeUrl(value);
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
          <Text style={styles.subtitle}>
            {direct ? 'TV, device and app info' : 'Bridge, device and app info'}
          </Text>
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
          <Text style={styles.label}>{direct ? 'TV ADDRESS' : 'BRIDGE ADDRESS'}</Text>
          {loaded ? (
            <TextInput
              value={value}
              onChangeText={(next) => {
                setValue(next);
                setError(null);
                setSaved(false);
              }}
              placeholder={direct ? '192.168.29.176' : 'http://192.168.1.42:3000'}
              placeholderTextColor={Colors.textFaint}
              keyboardType="url"
              textContentType="URL"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => void saveAddress()}
              selectionColor={Colors.accent}
              style={styles.input}
              accessibilityLabel={direct ? 'TV address' : 'Bridge address'}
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

          {direct ? (
            <Text style={styles.hint}>
              On the TV: Settings → General → Network → Network Status → IP Settings.
            </Text>
          ) : (
            detected && (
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
            )
          )}

          <Pressable
            onPress={() => void saveAddress()}
            disabled={!loaded}
            accessibilityRole="button"
            accessibilityLabel={direct ? 'Save TV address' : 'Save bridge address'}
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
          {direct ? (
            <>
              <Text style={styles.tip}>
                1. Keep the iPhone and the TV on the same Wi-Fi. No Mac or bridge needed.
              </Text>
              <Text style={styles.tip}>
                2. First time only: the TV shows an Allow prompt for “M5 Remote”. Accept it
                with the TV remote.
              </Text>
              <Text style={styles.tip}>
                3. If pairing was denied or the TV forgot this phone, tap “Pair again” below
                and accept the prompt again.
              </Text>
            </>
          ) : (
            <>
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
                <Text style={styles.code}>http://192.168.1.42:3100</Text>. Both devices must be on
                the same Wi-Fi.
              </Text>
              <Text style={styles.hint}>
                Expo Go dev uses the Mac bridge; the standalone .ipa talks straight to the TV.
              </Text>
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>ABOUT</Text>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Version</Text>
            <Text style={styles.aboutValue}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>{direct ? 'TV status' : 'Bridge status'}</Text>
            <View style={styles.statusWrap}>
              <Text style={[styles.aboutValue, { color: statusColor }]}>
                {STATUS_TEXT[status]}
              </Text>
              {direct && (
                <Pressable
                  onPress={() => void handlePairAgain()}
                  accessibilityRole="button"
                  accessibilityLabel="Pair with the TV again"
                  hitSlop={8}
                  style={({ pressed }) => pressed && styles.pressedText}>
                  <Text style={styles.link}>Pair again</Text>
                </Pressable>
              )}
              <Pressable
                onPress={() => void refresh()}
                accessibilityRole="button"
                accessibilityLabel="Refresh connection status"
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
