#!/usr/bin/env node
// Keyboard probe for the Samsung M5: can the monitor accept TYPED TEXT over
// the remote protocol (i.e. type from the phone's keyboard into its search
// fields)?
//
// Usage:
//   node probe-text.mjs <M5_IP> [text]           # WebSocket SendInputString
//   node probe-text.mjs <M5_IP> [text] --rest    # REST imeInput endpoint
//   node probe-text.mjs <M5_IP> --listen         # connect only, print events
//
// On the MONITOR first: open a search box so a text field is focused and its
// on-screen keyboard/cursor is active (e.g. YouTube > Search, or Smart Hub >
// Search). Then run this and watch the monitor: does `text` appear?
//
// Reuses .token (paired by probe.mjs under the name "M5 Remote Probe").

import WebSocket from "ws";
import { readFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));
const ip = positional[0];
const text = positional[1] || "hello";
const mode = flags.has("--listen") ? "listen" : flags.has("--rest") ? "rest" : "ws";

if (!ip) {
  console.error("Usage: node probe-text.mjs <M5_IP> [text] [--rest|--listen]");
  process.exit(1);
}

const appName = Buffer.from("M5 Remote Probe").toString("base64");
const token = existsSync(".token") ? readFileSync(".token", "utf8").trim() : "";
const base = `wss://${ip}:8002/api/v2/channels/samsung.remote.control?name=${appName}`;
const url = token ? `${base}&token=${token}` : base;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = Buffer.from(text, "utf8").toString("base64");

const ws = new WebSocket(url, { rejectUnauthorized: false });
let connected = false;
let liveToken = token;

const timeout = setTimeout(() => {
  console.error(
    connected
      ? "Timed out waiting for events."
      : "Timed out connecting. Check IP / same Wi-Fi, or re-pair with probe.mjs."
  );
  ws.terminate();
  process.exit(1);
}, 20000);

ws.on("open", () => console.log("Socket open..."));

ws.on("message", async (raw) => {
  let msg;
  try {
    msg = JSON.parse(raw.toString());
  } catch {
    console.log("non-json message:", raw.toString().slice(0, 200));
    return;
  }

  console.log("event:", msg.event || msg.method || "(none)");

  if (msg.event === "ms.channel.unauthorized") {
    console.error("Unauthorized: token rejected. Re-pair with `node probe.mjs " + ip + "` and Allow on the monitor.");
    clearTimeout(timeout);
    ws.close();
    process.exit(1);
  }

  if (msg.event === "ms.channel.connect") {
    connected = true;
    liveToken = msg.data?.token || token;
    console.log("Connected. Mode:", mode);

    if (mode === "listen") {
      console.log("Listening for 8s — focus a text field on the monitor now...");
      await sleep(8000);
      clearTimeout(timeout);
      ws.close();
      process.exit(0);
    }

    if (mode === "ws") {
      // 1) Some TVs need this broadcast before accepting text.
      ws.send(
        JSON.stringify({
          method: "ms.channel.emit",
          params: { event: "custom.remote.textReceived", to: "broadcast" },
        })
      );
      await sleep(300);
      // 2) SendInputString: Cmd = base64(utf8 text), DataOfCmd = "base64".
      ws.send(
        JSON.stringify({
          method: "ms.remote.control",
          params: { Cmd: b64, DataOfCmd: "base64", TypeOfRemote: "SendInputString" },
        })
      );
      await sleep(700);
      // 3) End the input session.
      ws.send(
        JSON.stringify({
          method: "ms.remote.control",
          params: { TypeOfRemote: "SendInputEnd" },
        })
      );
      console.log(`Sent via WebSocket SendInputString: "${text}"`);
    } else {
      // REST variant: POST /api/v2/remoteControl/imeInput/<base64>?token=...
      const restUrl = `http://${ip}:8001/api/v2/remoteControl/imeInput/${encodeURIComponent(
        b64
      )}?token=${encodeURIComponent(liveToken)}`;
      try {
        const res = await fetch(restUrl, { method: "POST", signal: AbortSignal.timeout(5000) });
        const body = await res.text();
        console.log(`REST imeInput -> HTTP ${res.status} ${body.slice(0, 200)}`);
      } catch (e) {
        console.log("REST imeInput failed:", e.message);
      }
    }

    // Keep listening briefly for imeStart / imeEnd / textReceived events.
    await sleep(4000);
    clearTimeout(timeout);
    ws.close();
    process.exit(0);
  }
});

ws.on("error", (err) => {
  console.error("Connection error:", err.message);
  clearTimeout(timeout);
  process.exit(1);
});
