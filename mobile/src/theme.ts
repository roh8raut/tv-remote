// Palette and metrics ported from web/src/index.css (:root + constants).

export const Colors = {
  bg: '#0b0b10',
  surface: '#17171f',
  surface2: '#1e1e28',
  surfacePress: '#262632',
  text: '#f4f4f6',
  muted: '#8a8a98',
  accent: '#8b5cf6',
  accent2: '#6ee7ff',
  danger: '#ff5a6a',
  online: '#7ef0a6',
  onlineDot: '#4ade80',
  cardBorder: 'rgba(255, 255, 255, 0.05)',
  hairline: 'rgba(255, 255, 255, 0.06)',
  touchpadActive: 'rgba(139, 92, 246, 0.34)',
  touchpadIdle: 'rgba(139, 92, 246, 0.22)',
} as const;

export const Radius = {
  card: 22,
  touchpad: 26,
  pill: 999,
} as const;

export const Layout = {
  maxWidth: 420,
  gap: 16,
  gridGap: 12,
  padH: 18,
} as const;
