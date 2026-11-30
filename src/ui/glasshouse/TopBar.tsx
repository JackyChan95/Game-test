import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { currentGoal, eventFor } from '../../core/seasons';
import { useGame } from '../../state/store';
import { useFmt } from '../hooks';
import { ProgressBar } from '../ProgressBar';
import { Label, Num, Small } from '../Text';
import { C, F } from '../theme';

/**
 * One short bar above the garden: Glow and Glow/s on the left; the Year,
 * season and goal on the right. Kept small so the lists below have room.
 */
export function TopBar() {
  const f = useFmt();
  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const glow = useGame((s) => Math.floor(s.game.glow));
  const rate = useGame((s) => s.derived.glowPerSec);
  const goal = useGame((s) => currentGoal(s.game));
  const earned = useGame((s) => Math.floor(s.game.glowThisSeason));
  const reached = useGame((s) => s.game.goalReached);
  const fairDone = useGame((s) => s.game.season === 'winter' && s.game.fairDone);
  const ev = eventFor(season);
  const seasonName = STR.seasons[season];
  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        <Num style={styles.glow} numberOfLines={1} accessibilityLabel={`${f.n(glow)} ${STR.currency.glow}`}>
          {f.n(glow)} <Small dim style={styles.unit}>{STR.currency.glow}</Small>
        </Num>
        <Num dim style={styles.rate} numberOfLines={1}>
          {STR.glasshouse.perSec(f.rate(rate))}
        </Num>
      </View>
      <View style={styles.right}>
        <Label style={styles.season} numberOfLines={1}>
          {STR.glasshouse.yearSeason(year, seasonName)}
        </Label>
        {fairDone ? (
          <Small dim style={styles.goalText} numberOfLines={1}>
            {STR.glasshouse.fairDoneShort}
          </Small>
        ) : reached ? (
          <Pressable onPress={() => router.navigate('/league')} accessibilityRole="link" hitSlop={10}>
            <Small style={[styles.goalText, styles.open]} numberOfLines={1}>
              {STR.glasshouse.goalOpenShort(ev.name)}
            </Small>
          </Pressable>
        ) : (
          <View style={styles.goal} accessible accessibilityLabel={STR.glasshouse.goalA11y(seasonName, f.n(earned), f.n(goal))}>
            <View style={styles.track}>
              <ProgressBar value={earned / goal} color={C.hue[ev.hue]} height={5} />
            </View>
            <Small dim style={styles.goalNum} numberOfLines={1}>
              {STR.glasshouse.goalShort(f.n(earned), f.n(goal))}
            </Small>
          </View>
        )}
      </View>
    </View>
  );
}

/** Petals, Stamps and Seeds: spent on other tabs, so they sit at the top of the list. */
export function CurrencyLine() {
  const f = useFmt();
  const petals = useGame((s) => s.game.petals);
  const stamps = useGame((s) => s.game.stamps);
  const seeds = useGame((s) => s.game.seeds);
  const parts = [`${f.int(petals)} ${STR.currency.petals}`, `${f.int(stamps)} ${STR.currency.stamps}`];
  if (seeds > 0) parts.push(`${f.int(seeds)} ${STR.currency.seeds}`);
  return (
    <Small dim style={styles.currencies}>
      {parts.join('  ·  ')}
    </Small>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingTop: 4, paddingBottom: 6 },
  left: { flex: 1, minWidth: 0 },
  glow: { fontFamily: F.serifBold, fontSize: 23, lineHeight: 28 },
  unit: { fontSize: 13 },
  rate: { fontSize: 13, lineHeight: 17 },
  right: { flexShrink: 0, maxWidth: '58%', alignItems: 'flex-end' },
  season: { fontSize: 11, lineHeight: 14, letterSpacing: 1 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  track: { width: 56 },
  goalNum: { fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  goalText: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  open: { color: C.glow, fontFamily: F.sansBold },
  currencies: { fontSize: 13, lineHeight: 18, paddingTop: 8 },
});
