import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { CHAPTER_BY_ID } from '../../content/chapters';
import { PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { bulkCost, buyPlant, buyQuantity, canBuyPlant, nextMilestone, type BuyMode } from '../../core/economy';
import { hereEarly, plantAvailable } from '../../core/seasons';
import type { PlantDef } from '../../core/types';
import { act, useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { PlantIcon } from '../art/PlantIcon';
import { Avatar } from '../art/Avatar';
import { CHARACTERS, HEART_FOR_PLANT } from '../../content/characters';
import { fmtX } from '../characters/bondText';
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
  const heart = HEART_FOR_PLANT[p.id];
  const bond = useGame((s) => s.derived.bonuses.sill.bondPlants[p.id] ?? 1);
  // Their hard season dims this plant until you help; afterwards it glows brighter for good.
  const story = useGame((s) => (heart ? s.game.struggles[heart]?.status ?? null : null));
  const early = useGame((s) => (heart ? hereEarly(p, s.game) : false));
  return (
    <View style={styles.row}>
      <PlantIcon p={p} owned={owned} />
      <View style={styles.rowText}>
        <View style={styles.nameRow}>
          <Body style={styles.name}>{p.name}</Body>
          {heart ? <Avatar who={heart} size={18} /> : null}
          {bond > 1 ? <Small style={styles.bond}>{STR.people.bonded(fmtX(bond))}</Small> : null}
          {story === 'mended' ? <Small style={styles.bond}>{STR.hearts.mended(BALANCE.hearts.struggle.mended, CHARACTERS[heart!].name)}</Small> : null}
        </View>
        {story === 'on' ? <Small style={styles.dimmed}>{STR.hearts.dimmed(CHARACTERS[heart!].troubleShort)}</Small> : null}
        {early ? <Small style={styles.bond}>{STR.people.early}</Small> : null}
        <Small dim style={styles.meta}>
          {STR.glasshouse.owned(owned)}
          {owned > 0 ? ` · ${STR.glasshouse.plantRate(f.rate(rate))}` : ''}
        </Small>
        <Small dim style={[styles.meta, styles.faint]}>
          {STR.glasshouse.nextDouble(next, Math.round(BALANCE.plants.milestoneAllGlow * 100))}
        </Small>
      </View>
      <BuyButton
        n={n}
        cost={f.n(cost)}
        can={can}
        onPress={() => {
          act((s) => buyPlant(s, p.id, mode));
          softTick();
        }}
      />
    </View>
  );
});

/** A fixed-width button (cost over count), so long numbers never reflow the row. */
function BuyButton({ n, cost, can, onPress }: { n: number; cost: string; can: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={STR.glasshouse.buy(n, cost)}
      accessibilityState={{ disabled: !can }}
      disabled={!can}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.buyBtn, !can && styles.buyOff, pressed && can && styles.buyPressed]}
    >
      <Text style={styles.buyCost} numberOfLines={1}>
        {cost}
      </Text>
      <Text style={styles.buyCount} numberOfLines={1}>
        {n > 1 ? STR.glasshouse.buyMany(n) : STR.glasshouse.buyNone}
      </Text>
    </Pressable>
  );
}

export function PlantList() {
  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const endless = useGame((s) => s.game.endless);
  // With the whole game, so a Bond's early plant shows up.
  const availableIds = useGame(useShallow((s) => PLANTS.filter((p) => plantAvailable(p, s.game)).map((p) => p.id)));
  const available = PLANTS.filter((p) => availableIds.includes(p.id));
  const chapter = useGame((s) => s.game.chapter);
  // A coastal gift waits for its chapter; anything else waits for its season (or next Year's).
  const waitsForChapter = (p: PlantDef) => !!p.unlockChapter && chapter < p.unlockChapter;
  // The next plant by season (or Year), and separately the next coastal gift (Act IV).
  const nextLocked = PLANTS.find(
    (p) =>
      !availableIds.includes(p.id) &&
      !waitsForChapter(p) &&
      (!p.endless || endless) &&
      p.availableFrom.year <= Math.max(year, 1) &&
      (season !== 'winter' || p.availableFrom.year > year),
  );
  const nextGift = endless ? PLANTS.find((p) => !availableIds.includes(p.id) && waitsForChapter(p) && p.availableFrom.year <= year) : undefined;
  const locked = [nextLocked, nextGift].filter((p): p is PlantDef => !!p);
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Heading>{STR.glasshouse.plantsTitle}</Heading>
        <BuyModeToggle />
      </View>
      {available.map((p) => (
        <PlantRow key={p.id} p={p} />
      ))}
      {locked.map((p) => (
        <View key={p.id} style={[styles.row, styles.lockedRow]}>
          <View style={styles.rowText}>
            <Body dim style={styles.name}>
              {p.name}
            </Body>
            <Small dim>
              {waitsForChapter(p)
                ? STR.glasshouse.plantLockedChapter(CHAPTER_BY_ID[p.unlockChapter!].title)
                : p.availableFrom.year > year
                  ? STR.glasshouse.plantLockedYear(p.availableFrom.year)
                  : STR.glasshouse.plantLocked(STR.seasons[p.availableFrom.season])}
            </Small>
          </View>
        </View>
      ))}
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  bond: { fontSize: 12, lineHeight: 16, color: C.glow, fontFamily: F.sansBold },
  dimmed: { fontSize: 12, lineHeight: 16, color: C.hue.dawn, fontFamily: F.sansBold },
  meta: { fontSize: 13, lineHeight: 18 },
  faint: { color: C.paperFaint },
  buyBtn: {
    width: 104,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: C.paper,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  buyOff: { opacity: 0.38 },
  buyPressed: { opacity: 0.75 },
  buyCost: { fontFamily: F.sansBold, fontSize: 15, lineHeight: 19, color: C.ink, fontVariant: ['tabular-nums'] },
  buyCount: { fontFamily: F.sansMedium, fontSize: 11, lineHeight: 14, color: C.inkSoft, letterSpacing: 0.3 },
});
