#!/usr/bin/env node
// Reads the running app via Samsung's extended app endpoints, without
// knowing the id in advance. Run with JioHotstar OPEN on the monitor.
//
// Usage:
//   node probe-dial.mjs <M5_IP>
//
// Strategy: the v2 REST API also answers /api/v2/applications (no id) on some
// firmwares with a list; and the device info endpoint is always available.
// We dump whatever these return so we can read JioHotstar's id straight off
// the monitor instead of guessing.

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-dial.mjs <M5_IP>");
  process.exit(1);
}

async function get(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } catch (e) {
    return { ok: false, status: 0, text: String(e.message) };
  }
}

const endpoints = [
  `http://${ip}:8001/api/v2/applications`,
  `http://${ip}:8001/api/v2/`,
  `http://${ip}:8080/ws/apps/`,
];

for (const url of endpoints) {
  console.log(`\n=== GET ${url} ===`);
  const r = await get(url);
  console.log(`status ${r.status}`);
  // Print the first chunk; ids/names will be visible in the body.
  console.log(r.text.slice(0, 2000));
}

console.log("\n---");
console.log("Look for a JioHotstar entry above and copy its id/appId value.");
console.log("If everything is 404/empty, tell me and we'll try an SSDP scan.");
