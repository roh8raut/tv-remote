#!/usr/bin/env node
// Finds JioHotstar's real app id by probing known candidate ids against the
// M5's REST API. Enumeration (ed.installedApp.get) isn't supported on this
// firmware, so we check ids one by one.
//
// Usage:
//   node probe-jio.mjs <M5_IP>
//
// Opening JioHotstar on the monitor first helps: an installed app reports
// running=true when it's foreground, which confirms the match beyond doubt.

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-jio.mjs <M5_IP>");
  process.exit(1);
}

// JioHotstar / Hotstar / Disney+ Hotstar candidate ids across regions+firmware.
const CANDIDATES = {
  "JioHotstar (A)": "3202203025957",
  "JioHotstar (B)": "3202401029268",
  "JioHotstar (C)": "3202012019768",
  "Hotstar (D)": "3201601007625",
  "Hotstar (E)": "3201701015443",
  "Disney+ Hotstar (F)": "3201901017640",
  "Hotstar legacy": "org.tizen.hotstar",
  "JioCinema": "3202201025198",
};

async function appInfo(appId) {
  try {
    const res = await fetch(`http://${ip}:8001/api/v2/applications/${appId}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

let any = false;
for (const [name, id] of Object.entries(CANDIDATES)) {
  const info = await appInfo(id);
  if (info) {
    any = true;
    const run = info.running ? "  <-- RUNNING NOW" : "";
    console.log(`  ${name.padEnd(22)} id=${id}  installed${run}`);
  }
}

if (!any) {
  console.log("Still no match. Open JioHotstar ON THE MONITOR and rerun.");
  console.log("If it still finds nothing, its id isn't in this list yet — tell me.");
} else {
  console.log("\nPaste this back — I'll wire the matching id as a shortcut.");
}
