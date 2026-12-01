import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { CHARACTERS } from '../../../src/content/characters';
import { COMPANIONS, KEEPSAKES } from '../../../src/content/keepsakes';
import type { CompanionId } from '../../../src/core/types';
import { Avatar } from '../../../src/ui/art/Avatar';
import { CharacterSheet } from '../../../src/ui/characters/CharacterSheet';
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
  const [person, setPerson] = useState<CompanionId | null>(null);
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
        const all = KEEPSAKES.filter((k) => k.companion === c.id);
        const pressed = all.filter((k) => keepsakes[k.id]).length;
        return (
          <View key={c.id} style={styles.group}>
            <Pressable accessibilityRole="button" accessibilityLabel={STR.people.open(CHARACTERS[c.id].name)} onPress={() => setPerson(c.id)} style={styles.head}>
              <Avatar who={c.id} size={40} />
              <View style={styles.headText}>
                <Label>{c.name}</Label>
                <Small dim style={styles.legend}>
                  {CHARACTERS[c.id].season ? `${STR.seasons[CHARACTERS[c.id].season!]} · ` : ''}
                  {STR.people.set(pressed, all.length)}
                </Small>
              </View>
            </Pressable>
            <View style={[styles.grid, { gap }]}>
              {group.map((k) => (
                <KeepsakeCard key={k.id} k={k} owned={keepsakes[k.id]} width={w} hideStoryTitle onPress={() => setDetail(k.id)} />
              ))}
            </View>
          </View>
        );
      })}
      <KeepsakeDetail id={detail} onClose={() => setDetail(null)} />
      <CharacterSheet
        who={person}
        onClose={() => setPerson(null)}
        onKeepsake={(id) => {
          setPerson(null);
          setDetail(id);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 16, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headText: { flex: 1, minWidth: 0 },
  legend: { fontSize: 13, lineHeight: 18, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
