import { Pressable, StyleSheet, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { KEEPSAKE_BY_ID } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import { useGame } from '../../state/store';
import { useShallow } from 'zustand/react/shallow';
import { Small } from '../Text';
import { C } from '../theme';
import { KeepsakeCard } from './KeepsakeCard';

/** The six slots of the windowsill, read left to right. */
export function SillRow({ width, onSlot }: { width: number; onSlot: (slot: number) => void }) {
  const sill = useGame(useShallow((s) => s.game.sill));
  const open = useGame((s) => s.game.sillOpen);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const n = BALANCE.sill.slots;
  const gap = 6;
  const cardW = Math.floor((width - gap * (n - 1)) / n);
  return (
    <View>
      <View style={[styles.row, { gap }]}>
        {Array.from({ length: n }, (_, i) => {
          const id = sill[i];
          const locked = i >= open;
          const k = id && keepsakes[id] ? KEEPSAKE_BY_ID[id] : null;
          if (k && !locked) {
            return (
              <KeepsakeCard
                key={i}
                k={k}
                owned={keepsakes[k.id]}
                width={cardW}
                compact
                onPress={() => onSlot(i)}
              />
            );
          }
          return (
            <Pressable
              key={i}
              disabled={locked}
              onPress={() => onSlot(i)}
              accessibilityRole="button"
              accessibilityLabel={locked ? STR.windowsill.lockedA11y(i + 1) : STR.windowsill.slotA11y(i + 1, null)}
              style={[styles.empty, { width: cardW, height: Math.round(cardW * 1.4) }, locked && styles.locked]}
            >
              <Small dim style={styles.emptyText}>
                {locked ? '·' : '+'}
              </Small>
            </Pressable>
          );
        })}
      </View>
      {/* The ledge itself. */}
      <View style={styles.ledge} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  empty: {
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locked: { borderStyle: 'solid', borderColor: C.line, backgroundColor: 'rgba(243,237,226,0.03)' },
  emptyText: { fontSize: 20, lineHeight: 24 },
  ledge: { height: 6, marginTop: 4, borderRadius: 3, backgroundColor: C.dusk3 },
});
