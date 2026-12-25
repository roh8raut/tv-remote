// Design tokens for the v2 "Smart Monitor Remote" look (see docs/redesign-spec.md).
// Graphite surfaces, steel-blue accent, teal trackpad orb.

export const Colors = {
  bg: '#0B0C0F',
  bgElev: '#101216',
  surface: '#15171C',
  surfaceHigh: '#1B1E24',
  surfacePress: '#242832',
  border: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.14)',
  text: '#F5F6F8',
  textMuted: '#8B909A',
  textFaint: '#5E636C',
  accent: '#3D9BFF',
  success: '#3DDC84',
  danger: '#FF453A',
  orbCore: '#E6F2F6',
  orbHalo: 'rgba(126,180,204,0.40)',
  orbRing: 'rgba(110,160,190,0.22)',
  tealTint: 'rgba(79,200,190,0.10)',
} as const;

export const Radius = {
  card: 24,
  tile: 18,
  button: 16,
  pill: 999,
} as const;

export const Layout = {
  maxWidth: 440,
  padH: 18,
  gap: 14,
  gridGap: 10,
} as const;
