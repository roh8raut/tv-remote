// Trackpad preferences: swipe sensitivity and haptics. Local-only, persisted
// in AsyncStorage; the Remote screen reloads them on focus.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { impactHaptic, refreshHapticsPref, setHapticsEnabled } from '@/lib/haptics';
import {
  DEFAULT_TRACKPAD_THRESHOLD,
  loadHaptics,
  loadTrackpadThreshold,
  saveHaptics,
  saveTrackpadThreshold,
} from '@/lib/prefs';
import { Colors, Layout, Radius } from '@/theme';

const LEVELS = [
  { label: 'Precise', threshold: 48 },
  { label: 'Steady', threshold: 40 },
  { label: 'Balanced', threshold: 32 },
  { label: 'Quick', threshold: 26 },
  { label: 'Fast', threshold: 20 },
] as const;

export default function TrackpadScreen() {
  const insets = useSafeAreaInsets();
  const [threshold, setThreshold] = useState(DEFAULT_TRACKPAD_THRESHOLD);
  const [haptics, setHaptics] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      Promise.all([loadTrackpadThreshold(), loadHaptics(), refreshHapticsPref()]).then(
        ([nextThreshold, nextHaptics]) => {
          if (cancelled) return;
          setThreshold(nextThreshold);
          setHaptics(nextHaptics);
        },
      );
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const selectLevel = (value: number) => {
    setThreshold(value);
    saveTrackpadThreshold(value).catch(() => {});
    impactHaptic();
  };

  const toggleHaptics = (value: boolean) => {
    setHaptics(value);
    setHapticsEnabled(value);
    saveHaptics(value).catch(() => {});
    if (value) impactHaptic();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: 12 + insets.top, paddingBottom: 24 },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Trackpad</Text>
        <Text style={styles.subtitle}>Swipe to move · Tap to select</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.eyebrow}>SENSITIVITY</Text>
        <View style={styles.segments}>
          {LEVELS.map((level) => {
            const active = threshold === level.threshold;
            return (
              <Pressable
                key={level.threshold}
                onPress={() => selectLevel(level.threshold)}
                accessibilityRole="button"
                accessibilityLabel={`${level.label} sensitivity`}
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.segment,
                  active && styles.segmentActive,
                  pressed && !active && styles.segmentPressed,
                ]}>
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {level.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.preview}>
          Fires an arrow every {threshold} pt of swipe
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.rowTitle}>Haptics</Text>
            <Text style={styles.rowSubtitle}>Vibrate on button presses and arrows</Text>
          </View>
          <Switch
            value={haptics}
            onValueChange={toggleHaptics}
            accessibilityRole="switch"
            accessibilityLabel="Haptics"
            accessibilityState={{ checked: haptics }}
            trackColor={{ false: Colors.surfacePress, true: Colors.accent }}
            thumbColor="#fff"
            ios_backgroundColor={Colors.surfacePress}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.eyebrow}>HOW IT WORKS</Text>
        <View style={styles.tipRow}>
          <View style={styles.bullet} />
          <Text style={styles.tip}>Swipe in any direction to move focus one step.</Text>
        </View>
        <View style={styles.tipRow}>
          <View style={styles.bullet} />
          <Text style={styles.tip}>Tap the pad to select (Enter / OK).</Text>
        </View>
        <View style={styles.tipRow}>
          <View style={styles.bullet} />
          <Text style={styles.tip}>Long drags keep firing arrows as you move.</Text>
        </View>
      </View>
    </ScrollView>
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
  card: {
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: Colors.textMuted,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: Colors.accent,
  },
  segmentPressed: {
    backgroundColor: Colors.surfacePress,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  segmentTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  preview: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchText: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  rowSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.accent,
    marginTop: 6,
  },
  tip: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.text,
  },
});
