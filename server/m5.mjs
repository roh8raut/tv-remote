// Owns the single WebSocket connection to the Samsung M5.
// Holds the pairing token, reconnects on drop, and exposes press().
//
// This is the only module that knows the M5 is a Samsung Tizen device.
// Everything above it (the HTTP API, the PWA) speaks in plain actions.

import WebSocket from "ws";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = join(__dirname, ".token");

const APP_NAME = Buffer.from("M5 Remote").toString("base64");

export class M5 {
  constructor(ip) {
    this.ip = ip;
    this.ws = null;
    this.status = "disconnected"; // disconnected | connecting | connected | unauthorized
    this.token = existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, "utf8").trim() : "";
    this.reconnectTimer = null;
  }

  url() {
    const base = `wss://${this.ip}:8002/api/v2/channels/samsung.remote.control?name=${APP_NAME}`;
    return this.token ? `${base}&token=${this.token}` : base;
  }

  connect() {
    if (this.status === "connecting" || this.status === "connected") return;
    this.status = "connecting";

    // M5 uses a self-signed cert — the whole reason this runs in Node.
    const ws = new WebSocket(this.url(), { rejectUnauthorized: false });
    this.ws = ws;

    ws.on("open", () => {
      // Not "connected" yet — wait for ms.channel.connect below.
    });

    ws.on("message", (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (msg.event === "ms.channel.connect") {
        this.status = "connected";
        const token = msg.data?.token;
        if (token && token !== this.token) {
          this.token = token;
          writeFileSync(TOKEN_FILE, token);
        }
      }

      if (msg.event === "ms.channel.unauthorized") {
        this.status = "unauthorized";
      }
    });

    ws.on("close", () => {
      this.ws = null;
      if (this.status !== "unauthorized") this.status = "disconnected";
      this.scheduleReconnect();
    });

    ws.on("error", () => {
      // 'close' fires after this and handles reconnect.
      if (this.status !== "unauthorized") this.status = "disconnected";
    });
  }

  scheduleReconnect() {
    if (this.reconnectTimer || this.status === "unauthorized") return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  // key is a raw Samsung key like "KEY_VOLUP". Mapping happens in the API layer.
  press(key) {
    if (this.status !== "connected" || !this.ws) {
      throw new Error(`not connected (status: ${this.status})`);
    }
    this.ws.send(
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
  }

  // Launch an installed app by its Tizen app id via the REST API (port 8001).
  // Independent of the WebSocket, so it works even mid-reconnect.
  async launch(appId) {
    const url = `http://${this.ip}:8001/api/v2/applications/${appId}`;
    const res = await fetch(url, { method: "POST", signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`launch failed (${res.status})`);
  }
}
