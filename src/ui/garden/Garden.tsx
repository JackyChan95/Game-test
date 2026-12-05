import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, G, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useShallow } from 'zustand/react/shallow';
import { BALANCE } from '../../content/balance';
import { PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { TWIG } from '../../content/twig';
import { milestoneCount } from '../../core/economy';
import { tendAction } from '../../core/game';
import { plantAvailable } from '../../core/seasons';
import type { PlantDef, SeasonId } from '../../core/types';
import { act, useGame } from '../../state/store';
import { JamJar } from '../art/JamJar';
import { seeded, seedOf } from '../art/random';
import { CHARACTERS } from '../../content/characters';
import { activeStruggle } from '../../core/hearts';
import { softTick, useFmt, useReduceMotion } from '../hooks';
import { Small } from '../Text';
import { C, F } from '../theme';
import { Frame, Props, Sky } from './Backdrop';
import { Bursts, type Burst } from './Bursts';
import { drawPlant, gardenGlow, growthOf, type Growth } from './drawings';
import { burstPoint, GEOM, JAR, spotBox, SPOTS, type Spot } from './layout';
import { Motes, Weather, type MoteSource } from './Particles';

// The glasshouse garden on the home screen: always on view, growing as you
// plant. Tap it to tend; tap Wren's jar for the twig.

const PAD = 14;

const PlantSvg = memo(function PlantSvg({ p, spot, w, h, n, m, c }: { p: PlantDef; spot: Spot; w: number; h: number } & Growth) {
  const grad = `gg-${p.id}`;
  const art = { ...p.art, glow: gardenGlow(p.art.glow) };
  const els = drawPlant(p.id, art, spot.kind, w, h, { n, m, c }, grad, spot.pot);
  return (
    <Svg width={w + PAD * 2} height={h + PAD * 2}>
      <Defs>
        <RadialGradient id={grad} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={art.glow} stopOpacity={0.85} />
          <Stop offset="1" stopColor={art.glow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <G transform={`translate(${PAD} ${PAD})`}>{els}</G>
    </Svg>
  );
});

/** One plant in its spot: it sways a little and pops when it grows. */
const PlantView = memo(function PlantView({
  p,
  spot,
  W,
  H,
  g,
  pop,
  reduce,
  dim,
}: {
  p: PlantDef;
  spot: Spot;
  W: number;
  H: number;
  g: Growth;
  pop: number;
  reduce: boolean;
  /** Its person is having a hard season: the plant burns low. */
  dim?: boolean;
}) {
  const b = spotBox(spot, W, H);
  const sway = useSharedValue(0.5);
  const scale = useSharedValue(1);
  const amp = spot.sway;
  useEffect(() => {
    if (reduce || amp === 0) {
      cancelAnimation(sway);
      sway.value = 0.5;
      return;
    }
    const r = seeded(seedOf(p.id));
    const period = 3400 + r() * 2400;
    sway.value = 0;
    sway.value = withDelay(r() * 1800, withRepeat(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(sway);
  }, [reduce, amp, p.id, sway]);
  useEffect(() => {
    if (!pop) return;
    scale.value = withSequence(withTiming(reduce ? 1.02 : 1.08, { duration: 120 }), withSpring(1, { damping: 9, stiffness: 200 }));
  }, [pop, reduce, scale]);
  const pivot = spot.kind === 'hang' ? -b.h / 2 : b.h / 2;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: pivot }, { rotate: `${(sway.value * 2 - 1) * amp}deg` }, { scale: scale.value }, { translateY: -pivot }],
  }));
  return (
    <Animated.View style={[styles.abs, { left: b.left - PAD, top: b.top - PAD, width: b.w + PAD * 2, height: b.h + PAD * 2, opacity: dim ? 0.42 : 1 }, style]}>
      <PlantSvg p={p} spot={spot} w={b.w} h={b.h} n={g.n} m={g.m} c={g.c} />
    </Animated.View>
  );
});

/** The sky, cross-fading when the season turns. */
function SeasonSky({ W, H, season }: { W: number; H: number; season: SeasonId }) {
  const [layers, setLayers] = useState<SeasonId[]>([season]);
  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1] === season ? ls : [ls[ls.length - 1], season]));
    const id = setTimeout(() => setLayers([season]), 1600);
    return () => clearTimeout(id);
  }, [season]);
  return (
    <>
      {layers.map((s, i) => (
        <FadeIn key={s} animate={i > 0}>
          <Sky W={W} H={H} season={s} />
        </FadeIn>
      ))}
    </>
  );
}

function FadeIn({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const o = useSharedValue(animate ? 0 : 1);
  useEffect(() => {
    if (animate) o.value = withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) });
    // Only the layer that arrives fades in, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/** Warm light pooling in the glasshouse, brighter with Glow/s; it breathes slowly. */
const Ambient = memo(function Ambient({ W, H, strength, reduce }: { W: number; H: number; strength: number; reduce: boolean }) {
  const t = useSharedValue(0.5);
  useEffect(() => {
    if (reduce) {
      cancelAnimation(t);
      t.value = 0.6;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduce, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * t.value }));
  if (strength <= 0) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width={W} height={H}>
        <Defs>
          <RadialGradient id="ambient" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={C.glow} stopOpacity={Math.min(0.42, 0.06 + strength * 0.026)} />
            <Stop offset="1" stopColor={C.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={W / 2} cy={H * 0.8} rx={W * 0.62} ry={H * 0.55} fill="url(#ambient)" />
      </Svg>
    </Animated.View>
  );
});

/** Evening air between the shelf and the planter: it sets the back of the glasshouse back a step. */
const Haze = memo(function Haze({ W, H }: { W: number; H: number }) {
  return (
    <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#141A2E" stopOpacity={0} />
          <Stop offset={GEOM.eave * 0.6} stopColor="#141A2E" stopOpacity={0.12} />
          <Stop offset={GEOM.eave} stopColor="#141A2E" stopOpacity={0.2} />
          <Stop offset={GEOM.shelf + 0.02} stopColor="#141A2E" stopOpacity={0.2} />
          <Stop offset={GEOM.shelf + 0.18} stopColor="#141A2E" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill="url(#haze)" />
    </Svg>
  );
});

/** Soft dark corners, so the whole scene sits in one pool of light. */
const Vignette = memo(function Vignette({ W, H }: { W: number; H: number }) {
  return (
    <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="vignette" cx="50%" cy="58%" rx="62%" ry="70%">
          <Stop offset="0.6" stopColor="#0C0F1C" stopOpacity={0} />
          <Stop offset="1" stopColor="#0C0F1C" stopOpacity={0.38} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill="url(#vignette)" />
    </Svg>
  );
});

const Jar = memo(function Jar({ W, H, stage }: { W: number; H: number; stage: number }) {
  const s = JAR.size * H;
  const w = s * 1.5;
  const h = s * 1.8;
  return (
    <View style={[styles.abs, { left: JAR.x * W - w / 2, top: JAR.y * H - h, width: w, height: h }]}>
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id="g-jar" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor="#F6C99A" stopOpacity={0.95} />
            <Stop offset="1" stopColor="#F6C99A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <JamJar x={w / 2} y={h} size={s} stage={stage} />
      </Svg>
    </View>
  );
});

function careRanks(upgrades: Record<string, true>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of Object.keys(upgrades)) {
    const m = /^care-(.+)-\d+$/.exec(k);
    if (m) out[m[1]] = (out[m[1]] ?? 0) + 1;
  }
  return out;
}

export function Garden() {
  const { height: winH } = useWindowDimensions();
  const [W, setW] = useState(0);
  const H = Math.round(Math.min(W * 0.54, winH * 0.27));
  const f = useFmt();
  const reduce = useReduceMotion();

  const season = useGame((s) => s.game.season);
  const owned = useGame(useShallow((s) => s.game.plants));
  const care = useGame(useShallow((s) => careRanks(s.game.upgrades)));
  const panes = useGame((s) => Object.keys(s.game.upgrades).filter((k) => k.startsWith('panes-')).length);
  const can = useGame((s) => !!s.game.upgrades['watering-can']);
  const chain = useGame((s) => !!s.game.upgrades['rain-chain']);
  const barrel = useGame((s) => !!s.game.upgrades['rain-barrel']);
  const light = useGame((s) => Math.round(Math.log10(1 + s.derived.glowPerSec) * 2) / 2);
  const lampRose = useGame((s) => s.game.lampRose);
  const dimmed = useGame((s) => {
    const who = activeStruggle(s.game);
    return who ? CHARACTERS[who].plant : null;
  });
  const chapter = useGame((s) => s.game.chapter);
  const tends = useGame((s) => Math.min(3, s.game.stats.tends));

  const availableIds = useGame(useShallow((s) => PLANTS.filter((p) => plantAvailable(p, s.game)).map((p) => p.id)));
  const shown = useMemo(
    () => PLANTS.filter((p) => SPOTS[p.id] && (availableIds.includes(p.id) || (owned[p.id] ?? 0) > 0)),
    [availableIds, owned],
  );
  const anyPlants = shown.some((p) => (owned[p.id] ?? 0) > 0);

  // ---- growth and milestones become pops and bursts
  const [pops, setPops] = useState<Record<string, number>>({});
  const [bursts, setBursts] = useState<Burst[]>([]);
  const seq = useRef(0);
  const prev = useRef(owned);
  const dims = useRef({ W, H });
  dims.current = { W, H };
  useEffect(() => {
    const before = prev.current;
    prev.current = owned;
    const grown = Object.keys(owned).filter((id) => (owned[id] ?? 0) > (before[id] ?? 0) && SPOTS[id]);
    if (!grown.length || !dims.current.W) return;
    setPops((p) => {
      const q = { ...p };
      for (const id of grown) q[id] = (q[id] ?? 0) + 1;
      return q;
    });
    const fresh: Burst[] = grown.slice(0, 3).map((id) => {
      const plant = PLANTS.find((x) => x.id === id)!;
      const milestone = milestoneCount(owned[id] ?? 0) > milestoneCount(before[id] ?? 0);
      const pt = burstPoint(SPOTS[id], dims.current.W, dims.current.H);
      return {
        id: ++seq.current,
        kind: milestone ? 'milestone' : 'grow',
        x: pt.x,
        y: pt.y,
        color: gardenGlow(plant.art.glow),
        text: milestone ? STR.glasshouse.milestoneLift(Math.round(BALANCE.plants.milestoneAllGlow * 100)) : undefined,
      };
    });
    setBursts((bs) => [...bs.slice(-6), ...fresh]);
  }, [owned]);
  const done = useCallback((id: number) => setBursts((bs) => bs.filter((b) => b.id !== id)), []);

  // ---- light rising off what you've grown
  const sources = useMemo((): MoteSource[] => {
    if (!W) return [];
    return shown
      .filter((p) => (owned[p.id] ?? 0) > 0)
      .map((p) => {
        const spot = SPOTS[p.id];
        const b = spotBox(spot, W, H);
        const g = growthOf(owned[p.id] ?? 0);
        const y = spot.kind === 'hang' ? b.top + b.h * 0.6 : spot.kind === 'carpet' ? b.top + b.h * 0.55 : b.top + b.h * (1 - 0.6 * (0.5 + 0.5 * g));
        return { x: b.ax, y, spread: b.w * (spot.kind === 'carpet' ? 0.7 : 0.6), color: gardenGlow(p.art.glow) };
      });
  }, [shown, owned, W, H]);
  const moteCount = reduce ? 0 : Math.min(16, Math.round(light * 1.1));

  // ---- tending and the twig
  const [twigLine, setTwigLine] = useState<string | null>(null);
  const twigTap = useRef(0);
  useEffect(() => {
    if (!twigLine) return;
    const id = setTimeout(() => setTwigLine(null), 6000);
    return () => clearTimeout(id);
  }, [twigLine]);
  const onTend = (x: number, y: number) => {
    const r = act(tendAction);
    softTick();
    setBursts((bs) => [...bs.slice(-6), { id: ++seq.current, kind: 'tap', x, y, color: C.glow, text: `+${f.n(r.glow)}${r.petal ? ' ✿' : ''}` }]);
  };
  const onTwig = () => {
    const group = TWIG.find(
      (g) => (g.minStage === undefined || lampRose >= g.minStage) && (g.minChapter === undefined || chapter >= g.minChapter),
    )!;
    setTwigLine(group.lines[twigTap.current++ % group.lines.length]);
  };

  // Tap position from screen coordinates: on the web, the press's own location
  // is relative to whichever drawing was under the finger.
  const sceneRef = useRef<ComponentRef<typeof View>>(null);
  const origin = useRef({ x: 0, y: 0 });
  const measure = () => sceneRef.current?.measureInWindow((x: number, y: number) => (origin.current = { x, y }));
  const onLayout = (e: LayoutChangeEvent) => {
    setW(Math.round(e.nativeEvent.layout.width));
    measure();
  };
  const byDepth = [...shown].sort((a, b) => SPOTS[a.id].z - SPOTS[b.id].z);
  const growth = (id: string): Growth => {
    const n = owned[id] ?? 0;
    // Blooms top out at five milestones; later ones still count in the numbers.
    return { n, m: Math.min(5, milestoneCount(n)), c: care[id] ?? 0 };
  };
  const jarBox = { w: Math.max(44, JAR.size * H * 1.5), h: Math.max(44, JAR.size * H * 1.8) };
  // A small bubble in the garden, only when there's something to say: the
  // first-plant tip, how to tend (until you have a few times), or the twig.
  const message = twigLine ?? (!anyPlants ? STR.glasshouse.tutorial : tends < 3 ? STR.glasshouse.tendHint : null);

  return (
    <View>
      <View ref={sceneRef} style={[styles.scene, { height: H || undefined }]} onLayout={onLayout}>
        {W > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STR.glasshouse.tendA11y}
            accessibilityHint={STR.glasshouse.tendHint}
            onPress={(e) => {
              const { pageX, pageY } = e.nativeEvent;
              onTend(Math.max(0, Math.min(W, pageX - origin.current.x)), Math.max(0, Math.min(H, pageY - origin.current.y)));
              measure();
            }}
            style={{ width: W, height: H }}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <SeasonSky W={W} H={H} season={season} />
              {!reduce && <Weather W={W} H={H} season={season} />}
              <View style={StyleSheet.absoluteFill}>
                <Frame W={W} H={H} panes={panes} rainChain={chain} season={season} />
              </View>
              <Ambient W={W} H={H} strength={light} reduce={reduce} />
              {byDepth
                .filter((p) => SPOTS[p.id].z < 3)
                .map((p) => (
                  <PlantView key={p.id} p={p} spot={SPOTS[p.id]} W={W} H={H} g={growth(p.id)} pop={pops[p.id] ?? 0} reduce={reduce} dim={p.id === dimmed} />
                ))}
              <Haze W={W} H={H} />
              <Jar W={W} H={H} stage={lampRose} />
              {byDepth
                .filter((p) => SPOTS[p.id].z >= 3)
                .map((p) => (
                  <PlantView key={p.id} p={p} spot={SPOTS[p.id]} W={W} H={H} g={growth(p.id)} pop={pops[p.id] ?? 0} reduce={reduce} dim={p.id === dimmed} />
                ))}
              <View style={StyleSheet.absoluteFill}>
                <Props W={W} H={H} can={can} barrel={barrel} />
              </View>
              <Vignette W={W} H={H} />
              <Motes H={H} sources={sources} count={moteCount} />
              <Bursts bursts={bursts} W={W} H={H} reduce={reduce} onDone={done} />
              {message ? (
                <View style={styles.bubbleWrap}>
                  <View style={styles.bubble}>
                    <Small style={styles.bubbleText} numberOfLines={2} accessibilityLiveRegion="polite">
                      {message}
                    </Small>
                  </View>
                </View>
              ) : null}
            </View>
          </Pressable>
        )}
        {W > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STR.glasshouse.twigA11y}
            onPress={onTwig}
            style={[styles.abs, { left: JAR.x * W - jarBox.w / 2, top: JAR.y * H - jarBox.h, width: jarBox.w, height: jarBox.h }]}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: '100%', borderRadius: 12, overflow: 'hidden', backgroundColor: C.dusk2 },
  abs: { position: 'absolute' },
  bubbleWrap: { position: 'absolute', left: 10, right: 10, bottom: 8, alignItems: 'center' },
  bubble: { backgroundColor: 'rgba(18,22,34,0.8)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5, maxWidth: '100%' },
  bubbleText: { textAlign: 'center', fontFamily: F.serifItalic, fontSize: 14, lineHeight: 19, color: C.paper },
});
