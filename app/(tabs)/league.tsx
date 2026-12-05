import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { EVENT_BY_ID } from '../../src/content/events';
import { STR } from '../../src/content/strings';
import { enterEventAction } from '../../src/core/game';
import { canEnter, playerPebbles, projection } from '../../src/core/league';
import { formatPct } from '../../src/core/num';
import { currentGoal, eventFor, nextSeason } from '../../src/core/seasons';
import { act, useGame } from '../../src/state/store';
import { Board } from '../../src/ui/league/Board';
import { Button } from '../../src/ui/Button';
import { HueGlyph } from '../../src/ui/HueGlyph';
import { useFmt } from '../../src/ui/hooks';
import { ProgressBar } from '../../src/ui/ProgressBar';
import { Screen } from '../../src/ui/Screen';
import { Body, Heading, Label, Small, Title } from '../../src/ui/Text';
import { C, F } from '../../src/ui/theme';
import { WinterRestCard } from '../../src/ui/league/WinterRestCard';
import { conditionsNow } from '../../src/core/conditions';

export default function LeagueScreen() {
  const f = useFmt();
  const [confirming, setConfirming] = useState(false);
  const year = useGame((s) => s.game.year);
  const season = useGame((s) => s.game.season);
  const goalReached = useGame((s) => s.game.goalReached);
  const fairDone = useGame((s) => s.game.season === 'winter' && s.game.fairDone);
  const earned = useGame((s) => s.game.glowThisSeason);
  const goal = useGame((s) => currentGoal(s.game));
  const history = useGame((s) => s.game.eventHistory);
  const endless = useGame((s) => s.game.endless);
  // Recompute the board only when something that changes it changes.
  const key = useGame((s) => {
    const g = s.game;
    return [g.year, g.season, g.endless, g.visitors.length, g.settings.growerName, playerPebbles(g, eventFor(g.season), s.derived)].join('|');
  });
  const p = useMemo(() => projection(useGame.getState().game, useGame.getState().derived), [key]);
  const open = useGame((s) => canEnter(s.game));
  const ev = p.event;
  // This Year's weather, where it touches this event: stronger rivals, a bigger goal.
  const weatherKey = useGame((s) => (s.game.conditions?.year === s.game.year ? s.game.conditions.ids.join(',') : ''));
  const weatherNotes = useMemo(() => {
    const g = useGame.getState().game;
    const notes: string[] = [];
    for (const c of conditionsNow(g)) {
      const e = c.effect;
      if (e.kind === 'rivals' && (!e.events || e.events.includes(ev.id))) notes.push(STR.conditions.boardNote(c.name, Math.round((e.x - 1) * 100)));
      if (e.kind === 'goal' && (!e.season || e.season === season)) notes.push(STR.conditions.goalNote(c.name, String(e.x)));
    }
    return notes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weatherKey, ev.id, season]);
  const placeText = STR.league.ordinal(p.place);
  const b = p.breakdown;
  const next = nextSeason(season);

  const enter = () => {
    setConfirming(false);
    const r = act((s) => enterEventAction(s, Date.now()));
    if (r) useGame.getState().setResults(r);
  };

  return (
    <Screen>
      <View style={styles.head}>
        <Label>{endless ? STR.league.titleEndless : STR.league.title}</Label>
        <View style={styles.titleRow}>
          <HueGlyph hue={ev.hue} size={22} />
          <Title>{ev.name}</Title>
        </View>
        <Small dim>{STR.league.yearEvent(year, STR.hues[ev.hue])}</Small>
        {endless ? <Small dim style={styles.hint}>{STR.league.endlessBlurb}</Small> : null}
      </View>

      {fairDone ? (
        <WinterRestCard />
      ) : (
        <View style={styles.card}>
          {open ? (
            <>
              <Body style={styles.enterNow}>{STR.league.enterNow(f.int(p.pebbles), placeText)}</Body>
              <Small dim>
                {STR.league.breakdown(f.int(Math.round(b.logPart)), `×${(1 + b.charm / 100).toFixed(2)}`, b.bonus > 0 ? ` × ${formatPct(b.bonus)}` : '')}
              </Small>
              {confirming ? (
                <View style={styles.confirm}>
                  <Small>{ev.isFair ? STR.league.confirmFair : STR.league.confirmShow(ev.name, STR.seasons[next!])}</Small>
                  <View style={styles.confirmRow}>
                    <Button variant="ghost" label={STR.league.confirmNo} onPress={() => setConfirming(false)} />
                    <Button label={STR.league.confirmYes} onPress={enter} />
                  </View>
                </View>
              ) : (
                <Button label={STR.league.enter} onPress={() => setConfirming(true)} style={styles.enterBtn} />
              )}
              <Small dim style={styles.hint}>
                {STR.league.waitHint}
              </Small>
              <Small dim style={styles.explain}>
                {STR.league.pebblesExplain}
              </Small>
              {endless ? (
                <Small dim style={styles.explain}>
                  {STR.league.coastHint}
                </Small>
              ) : null}
              {weatherNotes.map((t) => (
                <Small key={t} style={styles.weather}>
                  {t}
                </Small>
              ))}
            </>
          ) : (
            <>
              <Small dim>{STR.league.locked(f.n(goal), ev.name)}</Small>
              <ProgressBar value={earned / goal} color={C.hue[ev.hue]} />
              <Small dim>{STR.league.projected(f.int(p.pebbles), placeText)}</Small>
              <Small dim style={styles.explain}>
                {STR.league.pebblesExplain}
              </Small>
              {endless ? (
                <Small dim style={styles.explain}>
                  {STR.league.coastHint}
                </Small>
              ) : null}
              {weatherNotes.map((t) => (
                <Small key={t} style={styles.weather}>
                  {t}
                </Small>
              ))}
            </>
          )}
        </View>
      )}

      {!fairDone && (
        <>
          <Heading style={styles.section}>{STR.league.board}</Heading>
          <Board board={p.board} playerNote={goalReached ? STR.league.enterNow(f.int(p.pebbles), placeText) : undefined} />
        </>
      )}

      <Heading style={styles.section}>{STR.league.past}</Heading>
      {history.length === 0 ? <Small dim>{STR.league.none}</Small> : null}
      {[...history].reverse().map((r, i) => (
        <Small key={i} dim style={styles.past}>
          {STR.league.pastRow(r.year, EVENT_BY_ID[r.eventId].name, STR.league.ordinal(r.place), f.int(r.pebbles))}
        </Small>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 12, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: { marginTop: 16, padding: 16, borderRadius: 12, backgroundColor: C.dusk2, gap: 10 },
  enterNow: { fontFamily: F.serifBold, fontSize: 19, color: C.glow },
  enterBtn: { alignSelf: 'flex-start' },
  confirm: { gap: 10 },
  confirmRow: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  hint: { fontFamily: F.serifItalic },
  weather: { color: C.hue.dawn, marginTop: 6 },
  explain: { fontSize: 13, lineHeight: 18 },
  section: { marginTop: 24, marginBottom: 8 },
  past: { paddingVertical: 4 },
});
