import { BALANCE } from '../content/balance';
import { COASTAL_RIVALS, RIVALS } from '../content/rivals';
import { VISITOR_BANTER } from '../content/visitors';
import { almanacTotal } from './almanac';
import { conditionMult, conditionRivalMult } from './conditions';
import { restorationTotals } from './restorations';
import { addPetals, addStamps, petalYearFactor } from './currency';
import { derive, type Derived } from './economy';
import { grantFirst } from './firsts';
import { lampRoseCharm } from './lampRose';
import { randomInt } from './rng';
import { eventFor, nextSeason } from './seasons';
import { evaluateSill } from './sill';
import type { Banter, BoardEntry, EventDef, EventResult, GameState, Placement, Rival } from './types';

const PLAYER_ID = 'you';

// ------------------------------------------------------------------ player

export interface PebbleBreakdown {
  glowPerSec: number;
  /** 100 × log10(1 + Glow/s) */
  logPart: number;
  /** Sill Charm (matching hue ×1.5) + synergies + knacks + Lamp Rose. */
  charm: number;
  /** Juniper's Bond and eventPebbles knacks, as a fraction. */
  bonus: number;
  pebbles: number;
}

/**
 * Pebbles = floor(100 × log10(1 + Glow/s) × (1 + Charm/100) × (1 + bonuses)).
 * The log keeps exponential growth readable, so Charm decides the order.
 */
export function pebbleBreakdown(state: GameState, ev: EventDef, d?: Derived): PebbleBreakdown {
  const glowPerSec = (d ?? derive(state)).glowPerSec;
  const sill = evaluateSill(state, ev.hue);
  const SB = BALANCE.sill.bonds;
  const town = restorationTotals(state);
  const charm =
    (sill.charm + lampRoseCharm(state)) *
    (state.lampRose >= 3 ? BALANCE.lampRose.fullBloomCharmMult : 1) *
    conditionMult(state, 'charm') *
    (1 + town.charmPct / 100);
  const bonus =
    sill.bondBonus.pebbles + sill.knacks.eventPebblesPct[ev.hue] + almanacTotal(state, 'pebblePct') / 100 + coastPebbles(state) + town.pebblePct / 100;
  const logPart = BALANCE.pebbles.base * Math.log10(1 + glowPerSec);
  const pebbles = Math.floor(logPart * (1 + charm / BALANCE.pebbles.charmDivisor) * (1 + bonus));
  return { glowPerSec, logPart, charm, bonus, pebbles };
}

/** The relit coastal lamps: the whole coast walks a little further for your lantern. */
export function coastPebbles(state: Pick<GameState, 'features'>): number {
  const C = BALANCE.coast;
  let pct = 0;
  for (const f of ['lightSaltmarsh', 'lightGullsReach', 'lightPortEmber'] as const) if (state.features[f]) pct += C.lightPebbles;
  if (state.features.coastLit) pct += C.litPebbles;
  return pct;
}

export function playerPebbles(state: GameState, ev: EventDef, d?: Derived): number {
  return pebbleBreakdown(state, ev, d).pebbles;
}

// ------------------------------------------------------------------ rivals

/**
 * Fair score in their base Year × growth^(Year − base) × event scale, ×1.2 at
 * a Show matching their hue. Wickhaven rivals stop improving after Year 4;
 * the coast slows to coastalLateGrowth after coastalPeakYear, so nobody pulls
 * away for good.
 */
export function rivalScore(r: Rival, year: number, ev: EventDef): number {
  const hue = !ev.isFair && r.hue === ev.hue ? BALANCE.events.rivalHueMatch : 1;
  const E = BALANCE.events;
  const peak = r.visiting ? Infinity : r.coastal ? E.coastalPeakYear : E.rivalPeakYear;
  const y = Math.min(year, peak);
  // The coast keeps improving after its peak, but only as fast as a grower who keeps at it.
  const late = r.coastal ? Math.pow(E.coastalLateGrowth, Math.max(0, year - peak)) : 1;
  return Math.floor(r.fairScoreY1 * Math.pow(r.growthPerYear, y - (r.baseYear ?? 1)) * late * ev.scale * hue);
}

export function visitorAsRival(v: GameState['visitors'][number]): Rival {
  const g = 1.55;
  return {
    id: v.id,
    name: v.name,
    glasshouse: v.glasshouse,
    note: '',
    hue: 'night',
    fairScoreY1: v.pebbles / Math.pow(g, Math.max(0, v.year - 1)),
    growthPerYear: g,
    visiting: true,
    banter: { default: VISITOR_BANTER },
  };
}

export function leagueRivals(state: GameState): Rival[] {
  return [...RIVALS, ...(state.endless ? COASTAL_RIVALS : []), ...state.visitors.map(visitorAsRival)];
}

// ------------------------------------------------------------------- board

/** Everyone's score for the given event, highest first. The player wins ties. */
export function buildBoard(state: GameState, ev: EventDef = eventFor(state.season), d?: Derived): BoardEntry[] {
  const entries: BoardEntry[] = leagueRivals(state).map((r) => ({
    id: r.id,
    name: r.name,
    glasshouse: r.glasshouse,
    hue: r.hue,
    pebbles: Math.floor(rivalScore(r, state.year, ev) * conditionRivalMult(state, ev.id, !!r.coastal)),
    isPlayer: false,
    visiting: r.visiting,
    coastal: r.coastal,
  }));
  entries.push({
    id: PLAYER_ID,
    name: state.settings.growerName,
    glasshouse: state.settings.glasshouseName,
    hue: ev.hue,
    pebbles: playerPebbles(state, ev, d),
    isPlayer: true,
  });
  return entries.sort((a, b) => b.pebbles - a.pebbles || (a.isPlayer ? -1 : b.isPlayer ? 1 : 0));
}

export interface Projection {
  event: EventDef;
  board: BoardEntry[];
  place: number;
  pebbles: number;
  breakdown: PebbleBreakdown;
}

/** "Enter now: 1,034 Pebbles, 5th". Entering immediately produces exactly this. */
export function projection(state: GameState, d?: Derived): Projection {
  const event = eventFor(state.season);
  const dd = d ?? derive(state);
  const board = buildBoard(state, event, dd);
  const place = board.findIndex((e) => e.isPlayer) + 1;
  return { event, board, place, pebbles: board[place - 1].pebbles, breakdown: pebbleBreakdown(state, event, dd) };
}

export function placementOf(place: number): Placement {
  return place === 1 ? 'win' : place <= 3 ? 'podium' : 'other';
}

export function canEnter(state: GameState): boolean {
  if (!state.goalReached) return false;
  return !(state.season === 'winter' && state.fairDone);
}

// ------------------------------------------------------------------ banter

export function banterFor(r: Rival, state: GameState): Banter {
  if (state.flags.sweetheart === r.id && r.banter.sweetheart) return r.banter.sweetheart;
  if (r.litBy && state.features[r.litBy] && r.banter.lit) return r.banter.lit;
  let year = Math.min(4, state.year);
  // Juniper's tone shifts to rival-friend at Chapter 10, not before.
  if (r.id === 'juniper' && year >= 3 && state.chapter < 10) year = 2;
  return r.banter.byYear?.[year as 1 | 2 | 3 | 4] ?? r.banter.default;
}

function pickLine(state: GameState, lines: string[]): string {
  return lines[randomInt(state, lines.length)];
}

// ------------------------------------------------------------------ enter

export function eventStamps(place: number, ev: EventDef): number {
  const table = BALANCE.events.stamps;
  return (table[place - 1] ?? table[table.length - 1]) * (ev.isFair ? BALANCE.events.fairMult : 1);
}

export function eventPetals(place: number, ev: EventDef, year: number): number {
  const table = BALANCE.events.petals;
  return (table[place - 1] ?? table[table.length - 1]) * (ev.isFair ? BALANCE.events.fairMult : 1) * petalYearFactor(year);
}

/**
 * Enter the current season's event. Every place pays; last place also gets a
 * slice at Ansel's losers' table. A Show moves you on to the next season; after
 * the Fair you stay in Winter until you put the glasshouse to bed.
 */
export function enterEvent(state: GameState, now = 0): EventResult | null {
  if (!canEnter(state)) return null;
  const d = derive(state);
  const p = projection(state, d);
  const ev = p.event;
  const entrants = p.board.length;
  const rivalsById = new Map(leagueRivals(state).map((r) => [r.id, r]));

  const stamps = addStamps(state, eventStamps(p.place, ev), d.bonuses.stampMult);
  let petals = eventPetals(p.place, ev, state.year) * d.bonuses.petalMult;
  const losersTable = p.place === entrants;
  if (losersTable) petals += BALANCE.events.losersTablePetals * petalYearFactor(state.year) * d.bonuses.petalMult;
  const petalsGot = addPetals(state, petals);
  const envelopes = almanacTotal(state, 'eventEnvelope');
  state.freeEnvelopes += envelopes;

  const aboveEntry = p.board[p.place - 2];
  const belowEntry = p.board[p.place];
  const lineFor = (e: BoardEntry | undefined, side: 'above' | 'below') => {
    if (!e) return undefined;
    const r = rivalsById.get(e.id);
    if (!r) return undefined;
    return { rivalId: r.id, line: pickLine(state, banterFor(r, state)[side]) };
  };
  const juniperPlace = p.board.findIndex((e) => e.id === 'juniper') + 1;

  const result: EventResult = {
    year: state.year,
    season: state.season,
    eventId: ev.id,
    pebbles: p.pebbles,
    place: p.place,
    entrants,
    board: p.board,
    stamps,
    petals: petalsGot,
    envelopes,
    losersTable,
    above: lineFor(aboveEntry, 'above'),
    below: lineFor(belowEntry, 'below'),
    beatJuniper: juniperPlace > 0 && p.place < juniperPlace,
    at: now,
  };
  state.eventHistory.push(result);

  grantFirst(state, 'first-show');
  if (p.place <= 3) grantFirst(state, 'first-podium');
  if (p.place === 1) grantFirst(state, 'first-win');
  if (result.beatJuniper) grantFirst(state, 'beat-juniper');

  if (ev.isFair) {
    state.fairDone = true;
  } else {
    state.season = nextSeason(state.season)!;
    state.goalReached = false;
    state.seasonPlayMs = 0;
    state.glowThisSeason = 0;
  }
  return result;
}

export function bestFair(state: GameState): EventResult | null {
  let best: EventResult | null = null;
  for (const r of state.eventHistory) {
    if (r.eventId !== 'lantern-fair') continue;
    if (!best || r.year > best.year || (r.year === best.year && r.pebbles > best.pebbles)) best = r;
  }
  return best;
}
