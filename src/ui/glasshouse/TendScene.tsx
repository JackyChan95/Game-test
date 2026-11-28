import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { TWIG } from '../../content/twig';
import { tendAction } from '../../core/game';
import { plantAvailable } from '../../core/seasons';
import { act, useGame } from '../../state/store';
import { GlasshouseScene } from '../art/GlasshouseScene';
import { softTick, useFmt, useReduceMotion } from '../hooks';
import { Small } from '../Text';
import { C, F } from '../theme';
import { useShallow } from 'zustand/react/shallow';

interface Float {
  id: number;
  x: number;
  y: number;
  text: string;
}

function FloatText({ f, reduce, onDone }: { f: Float; reduce: boolean; onDone: (id: number) => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: reduce ? 500 : 900, easing: Easing.out(Easing.quad) });
    const id = setTimeout(() => onDone(f.id), reduce ? 520 : 920);
    return () => clearTimeout(id);
    // Each float animates once, when it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ translateY: reduce ? 0 : -28 * t.value }],
  }));
  return (
    <Animated.Text pointerEvents="none" style={[styles.float, { left: f.x - 40, top: f.y - 12 }, style]}>
      {f.text}
    </Animated.Text>
  );
}

/** A slow, soft breathing of the plants' light. Still when motion is reduced. */
function BreathingGlow({ w, h, strength, reduce }: { w: number; h: number; strength: number; reduce: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) {
      t.value = 0.5;
      return;
    }
    t.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, t]);
  const style = useAnimatedStyle(() => ({ opacity: 0.45 + 0.55 * t.value }));
  if (strength <= 0) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id="breath" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={C.glow} stopOpacity={Math.min(0.22, 0.05 + strength * 0.02)} />
            <Stop offset="1" stopColor={C.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={w / 2} cy={h * 0.8} rx={w * 0.55} ry={h * 0.45} fill="url(#breath)" />
      </Svg>
    </Animated.View>
  );
}

/** The glasshouse scene. Tap it to tend; tap the jar in the corner for the twig. */
export function TendScene() {
  const [w, setW] = useState(0);
  const [floats, setFloats] = useState<Float[]>([]);
  const [twigLine, setTwigLine] = useState<string | null>(null);
  const seq = useRef(0);
  const twigTap = useRef(0);
  const f = useFmt();
  const reduce = useReduceMotion();

  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const endless = useGame((s) => s.game.endless);
  const owned = useGame(useShallow((s) => s.game.plants));
  const panes = useGame((s) => Object.keys(s.game.upgrades).filter((k) => k.startsWith('panes-')).length);
  const warmth = useGame((s) => Math.round(s.derived.bonuses.sill.growth * 20) / 20);
  const brightness = useGame((s) => Math.round(Math.log10(1 + s.derived.glowPerSec)));
  const lampRose = useGame((s) => s.game.lampRose);
  const chapter = useGame((s) => s.game.chapter);
  const anyPlants = useGame((s) => Object.values(s.game.plants).some((n) => n > 0));

  const shown = PLANTS.filter((p) => plantAvailable(p, { year, season, endless }) || (owned[p.id] ?? 0) > 0);
  const H = Math.round(w * 0.58);

  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  const done = useCallback((id: number) => setFloats((fs) => fs.filter((x) => x.id !== id)), []);

  const onTend = (x: number, y: number) => {
    const r = act(tendAction);
    softTick();
    const id = ++seq.current;
    setFloats((fs) => [...fs.slice(-6), { id, x, y, text: `+${f.n(r.glow)}${r.petal ? ' ✿' : ''}` }]);
  };

  const onTwig = () => {
    const group = TWIG.find(
      (g) => (g.minStage === undefined || lampRose >= g.minStage) && (g.minChapter === undefined || chapter >= g.minChapter),
    )!;
    setTwigLine(group.lines[twigTap.current++ % group.lines.length]);
  };

  return (
    <View>
      <View style={styles.scene} onLayout={onLayout}>
        {w > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STR.glasshouse.tendA11y}
            accessibilityHint={STR.glasshouse.tendHint}
            onPress={(e) => onTend(e.nativeEvent.locationX, e.nativeEvent.locationY)}
            style={{ width: w, height: H }}
          >
            <GlasshouseScene
              width={w}
              height={H}
              plants={shown}
              owned={owned}
              panes={panes}
              warmth={warmth}
              brightness={brightness}
              lampRose={lampRose}
            />
          </Pressable>
        )}
        {w > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={STR.glasshouse.twigA11y}
            onPress={onTwig}
            style={[styles.jar, { left: w * 0.86, top: H * 0.34, width: Math.max(44, w * 0.13), height: Math.max(44, H * 0.3) }]}
          />
        )}
        {w > 0 && <BreathingGlow w={w} h={H} strength={brightness} reduce={reduce} />}
        {floats.map((fl) => (
          <FloatText key={fl.id} f={fl} reduce={reduce} onDone={done} />
        ))}
      </View>
      <View style={styles.caption}>
        <Small dim style={styles.captionText}>
          {twigLine ?? (anyPlants ? STR.glasshouse.tendHint : STR.glasshouse.tutorial)}
        </Small>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: '100%', borderRadius: 12, overflow: 'hidden' },
  jar: { position: 'absolute' },
  float: {
    position: 'absolute',
    width: 80,
    textAlign: 'center',
    color: C.glow,
    fontFamily: F.sansBold,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
  caption: { minHeight: 44, justifyContent: 'center', paddingTop: 6 },
  captionText: { textAlign: 'center', fontFamily: F.serifItalic, fontSize: 15 },
});
