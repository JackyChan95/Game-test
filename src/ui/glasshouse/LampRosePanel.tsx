import { StyleSheet, View } from 'react-native';
import { LAMP_ROSE_STAGE_NAMES } from '../../content/almanac';
import { BALANCE } from '../../content/balance';
import { STR } from '../../content/strings';
import { offeringAction } from '../../core/game';
import { lampRoseCharm, lampRoseGlowPct, offeringStatus } from '../../core/lampRose';
import { formatPct } from '../../core/num';
import { act, useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '../Button';
import { useFmt } from '../hooks';
import { Body, Label, Small } from '../Text';
import { C, F } from '../theme';

/** The Lamp Rose track: stage, what the next stage needs, and the offering. */
export function LampRosePanel() {
  const f = useFmt();
  const open = useGame((s) => !!s.game.features.lampRose);
  const stage = useGame((s) => s.game.lampRose);
  const chapter = useGame((s) => s.game.chapter);
  const st = useGame(
    useShallow((s) => {
      const o = offeringStatus(s.game);
      return { has: !!o.stage, timeOk: o.timeOk, keepsakesOk: o.keepsakesOk, owned: o.owned, cost: o.cost, ready: o.ready, next: o.stage?.stage ?? 0 };
    }),
  );
  if (!open) return null;
  const next = st.has ? offeringStatus(useGame.getState().game).stage! : null;
  return (
    <View style={styles.card}>
      <Label>{STR.lampRose.title}</Label>
      <Body style={styles.stage}>{STR.lampRose.stage(LAMP_ROSE_STAGE_NAMES[stage])}</Body>
      {stage > 0 && <Small dim>{STR.lampRose.effect(formatPct(lampRoseGlowPct({ lampRose: stage })), lampRoseCharm({ lampRose: stage }))}</Small>}
      {stage >= 3 && <Small style={styles.ok}>{STR.lampRose.bloomCharm(BALANCE.lampRose.fullBloomCharmMult)}</Small>}
      {next && <Small dim style={styles.italic}>{STR.lampRose.stageDesc(next.desc)}</Small>}
      {next ? (
        <>
          <Small dim>{STR.lampRose.next(next.name)}</Small>
          <Small style={st.timeOk ? styles.ok : styles.dim}>
            {st.timeOk ? STR.lampRose.ok : STR.lampRose.not} {STR.lampRose.needsYear(next.minYear, next.minSeason === 'spring' ? '' : STR.seasons[next.minSeason])}
          </Small>
          <Small style={st.keepsakesOk ? styles.ok : styles.dim}>
            {st.keepsakesOk ? STR.lampRose.ok : STR.lampRose.not} {STR.lampRose.needsKeepsakes(st.owned, next.keepsakes)}
          </Small>
          <Small dim>{STR.lampRose.offering(f.n(st.cost))}</Small>
          <Button label={STR.lampRose.offer(f.n(st.cost))} disabled={!st.ready} onPress={() => act(offeringAction)} style={styles.left} />
        </>
      ) : (
        <Small dim style={styles.italic}>
          {chapter >= 12 ? STR.lampRose.fullDone : STR.lampRose.full}
        </Small>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 14, padding: 14, borderRadius: 12, backgroundColor: C.dusk2, gap: 4 },
  stage: { fontFamily: F.serifBold, color: '#F6C99A' },
  ok: { color: C.glow },
  dim: { color: C.paperDim },
  italic: { fontFamily: F.serifItalic },
  left: { alignSelf: 'flex-start', marginTop: 6 },
});
