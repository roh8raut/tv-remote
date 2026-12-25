// Remote screen — port of web/src/App.tsx.
// Differences from the PWA:
//  - calls take the bridge base URL (see src/lib/bridge.ts)
//  - navigator.vibrate -> expo-haptics
//  - CSS grids -> flex rows, CSS -> StyleSheet

import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTile } from '@/components/AppTile';
import { Card } from '@/components/Card';
import {
  BackIcon,
  FastForwardIcon,
  HomeIcon,
  MenuIcon,
  MuteIcon,
  PauseIcon,
  PcIcon,
  PlayIcon,
  PowerIcon,
  RewindIcon,
  SourceIcon,
  VolDownIcon,
  VolUpIcon,
} from '@/components/icons';
import { RemoteHeader } from '@/components/RemoteHeader';
import { Touchpad } from '@/components/Touchpad';
import { loadBridgeUrl } from '@/lib/bridge';
import {
  getApps,
  getStatus,
  launch,
  press,
  type Action,
  type AppShortcut,
  type Status,
} from '@/lib/remote';
import { Colors, Layout } from '@/theme';

function errorText(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : fallback;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

function tapFeedback() {
  // Same idea as navigator.vibrate(10) in the PWA.
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export default function RemoteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [apps, setApps] = useState<AppShortcut[]>([]);

  // Check status on demand, not on a timer. Called when the screen gains
  // focus (including first load and coming back from Settings), whenever the
  // user taps the status pill, and whenever a command fails.
  // Resolves to the bridge URL that was used, or null if none is configured.
  const refresh = useCallback(async (): Promise<string | null> => {
    const url = await loadBridgeUrl();
    setBaseUrl(url);
    if (!url) {
      setStatus('disconnected');
      return null;
    }
    const s = await getStatus(url).catch(() => 'disconnected' as Status);
    setStatus(s);
    return url;
  }, []);

  // On focus: fetch the initial status reading and the app shortcuts, so a
  // bridge restart or a changed address is picked up automatically.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      refresh().then(async (url) => {
        const list = url ? await getApps(url).catch(() => [] as AppShortcut[]) : [];
        if (!cancelled) setApps(list);
      });
      return () => {
        cancelled = true;
      };
    }, [refresh]),
  );

  const send = useCallback(
    async (action: Action) => {
      if (!baseUrl) {
        setError('Set the bridge address first');
        return;
      }
      setError(null);
      try {
        await press(baseUrl, action);
        tapFeedback();
      } catch (e) {
        setError(errorText(e, 'failed'));
        refresh(); // a failed press usually means we dropped — resync the pill
      }
    },
    [baseUrl, refresh],
  );

  const open = useCallback(
    async (id: string) => {
      if (!baseUrl) {
        setError('Set the bridge address first');
        return;
      }
      setError(null);
      try {
        await launch(baseUrl, id);
        tapFeedback();
      } catch (e) {
        setError(errorText(e, 'launch failed'));
        refresh();
      }
    },
    [baseUrl, refresh],
  );

  const disabled = status !== 'connected';

  return (
    <View style={styles.screen}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(139, 92, 246, 0.18)', 'rgba(139, 92, 246, 0)']}
        style={styles.glowTop}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(110, 231, 255, 0)', 'rgba(110, 231, 255, 0.1)']}
        style={styles.glowBottom}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.remote,
          { paddingTop: 18 + insets.top, paddingBottom: 24 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}>
        <RemoteHeader
          status={status}
          onRefresh={() => void refresh()}
          onSettings={() => router.push('/settings')}
        />

        {!baseUrl && (
          <Text style={styles.notice}>
            No bridge address found. Tap the sliders button to enter your Mac&apos;s address.
          </Text>
        )}

        <View style={styles.row}>
          <Card
            onPress={() => send('power')}
            icon={<PowerIcon color={Colors.danger} />}
            label="Power"
            accessibilityLabel="Power"
            disabled={disabled}
            tint={Colors.danger}
          />
          <Card
            onPress={() => send('home')}
            icon={<HomeIcon />}
            label="Home"
            accessibilityLabel="Home"
            disabled={disabled}
          />
          <Card
            onPress={() => send('back')}
            icon={<BackIcon />}
            label="Back"
            accessibilityLabel="Back"
            disabled={disabled}
          />
        </View>

        {apps.length > 0 && (
          <View style={styles.apps} accessibilityLabel="App shortcuts">
            {chunk(apps, 2).map((pair, i) => (
              <View key={i} style={styles.row}>
                {pair.map((app) => (
                  <AppTile
                    key={app.id}
                    id={app.id}
                    name={app.name}
                    onPress={() => open(app.id)}
                    disabled={disabled}
                  />
                ))}
                {pair.length === 1 && <View style={styles.spacer} />}
              </View>
            ))}
          </View>
        )}

        <View style={styles.row}>
          <Card
            onPress={() => send('source')}
            icon={<SourceIcon />}
            label="Source"
            accessibilityLabel="Source"
            disabled={disabled}
          />
          <Card
            onPress={() => send('menu')}
            icon={<MenuIcon />}
            label="Menu"
            accessibilityLabel="Menu"
            disabled={disabled}
          />
        </View>

        <Touchpad send={send} disabled={disabled} />

        <View style={styles.row}>
          <Card
            onPress={() => send('pc')}
            icon={<PcIcon color={Colors.accent2} />}
            label="PC"
            accessibilityLabel="Switch to PC"
            disabled={disabled}
            tint={Colors.accent2}
          />
          <Card
            onPress={() => send('volumeDown')}
            icon={<VolDownIcon />}
            label="Vol −"
            accessibilityLabel="Volume down"
            disabled={disabled}
          />
          <Card
            onPress={() => send('volumeUp')}
            icon={<VolUpIcon />}
            label="Vol +"
            accessibilityLabel="Volume up"
            disabled={disabled}
          />
        </View>

        <View style={styles.row}>
          <Card
            onPress={() => send('rewind')}
            icon={<RewindIcon />}
            label="Rewind"
            accessibilityLabel="Rewind"
            disabled={disabled}
          />
          <Card
            onPress={() => send('play')}
            icon={<PlayIcon />}
            label="Play"
            accessibilityLabel="Play"
            disabled={disabled}
          />
          <Card
            onPress={() => send('pause')}
            icon={<PauseIcon />}
            label="Pause"
            accessibilityLabel="Pause"
            disabled={disabled}
          />
        </View>

        <View style={styles.row}>
          <Card
            onPress={() => send('mute')}
            icon={<MuteIcon />}
            label="Mute"
            accessibilityLabel="Mute"
            disabled={disabled}
          />
          <Card
            onPress={() => send('fastForward')}
            icon={<FastForwardIcon />}
            label="Forward"
            accessibilityLabel="Fast forward"
            disabled={disabled}
          />
        </View>

        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  glowTop: {
    position: 'absolute',
    top: -100,
    left: -40,
    right: -40,
    height: 380,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -140,
    left: -60,
    right: -60,
    height: 380,
  },
  scroll: {
    flex: 1,
  },
  remote: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: Layout.padH,
    gap: Layout.gap,
  },
  row: {
    flexDirection: 'row',
    gap: Layout.gridGap,
  },
  apps: {
    gap: Layout.gridGap,
  },
  spacer: {
    flex: 1,
  },
  notice: {
    color: Colors.muted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  error: {
    color: Colors.danger,
    textAlign: 'center',
    fontSize: 14,
  },
});
