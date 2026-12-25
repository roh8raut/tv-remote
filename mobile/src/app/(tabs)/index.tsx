// Remote screen — the main control surface (see docs/redesign-spec.md §5).

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddAppSheet } from '@/components/AddAppSheet';
import { AppTile } from '@/components/AppTile';
import {
  BackIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ChevronsUpDownIcon,
  HomeIcon,
  MenuIcon,
  MuteIcon,
  PauseIcon,
  PcIcon,
  PlayIcon,
  PowerIcon,
  SourceIcon,
  SpeakerIcon,
  VolDownIcon,
  VolUpIcon,
} from '@/components/icons';
import { QuickButton } from '@/components/QuickButton';
import { RemoteHeader } from '@/components/RemoteHeader';
import { Rocker } from '@/components/Rocker';
import { TouchpadCard } from '@/components/TouchpadCard';
import { loadBridgeUrl } from '@/lib/bridge';
import { impactHaptic, refreshHapticsPref, selectionHaptic } from '@/lib/haptics';
import {
  DEFAULT_DEVICE_NAME,
  DEFAULT_TRACKPAD_THRESHOLD,
  loadDeviceName,
  loadHiddenApps,
  loadTrackpadThreshold,
  saveHiddenApps,
} from '@/lib/prefs';
import {
  getApps,
  getStatus,
  launch,
  press,
  type Action,
  type AppShortcut,
  type Status,
} from '@/lib/remote';
import { Colors, Layout, Radius } from '@/theme';

type HapticKind = 'impact' | 'selection';

type GridCell = { kind: 'app'; app: AppShortcut } | { kind: 'add' };

function errorText(e: unknown, fallback: string): string {
  return e instanceof Error ? e.message : fallback;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export default function RemoteScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [apps, setApps] = useState<AppShortcut[]>([]);
  const [deviceName, setDeviceName] = useState(DEFAULT_DEVICE_NAME);
  const [threshold, setThreshold] = useState(DEFAULT_TRACKPAD_THRESHOLD);
  const [hiddenApps, setHiddenApps] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Check status on demand, not on a timer. Called when the screen gains
  // focus (including first load and coming back from another tab), whenever
  // the user taps the status row, and whenever a command fails.
  const refresh = useCallback(async (): Promise<string | null> => {
    const url = await loadBridgeUrl();
    setBaseUrl(url);
    setLoaded(true);
    if (!url) {
      setStatus('disconnected');
      return null;
    }
    const s = await getStatus(url).catch(() => 'disconnected' as Status);
    setStatus(s);
    return url;
  }, []);

  // On focus: fetch status, app shortcuts and local preferences so a bridge
  // restart, a changed address or a changed setting is picked up automatically.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      refresh().then(async (url) => {
        const list = url ? await getApps(url).catch(() => [] as AppShortcut[]) : [];
        if (!cancelled) setApps(list);
      });
      Promise.all([loadDeviceName(), loadTrackpadThreshold(), loadHiddenApps(), refreshHapticsPref()]).then(
        ([name, nextThreshold, hidden]) => {
          if (cancelled) return;
          setDeviceName(name);
          setThreshold(nextThreshold);
          setHiddenApps(hidden);
        },
      );
      return () => {
        cancelled = true;
      };
    }, [refresh]),
  );

  const send = useCallback(
    async (action: Action, haptic: HapticKind = 'impact'): Promise<boolean> => {
      if (!baseUrl) {
        setError('Set the bridge address first');
        return false;
      }
      setError(null);
      try {
        await press(baseUrl, action);
        if (haptic === 'selection') selectionHaptic();
        else impactHaptic();
        return true;
      } catch (e) {
        setError(errorText(e, 'failed'));
        refresh(); // a failed press usually means we dropped — resync the status
        return false;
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
        impactHaptic();
      } catch (e) {
        setError(errorText(e, 'launch failed'));
        refresh();
      }
    },
    [baseUrl, refresh],
  );

  const togglePlay = useCallback(async () => {
    const ok = await send(playing ? 'pause' : 'play');
    if (ok) setPlaying((p) => !p);
  }, [playing, send]);

  const hideApp = useCallback(
    (id: string) => {
      if (hiddenApps.includes(id)) return;
      const next = [...hiddenApps, id];
      setHiddenApps(next);
      saveHiddenApps(next).catch(() => {});
      impactHaptic();
    },
    [hiddenApps],
  );

  const addApp = useCallback(
    (id: string) => {
      const next = hiddenApps.filter((x) => x !== id);
      setHiddenApps(next);
      saveHiddenApps(next).catch(() => {});
      setSheetOpen(false);
      impactHaptic();
    },
    [hiddenApps],
  );

  const disabled = status !== 'connected';

  const visibleApps = apps.filter((a) => !hiddenApps.includes(a.id)).slice(0, 5);
  const hiddenList = apps.filter((a) => hiddenApps.includes(a.id));
  const cells: GridCell[] = [
    ...visibleApps.map((app): GridCell => ({ kind: 'app', app })),
    { kind: 'add' },
  ];
  const rows = chunk(cells, 3);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.remote,
          { paddingTop: 12 + insets.top, paddingBottom: 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <RemoteHeader
          deviceName={deviceName}
          status={status}
          onRefresh={() => void refresh()}
          onSettings={() => router.navigate('/settings')}
        />

        {loaded && !baseUrl && (
          <Pressable
            onPress={() => router.navigate('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Open settings to set the bridge address"
            style={({ pressed }) => [styles.notice, pressed && styles.noticePressed]}>
            <Text style={styles.noticeText}>
              Set your Mac&apos;s bridge address in Settings
            </Text>
          </Pressable>
        )}

        <View style={styles.row}>
          <QuickButton
            icon={<PowerIcon size={22} color={Colors.danger} />}
            onPress={() => void send('power')}
            disabled={disabled}
            accessibilityLabel="Power"
          />
          <QuickButton
            icon={<SourceIcon size={22} />}
            onPress={() => void send('source')}
            disabled={disabled}
            accessibilityLabel="Source"
          />
          <QuickButton
            icon={<MuteIcon size={22} />}
            onPress={() => void send('mute')}
            disabled={disabled}
            accessibilityLabel="Mute"
          />
          <QuickButton
            icon={<MenuIcon size={22} />}
            onPress={() => void send('menu')}
            disabled={disabled}
            accessibilityLabel="Menu"
          />
        </View>

        <TouchpadCard send={send} disabled={disabled} threshold={threshold} />

        <View style={styles.row}>
          <QuickButton
            icon={<BackIcon size={20} />}
            label="Back"
            onPress={() => void send('back')}
            disabled={disabled}
            accessibilityLabel="Back"
          />
          <QuickButton
            icon={<HomeIcon size={20} />}
            label="Home"
            onPress={() => void send('home')}
            disabled={disabled}
            accessibilityLabel="Home"
          />
          <QuickButton
            icon={playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
            label={playing ? 'Pause' : 'Play'}
            onPress={() => void togglePlay()}
            disabled={disabled}
            accessibilityLabel={playing ? 'Pause' : 'Play'}
          />
        </View>

        <View style={styles.rockerRow}>
          <Rocker
            style={styles.rockerFlex}
            disabled={disabled}
            centerIcon={<SpeakerIcon size={14} color={Colors.textMuted} />}
            top={{
              label: 'VOL +',
              icon: <VolUpIcon size={18} />,
              onPress: () => void send('volumeUp'),
              accessibilityLabel: 'Volume up',
            }}
            bottom={{
              label: 'VOL −',
              icon: <VolDownIcon size={18} />,
              onPress: () => void send('volumeDown'),
              accessibilityLabel: 'Volume down',
            }}
          />

          <View style={styles.pcWrap}>
            <QuickButton
              icon={<PcIcon size={20} color={Colors.accent} />}
              label="PC"
              onPress={() => void send('pc')}
              disabled={disabled}
              accessibilityLabel="Switch to PC"
              style={styles.pcButton}
            />
          </View>

          <Rocker
            style={styles.rockerFlex}
            disabled={disabled}
            centerIcon={<ChevronsUpDownIcon size={14} color={Colors.textMuted} />}
            top={{
              label: 'UP',
              icon: <ChevronUpIcon size={18} />,
              onPress: () => void send('up'),
              accessibilityLabel: 'Navigate up',
            }}
            bottom={{
              label: 'DOWN',
              icon: <ChevronDownIcon size={18} />,
              onPress: () => void send('down'),
              accessibilityLabel: 'Navigate down',
            }}
          />
        </View>

        {apps.length > 0 && (
          <View style={styles.quickLaunch}>
            <View style={styles.sectionHeader}>
              <Text style={styles.eyebrow}>QUICK LAUNCH APPS</Text>
              <Pressable
                onPress={() => setEditing((e) => !e)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={editing ? 'Done editing apps' : 'Edit app shortcuts'}
                hitSlop={8}
                style={({ pressed }) => pressed && styles.pressedText}>
                <Text style={[styles.editText, disabled && styles.disabledText]}>
                  {editing ? 'Done' : 'Edit'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.grid}>
              {rows.map((row, i) => (
                <View key={i} style={styles.row}>
                  {row.map((cell) =>
                    cell.kind === 'app' ? (
                      <AppTile
                        key={cell.app.id}
                        id={cell.app.id}
                        name={cell.app.name}
                        editing={editing}
                        onPress={() =>
                          editing ? hideApp(cell.app.id) : void open(cell.app.id)
                        }
                        disabled={disabled}
                      />
                    ) : (
                      <Pressable
                        key="add"
                        onPress={() => setSheetOpen(true)}
                        disabled={disabled}
                        accessibilityRole="button"
                        accessibilityLabel="Add app shortcut"
                        accessibilityState={{ disabled }}
                        style={({ pressed }) => [
                          styles.addTile,
                          pressed && !disabled && styles.addTilePressed,
                          disabled && styles.disabled,
                        ]}>
                        <Text style={styles.addTileText}>+ Add App</Text>
                      </Pressable>
                    ),
                  )}
                  {Array.from({ length: 3 - row.length }).map((_, j) => (
                    <View key={`spacer-${j}`} style={styles.spacer} />
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </ScrollView>

      <AddAppSheet
        visible={sheetOpen}
        apps={hiddenList}
        onAdd={addApp}
        onClose={() => setSheetOpen(false)}
      />
    </View>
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
  notice: {
    borderRadius: Radius.button,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  noticePressed: {
    backgroundColor: Colors.surfacePress,
  },
  noticeText: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  rockerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Layout.gridGap,
  },
  rockerFlex: {
    flex: 1.1,
  },
  pcWrap: {
    flex: 0.8,
    justifyContent: 'center',
  },
  pcButton: {
    flex: 0,
    width: '100%',
    height: 64,
  },
  quickLaunch: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: Colors.textMuted,
  },
  editText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.accent,
  },
  pressedText: {
    opacity: 0.6,
  },
  disabledText: {
    opacity: 0.4,
  },
  grid: {
    gap: Layout.gridGap,
  },
  addTile: {
    flex: 1,
    height: 68,
    borderRadius: Radius.tile,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTilePressed: {
    backgroundColor: Colors.surfaceHigh,
  },
  addTileText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  spacer: {
    flex: 1,
  },
  disabled: {
    opacity: 0.4,
  },
  error: {
    color: Colors.danger,
    textAlign: 'center',
    fontSize: 14,
  },
});
