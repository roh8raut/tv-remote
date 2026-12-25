// Brand look per app id (ids match server/apps.mjs). Ported from
// web/src/appIcons.tsx: CSS gradient -> expo-linear-gradient, inline SVG ->
// react-native-svg. Unknown ids fall back to a neutral tile in AppTile.

import type { ReactNode } from 'react';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

export type Brand = {
  // expo-linear-gradient wants at least two colors.
  gradient: readonly [string, string];
  fg: string;
  icon: ReactNode;
};

export const BRANDS: Record<string, Brand> = {
  tizentube: {
    gradient: ['#35c8ff', '#c3edff'],
    fg: 'rgba(20,30,50,0.85)',
    icon: (
      <Svg width={40} height={40} viewBox="0 0 40 40">
        <Circle cx={20} cy={20} r={13} stroke="#3d2650" strokeWidth={3.2} fill="none" />
        <Path d="M17 13.8v12.4L28 20z" fill="#3d2650" />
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
