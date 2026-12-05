import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { CHARACTERS } from '../../content/characters';
import { EVENT_BY_ID } from '../../content/events';
import { PLANT_BY_ID } from '../../content/plants';
import { RESTORATION_BY_ID, RESTORATIONS, type Requirement, type RestorationReward } from '../../content/restorations';
import { STR } from '../../content/strings';
import { completeStage, restorationsOpen, stageStatus, stagesDone, type RequirementStatus } from '../../core/restorations';
import { act, useGame } from '../../state/store';
import { Avatar } from '../art/Avatar';
import { Button } from '../Button';
import { bondTierName } from '../characters/bondText';
import { useFmt } from '../hooks';
import { Sheet } from '../Sheet';
import { playScene } from '../story/playScene';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';

const R = STR.restorations;

export function rewardText(w: RestorationReward): string {
  return 'pct' in w ? R.reward[w.kind as Exclude<RestorationReward['kind'], 'offlineHours'>](w.pct) : R.reward.offlineHours(w.hours);
}

function requirementText(req: Requirement, st: RequirementStatus, fmt: (n: number) => string): string {
  switch (req.kind) {
    case 'offering':
      return R.req.offering(Math.round(req.goalFraction * 100), fmt(st.cost ?? 0));
    case 'plants':
      return R.req.plants(req.count, PLANT_BY_ID[req.plantId].name) + R.have(String(st.have ?? 0), String(req.count));
    case 'bond':
      return R.req.bond(CHARACTERS[req.who].name, bondTierName(req.tier));
    case 'place':
      return R.req.place(R.places[req.place - 1], EVENT_BY_ID[req.event].name);
    case 'keepsakes':
      return R.req.keepsakes(req.count, req.rarity ? `${STR.rarity[req.rarity]} ` : '') + R.have(String(st.have ?? 0), String(req.count));
    case 'level':
      return R.req.level(req.level) + R.have(String(st.have ?? 0), String(req.level));
    case 'season':
      return R.req.season(STR.seasons[req.season]);
  }
}

/** Around Wickhaven: the town's restoration projects, one row each. */
export function Restorations() {
  const open = useGame((s) => restorationsOpen(s.game));
  // One short key per project, so the panel only redraws when a stage or its readiness changes.
  const keys = useGame(
    useShallow((s) =>
      open
        ? RESTORATIONS.map((r) => {
            const st = stageStatus(s.game, r.id);
            return `${st.stage}|${st.ready}|${st.needs.filter((n) => n.met).length}`;
          })
        : [],
    ),
  );
  const [shown, setShown] = useState<string | null>(null);
  if (!open) return null;
  const ready = keys.filter((k) => k.split('|')[1] === 'true').length;
  return (
    <View style={styles.wrap}>
      <Label>{R.title}</Label>
      <Small dim>{R.blurb}</Small>
      {ready > 0 ? <Small style={styles.readyLine}>{R.readyCount(ready)}</Small> : null}
      {RESTORATIONS.map((r, i) => {
        const [stage, isReady, met] = keys[i].split('|');
        const n = Number(stage);
        const finished = n >= r.stages.length;
        return (
          <Pressable
            key={r.id}
            onPress={() => setShown(r.id)}
            accessibilityRole="button"
            accessibilityLabel={R.open(r.name)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Avatar who={r.who} size={34} />
            <View style={styles.rowText}>
              <Body style={styles.name}>{r.name}</Body>
              <Small dim numberOfLines={1}>
                {finished ? R.finished : R.stage(n + 1, r.stages.length, r.stages[n].name)}
              </Small>
            </View>
            {finished ? (
              <Small style={styles.done}>✓</Small>
            ) : isReady === 'true' ? (
              <View style={styles.readyPill}>
                <Small style={styles.readyText}>{R.ready}</Small>
              </View>
            ) : (
              <Small dim>{R.progress(Number(met), r.stages[n].needs.length)}</Small>
            )}
          </Pressable>
        );
      })}
      <RestorationSheet id={shown} onClose={() => setShown(null)} />
    </View>
  );
}

function RestorationSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const f = useFmt();
  // Recompute a few times a second at most: the key changes when anything shown changes.
  const key = useGame((s) => {
    if (!id) return '';
    const st = stageStatus(s.game, id);
    return `${st.stage}|${st.ready}|${st.needs.map((n) => `${n.met}${n.have ?? ''}`).join(',')}|${Math.round(Math.log10(1 + s.game.glow) * 10)}`;
  });
  if (!id || !key) return null;
  const r = RESTORATION_BY_ID[id];
  const game = useGame.getState().game;
  const st = stageStatus(game, id);
  const done = stagesDone(game, id);
  return (
    <Sheet visible onClose={onClose}>
      <View style={styles.sheetTop}>
        <Avatar who={r.who} size={56} />
        <View style={styles.rowText}>
          <Heading ink>{r.name}</Heading>
          <Small ink dim>
            {r.blurb}
          </Small>
        </View>
      </View>
      {r.stages.slice(0, done).map((stage, i) => (
        <View key={i} style={styles.doneStage}>
          <Small ink style={styles.stageName}>
            ✓ {stage.name} · {rewardText(stage.reward)}
          </Small>
          <Small ink dim style={styles.italic}>
            {stage.done}
          </Small>
        </View>
      ))}
      {st.finished ? (
        <>
          <Label ink>{R.finished}</Label>
          <Button
            small
            variant="ink"
            label={R.replay}
            onPress={() => {
              onClose();
              playScene({ sceneId: r.sceneId, kind: 'bonus' });
            }}
            style={styles.left}
          />
        </>
      ) : (
        <View style={styles.current}>
          <Label ink>{R.stage(st.stage + 1, r.stages.length, r.stages[st.stage].name)}</Label>
          {st.needs.map((n, i) => (
            <Small key={i} ink style={n.met ? styles.met : undefined}>
              {n.met ? '✓ ' : '○ '}
              {requirementText(n.req, n, f.n)}
            </Small>
          ))}
          <Small ink>{R.leaves(rewardText(r.stages[st.stage].reward))}</Small>
          <Button
            variant="ink"
            label={R.complete(st.cost > 0 ? f.n(st.cost) : '')}
            disabled={!st.ready}
            onPress={() => act((s) => void completeStage(s, id))}
            style={styles.left}
          />
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 16, gap: 6 },
  readyLine: { color: C.glow, fontFamily: F.sansBold },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  pressed: { opacity: 0.8 },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: F.serifBold },
  done: { color: C.glow, fontFamily: F.sansBold, fontSize: 16 },
  readyPill: { backgroundColor: C.glow, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2 },
  readyText: { color: C.ink, fontFamily: F.sansBold, fontSize: 12 },
  sheetTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  doneStage: { gap: 2 },
  stageName: { fontFamily: F.sansBold },
  italic: { fontFamily: F.serifItalic },
  current: { gap: 4, marginTop: 4 },
  met: { color: '#3F6B4A' },
  left: { alignSelf: 'flex-start', marginTop: 6 },
});
