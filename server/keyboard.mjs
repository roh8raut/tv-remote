// Drives YouTube TV's on-screen A–Z grid with arrow keys, because the app
// ignores typed text. The bridge tracks where the TV's highlight is, so each
// letter costs only the moves from the previous one.
//
// Grid (from the TV):            Assumptions (verify on the TV):
//   A B C D E F G ⌫              - the keyboard opens with focus on A
//   H I J K L M N &123           - arrows stop at the grid edge (no wrap)
//   O P Q R S T U 🌐             - DOWN from the V row lands on SPACE / CLEAR /
//   V W X Y Z - '                  SEARCH, in the columns listed in BOTTOM
//   [SPACE] [CLEAR] [SEARCH]
// If the highlight drifts, "reset" re-syncs to A.

import { KEYS } from "./keys.mjs";

const ROWS = ["ABCDEFG", "HIJKLMN", "OPQRSTU", "VWXYZ-'"];
const BACKSPACE = { r: 0, c: 7 };
// Column in the last letter row that sits directly above each bottom button.
const BOTTOM = { space: 0, clear: 2, search: 6 };
const STEP_MS = 150; // the TV drops arrow presses sent faster than this

let pos = { r: 0, c: 0 };
let queue = Promise.resolve();

const repeat = (n, v) => Array(Math.max(n, 0)).fill(v);

// Arrow presses to get from one cell to another. Column 7 (⌫, &123, 🌐) only
// exists in rows 0-2, so leave it sideways first and enter it vertically first.
export function moves(from, to) {
  const v = to.r > from.r ? repeat(to.r - from.r, "down") : repeat(from.r - to.r, "up");
  const h = to.c > from.c ? repeat(to.c - from.c, "right") : repeat(from.c - to.c, "left");
  return from.c === 7 ? [...h, ...v] : [...v, ...h];
}

function find(ch) {
  for (let r = 0; r < ROWS.length; r++) {
    const c = ROWS[r].indexOf(ch);
    if (c >= 0) return { r, c };
  }
  return null;
}

// Returns the action list for a key and advances the tracked position.
export function plan(key) {
  if (key === "reset") {
    pos = { r: 0, c: 0 };
    return [...repeat(5, "up"), ...repeat(8, "left")];
  }
  if (key === "backspace") {
    const out = [...moves(pos, BACKSPACE), "enter"];
    pos = BACKSPACE;
    return out;
  }
  if (key in BOTTOM) {
    const target = { r: 3, c: BOTTOM[key] };
    const out = [...moves(pos, target), "down", "enter"];
    if (key === "search") {
      pos = { r: 0, c: 0 }; // leaves the keyboard; real position unknown
    } else {
      out.push("up"); // back onto the letter row so tracking stays valid
      pos = target;
    }
    return out;
  }
  const target = find(String(key).toUpperCase());
  if (!target) return null;
  const out = [...moves(pos, target), "enter"];
  pos = target;
  return out;
}

// Queue the key so rapid taps run in order instead of interleaving.
export function typeKey(m5, key) {
  const actions = plan(key);
  if (!actions) return false;
  queue = queue.then(async () => {
    for (const action of actions) {
      try {
        m5.press(KEYS[action]);
      } catch {
        return; // disconnected; user can tap reset once it is back
      }
      await new Promise((r) => setTimeout(r, STEP_MS));
    }
  });
  return true;
}
