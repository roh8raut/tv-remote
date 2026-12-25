// Talks to the local bridge, never to the M5 directly.
// The UI imports only from here, so it never sees a Samsung key code.

export type Status = "disconnected" | "connecting" | "connected" | "unauthorized";

// Must match the keys in server/keys.mjs.
export type Action =
  | "power"
  | "volumeUp"
  | "volumeDown"
  | "mute"
  | "up"
  | "down"
  | "left"
  | "right"
  | "enter"
  | "back"
  | "home"
  | "menu"
  | "source"
  | "pc"
  | "play"
  | "pause"
  | "stop"
  | "rewind"
  | "fastForward";

export async function getStatus(): Promise<Status> {
  const res = await fetch("/api/status");
  if (!res.ok) return "disconnected";
  const body = (await res.json()) as { status: Status };
  return body.status;
}

// Resolves on success, throws with the bridge's error message otherwise.
export async function press(action: Action): Promise<void> {
  const res = await fetch("/api/press", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `press failed (${res.status})`);
  }
}

export type AppShortcut = { id: string; name: string };

export async function getApps(): Promise<AppShortcut[]> {
  const res = await fetch("/api/apps");
  if (!res.ok) return [];
  const body = (await res.json()) as { apps: AppShortcut[] };
  return body.apps;
}

export async function launch(id: string): Promise<void> {
  const res = await fetch("/api/launch", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `launch failed (${res.status})`);
  }
}
