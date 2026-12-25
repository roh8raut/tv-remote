// Local-only preferences persisted in AsyncStorage. Every reader falls back to
// its default when the stored value is missing or corrupt.

import AsyncStorage from '@react-native-async-storage/async-storage';

export const DEFAULT_DEVICE_NAME = 'Living Room Monitor';
export const DEFAULT_TRACKPAD_THRESHOLD = 32;
export const MIN_TRACKPAD_THRESHOLD = 20;
export const MAX_TRACKPAD_THRESHOLD = 60;

const KEYS = {
  deviceName: 'm5remote.deviceName',
  trackpadThreshold: 'm5remote.trackpadThreshold',
  haptics: 'm5remote.haptics',
  hiddenApps: 'm5remote.hiddenApps',
} as const;

export async function loadDeviceName(): Promise<string> {
  const raw = await AsyncStorage.getItem(KEYS.deviceName).catch(() => null);
  const trimmed = raw?.trim();
  return trimmed ? trimmed : DEFAULT_DEVICE_NAME;
}

export async function saveDeviceName(name: string): Promise<string> {
  const next = name.trim() || DEFAULT_DEVICE_NAME;
  await AsyncStorage.setItem(KEYS.deviceName, next);
  return next;
}

export async function loadTrackpadThreshold(): Promise<number> {
  const raw = await AsyncStorage.getItem(KEYS.trackpadThreshold).catch(() => null);
  const value = raw === null ? NaN : Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_TRACKPAD_THRESHOLD;
  return Math.min(MAX_TRACKPAD_THRESHOLD, Math.max(MIN_TRACKPAD_THRESHOLD, value));
}

export async function saveTrackpadThreshold(value: number): Promise<number> {
  const clamped = Math.min(MAX_TRACKPAD_THRESHOLD, Math.max(MIN_TRACKPAD_THRESHOLD, Math.round(value)));
  await AsyncStorage.setItem(KEYS.trackpadThreshold, String(clamped));
  return clamped;
}

export async function loadHaptics(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.haptics).catch(() => null);
  if (raw === 'false') return false;
  return true;
}

export async function saveHaptics(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.haptics, enabled ? 'true' : 'false');
}

export async function loadHiddenApps(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(KEYS.hiddenApps).catch(() => null);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export async function saveHiddenApps(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.hiddenApps, JSON.stringify(ids));
}
