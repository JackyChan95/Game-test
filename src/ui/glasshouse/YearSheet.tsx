import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { conditionsNow, conditionSeedMult } from '../../core/conditions';
import { establishedCap } from '../../core/economy';
import { overwinterShare } from '../../core/overwinter';
import { useGame } from '../../state/store';
import { Sheet } from '../Sheet';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';

/** Does this Year have a page in Wren's almanac yet? (From Year 2.) */
export function useHasYearPage(): boolean {
  return useGame((s) => s.game.conditions?.year === s.game.year && (s.game.conditions?.ids.length ?? 0) > 0);
}

/** This Year's page in Wren's almanac: its boon and challenges. Opened from the Year in the top bar. */
export function YearSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const year = useGame((s) => s.game.year);
  const ids = useGame((s) => (s.game.conditions?.year === s.game.year ? s.game.conditions.ids.join(',') : ''));
  if (!visible) return null;
  const game = useGame.getState().game;
  const conditions = ids ? conditionsNow(game) : [];
  const seedsPct = Math.round((conditionSeedMult(game) - 1) * 100);
  // Endless: what this Year's garden carried over, and what will at Winter Rest.
  const share = Math.round(overwinterShare(game) * 100);
  const cap = establishedCap(game);
  return (
    <Sheet visible onClose={onClose} paper={false}>
      <Heading>{STR.conditions.title(year)}</Heading>
      {conditions.length === 0 ? <Small dim>{STR.conditions.none}</Small> : null}
      {conditions.map((c) => (
        <View key={c.id} style={styles.row}>
          <Body style={[styles.glyph, c.kind === 'boon' ? styles.boon : styles.challenge]}>{c.glyph}</Body>
          <View style={styles.text}>
            <Small>
              <Small style={[styles.name, c.kind === 'boon' ? styles.boon : styles.challenge]}>{c.name}</Small>
              {`  ${c.effectText}`}
            </Small>
            <Small dim style={styles.note}>
              {c.note}
            </Small>
          </View>
        </View>
      ))}
      <Small dim>{STR.conditions.blurb}</Small>
      {seedsPct > 0 ? <Small dim>{STR.conditions.seeds(seedsPct)}</Small> : null}
      {share > 0 ? (
        <View style={styles.garden}>
          <Label>{STR.conditions.garden}</Label>
          {cap > 0 ? <Small dim>{STR.conditions.established(cap)}</Small> : null}
          <Small dim>{share >= 100 ? STR.conditions.overwinterAll : STR.conditions.overwinter(share)}</Small>
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  glyph: { width: 18, textAlign: 'center', fontSize: 15, lineHeight: 20 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: F.sansBold },
  boon: { color: C.glow },
  challenge: { color: C.hue.dawn },
  note: { fontFamily: F.serifItalic },
  garden: { gap: 4, marginTop: 6 },
});
