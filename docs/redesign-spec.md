# M5 Remote — Mobile Redesign Spec (v2)

Status: **Draft for approval** · Scope: `mobile/` only · Bridge API unchanged.

## 1. Goals

- Match the "Smart Monitor Remote" reference: graphite dark UI, glassy rounded cards,
  hero trackpad, rocker row, quick-launch grid, bottom tab navigation.
- Replace reference controls the M5 has no support for (keyboard, mic, channel rocker,
  numeric keypad) with real bridge actions so no button is decorative.
- Keep the app to the screens actually needed: Remote, Trackpad settings, Settings.
  A separate Apps tab is **skipped** — Quick Launch on the Remote screen is the launcher
  (server apps: TizenTube, Netflix, Prime Video; JioHotstar once installed on the M5).
- Stay 100% Expo Go compatible (no new native modules, no custom dev client).
- Keep working in Expo Go (LAN dev) and in the standalone unsigned `.ipa`.

Non-goals for v2: Apps tab, numeric keypad (`KEY_0–9` needs new bridge keys), voice/mic,
channel keys, two-finger scroll, tablet layout.

## 2. Decisions

| # | Decision | Choice |
|---|---|---|
| 1 | Palette | Reference: neutral graphite + steel blue accent + teal orb |
| 2 | Header | "Smart Monitor Remote" · "Living Room Monitor" (editable) · status |
| 3 | Top row 4th button | Menu (`menu`) |
| 4 | Center small button | PC (`pc`) |
| 5 | Right rocker | Up / Down (`up`, `down`) |
| 6 | Bottom nav | 3 real tabs: Remote · Trackpad · Settings (Apps tab skipped) |
| 7 | Quick Launch | Local pin/hide via Edit + "Add App" picker (hidden apps) |
| 8 | Play/Pause | One toggle button: sends `play` / `pause` alternately |
| 9 | App shortcuts | TizenTube, Netflix, Prime Video (YouTube/Spotify removed); Hotstar once installed |

## 3. Design tokens (`src/theme.ts` replaces current values)

### Color

| Token | Value | Use |
|---|---|---|
| `bg` | `#0B0C0F` | screen background |
| `bgElev` | `#101216` | tab bar, sheets |
| `surface` | `#15171C` | cards, tiles |
| `surfaceHigh` | `#1B1E24` | quick-action buttons, inputs |
| `surfacePress` | `#242832` | pressed state |
| `border` | `rgba(255,255,255,0.07)` | card hairline |
| `borderStrong` | `rgba(255,255,255,0.14)` | dashed "Add App", inputs focus |
| `text` | `#F5F6F8` | primary text, icons |
| `textMuted` | `#8B909A` | subtitles, hints, inactive tabs |
| `textFaint` | `#5E636C` | section eyebrows (optional) |
| `accent` | `#3D9BFF` | active tab, links, primary button |
| `success` | `#3DDC84` | connected dot/text |
| `danger` | `#FF453A` | power icon, offline/errors |
| `orbCore` | `#E6F2F6` | trackpad orb center |
| `orbHalo` | `rgba(126,180,204,0.40)` | orb middle ring |
| `orbRing` | `rgba(110,160,190,0.22)` | orb outer ring |
| `tealTint` | `rgba(79,200,190,0.10)` | trackpad bottom-left gradient |

### Geometry

| Token | Value |
|---|---|
| `radius.card` | 24 |
| `radius.tile` | 18 |
| `radius.button` | 16 |
| `radius.pill` | 999 |
| `space` | 4, 8, 10, 12, 16, 18, 20, 24 |
| screen padding H | 18 |
| grid gap | 10 |
| max content width | 440, centered |
| button height | 52 (quick actions, transport), rocker 120, tile 68 (grid) |

### Type (system font, SF Pro on iOS)

| Role | Size / weight / tracking |
|---|---|
| Screen title | 20 / 700 |
| Subtitle | 13 / 500, muted |
| Button label | 13 / 700, uppercase optional |
| Card heading | 12 / 700, tracking 0.8, uppercase |
| Hint | 12 / 500, muted |
| Section eyebrow | 11 / 700, tracking 1.4, uppercase, muted |
| Tab label | 10 / 600 |
| Tile name | 11 / 700, tracking 0.6 |

## 4. Navigation

Expo Router tabs inside `src/app/(tabs)/`:

```
src/app/_layout.tsx          Stack (headerShown: false) → (tabs)
src/app/(tabs)/_layout.tsx   Custom tab bar (Tabs with tabBar prop)
src/app/(tabs)/index.tsx     Remote
src/app/(tabs)/trackpad.tsx  Trackpad settings
src/app/(tabs)/settings.tsx  Settings (bridge URL, device name, about)
```

- Tab bar: `bgElev` ~94% opacity, top hairline, 56 pt + bottom safe-area inset.
- Items (3, evenly spaced): Remote (remote icon), Trackpad (hand/touch icon),
  Settings (gear). Active = `accent` icon + label, inactive = `textMuted`. Each item is a
  44 pt target.
- No header navigation bar; every screen owns its own header using safe-area insets.
- Deep links: `/` Remote, `/trackpad`, `/settings`.

## 5. Screen: Remote (`(tabs)/index.tsx`)

ScrollView (vertical, no indicator) with content gap 14–16.

### 5.1 Header
- Left: title "Smart Monitor Remote" (20/700); below a row: device name (`textMuted` 13),
  "•", status dot (8) + status text + small chevron-down.
  - Status text: connected → `Connected` (`success`), connecting → `Connecting`,
    disconnected → `Offline` (`danger`), unauthorized → `Authorize` (`danger`).
  - Whole subtitle row is a `Pressable` → refresh status.
- Right: gear icon button (40×40, icon 24, `text`), → `/settings`.
- No brand logo, no "LUMO REMOTE" text (brand stays only in the app icon/splash).

### 5.2 Quick action row — 4 equal buttons
Power · Source · Mute · Menu. Icon 22 centered. Power icon is `danger`; others `text`.

### 5.3 Trackpad card
- Height ≈ 215; `surface` background; `radius.card`; 1 pt `border`;
  overflow hidden; `LinearGradient` teal tint from bottom-left → transparent.
- Corner brackets: four 16 pt L-marks inset 14, 2 pt lines in `rgba(255,255,255,0.22)`.
- Heading "TOUCH & SWIPE TRACKPAD" (12/700, tracking 0.8); hint
  "Swipe to browse · Tap to select" (12, muted). No two-finger mention.
- Orb centered in the lower 60%: concentric circles — outer 92/`orbRing` glow,
  mid 56/`orbHalo`, core 30/`orbCore` with soft outer glow.
  - Idle: gentle 3 s pulse loop on the outer ring (opacity 0.7 ↔ 1, scale 1 ↔ 1.06).
  - Active (finger down): core scales to 0.9, halo opacity → 1, ring brightens.
  - Disabled: card opacity 0.4.
- Gestures (port of current `Touchpad.tsx`):
  - `THRESHOLD` = saved sensitivity (`m5remote.trackpadThreshold`, default 32 pt, range 20–60).
  - `TAP_SLOP` = 10 pt.
  - Drag crossing threshold fires `left/right/up/down` along dominant axis and re-anchors;
    each fired press gives selection haptic.
  - Release with total travel < 10 pt fires `enter`.
  - Panel claims the touch on start (`PanResponder`) so ScrollView does not scroll during a swipe.

### 5.4 Transport row — 3 equal buttons
Back (`back`) · Home (`home`) · Play/Pause toggle.
- Toggle: local state `playing`; first tap sends `play` and flips to pause icon;
  next tap sends `pause`. State lives for the screen's lifetime.

### 5.5 Rocker row
Three columns, gap 10:
- **Volume rocker** (flex 1.1, height 120): two stacked `Pressable` halves sharing one card.
  Top: "VOL +" label + `VolUp` icon; center divider with speaker icon; bottom: `VolDown` +
  "VOL −". Pressed half gets `surfacePress` background.
- **PC button** (flex 0.8): small card centered vertically (height 64): `Pc` icon + "PC"
  label. Same button styling as quick actions.
- **Up/Down rocker** (flex 1.1, height 120): same shape as volume rocker.
  Top: chevron-up + "UP"; center: double chevron glyph; bottom: chevron-down + "DOWN".

### 5.6 Quick Launch
- Header row: eyebrow "QUICK LAUNCH APPS" left; right action text "Edit" (→ "Done" in edit mode),
  `accent`, 13/600.
- Grid: 3 columns, gap 10, tile height 68, `radius.tile`, flat (no shadow) like reference.
- Tiles = server apps from `/api/apps`, minus locally hidden ids, max 5, then one "+ Add App" tile.
  - Known brand (tizentube, netflix, prime, hotstar): brand gradient + logo, no label
    text needed (logos carry the name); name stays in accessibilityLabel.
  - Unknown id: `surface` tile with centered name.
- Edit mode:
  - Every app tile gets a minus badge (20 pt, top-right); tapping hides the app and persists it
    to `m5remote.hiddenApps`. Hidden apps leave the grid.
  - Add App tile stays; header action reads "Done".
- Non-edit mode: tapping a tile launches it (`/api/launch`); "+ Add App" opens the
  **Add App sheet** (RN `Modal`, transparent backdrop):
  - Title "Add App", list of hidden server apps with icon/name + "+" action (tap re-adds and
    closes sheet). If nothing is hidden → single line "All installed apps are already shown."
- If `/api/apps` is empty or unavailable: section hidden (same as today).
- If fewer than 5 visible apps, "Add App" occupies the next cell in reading order.

### 5.7 Error line
Centered `danger` 14 pt below the grid, `accessibilityRole="alert"`.
Failed press → message + refresh status. Unreachable bridge → "Bridge unreachable" /
"Bridge timed out". Missing bridge URL → notice under the header ("Set your Mac's bridge
address in Settings").

### 5.8 Disabled state
When status ≠ connected: all controls are disabled (opacity 0.4, not pressable) except
the status row (refresh), gear, and tab bar. Touchpad stays visible but dimmed.

## 6. Screen: Trackpad (`(tabs)/trackpad.tsx`)

Local-only preferences, persisted in AsyncStorage:
- **Sensitivity**: segmented row of 5 levels (Precise → Fast) mapping to thresholds
  `[48, 40, 32, 26, 20]`; the active segment highlighted `accent`. Default 32 ("Balanced").
  Live preview line: "Fires an arrow every N pt of swipe".
- **Haptics**: RN `Switch` (`m5remote.haptics`, default on). Applies to buttons, arrows, enter.
- Read-only tip card: how the pad works (swipe = arrows, tap = Enter/OK).

## 7. Screen: Settings (`(tabs)/settings.tsx`)

Reuses the existing bridge URL logic from `src/lib/bridge.ts`:
- **Device name**: TextInput, default "Living Room Monitor", saved to `m5remote.deviceName`,
  shown in the header subtitle. Empty input falls back to the default.
- **Bridge address**: current TextInput + Save, detected-from-Expo hint + "Use this",
  validation, and the HOW TO CONNECT tips card (keep `http://<mac-ip>:<port>` guidance;
  example port may be 3000 or whichever port the bridge runs on).
- Saving bridge address: stays on the screen, shows "Saved ✓" inline, and triggers a status
  refresh (no navigation back needed).
- **About**: app version (`Constants.expoConfig?.version`), current status, "Refresh".

## 8. State & storage

| Key | Type | Default | Where used |
|---|---|---|---|
| `m5remote.bridgeUrl` | string origin | Metro hostUri → `http://<host>:3000`, else null | bridge.ts |
| `m5remote.deviceName` | string | "Living Room Monitor" | Remote header, Settings |
| `m5remote.trackpadThreshold` | number (20–60) | 32 | Touchpad, Trackpad screen |
| `m5remote.haptics` | boolean | true | all haptics |
| `m5remote.hiddenApps` | JSON string[] | `[]` | Quick Launch, Add App sheet |

- `lib/prefs.ts` (new): typed get/set helpers for the four preference keys, each with default
  and corrupt-value fallback.
- `lib/bridge.ts`: unchanged API (`loadBridgeUrl`, `saveBridgeUrl`, `normalizeBridgeUrl`,
  `defaultBridgeUrl`).
- Play/pause is component state, not persisted.

## 9. Key → bridge action mapping (unchanged API)

| UI control | Action(s) |
|---|---|
| Power | `power` |
| Source | `source` |
| Mute | `mute` |
| Menu (top row) | `menu` |
| Back / Home | `back` / `home` |
| Play/Pause toggle | `play` ↔ `pause` |
| Vol + / − | `volumeUp` / `volumeDown` |
| PC | `pc` |
| Up / Down rocker | `up` / `down` |
| Trackpad swipe | `left` `right` `up` `down` |
| Trackpad tap | `enter` |
| App tile | `POST /api/launch { id }` |
| Status row / refresh | `GET /api/status` |
| App list | `GET /api/apps` |

Unused but still typed in `lib/remote.ts`: `stop`, `rewind`, `fastForward`.

## 10. Interaction & motion

- Press states: `scale 0.97` + `surfacePress` background (rocker halves: background only).
- No layout animation libraries. Orb pulse + active orb scale use RN `Animated`
  (`useNativeDriver: true`, transforms/opacity only).
- Haptics: light impact on button/tile press success; selection on each arrow fired;
  light on `enter`. All no-op when haptics is off or the call fails.
- Status refreshes on tab focus (`useFocusEffect`), on tapping the status row, and after a
  failed action. No polling timer.

## 11. Accessibility

- Every Pressable: `accessibilityRole="button"`, descriptive `accessibilityLabel`
  ("Volume up", "Switch to PC", "Open Netflix", "Trackpad: swipe to move, tap to select"),
  `accessibilityState={{ disabled }}`.
- Toggle: `accessibilityRole="switch"` / `accessibilityState={{ checked }}`.
- Touch targets ≥ 44 pt (rocker halves are 60 pt tall; quick actions 52).
- Text contrast: text on bg ≥ 12:1, muted on bg ≥ 4.6:1.

## 12. Expo Go compatibility check

| Library | Already in project? | In Expo Go? |
|---|---|---|
| expo-linear-gradient | yes | yes |
| expo-haptics | yes | yes |
| react-native-svg | yes | yes |
| @react-native-async-storage/async-storage | yes | yes |
| react-native-safe-area-context | yes | yes |
| RN `Animated`, `Modal`, `Switch`, `PanResponder` | built-in | yes |

No new packages required.

## 13. File plan

```
src/app/_layout.tsx              Stack → (tabs) only
src/app/(tabs)/_layout.tsx       Tabs + custom TabBar
src/app/(tabs)/index.tsx         Remote screen (replaces old index)
src/app/(tabs)/trackpad.tsx      Trackpad settings
src/app/(tabs)/settings.tsx      Settings (replaces old settings.tsx)
src/components/RemoteHeader.tsx  rewritten (title, device, status, gear)
src/components/QuickButton.tsx   icon button used in action/transport rows
src/components/Rocker.tsx        split rocker card (volume, up/down)
src/components/TouchpadCard.tsx  replaces Touchpad.tsx (brackets, orb, gradient, Animated)
src/components/AppTile.tsx       flat grid tile (68) + minus badge for edit mode
src/components/AddAppSheet.tsx   hidden-apps picker modal
src/components/TabBar.tsx        custom bottom tab bar
src/components/icons.tsx         add gear, chevronUp/Down, doubleChevron, tab icons
src/components/brandIcons.tsx    keep; add hotstar brand; resize logos for 68 pt tiles
src/lib/prefs.ts                 new preference helpers
src/lib/bridge.ts, remote.ts     unchanged
src/theme.ts                     new tokens from section 3
```

Old `src/app/settings.tsx` and `src/components/Touchpad.tsx` are removed when replaced.

## 14. Out of scope / later

- **Numeric tab**: requires `KEY_0`…`KEY_9` in `server/keys.mjs` + `Action` union.
- **Hotstar shortcut**: `node probe-apps.mjs 192.168.29.176` found only YouTube, Netflix,
  Prime Video and Spotify — JioHotstar / Disney+ Hotstar returned 404 for both candidate IDs
  (`3201901017640`, `org.tizen.hotstar`), so it is not installed on the M5 (or not answering
  on port 8001). Install JioHotstar from the Samsung Apps store on the monitor, rerun the
  probe, then add `hotstar: { name: "JioHotstar", appId: "<id>" }` to `server/apps.mjs` and a
  teal brand tile to `mobile/src/components/brandIcons.tsx`.
- **Extra app tiles**: add to `server/apps.mjs` after confirming the ID with the probe.
  Spotify has been removed from `server/apps.mjs` and `brandIcons.tsx`. YouTube's shortcut
  was replaced with **TizenTube**. The bridge tries the standalone TizenTube app
  (`xvvl3S1TT1.TizenTubeStandalone`, installed via TizenBrew Installer → Install from GitHub
  → `reisxd/TizenTube`) first, so the tile opens TizenTube directly; if it is not installed
  it falls back to TizenBrew (`xvvl3S1bvH.TizenBrewStandalone`, TizenBrewNextGeneration
  2.0.5), which opens TizenTube when it is set as the autolaunch module in TizenBrew's
  Settings (otherwise TizenBrew's module list appears). On this M5 (Tizen 6.5), the
  **`TizenTubeOld.wgt`** asset works as the standalone app; `TizenTubeCobalt.wgt` shows a black
  screen because its native Cobalt proxy service doesn't start.
- **Phone-keyboard typing in streaming apps**: not possible through the Samsung remote
  API. `SendInputString` only fills native Tizen text fields (Settings search, browser
  address bar, Wi-Fi password, login forms); Prime Video, Netflix and YouTube draw their
  own letter grids and never emit `ms.remote.imeStart`. Verified on this M5: with the
  Prime search bar open, `node probe-text.mjs 192.168.29.176 "hello" --wait` timed out
  with no IME event. Use the trackpad/arrows + Enter on the app's grid instead.
- **Two-finger scroll**, voice/mic, channel keys: unsupported by bridge/M5.
- iPad layout, light mode, app icon/splash artwork refresh.

## 15. Test checklist (Expo Go on device, bridge running)

1. Header shows device name, green dot + "Connected"; tap status → refreshes; gear → Settings.
2. Power/Source/Mute/Menu tap → monitor reacts + haptic tick.
3. Trackpad: swipe each direction fires arrows; long drag keeps firing; tap fires Enter;
   orb brightens while touching; scrolling the page does not trigger while swiping the pad.
4. Back/Home work; Play/Pause toggles icon and sends the alternate key each tap.
5. Vol ± halves, PC, Up/Down halves fire the right keys; pressed halves highlight.
6. Quick Launch shows the server apps (TizenTube, Netflix, Prime Video; Hotstar once added);
   tapping launches; Edit → minus hides a tile, persists after app reload; Done exits;
   "+ Add App" lists hidden apps, re-adding restores the tile.
7. Trackpad tab: sensitivity change immediately changes swipe threshold; haptics switch stops
   all vibration.
8. Settings: device name change reflects in header after returning; bridge URL validation /
   "Use this" / Save shows Saved ✓; wrong address → "Bridge unreachable" and dimmed controls.
9. Offline bridge: controls dimmed, status row refresh recovers after bridge restart.
10. Only 3 tabs; no dead buttons; no copy promising unsupported features (keyboard, mic,
    channel, two-finger).
11. Typecheck + lint + `expo export --platform ios` pass; `expo-doctor` clean.

## 16. Delivery phases

1. **Shell & theme** — tokens, new icons, 3-tab layout + custom tab bar, Remote static layout.
2. **Remote interactions** — touchpad card (orb + thresholds), play/pause toggle, rockers,
   haptics setting wiring.
3. **Secondary tabs** — Trackpad, Settings (device name, saved feedback), Quick Launch edit +
   Add App sheet, Hotstar brand tile.
4. **Polish & QA** — checklist on device, typecheck/lint/export, README update, commit, push
   (workflow rebuilds the unsigned `.ipa`).
