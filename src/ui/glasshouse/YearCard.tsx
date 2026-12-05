import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { conditionsNow, conditionSeedMult } from '../../core/conditions';
import { useGame } from '../../state/store';
import { Body, Label, Small } from '../Text';
import { C, F } from '../theme';

/** This Year's page in Wren's almanac: its boon and challenges, folded to one line until tapped. */
export function YearCard() {
  const year = useGame((s) => s.game.year);
  const ids = useGame((s) => (s.game.conditions?.year === s.game.year ? s.game.conditions.ids.join(',') : ''));
  const [open, setOpen] = useState(false);
  if (!ids) return null;
  const game = useGame.getState().game;
  const conditions = conditionsNow(game);
  const seedsPct = Math.round((conditionSeedMult(game) - 1) * 100);
  return (
    <Pressable
      onPress={() => setOpen((o) => !o)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${STR.conditions.title(year)}: ${conditions.map((c) => `${c.name}, ${c.effectText}`).join(' ')}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.head}>
        <Label style={styles.title}>{STR.conditions.title(year)}</Label>
        <Small dim>{open ? '▴' : '▾'}</Small>
      </View>
      {conditions.map((c) => (
        <View key={c.id} style={styles.row}>
          <Body style={[styles.glyph, c.kind === 'boon' ? styles.boon : styles.challenge]}>{c.glyph}</Body>
          <View style={styles.text}>
            <Small>
              <Small style={[styles.name, c.kind === 'boon' ? styles.boon : styles.challenge]}>{c.name}</Small>
              {`  ${c.effectText}`}
            </Small>
            {open ? (
              <Small dim style={styles.note}>
                {c.note}
              </Small>
            ) : null}
          </View>
        </View>
      ))}
      {open ? (
        <>
          <Small dim>{STR.conditions.blurb}</Small>
          {seedsPct > 0 ? <Small dim>{STR.conditions.seeds(seedsPct)}</Small> : null}
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: C.dusk2, gap: 6 },
  pressed: { opacity: 0.85 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: C.paperDim },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  glyph: { width: 18, textAlign: 'center', fontSize: 15, lineHeight: 20 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: F.sansBold },
  boon: { color: C.glow },
  challenge: { color: C.hue.dawn },
  note: { fontFamily: F.serifItalic },
});
