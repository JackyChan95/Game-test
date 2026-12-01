import { StyleSheet, View } from 'react-native';
import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import { UPGRADE_BY_ID } from '../../content/upgrades';
import { buyUpgrade, upgradeStatus, visibleUpgrades } from '../../core/economy';
import { eventFor } from '../../core/seasons';
import { act, useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '../Button';
import { softTick, useFmt } from '../hooks';
import { Body, Heading, Small } from '../Text';
import { C, F, S } from '../theme';

export function UpgradeList() {
  const f = useFmt();
  // Re-render only when the set of visible upgrades or their status changes.
  const rows = useGame(
    useShallow((s) =>
      visibleUpgrades(s.game)
        .slice(0, 8)
        .map((u) => `${u.id}:${upgradeStatus(s.game, u)}`),
    ),
  );
  const ups = rows.map((r) => UPGRADE_BY_ID[r.split(':')[0]]);
  const goalReached = useGame((s) => s.game.goalReached);
  const event = useGame((s) => eventFor(s.game.season).name);
  return (
    <View style={styles.section}>
      <Heading style={styles.head}>{STR.glasshouse.upgradesTitle}</Heading>
      {rows.length === 0 ? <Small dim>{goalReached ? STR.glasshouse.noUpgradesOpen(event) : STR.glasshouse.noUpgradesNext}</Small> : null}
      {ups.map((u, i) => {
        const status = rows[i]?.split(':')[1];
        const needs = u.requires?.plantId && status === 'locked' ? u.requires : null;
        return (
          <View key={u.id} style={styles.row}>
            <View style={styles.text}>
              <Body style={styles.name}>{u.name}</Body>
              <Small dim style={styles.desc}>
                {u.desc}
              </Small>
              {needs ? (
                <Small style={styles.needs}>
                  {STR.glasshouse.upgradeNeeds(needs.owned ?? 1, PLANT_BY_ID[needs.plantId!].name)}
                </Small>
              ) : null}
            </View>
            <Button
              small
              variant="ghost"
              label={STR.glasshouse.upgradeBuy(f.n(u.cost))}
              disabled={status !== 'available'}
              onPress={() => {
                act((s) => buyUpgrade(s, u.id));
                softTick();
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 22 },
  head: { marginBottom: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.gap,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  text: { flex: 1, minWidth: 0 },
  name: { fontFamily: F.serifBold, fontSize: 15, lineHeight: 20 },
  desc: { fontSize: 13, lineHeight: 18 },
  needs: { color: C.paperFaint, marginTop: 2 },
});
