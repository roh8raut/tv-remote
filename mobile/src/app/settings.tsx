// Bridge settings — the one screen the PWA never needed. React Native has no
// same-origin, so the app has to be told where the bridge lives. The value is
// persisted in AsyncStorage; leaving it blank falls back to the address
// derived from the Expo dev server (see src/lib/bridge.ts).

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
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

import { BackIcon } from '@/components/icons';
import { defaultBridgeUrl, loadBridgeUrl, normalizeBridgeUrl, saveBridgeUrl } from '@/lib/bridge';
import { Colors, Layout, Radius } from '@/theme';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [value, setValue] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detected = defaultBridgeUrl();

  useEffect(() => {
    let cancelled = false;
    loadBridgeUrl().then((url) => {
      if (cancelled) return;
      setValue(url ?? '');
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const save = async () => {
    setError(null);
    try {
      await saveBridgeUrl(value);
      goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  const preview = normalizeBridgeUrl(value);
  const normalizedChanged = preview !== null && preview !== value.trim();

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: 12 + insets.top, paddingBottom: 24 + insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <BackIcon size={20} />
          </Pressable>
          <Text style={styles.heading}>Bridge settings</Text>
        </View>

        <Text style={styles.label}>BRIDGE ADDRESS</Text>
        {loaded ? (
          <TextInput
            value={value}
            onChangeText={(next) => {
              setValue(next);
              setError(null);
            }}
            placeholder="http://192.168.1.42:3000"
            placeholderTextColor={Colors.muted}
            keyboardType="url"
            textContentType="URL"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={save}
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
                }}
                accessibilityRole="button"
                hitSlop={8}>
                <Text style={styles.link}>Use this</Text>
              </Pressable>
            )}
          </View>
        )}

        <Pressable
          onPress={save}
          disabled={!loaded}
          accessibilityRole="button"
          accessibilityLabel="Save bridge address"
          style={({ pressed }) => [styles.saveWrap, pressed && styles.pressed, !loaded && styles.disabled]}>
          <LinearGradient
            colors={[Colors.accent, '#5b7cfa']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.save}>
            <Text style={styles.saveText}>Save</Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.tips}>
          <Text style={styles.tipsTitle}>HOW TO CONNECT</Text>
          <Text style={styles.tip}>
            1. Start the bridge on your Mac from the repo root:{'\n'}
            <Text style={styles.code}>M5_IP=192.168.1.42 npm start</Text>
          </Text>
          <Text style={styles.tip}>
            2. Find your Mac&apos;s Wi-Fi address:{'\n'}
            <Text style={styles.code}>ipconfig getifaddr en0</Text>
          </Text>
          <Text style={styles.tip}>
            3. Use port 3000, e.g. <Text style={styles.code}>http://192.168.1.42:3000</Text>. Both
            devices must be on the same Wi-Fi.
          </Text>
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
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  label: {
    fontSize: 10,
    letterSpacing: 1.6,
    fontWeight: '700',
    color: Colors.muted,
  },
  input: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.hairline,
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.text,
  },
  inputPlaceholder: {
    opacity: 0.6,
  },
  preview: {
    fontSize: 12,
    color: Colors.muted,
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
    color: Colors.muted,
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.accent2,
  },
  saveWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 4,
    shadowColor: Colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.4,
  },
  save: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  tips: {
    marginTop: 12,
    padding: 16,
    gap: 10,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.surface,
  },
  tipsTitle: {
    fontSize: 10,
    letterSpacing: 1.6,
    fontWeight: '700',
    color: Colors.muted,
  },
  tip: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.text,
  },
  code: {
    fontFamily: MONO,
    fontSize: 12,
    color: Colors.accent2,
  },
});
