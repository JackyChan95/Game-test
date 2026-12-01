import { StyleSheet, View } from 'react-native';
import { COMPANION_NAME, KEEPSAKE_BY_ID } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import { sillHints, type SillEval, type SillHint, type Synergy } from '../../core/sill';
import { useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { bondEffect, bondTierName } from '../characters/bondText';
import { Label, Small } from '../Text';
import { C } from '../theme';

const W = STR.windowsill;

export function synergyText(s: Synergy, sweetheart: string | null = null): string {
  switch (s.kind) {
    case 'harmony':
      return W.synergy.harmony(STR.hues[s.hue], s.full);
    case 'wholeDay':
      return W.synergy.wholeDay;
    case 'bond':
      return W.synergy.bond(COMPANION_NAME[s.companion], bondTierName(s.tier), bondEffect(s.companion, s.tier, sweetheart === s.companion));
    case 'correspondence':
      return W.synergy.correspondence(KEEPSAKE_BY_ID[s.a].title, KEEPSAKE_BY_ID[s.b].title);
  }
}

export function hintText(h: SillHint): string {
  switch (h.kind) {
    case 'harmony':
      return W.hint.harmony(STR.hues[h.hue], h.full);
    case 'wholeDay':
      return W.hint.wholeDay(STR.hues[h.hue]);
    case 'bond':
      return W.hint.bond(COMPANION_NAME[h.companion], bondTierName(h.tier));
    case 'correspondence':
      return h.owned ? W.hint.correspondenceOwned(KEEPSAKE_BY_ID[h.missing].title) : W.hint.correspondenceMissing(KEEPSAKE_BY_ID[h.missing].title);
  }
}

/** Says exactly what's active and what's one keepsake away. */
export function SynergyReadout({ ev }: { ev: SillEval }) {
  const hints = useGame(useShallow((s) => sillHints(s.game).map(hintText)));
  return (
    <View style={styles.wrap}>
      <Label>{W.active}</Label>
      {ev.synergies.length === 0 ? <Small dim>{W.nothingActive}</Small> : null}
      {ev.synergies.map((s, i) => (
        <Small key={i} style={styles.active}>
          {synergyText(s, ev.sweetheart)}
        </Small>
      ))}
      {hints.length > 0 && (
        <>
          <Label style={styles.gap}>{W.oneAway}</Label>
          {hints.map((h, i) => (
            <Small key={i} dim>
              {h}
            </Small>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4, marginTop: 14 },
  active: { color: C.glow },
  gap: { marginTop: 10 },
});
