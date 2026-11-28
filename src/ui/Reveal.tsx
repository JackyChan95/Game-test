import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { KEEPSAKE_BY_ID } from '../content/keepsakes';
import { STR } from '../content/strings';
import { hasScene } from '../content/scenes';
import type { PullResult } from '../core/post';
import { queueScene } from '../core/scenesQueue';
import { act, useGame } from '../state/store';
import { Button } from './Button';
import { useReduceMotion } from './hooks';
import { playSound } from './sound';
import { KeepsakeCard } from './keepsakes/KeepsakeCard';
import { Label, Small, Title } from './Text';
import { C, F, S } from './theme';

const WARM_MS = 1100;

function EnvelopeBack({ w }: { w: number }) {
  const h = w * 1.4;
  return (
    <Svg width={w} height={h} viewBox="0 0 70 98">
      <Rect x={1} y={1} width={68} height={96} rx={5} fill={C.paper} />
      <Path d="M2 20 L35 52 L68 20" stroke={C.ink} strokeOpacity={0.25} strokeWidth={1} fill="none" />
      <Path d="M2 96 L30 62 M68 96 L40 62" stroke={C.ink} strokeOpacity={0.12} strokeWidth={1} fill="none" />
      <Circle cx={35} cy={52} r={9} fill="#9C4734" />
      <Circle cx={35} cy={52} r={6} fill="none" stroke="#7E3324" strokeWidth={1} />
    </Svg>
  );
}

function Envelope({ r, w, index, open, onOpen, reduce }: { r: PullResult; w: number; index: number; open: boolean; onOpen: () => void; reduce: boolean }) {
  const warm = useSharedValue(0);
  const [shown, setShown] = useState(open && reduce);
  const started = useRef(false);
  const k = KEEPSAKE_BY_ID[r.id];

  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    if (r.rarity === 'gilded') playSound('chime');
    if (r.rarity === 'gilded' && !reduce) {
      // A Gilded warms slowly at the seal. Nothing louder.
      warm.value = withTiming(1, { duration: WARM_MS, easing: Easing.inOut(Easing.quad) });
      const t = setTimeout(() => setShown(true), WARM_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShown(true), reduce ? 0 : 220);
    return () => clearTimeout(t);
  }, [open, r.rarity, reduce, warm]);

  const glow = useAnimatedStyle(() => ({ opacity: warm.value, transform: [{ scale: 0.6 + warm.value * 0.8 }] }));
  const status =
    r.grant.kind === 'new'
      ? STR.post.reveal.isNew
      : r.grant.kind === 'star'
        ? STR.post.reveal.star(r.grant.stars)
        : STR.post.reveal.overflow(r.grant.petals, r.grant.stamps);
  const owned = useGame((s) => s.game.keepsakes[r.id]);

  return (
    <Animated.View entering={reduce ? undefined : FadeInDown.duration(320).delay(index * 60)} style={{ width: w, alignItems: 'center' }}>
      {shown ? (
        <>
          <KeepsakeCard k={k} owned={owned} width={w} />
          <Small style={[styles.status, r.grant.kind === 'new' && { color: C.glow }]} numberOfLines={2}>
            {status}
          </Small>
        </>
      ) : (
        <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={STR.post.reveal.tap}>
          <EnvelopeBack w={w} />
          <Animated.View pointerEvents="none" style={[styles.warm, { width: w * 0.5, height: w * 0.5, borderRadius: w * 0.25, left: w * 0.25, top: w * 0.74 - w * 0.25 }, glow]} />
        </Pressable>
      )}
    </Animated.View>
  );
}

/** Envelopes slide out of Dilly's satchel; tap to open. */
export function Reveal() {
  const pulls = useGame((s) => s.reveal);
  if (!pulls) return null;
  return <RevealView pulls={pulls} />;
}

function RevealView({ pulls }: { pulls: PullResult[] }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState<boolean[]>(() => pulls.map(() => false));
  const content = Math.min(width, S.maxWidth) - S.gutter * 2;
  const cols = pulls.length === 1 ? 1 : 4;
  const w = pulls.length === 1 ? 150 : Math.floor((content - 8 * (cols - 1)) / cols);
  const allOpen = open.every(Boolean);
  const fresh = pulls.filter((p) => p.grant.kind === 'new' && hasScene(KEEPSAKE_BY_ID[p.id].sceneId));

  const close = (read: boolean) => {
    if (read) {
      act((s) => {
        for (const p of fresh) queueScene(s, { sceneId: KEEPSAKE_BY_ID[p.id].sceneId, kind: 'keepsake' });
      });
    }
    useGame.getState().setReveal(null);
  };

  return (
    <Modal visible transparent={false} animationType={reduce ? 'none' : 'fade'} onRequestClose={() => close(false)} statusBarTranslucent>
      <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <ScrollView contentContainerStyle={styles.column}>
          <Label>{STR.post.title}</Label>
          <Title>{STR.post.reveal.title}</Title>
          <Small dim style={styles.tap}>
            {STR.post.reveal.tap}
          </Small>
          <View style={[styles.grid, { gap: 8 }]}>
            {pulls.map((r, i) => (
              <Envelope
                key={i}
                r={r}
                w={w}
                index={i}
                open={open[i]}
                reduce={reduce}
                onOpen={() => setOpen((o) => o.map((x, j) => (j === i ? true : x)))}
              />
            ))}
          </View>
          <View style={styles.actions}>
            {!allOpen && <Button variant="ghost" label={STR.post.reveal.openAll} onPress={() => setOpen(pulls.map(() => true))} />}
            {allOpen && fresh.length > 0 && <Button variant="ghost" label={STR.post.reveal.readNew(fresh.length)} onPress={() => close(true)} />}
            {allOpen && <Button label={STR.post.reveal.done} onPress={() => close(false)} />}
          </View>
        </ScrollView>
        {/* Dilly's satchel. */}
        <View style={styles.satchel} pointerEvents="none">
          <Svg width={160} height={56} viewBox="0 0 160 56">
            <Path d="M10 10 Q80 0 150 10 L144 50 Q80 58 16 50 Z" fill="#5B4636" />
            <Path d="M10 10 Q80 22 150 10" stroke="#3E2F24" strokeWidth={2} fill="none" />
            <Rect x={72} y={14} width={16} height={10} rx={2} fill="#C9A96A" opacity={0.7} />
          </Svg>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.dusk },
  column: { width: '100%', maxWidth: S.maxWidth, alignSelf: 'center', paddingHorizontal: S.gutter, gap: 6, paddingBottom: 80 },
  tap: { fontFamily: F.serifItalic },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 16 },
  status: { fontSize: 11, lineHeight: 14, textAlign: 'center', marginTop: 4, color: C.paperDim },
  warm: { position: 'absolute', backgroundColor: '#F6C99A', opacity: 0 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20, flexWrap: 'wrap' },
  satchel: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center' },
});
