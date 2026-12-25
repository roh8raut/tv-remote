// Hero trackpad card: corner brackets, teal tint, pulsing orb and the same
// swipe -> arrow / tap -> Enter gesture as the original Touchpad. The M5 has
// no pointer mode, so "cursor" means moving the on-screen focus one step per
// `threshold` points dragged.

import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  StyleSheet,
  Text,
  View,
  type GestureResponderHandlers,
} from 'react-native';

import type { Action } from '@/lib/remote';
import { Colors, Radius } from '@/theme';

// A gesture shorter than this (in points) counts as a tap, not a swipe.
const TAP_SLOP = 10;

type HapticKind = 'impact' | 'selection';

type Props = {
  send: (a: Action, haptic?: HapticKind) => void;
  disabled: boolean;
  threshold: number;
};

export function TouchpadCard({ send, disabled, threshold }: Props) {
  // Last point we fired from, and total travel, kept across move events.
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(0);
  const [active, setActive] = useState(false);

  // Animated values are created once via useState so reading them during
  // render is safe under the React Compiler lint rules.
  const [pulse] = useState(() => new Animated.Value(0));
  const [press] = useState(() => new Animated.Value(0));

  // Built in an effect (not during render) so the handlers can safely touch
  // the refs above and still always see the latest send/disabled/threshold.
  const [panHandlers, setPanHandlers] = useState<GestureResponderHandlers>({});

  useEffect(() => {
    const responder = PanResponder.create({
      // Claim the touch on touch-down so the ScrollView doesn't scroll while
      // the user is swiping on the pad. When disabled, let the page scroll.
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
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
        if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
          if (Math.abs(dx) > Math.abs(dy)) {
            send(dx > 0 ? 'right' : 'left', 'selection');
          } else {
            send(dy > 0 ? 'down' : 'up', 'selection');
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
        if (moved.current < TAP_SLOP) send('enter', 'impact');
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
  }, [send, disabled, threshold]);

  // Gentle 3 s pulse on the outer ring while idle.
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  // Finger down: core shrinks, halo brightens.
  useEffect(() => {
    Animated.timing(press, {
      toValue: active ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [active, press]);

  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const coreScale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] });
  const haloOpacity = press.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1] });

  return (
    <View
      {...panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Trackpad: swipe to move, tap to select"
      accessibilityState={{ disabled }}
      style={[styles.card, disabled && styles.disabled]}>
      <LinearGradient
        pointerEvents="none"
        colors={[Colors.tealTint, 'rgba(79,200,190,0)']}
        start={{ x: 0, y: 1 }}
        end={{ x: 0.75, y: 0.15 }}
        style={StyleSheet.absoluteFill}
      />

      <View pointerEvents="none" style={[styles.bracket, styles.tl]} />
      <View pointerEvents="none" style={[styles.bracket, styles.tr]} />
      <View pointerEvents="none" style={[styles.bracket, styles.bl]} />
      <View pointerEvents="none" style={[styles.bracket, styles.br]} />

      <View pointerEvents="none" style={styles.heading}>
        <Text style={styles.title}>TOUCH &amp; SWIPE TRACKPAD</Text>
        <Text style={styles.hint}>Swipe to browse · Tap to select</Text>
      </View>

      <View pointerEvents="none" style={styles.orbWrap}>
        <Animated.View
          style={[
            styles.ring,
            {
              opacity: active ? 1 : ringOpacity,
              transform: [{ scale: active ? 1.08 : ringScale }],
            },
          ]}
        />
        <Animated.View style={[styles.halo, { opacity: haloOpacity }]} />
        <Animated.View style={[styles.core, { transform: [{ scale: coreScale }] }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 215,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  disabled: {
    opacity: 0.4,
  },
  bracket: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  tl: {
    top: 14,
    left: 14,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderTopLeftRadius: 4,
  },
  tr: {
    top: 14,
    right: 14,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopRightRadius: 4,
  },
  bl: {
    bottom: 14,
    left: 14,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderBottomLeftRadius: 4,
  },
  br: {
    bottom: 14,
    right: 14,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderBottomRightRadius: 4,
  },
  heading: {
    position: 'absolute',
    top: 26,
    left: 28,
    right: 28,
    gap: 4,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: Colors.text,
  },
  hint: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  orbWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 26,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Colors.orbRing,
    shadowColor: '#7EB4CC',
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
  },
  halo: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.orbHalo,
  },
  core: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.orbCore,
    shadowColor: Colors.orbCore,
    shadowOpacity: 0.8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
});
