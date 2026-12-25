// Stroke icons for the remote UI. react-native-svg is bundled in Expo Go, so
// no native build is needed.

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

export function SpeakerIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 9v6h4l5 4V5L8 9z" />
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

export function GearIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Circle cx={12} cy={12} r={3.2} />
      <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </StrokeSvg>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M6 15l6-6 6 6" />
    </StrokeSvg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M6 9l6 6 6-6" />
    </StrokeSvg>
  );
}

// Up + down chevrons stacked — the centre glyph of the Up/Down rocker.
export function ChevronsUpDownIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M8 9l4-4 4 4" />
      <Path d="M8 15l4 4 4-4" />
    </StrokeSvg>
  );
}

// Tab bar: a slim remote with a power dot and two buttons.
export function RemoteIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={7} y={2.5} width={10} height={19} rx={4} />
      <Circle cx={12} cy={7} r={1.1} fill={props.color ?? Colors.text} stroke="none" />
      <Path d="M9.5 12h5M9.5 15.5h5" />
    </StrokeSvg>
  );
}

// Tab bar: a trackpad surface with a touch point.
export function TrackpadIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={3} y={5} width={18} height={14} rx={4} />
      <Circle cx={12} cy={11.5} r={2} />
      <Path d="M9 19h6" />
    </StrokeSvg>
  );
}

export function KeyboardIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Rect x={2.5} y={6} width={19} height={12} rx={2.5} />
      <Path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8" />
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

// Two sliders — kept for compatibility with older screens.
export function SlidersIcon(props: IconProps) {
  return (
    <StrokeSvg {...props}>
      <Path d="M4 8h8M17 8h3M4 16h3M12 16h8" />
      <Circle cx={14.5} cy={8} r={2.5} />
      <Circle cx={9.5} cy={16} r={2.5} />
    </StrokeSvg>
  );
}
