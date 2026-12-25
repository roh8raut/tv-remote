// Stroke icons ported 1:1 from the inline SVGs in web/src/App.tsx.
// react-native-svg is bundled in Expo Go, so no native build is needed.

import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors } from '@/theme';

export type IconProps = { size?: number; color?: string };

function StrokeSvg({
  size = 24,
  color = Colors.text,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round">
      {children}
    </Svg>
  );
}

export function PowerIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M12 3v9" />
      <Path d="M6.6 6.6a8 8 0 1 0 10.8 0" />
    </StrokeSvg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 11l8-7 8 7" />
      <Path d="M6 10v9h12v-9" />
    </StrokeSvg>
  );
}

export function BackIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M10 6L5 11l5 5" />
      <Path d="M5 11h10a4 4 0 0 1 4 4v2" />
    </StrokeSvg>
  );
}

export function SourceIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={3} y={5} width={18} height={12} rx={2} />
      <Path d="M8 21h8M12 17v4" />
    </StrokeSvg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 7h16M4 12h16M4 17h16" />
    </StrokeSvg>
  );
}

export function PcIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={3} y={4} width={18} height={12} rx={2} />
      <Path d="M8 20h8M12 16v4" />
      <Path d="M10 9l3 2-3 2" />
    </StrokeSvg>
  );
}

export function VolUpIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
      <Path d="M17 9a4 4 0 0 1 0 6" />
    </StrokeSvg>
  );
}

export function VolDownIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
      <Path d="M17 11h4" />
    </StrokeSvg>
  );
}

export function MuteIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
      <Path d="M16 9l5 6M21 9l-5 6" />
    </StrokeSvg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M7 5l12 7-12 7z" />
    </StrokeSvg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={7} y={5} width={4} height={14} rx={1} />
      <Rect x={14} y={5} width={4} height={14} rx={1} />
    </StrokeSvg>
  );
}

export function RewindIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M11 6L4 12l7 6zM20 6l-7 6 7 6z" />
    </StrokeSvg>
  );
}

export function FastForwardIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M13 6l7 6-7 6zM4 6l7 6-7 6z" />
    </StrokeSvg>
  );
}

// Brand mark: three rising bars, white on the accent gradient.
export function LogoIcon({ size = 22, color = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Rect x={4} y={11} width={3} height={9} rx={1.5} />
      <Rect x={10.5} y={6} width={3} height={14} rx={1.5} />
      <Rect x={17} y={3} width={3} height={17} rx={1.5} />
    </Svg>
  );
}

// Two sliders — opens the bridge settings screen.
export function SlidersIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 8h8M17 8h3M4 16h3M12 16h8" />
      <Circle cx={14.5} cy={8} r={2.5} />
      <Circle cx={9.5} cy={16} r={2.5} />
    </StrokeSvg>
  );
}
