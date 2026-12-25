// Swipe surface that turns drag distance into discrete arrow-key presses.
// Port of web/src/Touchpad.tsx: pointer events -> PanResponder (built into
// React Native, no extra native dependency). The M5 has no pointer mode, so
// "cursor" here means moving the on-screen focus one step per THRESHOLD
// points dragged. A tap (no real drag) = OK.

import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type GestureResponderHandlers,
} from 'react-native';

import type { Action } from '@/lib/remote';
import { Colors, Radius } from '@/theme';

// Points of travel per arrow press. Lower = more sensitive. Tuned for a
// phone screen; one comfortable swipe should step a few cells.
const THRESHOLD = 36;

// A gesture shorter than this (in points) counts as a tap, not a swipe.
const TAP_SLOP = 10;

type Props = {
  send: (a: Action) => void;
  disabled: boolean;
};

export function Touchpad({ send, disabled }: Props) {
  // Last point we fired from, and total travel, kept across move events.
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(0);
  const [active, setActive] = useState(false);

  // Built in an effect (not during render) so the handlers can safely touch
  // the refs above and still always see the latest send/disabled props.
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers>({});

  useEffect(() => {
    const responder = PanResponder.create({
      // Claim the touch on touch-down so the ScrollView doesn't scroll while
      // the user is swiping on the pad.
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,

      onPanResponderGrant: (e) => {
        if (disabled) return;
        anchor.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
        moved.current = 0;
        setActive(true);
      },

      onPanResponderMove: (e) => {
        if (disabled || !anchor.current) return;
        const { pageX: x, pageY: y } = e.nativeEvent;
        const dx = x - anchor.current.x;
        const dy = y - anchor.current.y;
        moved.current += Math.abs(dx) + Math.abs(dy);

        // Fire along the dominant axis once travel crosses the threshold,
        // then re-anchor so a long drag keeps emitting presses as it goes.
        if (Math.abs(dx) >= THRESHOLD || Math.abs(dy) >= THRESHOLD) {
          if (Math.abs(dx) > Math.abs(dy)) {
            send(dx > 0 ? 'right' : 'left');
          } else {
            send(dy > 0 ? 'down' : 'up');
          }
          anchor.current = { x, y };
        }
      },

      onPanResponderRelease: () => {
        setActive(false);
        if (disabled || !anchor.current) {
          anchor.current = null;
          moved.current = 0;
          return;
        }
        // Barely moved => treat as a tap => select.
        if (moved.current < TAP_SLOP) send('enter');
        anchor.current = null;
        moved.current = 0;
      },

      onPanResponderTerminate: () => {
        setActive(false);
        anchor.current = null;
        moved.current = 0;
      },
    });
    setPanHandlers(responder.panHandlers);
  }, [send, disabled]);

  const lit = active && !disabled;

  return (
    <View
      {...panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Touchpad: swipe to move, tap to select"
      style={[styles.touchpad, lit && styles.touchpadActive, disabled && styles.disabled]}>
      <LinearGradient
        pointerEvents="none"
        colors={[lit ? Colors.touchpadActive : Colors.touchpadIdle, 'rgba(23,23,31,0)']}
        start={{ x: 0.5, y: 0.42 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.ring}>
        <View style={styles.core} />
      </View>
      <Text style={styles.title}>Ready to play</Text>
      <Text style={styles.hint}>SWIPE TO MOVE · TAP TO SELECT</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  touchpad: {
    minHeight: 210,
    borderRadius: Radius.touchpad,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  touchpadActive: {
    backgroundColor: Colors.surfacePress,
  },
  disabled: {
    opacity: 0.4,
  },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'rgba(139, 92, 246, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: Colors.accent,
    shadowOpacity: 0.8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  core: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
    shadowColor: '#fff',
    shadowOpacity: 0.8,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 0 },
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  hint: {
    color: Colors.muted,
    fontSize: 10,
    letterSpacing: 1.4,
    fontWeight: '600',
  },
});
