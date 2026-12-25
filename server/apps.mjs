// App shortcut id -> { name, appId } for apps installed on this M5.
// IDs confirmed present via probe-apps.mjs (192.168.29.176). Add a line here
// to add a shortcut; the app reads the list from /api/apps so it stays in sync
// automatically.
//
// JioHotstar (formerly Disney+ Hotstar) is not installed on this M5 yet —
// probe-apps.mjs got 404 for both known IDs. Once it's installed from the
// Samsung store and the probe resolves an ID, add:
//   hotstar: { name: "JioHotstar", appId: "3201901017640" },

// TizenTube runs as a TizenBrew module: launching the TizenBrew app opens
// TizenTube when it is set as the autolaunch module in TizenBrew's Settings
// (otherwise TizenBrew's module list appears). App id confirmed via
// GET /api/v2/applications/xvvl3S1bvH.TizenBrewStandalone ("TizenBrewNextGeneration" 2.0.5).
//
// Prefer the standalone TizenTube app (installed via TizenBrew Installer from
// GitHub `reisxd/TizenTube`, app id xvvl3S1TT1.TizenTubeStandalone) so the
// tile opens TizenTube itself, and fall back to TizenBrew when it is absent.
export const APPS = {
  tizentube: {
    name: "TizenTube",
    appId: "xvvl3S1TT1.TizenTubeStandalone",
    fallbackAppIds: ["xvvl3S1bvH.TizenBrewStandalone"],
  },
  netflix: { name: "Netflix", appId: "3201907018807" },
  prime: { name: "Prime Video", appId: "3201910019365" },
};
