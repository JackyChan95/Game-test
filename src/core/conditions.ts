import { BALANCE } from '../content/balance';
import { CONDITION_BY_ID, CONDITIONS, type ConditionEffect, type YearCondition } from '../content/conditions';
import { STR } from '../content/strings';
import { pushNotice } from './notices';
import { nextRandom } from './rng';
import type { EventId, GameState, SeasonId } from './types';

// This Year's page in Wren's almanac: one boon and one challenge from Year 2,
// plus a harsher challenge from Year 5. Drawn when the Year begins (or, for a
// save made before conditions existed, the next time the game looks).

export function conditionsNow(state: Pick<GameState, 'conditions' | 'year'>): YearCondition[] {
  const c = state.conditions;
  if (!c || c.year !== state.year) return [];
  return c.ids.map((id) => CONDITION_BY_ID[id]).filter(Boolean);
}

function effectsOf<K extends ConditionEffect['kind']>(state: Pick<GameState, 'conditions' | 'year'>, kind: K): Extract<ConditionEffect, { kind: K }>[] {
  return conditionsNow(state)
    .map((c) => c.effect)
    .filter((e): e is Extract<ConditionEffect, { kind: K }> => e.kind === kind);
}

const product = (xs: number[]) => xs.reduce((a, b) => a * b, 1);

/** A simple multiplier from every condition of one kind (tend, stamps, petals, offline, charm, allGlow, bond, bestPlant). */
export function conditionMult(state: Pick<GameState, 'conditions' | 'year'>, kind: 'tend' | 'stamps' | 'petals' | 'offline' | 'charm' | 'allGlow' | 'bond' | 'bestPlant'): number {
  return product(effectsOf(state, kind).map((e) => e.x));
}

/** This Year's multiplier on one plant. */
export function conditionPlantMult(state: Pick<GameState, 'conditions' | 'year'>, plantId: string): number {
  return product(effectsOf(state, 'plant').filter((e) => e.plantId === plantId).map((e) => e.x));
}

/** This Year's multiplier on a season's goal. */
export function conditionGoalMult(state: Pick<GameState, 'conditions' | 'year'>, season: SeasonId): number {
  return product(effectsOf(state, 'goal').filter((e) => !e.season || e.season === season).map((e) => e.x));
}

/** This Year's multiplier on a rival's score at an event. */
export function conditionRivalMult(state: Pick<GameState, 'conditions' | 'year'>, eventId: EventId, coastal: boolean): number {
  return product(
    effectsOf(state, 'rivals')
      .filter((e) => (!e.events || e.events.includes(eventId)) && (!e.coastalOnly || coastal))
      .map((e) => e.x),
  );
}

/** Hard Years teach the most: each challenge adds to the Seeds from Winter Rest. */
export function conditionSeedMult(state: Pick<GameState, 'conditions' | 'year'>): number {
  return 1 + BALANCE.conditions.seedsPerChallenge * conditionsNow(state).filter((c) => c.kind === 'challenge').length;
}

/** How many of each kind this Year draws. */
export function conditionSlots(year: number): { boons: number; challenges: number; harsh: number } {
  const C = BALANCE.conditions;
  if (year < C.fromYear) return { boons: 0, challenges: 0, harsh: 0 };
  // Later Years are harder in kind, not just in size: more harsh weather.
  const harsh = year >= C.harsherFromYear ? 2 : year >= C.harshFromYear ? 1 : 0;
  return { boons: 1, challenges: 1, harsh };
}

function pick<T>(state: GameState, pool: T[], n: number): T[] {
  const left = [...pool];
  const out: T[] = [];
  for (let i = 0; i < n && left.length; i++) out.push(...left.splice(Math.floor(nextRandom(state) * left.length), 1));
  return out;
}

/** Draw this Year's page if it hasn't been drawn. Not the same boon or challenge as last Year. */
export function checkConditions(state: GameState): boolean {
  if (state.conditions?.year === state.year) return false;
  const slots = conditionSlots(state.year);
  if (!slots.boons && !slots.challenges) return false;
  const last = new Set(state.conditions?.ids ?? []);
  const fresh = CONDITIONS.filter((c) => !last.has(c.id));
  const boons = pick(state, fresh.filter((c) => c.kind === 'boon'), slots.boons);
  const mild = pick(state, fresh.filter((c) => c.kind === 'challenge' && !c.harsh), slots.challenges);
  const harsh = pick(state, fresh.filter((c) => c.kind === 'challenge' && c.harsh), slots.harsh);
  const ids = [...boons, ...mild, ...harsh].map((c) => c.id);
  state.conditions = { year: state.year, ids };
  pushNotice(state, STR.conditions.notice(state.year, ids.map((id) => CONDITION_BY_ID[id].name)));
  return true;
}
