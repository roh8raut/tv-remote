#!/usr/bin/env node
// Pointer-mode probe for the Samsung M5.
// Tests whether the monitor supports TRUE cursor movement (relative mouse
// deltas) over the remote protocol, as opposed to discrete arrow keys.
//
// Usage:
//   node probe-pointer.mjs <M5_IP>
//
// What to watch for ON THE MONITOR:
//   - If a cursor/pointer appears and moves in a square, pointer mode WORKS
//     and we can build a real trackpad.
//   - If nothing moves, this M5 doesn't expose a pointer here; we fall back
//     to the swipe->arrow-keys touchpad instead.
//
// Put the monitor on a screen that has a cursor (Smart Hub / app grid / web
// browser) before running — many fullscreen apps hide the pointer.
//
// Reuses the .token saved by probe.mjs, so no new Allow prompt should appear.

import WebSocket from "ws";
import { readFileSync, existsSync } from "node:fs";

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-pointer.mjs <M5_IP>");
  process.exit(1);
}

const appName = Buffer.from("M5 Remote Pointer Probe").toString("base64");
const token = existsSync(".token") ? readFileSync(".token", "utf8").trim() : "";
if (!token) {
  console.error("No .token found. Run `node probe.mjs <M5_IP>` first to pair.");
  process.exit(1);
}

const url = `wss://${ip}:8002/api/v2/channels/samsung.remote.control?name=${appName}&token=${token}`;
const ws = new WebSocket(url, { rejectUnauthorized: false });

// Relative mouse move. Deltas are in device units; 20 is a visible nudge.
const move = (x, y) =>
  ws.send(
    JSON.stringify({
      method: "ms.remote.control",
      params: {
        Cmd: "Move",
        Position: { x, y, Time: Date.now() },
        TypeOfRemote: "ProcessMouseDevice",
      },
    })
  );

const click = () =>
  ws.send(
    JSON.stringify({
      method: "ms.remote.control",
      params: {
        Cmd: "Click",
        TypeOfRemote: "ProcessMouseDevice",
      },
    })
  );

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const timeout = setTimeout(() => {
  console.error("Timed out connecting. Check IP / same Wi-Fi.");
  ws.terminate();
  process.exit(1);
}, 15000);

ws.on("open", () => console.log("Socket open, waiting for channel connect..."));

ws.on("message", async (raw) => {
  const msg = JSON.parse(raw.toString());

  if (msg.event === "ms.channel.connect") {
    clearTimeout(timeout);
    console.log("Connected. Watch the monitor for a moving cursor...");

    // Trace a square: right, down, left, up. ~15 steps a side.
    const step = 20;
    const side = 15;
    const dirs = [
      [step, 0],
      [0, step],
      [-step, 0],
      [0, -step],
    ];
    for (const [dx, dy] of dirs) {
      for (let i = 0; i < side; i++) {
        move(dx, dy);
        await sleep(25);
      }
      await sleep(300);
    }

    console.log("Sending a click...");
    click();
    await sleep(500);

    console.log("\nDid the cursor move in a square on the monitor?");
    console.log("  YES -> pointer mode works, we build a real trackpad.");
    console.log("  NO  -> we use the swipe->arrow-keys touchpad instead.");
    ws.close();
    process.exit(0);
  }

  if (msg.event === "ms.channel.unauthorized") {
    clearTimeout(timeout);
    console.error("Unauthorized. Delete .token and re-pair with probe.mjs.");
    ws.close();
    process.exit(1);
  }
});

ws.on("error", (err) => {
  clearTimeout(timeout);
  console.error("Connection error:", err.message);
  process.exit(1);
});
