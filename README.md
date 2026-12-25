# M5 Remote

iPhone remote for a Samsung M5 Smart Monitor. A React PWA talks to a small
Node bridge on your home network; the bridge holds the WebSocket to the M5.

The browser can't reach the M5 directly (self-signed TLS + mixed-content
rules), so the bridge exists to do what Safari can't: ignore the cert, hold
the pairing token, and keep the connection alive.

```
iPhone PWA  ──http──▶  Node bridge  ──wss──▶  Samsung M5
```

## One-time setup

```bash
npm install                 # bridge deps (ws)
cd web && npm install && npm run build && cd ..
```

## Run

```bash
M5_IP=192.168.1.42 npm start
```

Then on your iPhone (same Wi-Fi) open `http://<this-machine-ip>:3000` and
add it to the Home Screen (Share → Add to Home Screen).

First connection shows an Allow prompt on the monitor; the token is saved to
`server/.token` so later runs skip it.

## Develop

```bash
M5_IP=192.168.1.42 npm start      # bridge on :3000
cd web && npm run dev             # Vite on :5173, proxies /api to the bridge
```

## Mobile app (Expo / React Native)

`mobile/` is the native port of the PWA. The bridge is unchanged.

```bash
cd mobile
npm install
npm start            # Expo — scan the QR with Expo Go (same Wi-Fi)
```

The app defaults to the bridge on the Mac running Metro
(`http://<metro-host>:3000`, taken from Expo's `hostUri`). Override it in the
**Settings** tab (saved in AsyncStorage), or set
`EXPO_PUBLIC_BRIDGE_URL=http://<mac-ip>:3000`. Don't use `localhost` — on the
phone that means the phone itself. In a standalone build `hostUri` is absent,
so set the address in Settings the first time.

The UI has three tabs: **Remote** (quick actions, trackpad, transport, volume /
up-down rockers, PC, Quick Launch apps), **Trackpad** (swipe sensitivity and
haptics) and **Settings** (device name, bridge address, connection tips). The
redesign is documented in `docs/redesign-spec.md`.

Everything the app uses (`expo-linear-gradient`, `expo-haptics`,
`react-native-svg`, AsyncStorage, safe-area-context) ships inside Expo Go, so
no custom dev client is needed.

## Add a button

1. Add one line to `server/keys.mjs` (action name → Samsung key).
2. Add the action to the `Action` type in `web/src/remote.ts` and
   `mobile/src/lib/remote.ts`.
3. Add a `<Btn>` in `web/src/App.tsx` and a `<QuickButton>` (or rocker half) in
   `mobile/src/app/(tabs)/index.tsx`.

## Debug

`node probe.mjs <M5_IP>` sends one key straight to the monitor.
