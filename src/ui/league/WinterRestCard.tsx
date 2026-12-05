import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PLANT_BY_ID, PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { establishedCapNext } from '../../core/economy';
import { winterRestAction } from '../../core/game';
import { pushNotice } from '../../core/notices';
import { overwinterPlan } from '../../core/overwinter';
import { canWinterRest, seedsForRest } from '../../core/winter';
import { act, useGame } from '../../state/store';
import { Button } from '../Button';
import { Body, Heading, Small } from '../Text';
import { C, F } from '../theme';

const W = STR.winterRest;

/** What overwinters tonight, as a short key: share %, an example plant, care, tools. */
function useOverwinter() {
  const key = useGame((s) => {
    const plan = overwinterPlan(s.game);
    if (plan.share <= 0) return '';
    // The example: your latest plant (usually your best), with what stays of it.
    const latest = [...PLANTS].reverse().find((p) => (s.game.plants[p.id] ?? 0) > 0);
    const of = latest ? s.game.plants[latest.id] ?? 0 : 0;
    const fields = [Math.round(plan.share * 100), latest?.id ?? '', plan.plants[latest?.id ?? ''] ?? 0, of, plan.care, plan.tools];
    return [...fields, establishedCapNext(s.game)].join('|');
  });
  if (!key) return null;
  const [pct, plant, kept, of, care, tools, cap] = key.split('|');
  return { pct: Number(pct), plant, kept: Number(kept), of: Number(of), care: care === 'true', tools: tools === 'true', cap: Number(cap) };
}

/** After the Fair: stay in Winter as long as you like, then put the glasshouse to bed. */
export function WinterRestCard() {
  const [confirming, setConfirming] = useState(false);
  const can = useGame((s) => canWinterRest(s.game));
  const unlocked = useGame((s) => !!s.game.features.winterRest);
  const seeds = useGame((s) => seedsForRest(s.game));
  const year = useGame((s) => s.game.year);
  const ow = useOverwinter();
  if (!can) return null;
  const all = !!ow && ow.pct >= 100;
  return (
    <View style={styles.card}>
      <Heading>{W.title}</Heading>
      <Small dim>{STR.league.fairDone}</Small>
      {unlocked ? (
        <>
          <Small dim>{ow ? W.blurbEndless : W.blurb}</Small>
          <Body style={styles.seeds}>{W.seeds(seeds)}</Body>
          <Small dim>{W.seedRule}</Small>
          <Small dim style={styles.italic}>
            {W.waiting}
          </Small>
          {ow ? (
            <View style={styles.kept}>
              <Body style={styles.keptTitle}>{all ? W.overwinterAll : W.overwinter(ow.pct)}</Body>
              {ow.plant ? <Small>{W.overwinterExample(String(ow.kept), String(ow.of), PLANT_BY_ID[ow.plant].name)}</Small> : null}
              <Small dim>{W.establishedNext(ow.cap)}</Small>
              <Small dim>
                {ow.care ? W.careStays : W.careGoes} {ow.tools ? W.toolsStay : W.toolsGo}
              </Small>
              {!all || !ow.care || !ow.tools ? <Small dim>{W.overwinterHow}</Small> : null}
            </View>
          ) : null}
          <Small dim>{ow ? W.keepsEndless : W.keeps}</Small>
          {confirming ? (
            <View style={styles.confirm}>
              <Small>{!ow ? W.confirm(year + 1) : all ? W.confirmAll(year + 1) : W.confirmKept(year + 1, ow.pct)}</Small>
              <View style={styles.row}>
                <Button variant="ghost" label={W.no} onPress={() => setConfirming(false)} />
                <Button
                  label={W.yes}
                  onPress={() => {
                    setConfirming(false);
                    act((s) => {
                      const got = winterRestAction(s);
                      pushNotice(s, W.done(got, s.year));
                    });
                  }}
                />
              </View>
            </View>
          ) : (
            <Button label={W.button} onPress={() => setConfirming(true)} style={styles.left} />
          )}
        </>
      ) : (
        <Small dim>{W.locked}</Small>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, padding: 16, borderRadius: 12, backgroundColor: C.dusk2, gap: 8 },
  seeds: { fontFamily: F.serifBold, color: C.glow, fontSize: 18 },
  italic: { fontFamily: F.serifItalic },
  kept: { gap: 4, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, borderLeftWidth: 3, borderLeftColor: C.glow, backgroundColor: 'rgba(243,237,226,0.05)' },
  keptTitle: { fontFamily: F.serifBold, color: C.glow },
  confirm: { gap: 10 },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  left: { alignSelf: 'flex-start', marginTop: 4 },
});
