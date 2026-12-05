import { StyleSheet, View } from 'react-native';
import { ALMANAC_BRANCHES } from '../../../src/content/almanac';
import { BALANCE } from '../../../src/content/balance';
import { STR } from '../../../src/content/strings';
import { almanacStatus, branchNodes, branchOpen, effectValue } from '../../../src/core/almanac';
import type { AlmanacNode } from '../../../src/core/types';
import { almanacPointless, buyAlmanacAction } from '../../../src/core/game';
import { formatPct } from '../../../src/core/num';
import { act, useGame } from '../../../src/state/store';
import { BackHeader } from '../../../src/ui/BackHeader';
import { Button } from '../../../src/ui/Button';
import { useFmt } from '../../../src/ui/hooks';
import { Screen } from '../../../src/ui/Screen';
import { Body, Heading, Label, Small } from '../../../src/ui/Text';
import { C, F } from '../../../src/ui/theme';

/** What a Coast node's ranks add up to so far, in words. */
function almanacSoFar(node: AlmanacNode, rank: number): string {
  const total = effectValue(node.effect) * rank;
  return STR.almanac.soFar[node.effect.kind as keyof typeof STR.almanac.soFar]?.(total) ?? '';
}

export default function AlmanacScreen() {
  const f = useFmt();
  const seeds = useGame((s) => s.game.seeds);
  const lifetime = useGame((s) => s.game.seedsLifetime);
  const almanac = useGame((s) => s.game.almanac);
  const features = useGame((s) => s.game.features);
  const game = useGame.getState().game;
  return (
    <Screen>
      <BackHeader title={STR.almanac.title} />
      {!features.almanac ? (
        <Small dim>{STR.almanac.closed}</Small>
      ) : (
        <>
          <Small dim>{STR.almanac.blurb}</Small>
          <Body style={styles.seeds}>{STR.almanac.seeds(f.int(seeds))}</Body>
          <Small dim>{STR.almanac.lifetime(f.int(lifetime), formatPct(lifetime * BALANCE.winterRest.seedGlowPct))}</Small>
          {ALMANAC_BRANCHES.map((b) => (
            <View key={b.id} style={styles.branch}>
              <Heading>{b.name}</Heading>
              <Small dim style={styles.italic}>
                {b.blurb}
              </Small>
              {!branchOpen(game, b.id) ? (
                <Small dim>{b.id === 'lamp' ? STR.almanac.closedLamp : b.id === 'coast' ? STR.almanac.closedCoast : STR.almanac.closed}</Small>
              ) : (
                branchNodes(b.id).map((node) => {
                  const st = almanacStatus({ ...game, almanac, seeds, features }, node.id);
                  // Cold Frames once every plant overwinters: nothing more to learn there.
                  const pointless = st.status !== 'owned' && almanacPointless({ ...game, almanac, features }, node.id);
                  return (
                    <View key={node.id} style={[styles.node, st.status === 'owned' && styles.owned]}>
                      <View style={styles.nodeText}>
                        <Body style={styles.nodeName}>{node.name}</Body>
                        <Small dim>{node.desc}</Small>
                        {node.repeat && node.ranks > 0 ? (
                          <Label>{STR.almanac.rankOf(st.rank, node.ranks, almanacSoFar(node, st.rank))}</Label>
                        ) : node.repeat ? (
                          <Label>{STR.almanac.rankOpen(st.rank, almanacSoFar(node, st.rank))}</Label>
                        ) : (
                          node.ranks > 1 && <Label>{STR.almanac.rank(st.rank, node.ranks)}</Label>
                        )}
                        {st.status === 'locked' && <Small dim>{STR.almanac.locked}</Small>}
                        {pointless && <Small dim>{STR.almanac.pointless}</Small>}
                      </View>
                      {st.status === 'owned' ? (
                        <Small style={styles.learned}>{STR.almanac.owned}</Small>
                      ) : pointless ? null : (
                        <Button
                          small
                          variant="ghost"
                          label={STR.almanac.learn(st.cost)}
                          disabled={st.status !== 'available'}
                          onPress={() => act((s) => buyAlmanacAction(s, node.id))}
                        />
                      )}
                    </View>
                  );
                })
              )}
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  seeds: { fontFamily: F.serifBold, color: C.glow, fontSize: 19, marginTop: 8 },
  branch: { marginTop: 20, gap: 4 },
  italic: { fontFamily: F.serifItalic, marginBottom: 4 },
  node: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  owned: { opacity: 0.75 },
  nodeText: { flex: 1, minWidth: 0, gap: 2 },
  nodeName: { fontFamily: F.serifBold },
  learned: { color: C.glow },
});
