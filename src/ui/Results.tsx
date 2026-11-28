import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { EVENT_BY_ID } from '../content/events';
import { RIVAL_BY_ID } from '../content/rivals';
import { STR } from '../content/strings';
import { seedOf } from './art/random';
import type { BoardEntry, EventResult } from '../core/types';
import { useGame } from '../state/store';
import { Lantern } from './art/Lantern';
import { Button } from './Button';
import { useFmt, useReduceMotion } from './hooks';
import { Board } from './league/Board';
import { Body, Label, SceneText, Small, Title } from './Text';
import { C, F, HUE_GRADIENT, S } from './theme';

const BOWL_H = 26;

function Bowl({ ratio, fill }: { ratio: number; fill: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ height: Math.max(2, BOWL_H * ratio * fill.value) }));
  return (
    <View style={styles.bowl}>
      <Animated.View style={[styles.pebbles, style]} />
    </View>
  );
}

/** The harbor walk: lanterns in a row, pebble bowls filling, then the ranking. */
export function Results() {
  const r = useGame((s) => s.results);
  if (!r) return null;
  return <ResultsView key={`${r.year}-${r.eventId}-${r.at}`} r={r} />;
}

function ResultsView({ r }: { r: EventResult }) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const f = useFmt();
  const ev = EVENT_BY_ID[r.eventId];
  const [phase, setPhase] = useState(reduce ? 2 : 0);
  const fill = useSharedValue(reduce ? 1 : 0);
  const close = () => useGame.getState().setResults(null);

  // Walking order along the wall doesn't give the ranking away.
  const wall = useMemo(
    () => [...r.board].sort((a, b) => seedOf(a.id + r.year) - seedOf(b.id + r.year)),
    [r],
  );
  const max = Math.max(...r.board.map((e) => e.pebbles), 1);

  useEffect(() => {
    if (reduce) return;
    const t1 = setTimeout(() => {
      setPhase(1);
      fill.value = withTiming(1, { duration: 1600, easing: Easing.out(Easing.cubic) });
    }, 700);
    const t2 = setTimeout(() => setPhase(2), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduce, fill]);

  const skip = () => {
    if (phase < 2) {
      fill.value = 1;
      setPhase(2);
    }
  };
  const [g0, g1, g2] = HUE_GRADIENT[ev.hue === 'night' ? 'night' : ev.hue];
  const nameOf = (id: string) => RIVAL_BY_ID[id]?.name ?? r.board.find((e) => e.id === id)?.name ?? '';

  return (
    <Modal visible animationType={reduce ? 'none' : 'fade'} onRequestClose={close} statusBarTranslucent>
      <View style={styles.root}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={g0} />
              <Stop offset="0.7" stopColor={g1} />
              <Stop offset="1" stopColor={g2} stopOpacity={0.6} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#rg)" />
        </Svg>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
          <Pressable onPress={skip} accessibilityLabel={STR.results.tapToSkip} style={styles.column}>
            <Label>{STR.results.walk}</Label>
            <Title>{ev.name}</Title>
            <Small dim>{phase === 0 ? STR.results.lanternsLit : STR.results.pebblesIn}</Small>

            <View style={styles.wall}>
              {wall.map((e: BoardEntry) => (
                <View key={e.id} style={styles.lanternCol}>
                  <Lantern id={e.id} color={e.isPlayer ? C.glow : C.hue[e.hue]} brightness={e.pebbles / max} size={30} />
                  <Bowl ratio={e.pebbles / max} fill={fill} />
                  <Small numberOfLines={1} style={[styles.lanternName, e.isPlayer && { color: C.glow }]}>
                    {e.isPlayer ? STR.league.you : e.name.replace(/^(The |Mayor |Prof\. )/, '').split(' ')[0]}
                  </Small>
                </View>
              ))}
            </View>
          </Pressable>

          {phase >= 2 && (
            <Animated.View entering={reduce ? undefined : FadeIn.duration(400)} style={styles.column}>
              <Body style={styles.placed}>{STR.results.youPlaced(STR.league.ordinal(r.place), f.int(r.pebbles))}</Body>
              <Board board={r.board} />

              {r.above && (
                <View style={styles.banter}>
                  <Label>{STR.results.aboveYou(nameOf(r.above.rivalId))}</Label>
                  <SceneText ink={false}>“{r.above.line}”</SceneText>
                </View>
              )}
              {r.below && (
                <View style={styles.banter}>
                  <Label>{STR.results.belowYou(nameOf(r.below.rivalId))}</Label>
                  <SceneText ink={false}>“{r.below.line}”</SceneText>
                </View>
              )}

              <View style={styles.rewards}>
                <Label>{STR.results.rewards}</Label>
                <Body>
                  {[
                    STR.results.stamps(f.int(r.stamps)),
                    STR.results.petals(f.int(r.petals)),
                    r.envelopes > 0 ? STR.results.envelopes(r.envelopes) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Body>
                {r.losersTable ? <Small dim style={styles.cake}>{STR.results.losersTable}</Small> : null}
              </View>
              <Button label={STR.results.continue} onPress={close} style={styles.continue} />
            </Animated.View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.dusk },
  scroll: { flexGrow: 1 },
  column: { width: '100%', maxWidth: S.maxWidth, alignSelf: 'center', paddingHorizontal: S.gutter, gap: 8 },
  wall: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, marginBottom: 10 },
  lanternCol: { alignItems: 'center', flex: 1, minWidth: 0 },
  bowl: {
    width: 26,
    height: BOWL_H + 4,
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 13,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: C.lineStrong,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginTop: 4,
  },
  pebbles: { width: '100%', backgroundColor: C.paperDim, opacity: 0.8 },
  lanternName: { fontSize: 11, lineHeight: 14, marginTop: 4, color: C.paperDim, maxWidth: '100%' },
  placed: { fontFamily: F.serifBold, fontSize: 19, color: C.glow, marginTop: 8 },
  banter: { marginTop: 12, gap: 4 },
  rewards: { marginTop: 16, gap: 4 },
  cake: { fontFamily: F.serifItalic },
  continue: { marginTop: 16, alignSelf: 'flex-end' },
});
