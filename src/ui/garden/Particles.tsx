import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import type { SeasonId } from '../../core/types';
import { seeded } from '../art/random';

// Small moving things: motes of light rising off the plants (more as Glow/s
// climbs), and the season's weather outside the glass.

export interface MoteSource {
  x: number;
  y: number;
  spread: number;
  color: string;
}

interface MoteSpec {
  x: number;
  y: number;
  rise: number;
  drift: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

const Mote = memo(function Mote({ m }: { m: MoteSpec }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(m.delay, withRepeat(withTiming(1, { duration: m.duration, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(t);
  }, [m, t]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.sin(Math.PI * t.value) * 0.95,
    transform: [{ translateX: m.drift * Math.sin(t.value * 6.2832) }, { translateY: -m.rise * t.value }],
  }));
  const s = m.size;
  return (
    <Animated.View style={[styles.center, { left: m.x - s * 2, top: m.y - s * 2, width: s * 4, height: s * 4 }, style]}>
      <View style={[styles.dot, { width: s * 3, height: s * 3, borderRadius: s * 1.5, backgroundColor: m.color, opacity: 0.22 }]} />
      <View style={[styles.dot, { width: s * 1.8, height: s * 1.8, borderRadius: s * 0.9, backgroundColor: m.color, opacity: 0.45 }]} />
      <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: '#FFF8E4' }} />
    </Animated.View>
  );
});

export const Motes = memo(function Motes({ H, sources, count }: { H: number; sources: MoteSource[]; count: number }) {
  const specs = useMemo(() => {
    if (!sources.length || count <= 0) return [];
    const r = seeded(77 + count * 13 + sources.length);
    return Array.from({ length: count }, (_, i): MoteSpec => {
      const src = sources[i % sources.length];
      return {
        x: src.x + (r() - 0.5) * src.spread,
        y: src.y + (r() - 0.5) * 6,
        rise: H * (0.25 + r() * 0.35),
        drift: 4 + r() * 8,
        size: 1.6 + r() * 1.4,
        color: src.color,
        duration: 3800 + r() * 3600,
        delay: r() * 4000,
      };
    });
  }, [H, sources, count]);
  return (
    <>
      {specs.map((m, i) => (
        <Mote key={i} m={m} />
      ))}
    </>
  );
});

// ------------------------------------------------------------------ weather

type Kind = 'snow' | 'petal' | 'leaf' | 'firefly';
const KIND: Record<SeasonId, Kind> = { spring: 'petal', summer: 'firefly', autumn: 'leaf', winter: 'snow' };
const COUNT: Record<Kind, number> = { snow: 18, petal: 9, leaf: 9, firefly: 9 };

interface FlakeSpec {
  kind: Kind;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  fall: number;
  color: string;
  phase: number;
}

const Flake = memo(function Flake({ f }: { f: FlakeSpec }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(f.delay, withRepeat(withTiming(1, { duration: f.duration, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(t);
  }, [f, t]);
  const style = useAnimatedStyle(() => {
    const v = t.value;
    if (f.kind === 'firefly') {
      const blink = Math.max(0, Math.sin(v * 6.2832 * 3 + f.phase));
      return {
        opacity: 0.15 + 0.85 * blink,
        transform: [{ translateX: f.sway * Math.sin(v * 6.2832) }, { translateY: f.sway * 0.5 * Math.sin(v * 12.566 + f.phase) }],
      };
    }
    const drift = f.kind === 'petal' ? -f.sway * 3 * v : 0;
    return {
      opacity: v < 0.08 ? v / 0.08 : v > 0.9 ? (1 - v) / 0.1 : 1,
      transform: [
        { translateX: drift + f.sway * Math.sin(v * 6.2832 * 1.5 + f.phase) },
        { translateY: f.fall * v },
        { rotate: f.kind === 'snow' ? '0deg' : `${(f.kind === 'petal' ? v * 540 : Math.sin(v * 12.566) * 70) + f.phase * 40}deg` },
      ],
    };
  });
  if (f.kind === 'firefly') {
    const s = f.size;
    return (
      <Animated.View style={[styles.center, { left: f.x - s * 2, top: f.y - s * 2, width: s * 4, height: s * 4 }, style]}>
        <View style={[styles.dot, { width: s * 3.4, height: s * 3.4, borderRadius: s * 1.7, backgroundColor: f.color, opacity: 0.25 }]} />
        <View style={[styles.dot, { width: s * 1.9, height: s * 1.9, borderRadius: s * 0.95, backgroundColor: f.color, opacity: 0.5 }]} />
        <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: '#FBFFE0' }} />
      </Animated.View>
    );
  }
  const w = f.kind === 'snow' ? f.size : f.size * 1.7;
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: f.x, top: f.y, width: w, height: f.size, borderRadius: f.size, backgroundColor: f.color, opacity: 0.85 },
        style,
      ]}
    />
  );
});

export const Weather = memo(function Weather({ W, H, season }: { W: number; H: number; season: SeasonId }) {
  const specs = useMemo(() => {
    const kind = KIND[season];
    const r = seeded(season.length * 101 + 7);
    const colors: Record<Kind, string[]> = {
      snow: ['#F3F6FB', '#E3EAF5'],
      petal: ['#F0C4B4', '#E8B4A0', '#F6D6CC'],
      leaf: ['#D98A4E', '#C46A3A', '#E3A85C', '#A65A36'],
      firefly: ['#E8F2A0', '#F4E3B0'],
    };
    return Array.from({ length: COUNT[kind] }, (): FlakeSpec => {
      const palette = colors[kind];
      return {
        kind,
        x: kind === 'petal' ? W * (0.15 + r() * 1.0) : r() * W,
        y: kind === 'firefly' ? H * (0.38 + r() * 0.3) : -12 - r() * 20,
        size: kind === 'snow' ? 1.6 + r() * 2.2 : kind === 'firefly' ? 1.8 + r() * 1.2 : 3 + r() * 2,
        duration: kind === 'snow' ? 6500 + r() * 5000 : kind === 'firefly' ? 7000 + r() * 5000 : 7500 + r() * 5000,
        delay: r() * 6000,
        sway: kind === 'firefly' ? 10 + r() * 16 : kind === 'snow' ? 4 + r() * 6 : 8 + r() * 10,
        fall: H + 30,
        color: palette[Math.floor(r() * palette.length)],
        phase: r() * 6.28,
      };
    });
  }, [W, H, season]);
  return (
    <>
      {specs.map((f, i) => (
        <Flake key={`${season}-${i}`} f={f} />
      ))}
    </>
  );
});

const styles = StyleSheet.create({
  center: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute' },
});
