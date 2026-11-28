import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { COMPANIONS } from '../content/keepsakes';
import { STR } from '../content/strings';
import type { CompanionId, Hue, Keepsake, Rarity } from '../core/types';
import { HUES } from '../core/types';
import { HueGlyph } from './HueGlyph';
import { Small } from './Text';
import { C, F } from './theme';

export interface Filters {
  companion: CompanionId | null;
  hue: Hue | null;
  rarity: Rarity | null;
}

export const NO_FILTERS: Filters = { companion: null, hue: null, rarity: null };

export function applyFilters(list: Keepsake[], f: Filters): Keepsake[] {
  return list.filter(
    (k) => (!f.companion || k.companion === f.companion) && (!f.hue || k.hue === f.hue) && (!f.rarity || k.rarity === f.rarity),
  );
}

function Chip({ label, on, onPress, children }: { label: string; on: boolean; onPress: () => void; children?: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
    >
      {children ?? <Small style={{ color: on ? C.ink : C.paperDim, fontFamily: F.sansMedium }}>{label}</Small>}
    </Pressable>
  );
}

/** Filters by companion, hue and rarity. */
export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const rarities: Rarity[] = ['sketch', 'watercolor', 'gilded', 'postmarked'];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      <Chip label={STR.windowsill.filterAll} on={!value.companion && !value.hue && !value.rarity} onPress={() => onChange({ ...value, companion: null, hue: null, rarity: null })} />
      {COMPANIONS.map((c) => (
        <Chip key={c.id} label={c.short} on={value.companion === c.id} onPress={() => onChange({ ...value, companion: value.companion === c.id ? null : c.id })} />
      ))}
      {HUES.map((h) => (
        <Chip key={h} label={STR.hues[h]} on={value.hue === h} onPress={() => onChange({ ...value, hue: value.hue === h ? null : h })}>
          <HueGlyph hue={h} size={18} color={value.hue === h ? C.ink : undefined} />
        </Chip>
      ))}
      {rarities.map((r) => (
        <Chip key={r} label={STR.rarity[r]} on={value.rarity === r} onPress={() => onChange({ ...value, rarity: value.rarity === r ? null : r })} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6, paddingVertical: 8 },
  chip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: C.paper, borderColor: C.paper },
});
