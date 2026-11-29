import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F } from '../theme';

// Feedback in the garden: a ring of light and a few sparks when a plant grows,
// a wave of light across the glasshouse at a milestone, and the Glow you
// gathered when you tap to tend.

export interface Burst {
  id: number;
  kind: 'grow' | 'milestone' | 'tap';
  x: number;
  y: number;
  color: string;
  text?: string;
}

const DURATION = { grow: 800, milestone: 1500, tap: 900 };

function Spark({ x, y, dx, dy, color, size, dur, reduce }: { x: number; y: number; dx: number; dy: number; color: string; size: number; dur: number; reduce: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: dur, easing: Easing.out(Easing.quad) });
  }, [t, dur]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ translateX: reduce ? 0 : dx * t.value }, { translateY: reduce ? 0 : dy * t.value }],
  }));
  return <Animated.View style={[styles.abs, { left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]} />;
}

function Ring({ b, R, width, dur, reduce }: { b: Burst; R: number; width: number; dur: number; reduce: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: dur, easing: Easing.out(Easing.cubic) });
  }, [t, dur]);
  const style = useAnimatedStyle(() => ({
    opacity: (1 - t.value) * 0.9,
    transform: [{ scale: reduce ? 1 : 0.2 + 0.8 * t.value }],
  }));
  return <Animated.View style={[styles.abs, { left: b.x - R, top: b.y - R, width: R * 2, height: R * 2, borderRadius: R, borderWidth: width, borderColor: b.color }, style]} />;
}

function Flash({ b, W, H }: { b: Burst; W: number; H: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 1000, easing: Easing.in(Easing.quad) }));
  }, [t]);
  const style = useAnimatedStyle(() => ({ opacity: t.value }));
  const id = `flash-${b.id}`;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width={W} height={H}>
        <Defs>
          <RadialGradient id={id} cx={b.x} cy={b.y} r={Math.max(W, H) * 0.75} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={b.color} stopOpacity={0.55} />
            <Stop offset="0.5" stopColor={C.glow} stopOpacity={0.18} />
            <Stop offset="1" stopColor={C.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function Label({ b, big, dur, reduce }: { b: Burst; big: boolean; dur: number; reduce: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: dur, easing: Easing.out(Easing.quad) });
  }, [t, dur]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.7 ? 1 : (1 - t.value) / 0.3,
    transform: [{ translateY: reduce ? 0 : -(big ? 34 : 28) * t.value }],
  }));
  const width = big ? 150 : 90;
  return (
    <Animated.Text style={[styles.label, big && styles.big, { left: b.x - width / 2, top: b.y - (big ? 26 : 14), width }, style]}>
      {b.text}
    </Animated.Text>
  );
}

const BurstView = memo(function BurstView({ b, W, H, reduce, onDone }: { b: Burst; W: number; H: number; reduce: boolean; onDone: (id: number) => void }) {
  const dur = DURATION[b.kind];
  useEffect(() => {
    const id = setTimeout(() => onDone(b.id), dur + 60);
    return () => clearTimeout(id);
  }, [b.id, dur, onDone]);
  const sparks = useMemo(() => {
    const n = b.kind === 'milestone' ? 12 : b.kind === 'grow' ? 6 : 3;
    const reach = b.kind === 'milestone' ? 48 : b.kind === 'grow' ? 26 : 16;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + (b.id % 7) * 0.4;
      // Sparks lean upward, like light rising.
      return { dx: Math.cos(a) * reach, dy: Math.sin(a) * reach * 0.8 - reach * 0.45, size: b.kind === 'milestone' ? 3.2 : 2.4 };
    });
  }, [b.id, b.kind]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {b.kind === 'milestone' && <Flash b={b} W={W} H={H} />}
      <Ring b={b} R={b.kind === 'milestone' ? 64 : b.kind === 'grow' ? 30 : 18} width={b.kind === 'milestone' ? 2.5 : 1.5} dur={dur} reduce={reduce} />
      {!reduce && sparks.map((s, i) => <Spark key={i} x={b.x} y={b.y} dx={s.dx} dy={s.dy} color={b.color} size={s.size} dur={dur * 0.9} reduce={reduce} />)}
      {b.text ? <Label b={b} big={b.kind === 'milestone'} dur={dur} reduce={reduce} /> : null}
    </View>
  );
});

export function Bursts({ bursts, W, H, reduce, onDone }: { bursts: Burst[]; W: number; H: number; reduce: boolean; onDone: (id: number) => void }) {
  return (
    <>
      {bursts.map((b) => (
        <BurstView key={b.id} b={b} W={W} H={H} reduce={reduce} onDone={onDone} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  label: {
    position: 'absolute',
    textAlign: 'center',
    color: C.glow,
    fontFamily: F.sansBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(20,24,36,0.85)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  big: { fontSize: 16, color: '#FFF3C8' },
});
