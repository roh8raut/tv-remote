#!/usr/bin/env node
// Finds an app's real id by asking the M5 what's running RIGHT NOW.
//
// Usage:
//   1. On the monitor, open the app you want (e.g. Hotstar) so it's foreground.
//   2. node probe-running.mjs <M5_IP>
//
// It probes a wide set of Hotstar/Disney candidate ids and reports any that
// exist, flagging the one currently running. If none match, open the app and
// we still can't read a generic "foreground app" id on every firmware, so the
// candidate sweep is the reliable path.

const ip = process.argv[2];
if (!ip) {
  console.error("Usage: node probe-running.mjs <M5_IP>");
  process.exit(1);
}

// Expanded Hotstar / Disney+ / JioHotstar candidate ids seen across regions.
const CANDIDATES = {
  "Disney+ Hotstar (A)": "3201901017640",
  "Disney+ Hotstar (B)": "3201601007625",
  "Hotstar (old)": "org.tizen.hotstar",
  "JioHotstar": "3202203025957",
  "Disney+ (US)": "3201901017640",
  "Disney+ (intl)": "3201902018122",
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
    console.log(`  ${name.padEnd(22)} id=${id}  installed  running=${info.running}${run}`);
  }
}

if (!any) {
  console.log("None of the Hotstar/Disney candidate ids responded.");
  console.log("Either it's not installed on the M5, or its id isn't in this list.");
  console.log("Make sure you opened Hotstar ON THE MONITOR, then rerun.");
} else {
  console.log("\nPaste this back — I'll add the matching id as a shortcut.");
}
