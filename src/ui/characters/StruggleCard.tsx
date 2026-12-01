import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CHARACTERS } from '../../content/characters';
import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import { visitAction } from '../../core/game';
import { activeStruggle, canVisit, companyLeftSec, companyProgress, visitCost } from '../../core/hearts';
import { formatDuration } from '../../core/num';
import type { HeartId } from '../../core/types';
import { act, useGame } from '../../state/store';
import { Avatar } from '../art/Avatar';
import { Button } from '../Button';
import { useFmt } from '../hooks';
import { Body, Small } from '../Text';
import { C, F } from '../theme';
import { CharacterSheet } from './CharacterSheet';

/** On the Glasshouse while someone is having a hard season: why their plant dimmed, and how to help. */
export function StruggleCard() {
  const who = useGame((s) => activeStruggle(s.game));
  if (!who) return null;
  return <Card who={who} />;
}

function Card({ who }: { who: HeartId }) {
  const f = useFmt();
  const [open, setOpen] = useState(false);
  const c = CHARACTERS[who];
  const cost = useGame((s) => visitCost(s.game));
  const can = useGame((s) => canVisit(s.game, who));
  const left = useGame((s) => companyLeftSec(s.game, who));
  const progress = useGame((s) => companyProgress(s.game, who));
  const plant = PLANT_BY_ID[c.plant!].name;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Avatar who={who} size={44} />
        <View style={styles.text}>
          <Body style={styles.title}>{STR.hearts.cardTitle(c.name)}</Body>
          <Small style={styles.dip}>{STR.hearts.cardDip(plant)}</Small>
        </View>
      </View>
      <Small dim style={styles.italic}>
        {c.trouble}
      </Small>
      <View style={styles.actions}>
        <Button
          small
          label={STR.hearts.visit(f.int(cost))}
          accessibilityLabel={STR.hearts.visitA11y(c.name, f.int(cost))}
          disabled={!can}
          onPress={() => act((s) => void visitAction(s, who))}
        />
        <Button small variant="ghost" label={STR.people.open(c.name)} onPress={() => setOpen(true)} />
      </View>
      {left !== null ? (
        <View style={styles.company}>
          <Small>{STR.hearts.companyNow(formatDuration(left * 1000))}</Small>
          <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
            <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        </View>
      ) : (
        <Small dim>{STR.hearts.company(c.their)}</Small>
      )}
      <Small dim>{STR.hearts.wait}</Small>
      {open ? <CharacterSheet who={who} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 14, padding: 14, borderRadius: 12, backgroundColor: C.dusk2, gap: 8, borderWidth: 1, borderColor: 'rgba(232,180,160,0.35)' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: F.serifBold, fontSize: 17, lineHeight: 22 },
  dip: { color: C.hue.dawn, fontFamily: F.sansBold },
  italic: { fontFamily: F.serifItalic },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  company: { gap: 6 },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.glow },
});
