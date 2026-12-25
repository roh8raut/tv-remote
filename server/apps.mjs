// App shortcut id -> { name, appId } for apps installed on this M5.
// IDs confirmed present via probe-apps.mjs (192.168.29.176). Add a line here
// to add a shortcut; the app reads the list from /api/apps so it stays in sync
// automatically.
//
// JioHotstar (formerly Disney+ Hotstar) is not installed on this M5 yet —
// probe-apps.mjs got 404 for both known IDs. Once it's installed from the
// Samsung store and the probe resolves an ID, add:
//   hotstar: { name: "JioHotstar", appId: "3201901017640" },

export const APPS = {
  youtube: { name: "YouTube", appId: "111299001912" },
  netflix: { name: "Netflix", appId: "3201907018807" },
  prime: { name: "Prime Video", appId: "3201910019365" },
};
