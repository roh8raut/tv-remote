#!/usr/bin/env node
// Keyboard probe for the Samsung M5: can the monitor accept TYPED TEXT over
// the remote protocol (i.e. type from the phone's keyboard into its search
// fields)?
//
// Usage:
//   node probe-text.mjs <M5_IP> [text]              # connect, send text now
//   node probe-text.mjs <M5_IP> [text] --wait       # wait for the TV's
//                                                   # ms.remote.imeStart event
//                                                   # (open a search box on the
//                                                   # monitor), then send text
//   node probe-text.mjs <M5_IP> [text] --no-end     # skip SendInputEnd
//   node probe-text.mjs <M5_IP> [text] --rest       # REST imeInput endpoint
//   node probe-text.mjs <M5_IP> --listen [seconds]  # connect only, log events
//
// On the MONITOR: open a search box so the on-screen keyboard is visible
// (e.g. YouTube > Search). Then run --wait and watch the monitor: does `text`
// appear in the field?
//
// Known result on the M5 (LS32BM500E, 2026-12-25): Prime Video's search bar
// emits no ms.remote.imeStart and ignores SendInputString. Streaming apps draw
// their own letter grids; SendInputString only reaches native Tizen fields
// (Settings search, browser address bar, Wi-Fi password, login forms).
//
// Reuses .token (paired by probe.mjs under the name "M5 Remote Probe").

import WebSocket from "ws";
import { readFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));
const ip = positional[0];
const text = positional[1] || "hello";
const mode = flags.has("--listen")
  ? "listen"
  : flags.has("--rest")
    ? "rest"
    : flags.has("--wait")
      ? "wait"
      : "ws";
const sendEnd = !flags.has("--no-end");
const listenSeconds = Number(positional[1]) || 8;

if (!ip) {
  console.error(
    "Usage: node probe-text.mjs <M5_IP> [text] [--wait|--rest|--listen] [--no-end]"
  );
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
let sent = false;
let waitTimer = null;

function finish(code = 0) {
  clearTimeout(timeout);
  clearTimeout(waitTimer);
  try {
    ws.close();
  } catch {
    // already closed
  }
  process.exit(code);
}

const timeout = setTimeout(() => {
  console.error(
    connected
      ? "Timed out waiting for events."
      : "Timed out connecting. Check IP / same Wi-Fi, or re-pair with probe.mjs."
  );
  finish(1);
}, mode === "wait" ? 45000 : 20000);

async function sendText() {
  if (sent) return;
  sent = true;
  console.log(`Sending "${text.replace(/\n/g, "\\n")}" (base64 ${b64})...`);

  if (mode === "rest") {
    // REST variant: POST /api/v2/remoteControl/imeInput/<base64>?token=...
    const restUrl = `http://${ip}:8001/api/v2/remoteControl/imeInput/${encodeURIComponent(
      b64
    )}?token=${encodeURIComponent(liveToken)}`;
    try {
      const res = await fetch(restUrl, {
        method: "POST",
        signal: AbortSignal.timeout(5000),
      });
      const body = await res.text();
      console.log(`REST imeInput -> HTTP ${res.status} ${body.slice(0, 200)}`);
    } catch (e) {
      console.log("REST imeInput failed:", e.message);
    }
  } else {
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
    await sleep(1200);
    // 3) Optionally end the input session.
    if (sendEnd) {
      ws.send(
        JSON.stringify({
          method: "ms.remote.control",
          params: { TypeOfRemote: "SendInputEnd" },
        })
      );
      console.log("Sent SendInputEnd.");
    } else {
      console.log("Skipped SendInputEnd (--no-end).");
    }
    console.log(`Sent via WebSocket SendInputString: "${text.replace(/\n/g, "\\n")}"`);
  }

  await sleep(3000);
  finish(0);
}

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
    console.error(
      "Unauthorized: token rejected. Re-pair with `node probe.mjs " +
        ip +
        "` and Allow on the monitor."
    );
    finish(1);
  }

  if (msg.event === "ms.channel.connect") {
    connected = true;
    liveToken = msg.data?.token || token;
    console.log("Connected. Mode:", mode);

    if (mode === "listen") {
      console.log(`Listening for ${listenSeconds}s — open a search box on the monitor now...`);
      await sleep(listenSeconds * 1000);
      finish(0);
    } else if (mode === "wait") {
      console.log(
        "Waiting up to 40s for ms.remote.imeStart — open a search box on the monitor now..."
      );
      waitTimer = setTimeout(() => {
        console.log(
          "No ms.remote.imeStart event arrived. The TV did not report an active text field."
        );
        finish(1);
      }, 40000);
    } else {
      await sendText();
    }
  }

  if (msg.event === "ms.remote.imeStart" && mode === "wait") {
    console.log("imeStart received — text field is active. Sending text...");
    clearTimeout(waitTimer);
    await sleep(500);
    await sendText();
  }
});

ws.on("error", (err) => {
  console.error("Connection error:", err.message);
  finish(1);
});
