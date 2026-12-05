import { Pressable, StyleSheet, View } from 'react-native';
import { CHARACTERS } from '../../content/characters';
import { EVENT_BY_ID } from '../../content/events';
import { PLANT_BY_ID } from '../../content/plants';
import { RESTORATION_BY_ID, type Requirement, type RestorationReward } from '../../content/restorations';
import { STR } from '../../content/strings';
import { completeStage, restorationTotals, stageStatus, stagesDone, type RequirementStatus } from '../../core/restorations';
import { act, useGame } from '../../state/store';
import { Avatar } from '../art/Avatar';
import { Button } from '../Button';
import { bondTierName } from '../characters/bondText';
import { useFmt } from '../hooks';
import { Sheet } from '../Sheet';
import { playScene } from '../story/playScene';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';

// Around Wickhaven: each person's town project, shown with them on the People page.

const R = STR.restorations;

export function rewardText(w: RestorationReward): string {
  switch (w.kind) {
    case 'keepCare':
    case 'keepTools':
      return R.reward[w.kind]();
    case 'offlineHours':
      return R.reward.offlineHours(w.hours);
    default:
      return R.reward[w.kind](w.pct);
  }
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

/** One project, folded to a line: its stage, and whether it's ready to finish. Tap for the details. */
export function ProjectRow({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const r = RESTORATION_BY_ID[id];
  // A short key, so the row only redraws when the stage or its readiness changes.
  const key = useGame((s) => {
    const st = stageStatus(s.game, id);
    return `${st.stage}|${st.ready}|${st.needs.filter((n) => n.met).length}`;
  });
  const [stage, isReady, met] = key.split('|');
  const n = Number(stage);
  const finished = n >= r.stages.length;
  return (
    <Pressable
      onPress={() => onOpen(id)}
      accessibilityRole="button"
      accessibilityLabel={R.open(r.name)}
      style={({ pressed }) => [styles.project, pressed && styles.pressed]}
    >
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
}

/** Everything the town's finished stages have left behind so far, in one line. */
export function TownTotals() {
  const key = useGame((s) => JSON.stringify(restorationTotals(s.game)));
  const t = JSON.parse(key) as Record<RestorationReward['kind'], number>;
  const parts: string[] = [];
  for (const kind of Object.keys(t) as RestorationReward['kind'][]) {
    const v = t[kind];
    if (!v) continue;
    if (kind === 'keepCare' || kind === 'keepTools') parts.push(R.reward[kind]());
    else if (kind === 'offlineHours') parts.push(R.reward.offlineHours(v));
    else parts.push(R.reward[kind](v));
  }
  if (!parts.length) return null;
  return (
    <View style={styles.totals}>
      <Label>{R.totals}</Label>
      <Small dim>{parts.join(' · ')}</Small>
    </View>
  );
}

export function RestorationSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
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
  project: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: 'rgba(243,237,226,0.05)' },
  pressed: { opacity: 0.8 },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: F.serifBold },
  done: { color: C.glow, fontFamily: F.sansBold, fontSize: 16 },
  readyPill: { backgroundColor: C.glow, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2 },
  readyText: { color: C.ink, fontFamily: F.sansBold, fontSize: 12 },
  totals: { marginTop: 16, gap: 4 },
  sheetTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  doneStage: { gap: 2 },
  stageName: { fontFamily: F.sansBold },
  italic: { fontFamily: F.serifItalic },
  current: { gap: 4, marginTop: 4 },
  met: { color: '#3F6B4A' },
  left: { alignSelf: 'flex-start', marginTop: 6 },
});
