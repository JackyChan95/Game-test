import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { bulkCost, buyPlant, buyQuantity, canBuyPlant, nextMilestone, type BuyMode } from '../../core/economy';
import { plantAvailable } from '../../core/seasons';
import type { PlantDef } from '../../core/types';
import { act, useGame } from '../../state/store';
import { Button } from '../Button';
import { PlantIcon } from '../art/PlantIcon';
import { softTick, useFmt } from '../hooks';
import { Body, Heading, Small } from '../Text';
import { C, F, S } from '../theme';

export function BuyModeToggle() {
  const mode = useGame((s) => s.buyMode);
  const setMode = useGame((s) => s.setBuyMode);
  const opts: { m: BuyMode; label: string }[] = [
    { m: 1, label: STR.glasshouse.buyModes.one },
    { m: 10, label: STR.glasshouse.buyModes.ten },
    { m: 'max', label: STR.glasshouse.buyModes.max },
  ];
  return (
    <View style={styles.toggle} accessibilityRole="radiogroup">
      {opts.map((o) => (
        <Pressable
          key={String(o.m)}
          accessibilityRole="radio"
          accessibilityState={{ selected: mode === o.m }}
          onPress={() => setMode(o.m)}
          style={[styles.toggleItem, mode === o.m && styles.toggleOn]}
        >
          <Small style={{ color: mode === o.m ? C.ink : C.paperDim, fontFamily: F.sansBold }}>{o.label}</Small>
        </Pressable>
      ))}
    </View>
  );
}

const PlantRow = memo(function PlantRow({ p }: { p: PlantDef }) {
  const f = useFmt();
  const mode = useGame((s) => s.buyMode);
  const owned = useGame((s) => s.game.plants[p.id] ?? 0);
  const rate = useGame((s) => s.derived.plantRates[p.id] ?? 0);
  const n = useGame((s) => Math.max(1, buyQuantity(s.game, p, mode)));
  const cost = bulkCost(p, owned, n);
  const can = useGame((s) => canBuyPlant(s.game, p.id, mode));
  const next = nextMilestone(owned);
  return (
    <View style={styles.row}>
      <PlantIcon p={p} owned={owned} />
      <View style={styles.rowText}>
        <Body style={styles.name}>{p.name}</Body>
        <Small dim style={styles.meta}>
          {STR.glasshouse.owned(owned)}
          {owned > 0 ? ` · ${STR.glasshouse.plantRate(f.rate(rate))}` : ''}
        </Small>
        <Small dim style={[styles.meta, styles.faint]}>
          {next ? STR.glasshouse.nextDouble(next, Math.round(BALANCE.plants.milestoneAllGlow * 100)) : STR.glasshouse.maxDoubled}
        </Small>
      </View>
      <Button
        small
        label={STR.glasshouse.buy(n, f.n(cost))}
        disabled={!can}
        onPress={() => {
          act((s) => buyPlant(s, p.id, mode));
          softTick();
        }}
        style={styles.buy}
      />
    </View>
  );
});

export function PlantList() {
  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const endless = useGame((s) => s.game.endless);
  const ctx = { year, season, endless };
  const available = PLANTS.filter((p) => plantAvailable(p, ctx));
  const nextLocked = PLANTS.find((p) => !plantAvailable(p, ctx) && (!p.endless || endless) && p.availableFrom.year <= Math.max(year, 1));
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Heading>{STR.glasshouse.plantsTitle}</Heading>
        <BuyModeToggle />
      </View>
      {available.map((p) => (
        <PlantRow key={p.id} p={p} />
      ))}
      {nextLocked ? (
        <View style={[styles.row, styles.lockedRow]}>
          <View style={styles.rowText}>
            <Body dim style={styles.name}>
              {nextLocked.name}
            </Body>
            <Small dim>
              {nextLocked.availableFrom.year > year
                ? STR.glasshouse.plantLockedYear(nextLocked.availableFrom.year)
                : STR.glasshouse.plantLocked(STR.seasons[nextLocked.availableFrom.season])}
            </Small>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 18, gap: 2 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  toggle: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, borderColor: C.line, padding: 2 },
  toggleItem: { minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 8 },
  toggleOn: { backgroundColor: C.paper },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.gap,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  lockedRow: { opacity: 0.6 },
  rowText: { flex: 1, minWidth: 0 },
  name: { fontFamily: F.serifBold, fontSize: 16, lineHeight: 21 },
  meta: { fontSize: 13, lineHeight: 18 },
  faint: { color: C.paperFaint },
  buy: { flexShrink: 0, maxWidth: 190 },
});
