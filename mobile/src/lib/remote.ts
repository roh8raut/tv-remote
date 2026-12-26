// Public transport used by the UI.
//
// - Standalone app (the unsigned .ipa): talks directly to the Samsung M5 via
//   ./tv — no Mac bridge, no Metro. The TV's self-signed WSS cert is trusted
//   through the prebuild plugin plugins/withTrustedTvTls.js.
// - Expo Go / dev (Metro hostUri is present, or EXPO_PUBLIC_BRIDGE_URL is
//   set): keeps talking to the local Node bridge, because Expo Go's own
//   WebSocket refuses the TV's self-signed cert. Same screens, same calls.
//
// The UI imports only from here, so it never sees a Samsung key code.

import Constants from 'expo-constants';

import * as bridge from './bridge';
import * as tv from './tv';
import type { Action, AppShortcut, Status } from './samsung';

export type { Action, AppShortcut, Status } from './samsung';

export const STATUS_TEXT: Record<Status, string> = {
  connected: 'Connected',
  connecting: 'Connecting',
  disconnected: 'Offline',
  unauthorized: 'Pair needed',
};

// hostUri exists only when JS is served by Metro (Expo Go / dev client).
// A standalone build has neither it nor EXPO_PUBLIC_BRIDGE_URL.
const usingBridge = Boolean(Constants.expoConfig?.hostUri || process.env.EXPO_PUBLIC_BRIDGE_URL);

export const transportMode: 'bridge' | 'direct' = usingBridge ? 'bridge' : 'direct';

export const tvConfig = {
  defaultTvIp: tv.defaultTvIp,
  loadTvIp: tv.loadTvIp,
  saveTvIp: tv.saveTvIp,
};

// --- Bridge transport (Expo Go / dev only) ---------------------------------

const TIMEOUT_MS = 4000;

async function request(baseUrl: string, path: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${baseUrl}${path}`, { ...init, signal: controller.signal });
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error('Bridge timed out');
    }
    throw new Error('Bridge unreachable');
  } finally {
    clearTimeout(timer);
  }
}

async function errorMessage(res: Response): Promise<string> {
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  return body.error || `request failed (${res.status})`;
}

async function bridgeBase(): Promise<string | null> {
  return bridge.loadBridgeUrl();
}

async function bridgeStatus(baseUrl: string): Promise<Status> {
  const res = await request(baseUrl, '/api/status');
  if (!res.ok) return 'disconnected';
  const body = (await res.json()) as { status: Status };
  return body.status;
}

async function bridgePress(baseUrl: string, action: Action): Promise<void> {
  const res = await request(baseUrl, '/api/press', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

async function bridgeTapKeyboardKey(baseUrl: string, key: string): Promise<void> {
  const res = await request(baseUrl, '/api/keyboard', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

async function bridgeGetApps(baseUrl: string): Promise<AppShortcut[]> {
  const res = await request(baseUrl, '/api/apps');
  if (!res.ok) return [];
  const body = (await res.json()) as { apps: AppShortcut[] };
  return body.apps;
}

async function bridgeLaunch(baseUrl: string, id: string): Promise<void> {
  const res = await request(baseUrl, '/api/launch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

// --- Unified API used by the screens ---------------------------------------

export async function getStatus(): Promise<Status> {
  if (!usingBridge) return tv.getStatus();
  const base = await bridgeBase();
  if (!base) return 'disconnected';
  return bridgeStatus(base).catch(() => 'disconnected' as Status);
}

// Explicit refresh (tap status row / Refresh link): retries TV pairing when
// paused in direct mode; just re-polls the bridge in dev.
export async function refreshStatus(): Promise<Status> {
  if (!usingBridge) return tv.refreshStatus();
  return getStatus();
}

export async function pairAgain(): Promise<Status> {
  if (!usingBridge) return tv.pairAgain();
  return getStatus();
}

export function subscribeStatus(listener: (status: Status) => void): () => void {
  if (!usingBridge) return tv.subscribeStatus(listener);
  return () => {};
}

export async function press(action: Action): Promise<void> {
  if (!usingBridge) return tv.press(action);
  const base = await bridgeBase();
  if (!base) throw new Error('Set the bridge address first');
  return bridgePress(base, action);
}

export async function launch(id: string): Promise<void> {
  if (!usingBridge) return tv.launch(id);
  const base = await bridgeBase();
  if (!base) throw new Error('Set the bridge address first');
  return bridgeLaunch(base, id);
}

export async function getApps(): Promise<AppShortcut[]> {
  if (!usingBridge) return tv.getApps();
  const base = await bridgeBase();
  if (!base) return [];
  return bridgeGetApps(base).catch(() => []);
}

export async function tapKeyboardKey(key: string): Promise<void> {
  if (!usingBridge) return tv.tapKeyboardKey(key);
  const base = await bridgeBase();
  if (!base) throw new Error('Set the bridge address first');
  return bridgeTapKeyboardKey(base, key);
}
