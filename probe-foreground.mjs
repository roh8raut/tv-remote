#!/usr/bin/env node
// Reads the app currently in the FOREGROUND on the M5, over the WebSocket
// remote channel. Use this to capture Hotstar's real app id when candidate
// id guessing fails.
//
// Usage:
//   1. On the MONITOR, open Hotstar so it's the active app on screen.
//   2. node probe-foreground.mjs <M5_IP>
//
// It asks the TV for installed-app info via the ed.installedApp.get event,
// which returns every installed app with its id and name — no guessing.

import WebSocket from "ws";
import { readFileSync, existsSync } from "node:fs";

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-foreground.mjs <M5_IP>");
  process.exit(1);
}

const appName = Buffer.from("M5 App Lister").toString("base64");
const token = existsSync(".token") ? readFileSync(".token", "utf8").trim() : "";
if (!token) {
  console.error("No .token found. Run `node probe.mjs <M5_IP>` first to pair.");
  process.exit(1);
}

const url = `wss://${ip}:8002/api/v2/channels/samsung.remote.control?name=${appName}&token=${token}`;
const ws = new WebSocket(url, { rejectUnauthorized: false });

const timeout = setTimeout(() => {
  console.error("Timed out. Check IP / same Wi-Fi.");
  ws.terminate();
  process.exit(1);
}, 15000);

ws.on("open", () => console.log("Socket open, requesting installed app list..."));

ws.on("message", (raw) => {
  const msg = JSON.parse(raw.toString());

  if (msg.event === "ms.channel.connect") {
    // Ask the TV to enumerate installed apps.
    ws.send(
      JSON.stringify({
        method: "ms.channel.emit",
        params: { event: "ed.installedApp.get", to: "host" },
      })
    );
    return;
  }

  if (msg.event === "ed.installedApp.get") {
    clearTimeout(timeout);
    const apps = msg.data?.data || [];
    if (apps.length === 0) {
      console.log("TV returned no app list (firmware may not support this).");
    } else {
      console.log(`\nInstalled apps reported by the M5 (${apps.length}):\n`);
      for (const a of apps) {
        console.log(`  ${String(a.name).padEnd(28)} id=${a.appId}`);
      }
      console.log("\nFind Hotstar in the list and paste its line back.");
    }
    ws.close();
    process.exit(0);
  }
});

ws.on("error", (err) => {
  clearTimeout(timeout);
  console.error("Connection error:", err.message);
  process.exit(1);
});
