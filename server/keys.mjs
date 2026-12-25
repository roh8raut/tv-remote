// UI action name -> Samsung Tizen key code.
// The PWA sends action names; this is the ONLY place the mapping lives.
// Add a button to the UI => add one line here. The PWA stays Samsung-agnostic.

export const KEYS = {
  power: "KEY_POWER",

  volumeUp: "KEY_VOLUP",
  volumeDown: "KEY_VOLDOWN",
  mute: "KEY_MUTE",

  up: "KEY_UP",
  down: "KEY_DOWN",
  left: "KEY_LEFT",
  right: "KEY_RIGHT",
  enter: "KEY_ENTER",
  back: "KEY_RETURN",

  home: "KEY_HOME",
  menu: "KEY_MENU",
  source: "KEY_SOURCE",

  // Jump straight to the PC's HDMI input. Set this to whichever HDMI key your
  // M5 honors (KEY_HDMI / KEY_HDMI1 / KEY_HDMI2) — confirm with probe.mjs.
  pc: "KEY_HDMI",

  play: "KEY_PLAY",
  pause: "KEY_PAUSE",
  stop: "KEY_STOP",
  rewind: "KEY_REWIND",
  fastForward: "KEY_FF",
};
