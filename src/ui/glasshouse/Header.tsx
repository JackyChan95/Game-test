import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { useGame } from '../../state/store';
import { useFmt } from '../hooks';
import { Label, Num, Small } from '../Text';
import { C, F } from '../theme';

/** Glow and Glow/s at the top, with the quieter currencies stacked beside them (kept short: it's pinned above the garden). */
export function Header() {
  const f = useFmt();
  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const glow = useGame((s) => Math.floor(s.game.glow));
  const rate = useGame((s) => s.derived.glowPerSec);
  const petals = useGame((s) => s.game.petals);
  const stamps = useGame((s) => s.game.stamps);
  const seeds = useGame((s) => s.game.seeds);
  return (
    <View style={styles.wrap}>
      <Label>{STR.glasshouse.yearSeason(year, STR.seasons[season])}</Label>
      <View style={styles.row}>
        <View style={styles.main}>
          <Num style={styles.glow} accessibilityLabel={`${f.n(glow)} ${STR.currency.glow}`}>
            {f.n(glow)} <Small dim>{STR.currency.glow}</Small>
          </Num>
          <Num dim style={styles.rate}>
            {STR.glasshouse.perSec(f.rate(rate))}
          </Num>
        </View>
        <View style={styles.minor}>
          <Small dim accessibilityLabel={`${petals} ${STR.currency.petals}`}>
            <Num style={styles.minorNum}>{f.int(petals)}</Num> {STR.currency.petals}
          </Small>
          <Small dim accessibilityLabel={`${stamps} ${STR.currency.stamps}`}>
            <Num style={styles.minorNum}>{f.int(stamps)}</Num> {STR.currency.stamps}
          </Small>
          {seeds > 0 ? (
            <Small dim>
              <Num style={styles.minorNum}>{f.int(seeds)}</Num> {STR.currency.seeds}
            </Small>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 6, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  main: { flex: 1, minWidth: 0 },
  minor: { alignItems: 'flex-end', paddingBottom: 2 },
  minorNum: { fontSize: 14, color: C.paper },
  glow: { fontFamily: F.serifBold, fontSize: 34, lineHeight: 42, marginTop: 2 },
  rate: { fontSize: 15 },
});
