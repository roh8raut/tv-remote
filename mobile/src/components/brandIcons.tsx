// Brand look per app id (ids match server/apps.mjs). Ported from
// web/src/appIcons.tsx: CSS gradient -> expo-linear-gradient, inline SVG ->
// react-native-svg. Unknown ids fall back to a neutral tile in AppTile.

import type { ReactNode } from 'react';
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';

export type Brand = {
  // expo-linear-gradient wants at least two colors.
  gradient: readonly [string, string];
  fg: string;
  icon: ReactNode;
};

export const BRANDS: Record<string, Brand> = {
  youtube: {
    gradient: ['#ff5a5a', '#e60000'],
    fg: 'rgba(255,255,255,0.85)',
    icon: (
      <Svg width={52} height={36} viewBox="0 0 48 34">
        <Rect width={48} height={34} rx={9} fill="#fff" />
        <Path d="M20 10l12 7-12 7z" fill="#e60000" />
      </Svg>
    ),
  },
  netflix: {
    gradient: ['#2a2a2e', '#0a0a0b'],
    fg: 'rgba(255,255,255,0.7)',
    icon: (
      <Svg width={24} height={36} viewBox="0 0 22 34">
        <Path d="M3 1h5l6 16V1h5v32h-5L8 15v18H3z" fill="#e50914" />
      </Svg>
    ),
  },
  prime: {
    gradient: ['#4fc3f7', '#0b84c4'],
    fg: 'rgba(255,255,255,0.85)',
    icon: (
      <Svg width={84} height={32} viewBox="0 0 110 40">
        <SvgText x={2} y={26} fontFamily="Arial" fontWeight="700" fontSize={26} fill="#fff">
          prime
        </SvgText>
        <Path
          d="M6 33c22 7 44 7 66 0"
          stroke="#1ad1ff"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    ),
  },
};
