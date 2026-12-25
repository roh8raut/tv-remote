// Where the bridge lives.
//
// The web app could call "/api/..." because the bridge served it. In Expo Go
// the JS bundle comes from Metro on the Mac, so the same Mac's LAN address is
// a sensible default: derive it from Metro's hostUri, let the user override
// it in Settings, and persist that override in AsyncStorage.

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const STORAGE_KEY = 'm5remote.bridgeUrl';
const DEFAULT_PORT = 3000;

// Accepts "192.168.1.42:3000", "http://192.168.1.42:3000/", etc.
// Returns a clean origin ("http://host[:port]") or null if unusable.
export function normalizeBridgeUrl(input: string): string | null {
  let value = input.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `http://${value}`;
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

// In dev, Metro's host is the same Mac that runs the bridge
// (e.g. "192.168.1.42:8081" -> "http://192.168.1.42:3000").
// EXPO_PUBLIC_BRIDGE_URL overrides this when set.
// In a standalone build hostUri is absent, so the saved value is what counts.
export function defaultBridgeUrl(): string | null {
  const fromEnv = process.env.EXPO_PUBLIC_BRIDGE_URL;
  if (fromEnv) return normalizeBridgeUrl(fromEnv);

  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(':')[0];
  if (!host) return null;
  return `http://${host}:${DEFAULT_PORT}`;
}

export async function loadBridgeUrl(): Promise<string | null> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  return (saved && normalizeBridgeUrl(saved)) || defaultBridgeUrl();
}

// Returns the normalized URL so the caller can show what was stored.
export async function saveBridgeUrl(input: string): Promise<string> {
  const normalized = normalizeBridgeUrl(input);
  if (!normalized) {
    throw new Error('Enter an address like http://192.168.1.42:3000');
  }
  await AsyncStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}
