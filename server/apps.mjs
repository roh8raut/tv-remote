// App shortcut id -> { name, appId } for apps installed on this M5.
// IDs confirmed present via probe-apps.mjs. Add a line here to add a shortcut;
// the PWA reads the list from /api/apps so it stays in sync automatically.

export const APPS = {
  youtube: { name: "YouTube", appId: "111299001912" },
  netflix: { name: "Netflix", appId: "3201907018807" },
  prime: { name: "Prime Video", appId: "3201910019365" },
  spotify: { name: "Spotify", appId: "3201606009684" },
};
