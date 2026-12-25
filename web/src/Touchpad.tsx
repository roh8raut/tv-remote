import { useRef } from "react";
import type { Action } from "./remote";

// Swipe surface that turns drag distance into discrete arrow-key presses.
// The M5 has no pointer mode, so "cursor" here means moving the on-screen
// focus one step per THRESHOLD pixels dragged. A tap (no real drag) = OK.

// Pixels of travel per arrow press. Lower = more sensitive. Tuned for a
// phone screen; one comfortable swipe should step a few cells.
const THRESHOLD = 36;

// A gesture shorter than this (in px) counts as a tap, not a swipe.
const TAP_SLOP = 10;

export function Touchpad({
  send,
  disabled,
}: {
  send: (a: Action) => void;
  disabled: boolean;
}) {
  // Last point we fired from, and total travel, kept across move events.
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(0);

  const onStart = (e: React.PointerEvent) => {
    if (disabled) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    anchor.current = { x: e.clientX, y: e.clientY };
    moved.current = 0;
  };

  const onMove = (e: React.PointerEvent) => {
    if (disabled || !anchor.current) return;
    const dx = e.clientX - anchor.current.x;
    const dy = e.clientY - anchor.current.y;
    moved.current += Math.abs(dx) + Math.abs(dy);

    // Fire along the dominant axis once travel crosses the threshold, then
    // re-anchor so a long drag keeps emitting presses as it goes.
    if (Math.abs(dx) >= THRESHOLD || Math.abs(dy) >= THRESHOLD) {
      if (Math.abs(dx) > Math.abs(dy)) {
        send(dx > 0 ? "right" : "left");
      } else {
        send(dy > 0 ? "down" : "up");
      }
      anchor.current = { x: e.clientX, y: e.clientY };
    }
  };

  const onEnd = () => {
    if (disabled || !anchor.current) return;
    // Barely moved => treat as a tap => select.
    if (moved.current < TAP_SLOP) send("enter");
    anchor.current = null;
    moved.current = 0;
  };

  return (
    <div
      className={`touchpad ${disabled ? "disabled" : ""}`}
      onPointerDown={onStart}
      onPointerMove={onMove}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
      role="application"
      aria-label="Touchpad: swipe to move, tap to select"
    >
      <span className="touchpad-ring" aria-hidden="true">
        <span className="touchpad-core" />
      </span>
      <span className="touchpad-title">Ready to play</span>
      <span className="touchpad-hint">SWIPE TO MOVE · TAP TO SELECT</span>
    </div>
  );
}
