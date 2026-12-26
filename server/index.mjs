// The bridge: serves the built PWA and exposes a tiny same-origin API.
// The PWA talks only to this server; this server talks to the M5.
//
//   GET  /api/status        -> { status }
//   POST /api/press {action} -> { ok } | 400 unknown action | 503 not connected
//
// Config via env:
//   M5_IP   (required) the monitor's IP, e.g. 192.168.1.42
//   PORT    (optional) default 3000

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, extname, normalize } from "node:path";
import { M5 } from "./m5.mjs";
import { KEYS } from "./keys.mjs";
import { APPS } from "./apps.mjs";
import { typeKey } from "./keyboard.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB_DIST = join(__dirname, "..", "web", "dist");

const M5_IP = process.env.M5_IP;
const PORT = Number(process.env.PORT) || 3000;

if (!M5_IP) {
  console.error("Set M5_IP, e.g.  M5_IP=192.168.1.42 node server/index.mjs");
  process.exit(1);
}

const m5 = new M5(M5_IP);
m5.connect();

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
};

function json(res, code, body) {
  const data = JSON.stringify(body);
  res.writeHead(code, { "content-type": "application/json" });
  res.end(data);
}

async function serveStatic(req, res) {
  // Strip query, prevent path traversal, default to index.html.
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === "/") path = "/index.html";
  const full = normalize(join(WEB_DIST, path));
  if (!full.startsWith(WEB_DIST)) {
    res.writeHead(403).end("forbidden");
    return;
  }
  try {
    const file = await readFile(full);
    res.writeHead(200, { "content-type": MIME[extname(full)] || "application/octet-stream" });
    res.end(file);
  } catch {
    // SPA fallback: unknown non-API path -> index.html.
    try {
      const html = await readFile(join(WEB_DIST, "index.html"));
      res.writeHead(200, { "content-type": "text/html" });
      res.end(html);
    } catch {
      res.writeHead(404).end("build the PWA first: cd web && npm run build");
    }
  }
}

const server = createServer(async (req, res) => {
  if (req.url === "/api/status" && req.method === "GET") {
    return json(res, 200, { status: m5.status });
  }

  if (req.url === "/api/press" && req.method === "POST") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let action;
    try {
      action = JSON.parse(raw || "{}").action;
    } catch {
      return json(res, 400, { error: "bad json" });
    }
    const key = KEYS[action];
    if (!key) return json(res, 400, { error: `unknown action: ${action}` });
    try {
      m5.press(key);
      return json(res, 200, { ok: true });
    } catch (err) {
      return json(res, 503, { error: err.message });
    }
  }

  if (req.url === "/api/keyboard" && req.method === "POST") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let key;
    try {
      key = JSON.parse(raw || "{}").key;
    } catch {
      return json(res, 400, { error: "bad json" });
    }
    if (m5.status !== "connected") {
      return json(res, 503, { error: `not connected (status: ${m5.status})` });
    }
    if (!typeKey(m5, key)) return json(res, 400, { error: `unknown key: ${key}` });
    return json(res, 200, { ok: true });
  }

  if (req.url === "/api/apps" && req.method === "GET") {
    // What the PWA renders as shortcuts: id + display name, no raw app ids.
    const apps = Object.entries(APPS).map(([id, a]) => ({ id, name: a.name }));
    return json(res, 200, { apps });
  }

  if (req.url === "/api/launch" && req.method === "POST") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let id;
    try {
      id = JSON.parse(raw || "{}").id;
    } catch {
      return json(res, 400, { error: "bad json" });
    }
    const app = APPS[id];
    if (!app) return json(res, 400, { error: `unknown app: ${id}` });
    const appIds = [app.appId, ...(app.fallbackAppIds || [])];
    let lastError = null;
    for (const appId of appIds) {
      try {
        await m5.launch(appId);
        return json(res, 200, { ok: true, appId });
      } catch (err) {
        lastError = err;
      }
    }
    return json(res, 502, { error: lastError?.message || "launch failed" });
  }

  if (req.url?.startsWith("/api/")) return json(res, 404, { error: "not found" });

  return serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`M5 bridge on http://localhost:${PORT}  (M5 at ${M5_IP})`);
  console.log(`On your iPhone open http://<this-machine-ip>:${PORT}`);
});
