// Thin wrapper around expo-haptics that respects the "Haptics" preference.
// The preference is cached in memory so press handlers stay synchronous.

import * as Haptics from 'expo-haptics';

import { loadHaptics } from '@/lib/prefs';

let enabled = true;

export async function refreshHapticsPref(): Promise<void> {
  enabled = await loadHaptics();
}

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export function impactHaptic(): void {
  if (!enabled) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function selectionHaptic(): void {
  if (!enabled) return;
  Haptics.selectionAsync().catch(() => {});
}
