import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { COMPANIONS, KEEPSAKES } from '../../../src/content/keepsakes';
import { STR } from '../../../src/content/strings';
import { useGame } from '../../../src/state/store';
import { BackHeader } from '../../../src/ui/BackHeader';
import { applyFilters, FilterBar, NO_FILTERS, type Filters } from '../../../src/ui/FilterBar';
import { KeepsakeCard } from '../../../src/ui/keepsakes/KeepsakeCard';
import { KeepsakeDetail } from '../../../src/ui/keepsakes/KeepsakeDetail';
import { Screen } from '../../../src/ui/Screen';
import { Label, Small } from '../../../src/ui/Text';
import { S } from '../../../src/ui/theme';

/** Every keepsake, silhouettes for missing ones; story titles hidden until earned. */
export default function PressbookScreen() {
  const { width } = useWindowDimensions();
  const content = Math.min(width, S.maxWidth) - S.gutter * 2;
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [detail, setDetail] = useState<string | null>(null);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const total = Object.keys(keepsakes).length;
  const cols = 4;
  const gap = 8;
  const w = Math.floor((content - gap * (cols - 1)) / cols);
  const list = applyFilters(KEEPSAKES, filters);
  return (
    <Screen>
      <BackHeader title={STR.pressbook.title} />
      <Small dim>{STR.pressbook.count(total, KEEPSAKES.length)}</Small>
      <Small dim style={styles.legend}>
        {STR.keepsake.rarityLegend}
      </Small>
      <FilterBar value={filters} onChange={setFilters} />
      {COMPANIONS.map((c) => {
        const group = list.filter((k) => k.companion === c.id);
        if (!group.length) return null;
        return (
          <View key={c.id} style={styles.group}>
            <Label>{c.name}</Label>
            <View style={[styles.grid, { gap }]}>
              {group.map((k) => (
                <KeepsakeCard key={k.id} k={k} owned={keepsakes[k.id]} width={w} hideStoryTitle onPress={() => setDetail(k.id)} />
              ))}
            </View>
          </View>
        );
      })}
      <KeepsakeDetail id={detail} onClose={() => setDetail(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 16, gap: 8 },
  legend: { fontSize: 13, lineHeight: 18, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
