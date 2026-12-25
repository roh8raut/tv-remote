#!/usr/bin/env node
// Lists apps the M5 reports, and resolves known streaming apps to their
// real installed app IDs on THIS monitor.
//
// Usage:
//   node probe-apps.mjs <M5_IP>
//
// Samsung's REST API on port 8001 answers per-app status at
//   GET http://<ip>:8001/api/v2/applications/<appId>
// It returns the app's visible flag when installed, 404 when not. There's no
// reliable "list everything" endpoint across firmwares, so we probe a set of
// well-known streaming app IDs and report which ones exist here.

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-apps.mjs <M5_IP>");
  process.exit(1);
}

// Well-known Tizen app IDs. Some apps publish more than one ID across
// regions/firmware, so we list candidates and keep whichever responds.
const CANDIDATES = {
  "YouTube": ["111299001912"],
  "Netflix": ["3201907018807"],
  "Prime Video": ["3201910019365", "3201512006785"],
  "Disney+": ["3201901017640"],
  "Disney+ Hotstar": ["3201901017640", "org.tizen.hotstar"],
  "Spotify": ["3201606009684"],
  "Apple TV": ["3201807016597"],
};

async function appInfo(appId) {
  const url = `http://${ip}:8001/api/v2/applications/${appId}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const found = {};
for (const [name, ids] of Object.entries(CANDIDATES)) {
  for (const id of ids) {
    const info = await appInfo(id);
    if (info) {
      found[name] = { appId: id, running: info.running, visible: info.visible };
      break;
    }
  }
}

if (Object.keys(found).length === 0) {
  console.log("No known streaming apps responded.");
  console.log("Either none are installed, or port 8001 isn't answering.");
  console.log("Check the M5 is on and these apps are installed from its app store.");
} else {
  console.log("Installed apps found on this M5:\n");
  for (const [name, info] of Object.entries(found)) {
    console.log(`  ${name.padEnd(18)} id=${info.appId}  running=${info.running}`);
  }
  console.log("\nPaste this output back and I'll wire these exact IDs into the shortcuts.");
}
