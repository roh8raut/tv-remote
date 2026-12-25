import { useEffect, useState, type ReactNode } from "react";
import {
  getStatus,
  press,
  getApps,
  launch,
  type Action,
  type Status,
  type AppShortcut,
} from "./remote";
import { Touchpad } from "./Touchpad";
import { BRANDS } from "./appIcons";

export default function App() {
  const [status, setStatus] = useState<Status>("connecting");
  const [error, setError] = useState<string | null>(null);
  const [apps, setApps] = useState<AppShortcut[]>([]);

  // Check status on demand, not on a timer. Called once at load and whenever
  // the user taps the status pill or a command fails.
  const refresh = async () => {
    const s = await getStatus().catch(() => "disconnected" as Status);
    setStatus(s);
  };

  // One-time load: fetch app shortcuts and an initial status reading.
  useEffect(() => {
    getApps().then(setApps).catch(() => setApps([]));
    refresh();
  }, []);

  const send = async (action: Action) => {
    setError(null);
    try {
      await press(action);
      navigator.vibrate?.(10);
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
      refresh(); // a failed press usually means we dropped — resync the pill
    }
  };

  const open = async (id: string) => {
    setError(null);
    try {
      await launch(id);
      navigator.vibrate?.(10);
    } catch (e) {
      setError(e instanceof Error ? e.message : "launch failed");
      refresh();
    }
  };

  const disabled = status !== "connected";

  return (
    <main className="remote">
      <Header status={status} onRefresh={refresh} />

      <div className="grid-3">
        <Card onPress={() => send("power")} icon={ICONS.power} label="Power" aria="Power" className="power" disabled={disabled} />
        <Card onPress={() => send("home")} icon={ICONS.home} label="Home" aria="Home" disabled={disabled} />
        <Card onPress={() => send("back")} icon={ICONS.back} label="Back" aria="Back" disabled={disabled} />
      </div>

      {apps.length > 0 && (
        <div className="apps" role="group" aria-label="App shortcuts">
          {apps.map((app) => (
            <AppTile key={app.id} id={app.id} name={app.name} onPress={() => open(app.id)} disabled={disabled} />
          ))}
        </div>
      )}

      <div className="grid-2">
        <Card onPress={() => send("source")} icon={ICONS.source} label="Source" aria="Source" disabled={disabled} />
        <Card onPress={() => send("menu")} icon={ICONS.menu} label="Menu" aria="Menu" disabled={disabled} />
      </div>

      <Touchpad send={send} disabled={disabled} />

      <div className="grid-3">
        <Card onPress={() => send("pc")} icon={ICONS.pc} label="PC" aria="Switch to PC" className="pc" disabled={disabled} />
        <Card onPress={() => send("volumeDown")} icon={ICONS.volDown} label="Vol −" aria="Volume down" disabled={disabled} />
        <Card onPress={() => send("volumeUp")} icon={ICONS.volUp} label="Vol +" aria="Volume up" disabled={disabled} />
      </div>

      <div className="grid-3">
        <Card onPress={() => send("rewind")} icon={ICONS.rewind} label="Rewind" aria="Rewind" disabled={disabled} />
        <Card onPress={() => send("play")} icon={ICONS.play} label="Play" aria="Play" disabled={disabled} />
        <Card onPress={() => send("pause")} icon={ICONS.pause} label="Pause" aria="Pause" disabled={disabled} />
      </div>

      <div className="grid-2">
        <Card onPress={() => send("mute")} icon={ICONS.mute} label="Mute" aria="Mute" disabled={disabled} />
        <Card onPress={() => send("fastForward")} icon={ICONS.ff} label="Forward" aria="Fast forward" disabled={disabled} />
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}

function Header({ status, onRefresh }: { status: Status; onRefresh: () => void }) {
  const online = status === "connected";
  const text: Record<Status, string> = {
    connected: "Online",
    connecting: "Connecting",
    disconnected: "Offline",
    unauthorized: "Authorize",
  };
  return (
    <header className="header">
      <div className="brand">
        <div className="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <rect x="4" y="11" width="3" height="9" rx="1.5" fill="#fff" />
            <rect x="10.5" y="6" width="3" height="14" rx="1.5" fill="#fff" />
            <rect x="17" y="3" width="3" height="17" rx="1.5" fill="#fff" />
          </svg>
        </div>
        <div className="brand-text">
          <span className="eyebrow">LUMO REMOTE</span>
          <span className="title">TV Remote</span>
        </div>
      </div>
      <button
        className={`pill ${online ? "pill-on" : "pill-off"}`}
        onClick={onRefresh}
        aria-label={`Status: ${text[status]}. Tap to refresh.`}
      >
        <span className="pill-dot" aria-hidden="true" />
        {text[status]}
      </button>
    </header>
  );
}

function Card({
  onPress,
  icon,
  label,
  aria,
  className = "",
  disabled,
}: {
  onPress: () => void;
  icon: ReactNode;
  label: string;
  aria: string;
  className?: string;
  disabled: boolean;
}) {
  return (
    <button className={`card ${className}`} onClick={onPress} aria-label={aria} disabled={disabled}>
      <span className="card-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="card-label">{label}</span>
    </button>
  );
}

function AppTile({
  id,
  name,
  onPress,
  disabled,
}: {
  id: string;
  name: string;
  onPress: () => void;
  disabled: boolean;
}) {
  const brand = BRANDS[id];
  const style = brand ? { background: brand.bg } : undefined;
  return (
    <button
      className={`app-tile ${brand ? "" : "app-plain"}`}
      style={style}
      onClick={onPress}
      aria-label={`Open ${name}`}
      disabled={disabled}
    >
      <span className="app-logo" aria-hidden="true">
        {brand ? brand.icon : name}
      </span>
      <span className="app-name" style={brand ? { color: brand.fg } : undefined}>
        {name}
      </span>
    </button>
  );
}

// Stroke icons sized to inherit currentColor.
const ICONS = {
  power: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M12 3v9" />
      <path d="M6.6 6.6a8 8 0 1 0 10.8 0" />
    </svg>
  ),
  home: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M4 11l8-7 8 7" />
      <path d="M6 10v9h12v-9" />
    </svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M10 6L5 11l5 5" />
      <path d="M5 11h10a4 4 0 0 1 4 4v2" />
    </svg>
  ),
  source: (
    <svg viewBox="0 0 24 24" className="ico">
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  pc: (
    <svg viewBox="0 0 24 24" className="ico">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
      <path d="M10 9l3 2-3 2" />
    </svg>
  ),
  volUp: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M17 9a4 4 0 0 1 0 6" />
    </svg>
  ),
  volDown: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M17 11h4" />
    </svg>
  ),
  mute: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16 9l5 6M21 9l-5 6" />
    </svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M7 5l12 7-12 7z" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" className="ico">
      <rect x="7" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  ),
  rewind: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M11 6L4 12l7 6zM20 6l-7 6 7 6z" />
    </svg>
  ),
  ff: (
    <svg viewBox="0 0 24 24" className="ico">
      <path d="M13 6l7 6-7 6zM4 6l7 6-7 6z" />
    </svg>
  ),
};
