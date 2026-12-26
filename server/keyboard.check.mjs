// Run: node server/keyboard.check.mjs  (exits non-zero if the move math breaks)
import assert from "node:assert/strict";
import { moves, plan } from "./keyboard.mjs";

assert.deepEqual(moves({ r: 0, c: 0 }, { r: 0, c: 5 }), Array(5).fill("right")); // A -> F
assert.deepEqual(moves({ r: 0, c: 0 }, { r: 2, c: 1 }), ["down", "down", "right"]); // A -> P
assert.deepEqual(moves({ r: 0, c: 7 }, { r: 3, c: 0 }), [...Array(7).fill("left"), "down", "down", "down"]);

plan("reset");
assert.deepEqual(plan("A"), ["enter"]); // already on A
assert.deepEqual(plan("H"), ["down", "enter"]);
assert.deepEqual(plan("space"), ["down", "down", "down", "enter", "up"]); // H(1,0) -> V(3,0), then SPACE
assert.deepEqual(plan("V"), ["enter"]); // back on (3,0) after space
assert.equal(plan("?"), null);
console.log("keyboard moves ok");
