import { Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { BALANCE } from '../../content/balance';
import { CHARACTERS, HEARTS, type HeartId } from '../../content/characters';
import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import { activeStruggle } from '../../core/hearts';
import { bondTierFor, isClose, isFriend, sillCountOf, sweetheartOf } from '../../core/sill';
import { useGame } from '../../state/store';
import { Avatar } from '../art/Avatar';
import { Small } from '../Text';
import { C, F } from '../theme';

const SEASON_TINT: Record<string, string> = {
  spring: 'rgba(230,169,190,0.16)',
  summer: 'rgba(233,180,85,0.16)',
  autumn: 'rgba(185,100,58,0.18)',
  winter: 'rgba(91,107,168,0.22)',
};

/** The four people, how many of their keepsakes are on the sill, and their Bond. Tap one for more. */
export function BondStrip({ onOpen }: { onOpen: (who: HeartId) => void }) {
  const counts = useGame(useShallow((s) => HEARTS.map((h) => sillCountOf(s.game, h))));
  const sweet = useGame((s) => sweetheartOf(s.game));
  const troubled = useGame((s) => activeStruggle(s.game));
  const friends = useGame(useShallow((s) => HEARTS.map((h) => isFriend(s.game.flags, h))));
  const closeTo = useGame(useShallow((s) => HEARTS.map((h) => isClose(s.game.flags, h))));
  const tiers = BALANCE.sill.bonds.tiers;
  return (
    <View style={styles.row}>
      {HEARTS.map((h, i) => {
        const c = CHARACTERS[h];
        const n = counts[i];
        const friend = friends[i];
        const tier = bondTierFor(n, closeTo[i]);
        return (
          <Pressable
            key={h}
            accessibilityRole="button"
            accessibilityLabel={`${STR.people.open(c.name)}. ${STR.people.onSill(n)}${friend ? `. ${STR.people.friendMark}` : ''}${troubled === h ? `. ${STR.hearts.cardTitle(c.name)}` : ''}`}
            onPress={() => onOpen(h)}
            style={({ pressed }) => [styles.card, { backgroundColor: SEASON_TINT[c.season!] }, tier > 0 && styles.bonded, troubled === h && styles.troubled, pressed && styles.pressed]}
          >
            <Avatar who={h} size={46} ring={sweet === h ? C.glow : undefined} />
            <Small style={styles.name} numberOfLines={1}>
              {c.name}
              {sweet === h ? ' ♥' : friend ? ' ✦' : ''}
            </Small>
            <View style={styles.pips}>
              {tiers.map((need, t) => (
                <View key={need} style={[styles.pip, t < tier && styles.pipOn]} />
              ))}
            </View>
            <Small dim={troubled !== h} style={[styles.plant, troubled === h && styles.troubledText]} numberOfLines={1}>
              {troubled === h ? STR.hearts.needsYou : PLANT_BY_ID[c.plant!].name}
            </Small>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  card: { flex: 1, minWidth: 0, alignItems: 'center', gap: 3, paddingVertical: 8, paddingHorizontal: 4, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  bonded: { borderColor: C.lineStrong },
  pressed: { opacity: 0.8 },
  name: { fontFamily: F.sansBold, fontSize: 13, lineHeight: 17, color: C.paper },
  pips: { flexDirection: 'row', gap: 4 },
  pip: { width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: C.paperDim },
  pipOn: { backgroundColor: C.glow, borderColor: C.glow },
  plant: { fontSize: 11, lineHeight: 14, textAlign: 'center' },
  troubled: { borderColor: C.hue.dawn },
  troubledText: { color: C.hue.dawn, fontFamily: F.sansBold },
});
