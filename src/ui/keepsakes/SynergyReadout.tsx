import { StyleSheet, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { COMPANION_NAME, KEEPSAKE_BY_ID } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import { sillHints, type SillEval, type SillHint, type Synergy } from '../../core/sill';
import { useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { Label, Small } from '../Text';
import { C } from '../theme';

const SB = BALANCE.sill.bonds;
const W = STR.windowsill;

export function synergyText(s: Synergy): string {
  switch (s.kind) {
    case 'harmony':
      return W.synergy.harmony(STR.hues[s.hue], s.full);
    case 'wholeDay':
      return W.synergy.wholeDay;
    case 'bond': {
      const t = s.tier - 1;
      const effect =
        s.companion === 'juniper'
          ? W.bondEffects.juniper(SB.juniper.pebbles[t] * 100)
          : s.companion === 'theo'
            ? W.bondEffects.theo(SB.theo.capHours[t], SB.theo.offlineRate[t] * 100)
            : s.companion === 'dilly'
              ? W.bondEffects.dilly(SB.dilly.stamps[t] * 100)
              : W.bondEffects.ansel(SB.ansel.petalsAndTending[t] * 100);
      return W.synergy.bond(COMPANION_NAME[s.companion], s.tier, effect);
    }
    case 'correspondence':
      return W.synergy.correspondence(KEEPSAKE_BY_ID[s.a].title, KEEPSAKE_BY_ID[s.b].title);
  }
}

export function hintText(h: SillHint): string {
  switch (h.kind) {
    case 'harmony':
      return W.hint.harmony(STR.hues[h.hue], h.full);
    case 'wholeDay':
      return W.hint.wholeDay(STR.hues[h.hue], h.slot + 1, h.replace);
    case 'bond':
      return W.hint.bond(COMPANION_NAME[h.companion], h.full);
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
          {synergyText(s)}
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
