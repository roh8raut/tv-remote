// Talks to the local bridge, never to the M5 directly.
// The UI imports only from here, so it never sees a Samsung key code.
//
// The web app used relative paths ("/api/status") because it was served by
// the bridge. React Native has no origin, so every call takes the bridge's
// absolute base URL (see ./bridge.ts).

export type Status = 'disconnected' | 'connecting' | 'connected' | 'unauthorized';

// Must match the keys in server/keys.mjs.
export type Action =
  | 'power'
  | 'volumeUp'
  | 'volumeDown'
  | 'mute'
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'enter'
  | 'back'
  | 'home'
  | 'menu'
  | 'source'
  | 'pc'
  | 'play'
  | 'pause'
  | 'stop'
  | 'rewind'
  | 'fastForward';

export type AppShortcut = { id: string; name: string };

// A dropped Wi-Fi packet should surface as an error, not hang the button.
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

export async function getStatus(baseUrl: string): Promise<Status> {
  const res = await request(baseUrl, '/api/status');
  if (!res.ok) return 'disconnected';
  const body = (await res.json()) as { status: Status };
  return body.status;
}

// Resolves on success, throws with the bridge's error message otherwise.
export async function press(baseUrl: string, action: Action): Promise<void> {
  const res = await request(baseUrl, '/api/press', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

// Taps one key on the TV's on-screen A–Z grid: a letter, '-', "'", or one of
// 'space' | 'backspace' | 'clear' | 'search' | 'reset'.
export async function tapKeyboardKey(baseUrl: string, key: string): Promise<void> {
  const res = await request(baseUrl, '/api/keyboard', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}

export async function getApps(baseUrl: string): Promise<AppShortcut[]> {
  const res = await request(baseUrl, '/api/apps');
  if (!res.ok) return [];
  const body = (await res.json()) as { apps: AppShortcut[] };
  return body.apps;
}

export async function launch(baseUrl: string, id: string): Promise<void> {
  const res = await request(baseUrl, '/api/launch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) throw new Error(await errorMessage(res));
}
