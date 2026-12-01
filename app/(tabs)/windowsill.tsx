import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { KEEPSAKES } from '../../src/content/keepsakes';
import { STR } from '../../src/content/strings';
import { BALANCE } from '../../src/content/balance';
import { lampRoseCharm } from '../../src/core/lampRose';
import { formatPct } from '../../src/core/num';
import { eventFor } from '../../src/core/seasons';
import { evaluateSill } from '../../src/core/sill';
import { loadArrangement, placeKeepsake, saveArrangement } from '../../src/core/windowsill';
import { act, useGame } from '../../src/state/store';
import { Button } from '../../src/ui/Button';
import { BondStrip } from '../../src/ui/characters/BondStrip';
import { CharacterSheet } from '../../src/ui/characters/CharacterSheet';
import type { CompanionId } from '../../src/core/types';
import { applyFilters, FilterBar, NO_FILTERS, type Filters } from '../../src/ui/FilterBar';
import { KeepsakeCard } from '../../src/ui/keepsakes/KeepsakeCard';
import { KeepsakeDetail } from '../../src/ui/keepsakes/KeepsakeDetail';
import { SillRow } from '../../src/ui/keepsakes/SillRow';
import { SynergyReadout } from '../../src/ui/keepsakes/SynergyReadout';
import { Screen } from '../../src/ui/Screen';
import { Sheet } from '../../src/ui/Sheet';
import { Body, Heading, Label, Small, Title } from '../../src/ui/Text';
import { C, F, S } from '../../src/ui/theme';

export default function WindowsillScreen() {
  const { width } = useWindowDimensions();
  const content = Math.min(width, S.maxWidth) - S.gutter * 2;
  const [detail, setDetail] = useState<string | null>(null);
  const [pickSlot, setPickSlot] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [person, setPerson] = useState<CompanionId | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const sill = useGame((s) => s.game.sill);
  const arrangements = useGame((s) => s.game.arrangements);
  const sillOpen = useGame((s) => s.game.sillOpen);
  const lampRose = useGame((s) => s.game.lampRose);
  const season = useGame((s) => s.game.season);
  const event = eventFor(season);
  // Recompute only when the sill or collection changes, not every tick.
  const ev = useMemo(() => evaluateSill(useGame.getState().game), [sill, keepsakes, sillOpen]);
  const eventCharm = useMemo(() => {
    const g = useGame.getState().game;
    const e = evaluateSill(g, event.hue);
    const bonus = e.bondBonus.pebbles + e.knacks.eventPebblesPct[event.hue];
    return { charm: e.charm + lampRoseCharm(g), bonus };
  }, [sill, keepsakes, sillOpen, lampRose, event.hue]);
  const owned = useMemo(
    () => KEEPSAKES.filter((k) => keepsakes[k.id]).sort((a, b) => keepsakes[a.id].n - keepsakes[b.id].n),
    [keepsakes],
  );
  const shown = applyFilters(owned, filters);
  const cols = 3;
  const gap = 10;
  const cardW = Math.floor((content - gap * (cols - 1)) / cols);

  const onSlot = (i: number) => {
    const id = sill[i];
    if (id) setDetail(id);
    else setPickSlot(i);
  };

  return (
    <Screen>
      <View style={styles.head}>
        <Title>{STR.windowsill.title}</Title>
        <Small dim>{STR.windowsill.blurb}</Small>
      </View>

      <SillRow width={content} onSlot={onSlot} />

      <View style={styles.totals}>
        <Body style={styles.totalText}>{STR.windowsill.totals(formatPct(ev.growth), ev.charm.toFixed(0))}</Body>
        <Small dim>
          {STR.windowsill.atEvent(event.name, eventCharm.charm.toFixed(0), eventCharm.bonus > 0 ? ` · Pebbles ${formatPct(eventCharm.bonus)}` : '')}
        </Small>
      </View>

      <SynergyReadout ev={ev} />

      <View style={styles.people}>
        <Label>{STR.people.title}</Label>
        <Small dim style={styles.legend}>
          {STR.people.blurb}
        </Small>
        <BondStrip onOpen={setPerson} />
      </View>

      <View style={styles.arrangements}>
        <Label>{STR.windowsill.arrangements}</Label>
        <View style={styles.arrRow}>
          {arrangements.map((a, i) => (
            <Button key={i} small variant="ghost" label={STR.windowsill.load(a.name)} onPress={() => act((s) => loadArrangement(s, i))} />
          ))}
          <Button small variant="quiet" label={STR.windowsill.save} onPress={() => setSaving(true)} />
        </View>
      </View>

      <Heading style={styles.section}>{STR.windowsill.collection}</Heading>
      <Small dim style={styles.legend}>
        {STR.keepsake.rarityLegend}
      </Small>
      {owned.length === 0 ? (
        <Small dim>{STR.windowsill.noKeepsakes}</Small>
      ) : (
        <>
          <FilterBar value={filters} onChange={setFilters} />
          <View style={[styles.grid, { gap }]}>
            {shown.map((k) => (
              <KeepsakeCard key={k.id} k={k} owned={keepsakes[k.id]} width={cardW} onPress={() => setDetail(k.id)} selected={sill.includes(k.id)} />
            ))}
          </View>
        </>
      )}

      <KeepsakeDetail id={detail} onClose={() => setDetail(null)} />
      <CharacterSheet
        who={person}
        onClose={() => setPerson(null)}
        onKeepsake={(id) => {
          setPerson(null);
          if (keepsakes[id]) setDetail(id);
        }}
      />

      <Sheet visible={pickSlot !== null} onClose={() => setPickSlot(null)} paper={false}>
        <Heading>{pickSlot !== null ? STR.windowsill.pickFor(pickSlot + 1) : ''}</Heading>
        <View style={[styles.grid, { gap: 8 }]}>
          {[...owned.filter((k) => !sill.includes(k.id)), ...owned.filter((k) => sill.includes(k.id))].map((k) => (
            <KeepsakeCard
              key={k.id}
              k={k}
              owned={keepsakes[k.id]}
              width={Math.floor((Math.min(content, 420) - 40 - 16) / 3)}
              selected={sill.includes(k.id)}
              onPress={() => {
                act((s) => placeKeepsake(s, k.id, pickSlot!));
                setPickSlot(null);
              }}
            />
          ))}
        </View>
        {owned.length === 0 ? <Small dim>{STR.windowsill.noKeepsakes}</Small> : null}
        {owned.some((k) => sill.includes(k.id)) ? <Small dim>{STR.keepsake.pickMoves}</Small> : null}
      </Sheet>

      <Sheet visible={saving} onClose={() => setSaving(false)} paper={false}>
        <Heading>{STR.windowsill.saveTitle}</Heading>
        {STR.windowsill.arrangementNames.slice(0, BALANCE.sill.maxArrangements).map((name, i) => (
          <Button
            key={name}
            variant="ghost"
            label={STR.windowsill.saveHere(arrangements[i]?.name ?? name)}
            onPress={() => {
              act((s) => saveArrangement(s, Math.min(i, s.arrangements.length), arrangements[i]?.name ?? name));
              setSaving(false);
            }}
          />
        ))}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 12, paddingBottom: 14, gap: 4 },
  totals: { marginTop: 12, gap: 2 },
  totalText: { fontFamily: F.serifBold, color: C.glow },
  arrangements: { marginTop: 16, gap: 6 },
  people: { marginTop: 18, gap: 6 },
  arrRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  section: { marginTop: 22 },
  legend: { fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
