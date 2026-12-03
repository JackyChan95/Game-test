import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { CHAPTER_BY_ID } from '../../content/chapters';
import { KEEPSAKE_BY_ID, KEEPSAKES } from '../../content/keepsakes';
import { SCENES } from '../../content/scenes';
import { SPEAKER_NAME } from '../../content/speakers';
import { STR } from '../../content/strings';
import { advance, choose, currentBeat, isDone, skip, startScene, type Runner, type SceneContext } from '../../core/sceneRunner';
import { finishScene } from '../../core/scenesQueue';
import { applyFlag, sweetheartSwap } from '../../core/story';
import type { PendingScene, Reward } from '../../core/types';
import { act, useGame } from '../../state/store';
import { Avatar, hasPortrait } from '../art/Avatar';
import { Button } from '../Button';
import { useFmt, useReduceMotion } from '../hooks';
import { Body, Label, SceneText, Small } from '../Text';
import { C, F, HUE_GRADIENT, S } from '../theme';

function rewardText(r: Reward, int: (n: number) => string): string | null {
  const R = STR.story.reward;
  switch (r.kind) {
    case 'keepsake': {
      const k = KEEPSAKE_BY_ID[r.id];
      return k.rarity === 'postmarked' ? R.postcard(k.title) : R.keepsake(k.title);
    }
    case 'stamps':
      return R.stamps(int(r.amount));
    case 'petals':
      return R.petals(int(r.amount));
    case 'envelopes':
      return R.envelopes(r.count);
    case 'sillSlot':
      return R.sillSlot(r.slot);
    case 'unlock':
      return R.unlock[r.feature] ?? null;
  }
}

/**
 * Plays the next scene: a replay picked in the Journal, or the first scene
 * waiting in the save once nothing else is on screen.
 */
export function StoryOverlay({ blocked }: { blocked: boolean }) {
  const replay = useGame((s) => s.replay);
  const queued = useGame((s) => s.game.pendingScenes[0] ?? null);
  const active: (PendingScene & { replay: boolean }) | null = replay
    ? { ...replay, replay: true }
    : queued && !blocked
      ? { ...queued, replay: false }
      : null;
  if (!active) return null;
  const scene = SCENES[active.sceneId];
  if (!scene) {
    // A scene that isn't written yet never blocks the queue.
    setTimeout(() => {
      if (active.replay) useGame.getState().setReplay(null);
      else act((s) => finishScene(s, active.sceneId));
    }, 0);
    return null;
  }
  return <StoryView key={`${active.sceneId}-${active.replay}`} pending={active} />;
}

function StoryView({ pending }: { pending: PendingScene & { replay: boolean } }) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const f = useFmt();
  const scene = SCENES[pending.sceneId];
  const auto = useGame((s) => s.game.settings.autoAdvance);
  const flags = useGame((s) => s.game.flags);
  const placement = useGame((s) => pending.placement ?? (pending.chapter ? s.game.chapterPlacement[pending.chapter] : undefined));
  const ctx: SceneContext = useMemo(() => ({ placement, sweetheart: flags.sweetheart, flags }), [placement, flags]);
  const [runner, setRunner] = useState<Runner>(() => startScene(scene, ctx));
  const [ended, setEnded] = useState(false);
  const holding = useRef(false);
  const beat = currentBeat(runner);
  const chapter = pending.kind === 'chapter' && pending.chapter ? CHAPTER_BY_ID[pending.chapter] : null;
  const showRewards = !!chapter && !pending.replay;
  // Whoever the scene is about stays in view through narration, until someone
  // else with a face speaks. A keepsake's moment opens on its person.
  const [portrait, setPortrait] = useState<string | null>(() => {
    const k = KEEPSAKES.find((x) => x.sceneId === pending.sceneId);
    if (k) return k.companion;
    const m = /^(?:epilogue|plant|struggle|mend|after1|after2)-(\w+)$/.exec(pending.sceneId);
    return m && hasPortrait(m[1]) ? m[1] : null;
  });
  useEffect(() => {
    if (beat?.kind === 'line' && hasPortrait(beat.who)) setPortrait(beat.who);
  }, [beat]);

  const finish = () => {
    if (pending.replay) {
      act((s) => {
        s.scenesSeen[pending.sceneId] = true;
        finishScene(s, pending.sceneId);
      });
      useGame.getState().setReplay(null);
    } else {
      act((s) => finishScene(s, pending.sceneId));
    }
  };

  useEffect(() => {
    if (isDone(runner)) {
      if (showRewards) setEnded(true);
      else finish();
    }
    // finish is stable enough for this one-shot check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runner]);

  const next = () => {
    if (holding.current) {
      holding.current = false;
      return;
    }
    if (beat && beat.kind === 'line') setRunner((r) => advance(r, ctx));
  };
  const skipAhead = () => {
    holding.current = true;
    setRunner((r) => skip(r, ctx));
  };
  const pick = (i: number) => {
    const res = choose(runner, i, ctx);
    if (res.flag) act((s) => applyFlag(s, res.flag!));
    setRunner(res.runner);
  };

  // Auto mode: advance lines after a pause that grows with their length.
  useEffect(() => {
    if (!auto || !beat || beat.kind !== 'line') return;
    const t = setTimeout(() => setRunner((r) => advance(r, ctx)), 1800 + beat.text.length * 35);
    return () => clearTimeout(t);
  }, [auto, beat, ctx]);

  const [g0, g1, g2] = HUE_GRADIENT[scene.hue];
  const speaker = beat && beat.kind === 'line' && beat.who !== 'narration' && beat.who !== 'note' ? SPEAKER_NAME[beat.who] ?? beat.who : null;
  const isNote = beat?.kind === 'line' && beat.who === 'note';
  const isNarration = beat?.kind === 'line' && beat.who === 'narration';
  const lineKey = JSON.stringify(runner.stack.map((fr) => fr.i));
  // Answering a letter with something more would replace your sweetheart: say so on the answer screen.
  const swapWith = beat?.kind === 'choice' ? sweetheartSwap(pending.sceneId, flags) : null;

  return (
    <Modal visible animationType={reduce ? 'none' : 'fade'} onRequestClose={finish} statusBarTranslucent>
      <View style={styles.root}>
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={g0} />
              <Stop offset="0.65" stopColor={g1} />
              <Stop offset="1" stopColor={g2} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#sg)" />
        </Svg>
        {/* Tap layer behind the content: tap to continue, hold to skip. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={next}
          onLongPress={skipAhead}
          delayLongPress={450}
          accessibilityRole="button"
          accessibilityLabel={STR.story.tapHint}
          disabled={ended || beat?.kind === 'choice'}
        />
        <View pointerEvents="box-none" style={[styles.fill, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
          <View pointerEvents="box-none" style={styles.column}>
            <View style={styles.top}>
              <Label style={styles.title}>
                {chapter ? `${STR.story.chapter(chapter.id)} · ${scene.title}` : scene.title}
              </Label>
              <View style={styles.topButtons}>
                <Button
                  small
                  variant="quiet"
                  label={auto ? STR.story.autoOn : STR.story.auto}
                  onPress={() => act((s) => void (s.settings.autoAdvance = !s.settings.autoAdvance))}
                />
                {!ended && <Button small variant="quiet" label={STR.story.skip} onPress={() => setRunner((r) => skip(r, ctx))} />}
              </View>
            </View>
            <View pointerEvents="none" style={styles.spacer}>
              {portrait ? (
                <Animated.View key={portrait} entering={reduce ? undefined : FadeIn.duration(320)} style={styles.portrait}>
                  <Avatar who={portrait} size={148} />
                </Animated.View>
              ) : null}
            </View>

            {!ended && beat && (
              <Animated.View
                key={lineKey}
                entering={reduce ? undefined : FadeIn.duration(260)}
                style={[styles.panel, isNote && styles.notePanel]}
              >
                {beat.kind === 'line' ? (
                  <Pressable onPress={next} onLongPress={skipAhead} delayLongPress={450} accessibilityRole="text" style={styles.lineArea}>
                    {speaker ? (
                      <View style={styles.speakerRow}>
                        {beat.kind === 'line' && hasPortrait(beat.who) ? <Avatar who={beat.who} size={26} /> : null}
                        <Label ink style={styles.speaker}>
                          {speaker}
                        </Label>
                      </View>
                    ) : null}
                    <SceneText style={[isNote && styles.noteText, isNarration && styles.narration]}>{beat.text}</SceneText>
                  </Pressable>
                ) : (
                  <View style={styles.choices}>
                    {swapWith ? (
                      <Small ink style={styles.swapNote}>
                        {STR.story.sweetheartSwap(SPEAKER_NAME[swapWith] ?? swapWith)}
                      </Small>
                    ) : null}
                    {beat.options.map((o, i) => (
                      <Button key={i} variant="ink" label={o.label} onPress={() => pick(i)} style={styles.choice} />
                    ))}
                  </View>
                )}
              </Animated.View>
            )}

            {ended && chapter && (
              <Animated.View entering={reduce ? undefined : FadeIn.duration(300)} style={styles.panel}>
                <Label ink>{STR.story.chapter(chapter.id)}</Label>
                <SceneText style={styles.endTitle}>{chapter.title}</SceneText>
                {chapter.rewards.map((r, i) => {
                  const t = rewardText(r, f.int);
                  return t ? (
                    <Body ink key={i}>
                      · {t}
                    </Body>
                  ) : null;
                })}
                <Button variant="ink" label={STR.story.continue} onPress={finish} style={styles.endButton} />
              </Animated.View>
            )}
            {!ended && beat?.kind === 'line' && (
              <Small dim pointerEvents="none" style={styles.hint}>
                {STR.story.tapHint}
              </Small>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.dusk },
  fill: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: S.maxWidth, alignSelf: 'center', paddingHorizontal: S.gutter },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { flexShrink: 1, color: C.paper },
  topButtons: { flexDirection: 'row' },
  spacer: { flex: 1 },
  panel: {
    backgroundColor: C.paper,
    borderRadius: 14,
    padding: 20,
    gap: 8,
    minHeight: 150,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  notePanel: { backgroundColor: '#FBF7EE', transform: [{ rotate: '-0.6deg' }] },
  speaker: { letterSpacing: 2 },
  speakerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  portrait: { alignSelf: 'center', marginTop: 'auto', marginBottom: 14 },
  noteText: { fontFamily: F.serifItalic, color: C.ink },
  narration: { color: C.inkSoft },
  choices: { gap: 10 },
  swapNote: { fontFamily: F.serifItalic, color: '#9A4B3C', textAlign: 'center' },
  lineArea: { gap: 8 },
  choice: { alignSelf: 'stretch' },
  endTitle: { fontFamily: F.serifBold, fontSize: 22, lineHeight: 28, marginBottom: 6 },
  endButton: { alignSelf: 'flex-end', marginTop: 10 },
  hint: { textAlign: 'center', marginTop: 10 },
});
