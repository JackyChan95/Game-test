import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { KEEPSAKES } from '../../src/content/keepsakes';
import { RESTORATIONS } from '../../src/content/restorations';
import { STR } from '../../src/content/strings';
import { BALANCE } from '../../src/content/balance';
import { lampRoseCharm } from '../../src/core/lampRose';
import { formatPct } from '../../src/core/num';
import { eventFor } from '../../src/core/seasons';
import { evaluateSill } from '../../src/core/sill';
import { placeKeepsake } from '../../src/core/windowsill';
import { restorationsOpen, stageStatus } from '../../src/core/restorations';
import { act, useGame } from '../../src/state/store';
import { Button } from '../../src/ui/Button';
import { BondStrip } from '../../src/ui/characters/BondStrip';
import { CharacterSheet } from '../../src/ui/characters/CharacterSheet';
import type { CompanionId } from '../../src/core/types';
import { applyFilters, FilterBar, NO_FILTERS, type Filters } from '../../src/ui/FilterBar';
import { Arrangements } from '../../src/ui/keepsakes/Arrangements';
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
  const [person, setPerson] = useState<CompanionId | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const sill = useGame((s) => s.game.sill);
  const sillOpen = useGame((s) => s.game.sillOpen);
  const lampRose = useGame((s) => s.game.lampRose);
  const season = useGame((s) => s.game.season);
  const townReady = useGame((s) => (restorationsOpen(s.game) ? RESTORATIONS.filter((r) => stageStatus(s.game, r.id).ready).length : 0));
  const event = eventFor(season);
  // Recompute only when the sill or collection changes, not every tick.
  const flags = useGame((s) => s.game.flags);
  const ev = useMemo(() => evaluateSill(useGame.getState().game), [sill, keepsakes, sillOpen, flags]);
  const eventCharm = useMemo(() => {
    const g = useGame.getState().game;
    const e = evaluateSill(g, event.hue);
    const bonus = e.bondBonus.pebbles + e.knacks.eventPebblesPct[event.hue];
    return { charm: e.charm + lampRoseCharm(g), bonus };
  }, [sill, keepsakes, sillOpen, lampRose, event.hue, flags]);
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
        <Small dim>{STR.people.legend}</Small>
        <View style={styles.peopleLink}>
          <Button small label={STR.people.pageLink} onPress={() => router.push('/journal/people')} />
          {townReady > 0 ? <Small style={styles.ready}>{STR.restorations.readyShort(townReady)}</Small> : null}
        </View>
      </View>

      <Arrangements />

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

    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 12, paddingBottom: 14, gap: 4 },
  totals: { marginTop: 12, gap: 2 },
  totalText: { fontFamily: F.serifBold, color: C.glow },
  people: { marginTop: 18, gap: 6 },
  peopleLink: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 2 },
  ready: { color: C.glow, fontFamily: F.sansBold },
  section: { marginTop: 22 },
  legend: { fontSize: 13, lineHeight: 18, marginTop: 4, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
});
