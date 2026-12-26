// Direct Samsung M5 transport — the phone talks to the TV itself, no Mac
// bridge needed.
//
//   wss://<tv>:8002/api/v2/channels/samsung.remote.control   remote keys
//   http://<tv>:8001/api/v2/applications/<appId>             launch apps
//
// The TV presents a self-signed certificate on 8002. Release iOS builds only
// trust it because plugins/withTrustedTvTls.js patches RN's WebSocket module
// during `expo prebuild` (Expo Go keeps using the Mac bridge instead).
//
// Pairing: the first connection without a token makes the TV show an Allow
// prompt; accepting it returns a token in ms.channel.connect, which we persist
// in AsyncStorage and send on every reconnect.

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  APPS,
  KEYS,
  KEY_STEP_MS,
  appShortcuts,
  normalizeTvAddress,
  planKey,
  type Action,
  type AppShortcut,
  type Status,
} from './samsung';

const IP_KEY = 'm5remote.tvIp';
const TOKEN_KEY = 'm5remote.tvToken';

// base64("M5 Remote") — must stay the same on every connect so the TV's
// pairing token stays valid.
const REMOTE_NAME = 'TTUgUmVtb3Rl';
const WS_PORT = 8002;
const REST_PORT = 8001;
const DEFAULT_TV_IP = '192.168.29.176';
const REQUEST_TIMEOUT_MS = 5000;
const RECONNECT_DELAYS_MS = [2000, 4000, 8000, 15000];

type Listener = (status: Status) => void;

let socket: WebSocket | null = null;
let status: Status = 'disconnected';
let ip: string | null = null;
let token: string | null = null;
let loaded = false;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectAttempt = 0;
let keyQueue: Promise<void> = Promise.resolve();
const listeners = new Set<Listener>();

export function defaultTvIp(): string {
  const fromEnv = process.env.EXPO_PUBLIC_TV_IP;
  return (fromEnv && normalizeTvAddress(fromEnv)) || DEFAULT_TV_IP;
}

export async function loadTvIp(): Promise<string> {
  const saved = await AsyncStorage.getItem(IP_KEY).catch(() => null);
  return (saved && normalizeTvAddress(saved)) || defaultTvIp();
}

function setStatus(next: Status): void {
  if (status === next) return;
  status = next;
  for (const listener of listeners) listener(next);
}

export function subscribeStatus(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function ensureLoaded(): Promise<void> {
  if (loaded) return;
  const [savedIp, savedToken] = await Promise.all([
    AsyncStorage.getItem(IP_KEY).catch(() => null),
    AsyncStorage.getItem(TOKEN_KEY).catch(() => null),
  ]);
  ip = (savedIp && normalizeTvAddress(savedIp)) || defaultTvIp();
  token = savedToken || null;
  loaded = true;
}

function clearReconnect(): void {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect(): void {
  if (reconnectTimer || !ip || status === 'unauthorized') return;
  const delay = RECONNECT_DELAYS_MS[Math.min(reconnectAttempt, RECONNECT_DELAYS_MS.length - 1)];
  reconnectAttempt += 1;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (ip && status !== 'unauthorized' && !socket) connect();
  }, delay);
}

function connect(): void {
  if (!ip || socket || status === 'unauthorized') return;
  clearReconnect();
  setStatus('connecting');

  const base = `wss://${ip}:${WS_PORT}/api/v2/channels/samsung.remote.control?name=${REMOTE_NAME}`;
  const url = token ? `${base}&token=${encodeURIComponent(token)}` : base;

  let ws: WebSocket;
  try {
    ws = new WebSocket(url);
  } catch {
    setStatus('disconnected');
    scheduleReconnect();
    return;
  }
  socket = ws;

  ws.onopen = () => {
    // Wait for ms.channel.connect; the TV may be showing the Allow prompt.
  };

  ws.onmessage = (event) => {
    if (socket !== ws) return;
    let msg: { event?: string; data?: { token?: string } };
    try {
      msg = JSON.parse(String(event.data)) as typeof msg;
    } catch {
      return;
    }

    if (msg.event === 'ms.channel.connect') {
      const nextToken = msg.data?.token;
      if (nextToken && nextToken !== token) {
        token = nextToken;
        AsyncStorage.setItem(TOKEN_KEY, nextToken).catch(() => {});
      }
      reconnectAttempt = 0;
      setStatus('connected');
    } else if (msg.event === 'ms.channel.unauthorized') {
      // Prompt denied or stale token: forget the token and pause until the
      // user retries, otherwise we would re-prompt on the TV in a loop.
      socket = null;
      token = null;
      AsyncStorage.removeItem(TOKEN_KEY).catch(() => {});
      try {
        ws.close();
      } catch {
        // already closed
      }
      setStatus('unauthorized');
    }
  };

  ws.onerror = () => {
    // onclose follows and handles reconnect.
  };

  ws.onclose = () => {
    if (socket !== ws) return;
    socket = null;
    if (status === 'connected' || status === 'connecting') {
      setStatus('disconnected');
      scheduleReconnect();
    }
  };
}

function closeSocket(): void {
  clearReconnect();
  const ws = socket;
  socket = null;
  if (ws) {
    try {
      ws.close();
    } catch {
      // already closed
    }
  }
  reconnectAttempt = 0;
  setStatus('disconnected');
}

// Starts the connection if needed and reports the current state. Focused
// screens call this; status changes are pushed through subscribeStatus.
export async function getStatus(): Promise<Status> {
  await ensureLoaded();
  if (!socket && status !== 'unauthorized') connect();
  return status;
}

// Explicit "Refresh" / "tap the status row": retries pairing when paused.
export async function refreshStatus(): Promise<Status> {
  await ensureLoaded();
  if (status === 'unauthorized') return pairAgain();
  if (!socket) connect();
  return status;
}

// Forget the stored pairing token and show the TV's Allow prompt again.
export async function pairAgain(): Promise<Status> {
  await ensureLoaded();
  closeSocket();
  token = null;
  await AsyncStorage.removeItem(TOKEN_KEY).catch(() => {});
  connect();
  return status;
}

export async function saveTvIp(input: string): Promise<string> {
  const normalized = normalizeTvAddress(input);
  if (!normalized) {
    throw new Error('Enter a TV address like 192.168.29.176');
  }
  await ensureLoaded();
  await AsyncStorage.setItem(IP_KEY, normalized);

  if (normalized !== ip) {
    const ws = socket;
    socket = null;
    clearReconnect();
    if (ws) {
      try {
        ws.close();
      } catch {
        // already closed
      }
    }
    ip = normalized;
    token = null;
    await AsyncStorage.removeItem(TOKEN_KEY).catch(() => {});
    reconnectAttempt = 0;
    setStatus('disconnected');
  }

  if (status === 'unauthorized') return pairAgain().then(() => normalized);
  if (!socket) connect();
  return normalized;
}

function sendKey(action: Action): void {
  if (status !== 'connected' || !socket || socket.readyState !== 1) {
    throw new Error(status === 'unauthorized' ? 'Pair the TV first' : 'TV not connected');
  }
  socket.send(
    JSON.stringify({
      method: 'ms.remote.control',
      params: {
        Cmd: 'Click',
        DataOfCmd: KEYS[action],
        Option: 'false',
        TypeOfRemote: 'SendRemoteKey',
      },
    }),
  );
}

export async function press(action: Action): Promise<void> {
  sendKey(action);
}

async function launchAppId(tvIp: string, appId: string): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(
      `http://${tvIp}:${REST_PORT}/api/v2/applications/${encodeURIComponent(appId)}`,
      { method: 'POST', signal: controller.signal },
    );
    if (!res.ok) throw new Error(`launch failed (${res.status})`);
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw new Error('TV timed out');
    if (e instanceof TypeError) throw new Error('TV unreachable');
    throw e instanceof Error ? e : new Error('launch failed');
  } finally {
    clearTimeout(timer);
  }
}

export async function launch(id: string): Promise<void> {
  await ensureLoaded();
  const app = APPS[id];
  if (!app) throw new Error(`unknown app: ${id}`);
  if (!ip) throw new Error('TV address not set');

  const appIds = [app.appId, ...(app.fallbackAppIds ?? [])];
  let lastError: Error | null = null;
  for (const appId of appIds) {
    try {
      await launchAppId(ip, appId);
      return;
    } catch (e) {
      lastError = e instanceof Error ? e : new Error('launch failed');
    }
  }
  throw lastError ?? new Error('launch failed');
}

export async function getApps(): Promise<AppShortcut[]> {
  return appShortcuts();
}

// Queue keyboard keys so rapid taps run in order instead of interleaving.
export function tapKeyboardKey(key: string): Promise<void> {
  if (status !== 'connected') {
    return Promise.reject(new Error(status === 'unauthorized' ? 'Pair the TV first' : 'TV not connected'));
  }
  const actions = planKey(key);
  if (!actions) return Promise.reject(new Error(`unknown key: ${key}`));

  const run = keyQueue.then(async () => {
    for (const action of actions) {
      sendKey(action);
      await new Promise((resolve) => setTimeout(resolve, KEY_STEP_MS));
    }
  });
  keyQueue = run.catch(() => {});
  return run;
}
