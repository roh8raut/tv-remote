#!/usr/bin/env node
// Samsung M5 connectivity probe.
// Confirms the monitor exposes the Tizen WebSocket remote, pairs (shows an
// on-screen Allow/Deny prompt the FIRST time), and accepts one key press.
//
// Usage:
//   node probe.mjs <M5_IP> [KEY]
// Example:
//   node probe.mjs 192.168.1.42            # sends KEY_VOLUP (safe, visible)
//   node probe.mjs 192.168.1.42 KEY_MUTE
//
// Requirements: Node 18+ (has global WebSocket? no — we use 'ws').
//   npm init -y && npm i ws
//
// What to watch for:
//   - First run: the M5 shows a popup asking to allow this device. Click Allow.
//   - A token is printed and saved to .token so later runs skip the prompt.
//   - The volume should visibly change, proving end-to-end control works.

import WebSocket from "ws";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const ip = process.argv[2];
const key = process.argv[3] || "KEY_VOLUP";

if (!ip) {
  console.error("Usage: node probe.mjs <M5_IP> [KEY]");
  process.exit(1);
}

// Name shown in the M5's device-permission list (base64, per Samsung's API).
const appName = Buffer.from("M5 Remote Probe").toString("base64");
const tokenFile = ".token";
const savedToken = existsSync(tokenFile)
  ? readFileSync(tokenFile, "utf8").trim()
  : "";

const base = `wss://${ip}:8002/api/v2/channels/samsung.remote.control?name=${appName}`;
const url = savedToken ? `${base}&token=${savedToken}` : base;

console.log(`Connecting to ${ip}:8002 ...`);
if (savedToken) console.log("Using saved token from .token");
else console.log("No token yet — approve the popup on the monitor when it appears.");

// The M5 presents a self-signed cert; a browser can't skip this, which is
// exactly why this probe runs in Node and not in the PWA.
const ws = new WebSocket(url, { rejectUnauthorized: false });

const timeout = setTimeout(() => {
  console.error("Timed out. Check: same Wi-Fi, correct IP, remote interface enabled on the M5.");
  ws.terminate();
  process.exit(1);
}, 15000);

ws.on("open", () => console.log("Socket open. Waiting for the monitor to respond..."));

ws.on("message", (raw) => {
  const msg = JSON.parse(raw.toString());

  if (msg.event === "ms.channel.connect") {
    clearTimeout(timeout);
    const token = msg.data?.token;
    if (token) {
      writeFileSync(tokenFile, token);
      console.log("Paired. Token saved to .token");
    }
    console.log(`Sending ${key} ...`);
    ws.send(
      JSON.stringify({
        method: "ms.remote.control",
        params: {
          Cmd: "Click",
          DataOfCmd: key,
          Option: "false",
          TypeOfRemote: "SendRemoteKey",
        },
      })
    );
    // Give the key time to land, then exit.
    setTimeout(() => {
      console.log("Done. If the monitor reacted, direct control works.");
      ws.close();
      process.exit(0);
    }, 1000);
  }

  if (msg.event === "ms.channel.unauthorized") {
    clearTimeout(timeout);
    console.error("Denied on the monitor. Delete .token and retry, then click Allow.");
    ws.close();
    process.exit(1);
  }
});

ws.on("error", (err) => {
  clearTimeout(timeout);
  console.error("Connection error:", err.message);
  console.error("Likely causes: wrong IP, not on same Wi-Fi, or port 8002 closed.");
  process.exit(1);
});
