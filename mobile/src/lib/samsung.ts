// Samsung M5 protocol tables used by the direct TV transport: UI action names
// -> Tizen key codes, Quick Launch app IDs, and a port of the YouTube-grid
// keyboard planner (server/keyboard.mjs) so standalone builds don't need the
// bridge. Keep KEYS/APPS in sync with server/keys.mjs and server/apps.mjs.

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

export type Status = 'disconnected' | 'connecting' | 'connected' | 'unauthorized';

export type AppShortcut = { id: string; name: string };

export type AppDef = {
  name: string;
  appId: string;
  fallbackAppIds?: string[];
};

export const KEYS: Record<Action, string> = {
  power: 'KEY_POWER',

  volumeUp: 'KEY_VOLUP',
  volumeDown: 'KEY_VOLDOWN',
  mute: 'KEY_MUTE',

  up: 'KEY_UP',
  down: 'KEY_DOWN',
  left: 'KEY_LEFT',
  right: 'KEY_RIGHT',
  enter: 'KEY_ENTER',
  back: 'KEY_RETURN',

  home: 'KEY_HOME',
  menu: 'KEY_MENU',
  source: 'KEY_SOURCE',

  // Jump straight to the PC's HDMI input.
  pc: 'KEY_HDMI',

  play: 'KEY_PLAY',
  pause: 'KEY_PAUSE',
  stop: 'KEY_STOP',
  rewind: 'KEY_REWIND',
  fastForward: 'KEY_FF',
};

export const APPS: Record<string, AppDef> = {
  tizentube: {
    name: 'TizenTube',
    appId: 'xvvl3S1TT1.TizenTubeStandalone',
    fallbackAppIds: ['xvvl3S1bvH.TizenBrewStandalone'],
  },
  netflix: { name: 'Netflix', appId: '3201907018807' },
  prime: { name: 'Prime Video', appId: '3201910019365' },
};

export function appShortcuts(): AppShortcut[] {
  return Object.entries(APPS).map(([id, app]) => ({ id, name: app.name }));
}

// Accepts "192.168.1.42", "http://192.168.1.42:8002/", etc. Returns a bare
// host (IPv4 or hostname) that can be dropped into wss:// and http:// URLs.
export function normalizeTvAddress(input: string): string | null {
  let value = input.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `http://${value}`;
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.hostname || null;
  } catch {
    return null;
  }
}

// --- Keyboard planner -------------------------------------------------------
// Drives YouTube TV's on-screen A-Z grid with arrow keys, because streaming
// apps ignore typed text. Mirrors server/keyboard.mjs line for line.

type Pos = { r: number; c: number };

const ROWS = ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', "VWXYZ-'"];
const BACKSPACE: Pos = { r: 0, c: 7 };
// Column in the last letter row that sits directly above each bottom button.
const BOTTOM: Record<string, number> = { space: 0, clear: 2, search: 6 };

export const KEY_STEP_MS = 150; // the TV drops arrow presses sent faster than this

let pos: Pos = { r: 0, c: 0 };

function repeat(n: number, v: Action): Action[] {
  return Array.from({ length: Math.max(n, 0) }, () => v);
}

// Arrow presses to get from one cell to another. Column 7 (backspace, &123,
// globe) only exists in rows 0-2, so leave it sideways first and enter it
// vertically first.
function moves(from: Pos, to: Pos): Action[] {
  const v = to.r > from.r ? repeat(to.r - from.r, 'down') : repeat(from.r - to.r, 'up');
  const h = to.c > from.c ? repeat(to.c - from.c, 'right') : repeat(from.c - to.c, 'left');
  return from.c === 7 ? [...h, ...v] : [...v, ...h];
}

function find(ch: string): Pos | null {
  for (let r = 0; r < ROWS.length; r++) {
    const c = ROWS[r].indexOf(ch);
    if (c >= 0) return { r, c };
  }
  return null;
}

// Returns the action list for a key and advances the tracked position.
export function planKey(key: string): Action[] | null {
  if (key === 'reset') {
    pos = { r: 0, c: 0 };
    return [...repeat(5, 'up'), ...repeat(8, 'left')];
  }
  if (key === 'backspace') {
    const out: Action[] = [...moves(pos, BACKSPACE), 'enter'];
    pos = BACKSPACE;
    return out;
  }
  const bottomCol = BOTTOM[key];
  if (bottomCol !== undefined) {
    const target: Pos = { r: 3, c: bottomCol };
    const out: Action[] = [...moves(pos, target), 'down', 'enter'];
    if (key === 'search') {
      pos = { r: 0, c: 0 }; // leaves the keyboard; real position unknown
    } else {
      out.push('up'); // back onto the letter row so tracking stays valid
      pos = target;
    }
    return out;
  }
  const target = find(String(key).toUpperCase());
  if (!target) return null;
  const out: Action[] = [...moves(pos, target), 'enter'];
  pos = target;
  return out;
}
