import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { CHAPTER_BY_ID } from '../../content/chapters';
import { PLANT_BY_ID, PLANTS } from '../../content/plants';
import { STR } from '../../content/strings';
import { buyCost, buyPlant, buyQuantity, canBuyPlant, establishedCount, nextMilestone, type BuyMode } from '../../core/economy';
import { conditionsNow } from '../../core/conditions';
import { bestPlantId, hereEarly, plantAvailable } from '../../core/seasons';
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
  const opts: { m: BuyMode; k: 'one' | 'ten' | 'next' | 'max' }[] = [
    { m: 1, k: 'one' },
    { m: 10, k: 'ten' },
    { m: 'next', k: 'next' },
    { m: 'max', k: 'max' },
  ];
  return (
    <View style={styles.toggle} accessibilityRole="radiogroup">
      {opts.map((o) => (
        <Pressable
          key={String(o.m)}
          accessibilityRole="radio"
          accessibilityLabel={STR.glasshouse.buyModeA11y[o.k]}
          accessibilityState={{ selected: mode === o.m }}
          onPress={() => setMode(o.m)}
          style={[styles.toggleItem, mode === o.m && styles.toggleOn]}
        >
          <Small style={{ color: mode === o.m ? C.ink : C.paperDim, fontFamily: F.sansBold }}>{STR.glasshouse.buyModes[o.k]}</Small>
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
  const cost = useGame((s) => buyCost(s.game, p, n));
  const can = useGame((s) => canBuyPlant(s.game, p.id, mode));
  // Endless: plants that overwintered and are established don't push the price up.
  const established = useGame((s) => establishedCount(s.game, p.id));
  const next = nextMilestone(owned);
  const heart = HEART_FOR_PLANT[p.id];
  const bond = useGame((s) => s.derived.bonuses.sill.bondPlants[p.id] ?? 1);
  // Their hard season dims this plant until you help; afterwards it glows brighter for good.
  const story = useGame((s) => (heart ? s.game.struggles[heart]?.status ?? null : null));
  // Share of your Glow/s, rounded so the row only re-renders when it moves a point.
  const share = useGame((s) => Math.round(((s.derived.plantRates[p.id] ?? 0) / Math.max(1e-9, s.derived.glowPerSec)) * 100));
  // This Year's weather on this plant (a boon, or Gales on your best plant).
  const weather = useGame(useShallow((s) => {
    const g = s.game;
    const parts: { x: number; name: string }[] = [];
    for (const c of conditionsNow(g)) {
      if (c.effect.kind === 'plant' && c.effect.plantId === p.id) parts.push({ x: c.effect.x, name: c.name });
      if (c.effect.kind === 'bestPlant' && bestPlantId(g) === p.id) parts.push({ x: c.effect.x, name: c.name });
    }
    return parts.map((w) => `${w.x}|${w.name}`);
  }));
  const early = useGame((s) => (heart ? hereEarly(p, s.game) : false));
  // Overwintered out of its season: it still glows, but more can't be grown until it's back.
  const resting = useGame((s) => !plantAvailable(p, s.game));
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
        {weather.map((w) => {
          const [x, name] = w.split('|');
          const n = Number(x);
          return (
            <Small key={w} style={n >= 1 ? styles.bond : styles.dimmed}>
              {STR.conditions.plantTag(n === 0.5 ? '½' : x, name)}
            </Small>
          );
        })}
        {early ? <Small style={styles.bond}>{STR.people.early}</Small> : null}
        {resting ? <Small style={styles.bond}>{STR.glasshouse.keptOutOfSeason(STR.seasons[p.availableFrom.season])}</Small> : null}
        <Small dim style={styles.meta}>
          {STR.glasshouse.owned(owned)}
          {established > 0 ? ` · ${STR.glasshouse.established(established)}` : ''}
          {owned > 0 ? ` · ${STR.glasshouse.plantRate(f.rate(rate))}` : ''}
          {owned > 0 ? ` · ${STR.glasshouse.share(share)}` : ''}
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
  // With the whole game, so a Bond's early plant shows up. Plants that overwintered
  // out of their season are listed too: they still glow, though more can't be grown yet.
  const availableIds = useGame(
    useShallow((s) => PLANTS.filter((p) => plantAvailable(p, s.game) || (s.game.plants[p.id] ?? 0) > 0).map((p) => p.id)),
  );
  const sort = useGame((s) => s.plantSort);
  const setSort = useGame((s) => s.setPlantSort);
  // Most Glow first: the order only changes when the ranking does.
  const ranked = useGame(
    useShallow((s) => {
      if (sort === 'order') return availableIds;
      const rates = s.derived.plantRates;
      return [...availableIds].sort((a, b) => (rates[b] ?? 0) - (rates[a] ?? 0));
    }),
  );
  const available = ranked.map((id) => PLANT_BY_ID[id]).filter(Boolean);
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
      <View style={styles.sortRow} accessibilityRole="radiogroup" accessibilityLabel={STR.glasshouse.sortLabel}>
        <Small dim>{STR.glasshouse.sortLabel}</Small>
        {(['order', 'glow'] as const).map((k) => (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ selected: sort === k }}
            onPress={() => setSort(k)}
            style={[styles.sortItem, sort === k && styles.sortOn]}
          >
            <Small style={{ color: sort === k ? C.ink : C.paperDim, fontFamily: F.sansBold }}>{STR.glasshouse.sorts[k]}</Small>
          </Pressable>
        ))}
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
  toggleItem: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 7 },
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
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'wrap' },
  sortItem: { minHeight: 32, paddingHorizontal: 10, borderRadius: 999, borderWidth: 1, borderColor: C.line, justifyContent: 'center' },
  sortOn: { backgroundColor: C.paper, borderColor: C.paper },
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
