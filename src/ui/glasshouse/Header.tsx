import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { useGame } from '../../state/store';
import { useFmt } from '../hooks';
import { Label, Num, Small } from '../Text';
import { C, F } from '../theme';

/** Glow and Glow/s at the top, with the quieter currencies beside them. */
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
      <View style={styles.top}>
        <Label>{STR.glasshouse.yearSeason(year, STR.seasons[season])}</Label>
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
      <Num style={styles.glow} accessibilityLabel={`${f.n(glow)} ${STR.currency.glow}`}>
        {f.n(glow)} <Small dim>{STR.currency.glow}</Small>
      </Num>
      <Num dim style={styles.rate}>
        {STR.glasshouse.perSec(f.rate(rate))}
      </Num>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8, paddingBottom: 8 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  minor: { flexDirection: 'row', gap: 12 },
  minorNum: { fontSize: 14, color: C.paper },
  glow: { fontFamily: F.serifBold, fontSize: 34, lineHeight: 42, marginTop: 4 },
  rate: { fontSize: 15 },
});
