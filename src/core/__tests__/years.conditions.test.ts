import { BALANCE } from '../../content/balance';
import { CONDITION_BY_ID } from '../../content/conditions';
import { EVENT_BY_ID } from '../../content/events';
import { RESTORATION_BY_ID } from '../../content/restorations';
import { SCENES } from '../../content/scenes';
import { checkConditions, conditionsNow, conditionSeedMult } from '../conditions';
import { derive } from '../economy';
import { buildBoard } from '../league';
import { completeStage, restorationTotals, stageStatus } from '../restorations';
import { currentGoal, seasonGoal } from '../seasons';
import { winterRest } from '../winter';
import type { GameState } from '../types';
import { newGame } from './helpers';

function yearOf(year: number): GameState {
  const s = newGame();
  s.year = year;
  return s;
}

describe('Year conditions', () => {
  it('Year 1 has none; from Year 2 a boon and a challenge; from Year 5 a harsh challenge too', () => {
    const s1 = yearOf(1);
    expect(checkConditions(s1)).toBe(false);
    const s2 = yearOf(2);
    checkConditions(s2);
    const c2 = conditionsNow(s2);
    expect(c2.map((c) => c.kind).sort()).toEqual(['boon', 'challenge']);
    expect(c2.some((c) => c.harsh)).toBe(false);
    const s5 = yearOf(5);
    checkConditions(s5);
    const c5 = conditionsNow(s5);
    expect(c5).toHaveLength(3);
    expect(c5.filter((c) => c.harsh)).toHaveLength(1);
    const s8 = yearOf(8);
    checkConditions(s8);
    expect(conditionsNow(s8).filter((c) => c.harsh)).toHaveLength(2);
  });

  it('a new Year draws a fresh page, never repeating last Year', () => {
    const s = yearOf(3);
    checkConditions(s);
    const before = s.conditions!.ids;
    s.season = 'winter';
    s.fairDone = true;
    winterRest(s);
    checkConditions(s);
    expect(s.conditions!.year).toBe(4);
    for (const id of s.conditions!.ids) expect(before).not.toContain(id);
  });

  it('a plant boon multiplies that plant; a goal challenge raises only the live goal', () => {
    const s = yearOf(3);
    s.plants = { lampLily: 20 };
    const base = derive(s).plantRates.lampLily;
    s.conditions = { year: 3, ids: ['wet-spring', 'late-frost'] };
    expect(derive(s).plantRates.lampLily).toBeCloseTo(base * 2.5);
    s.season = 'spring';
    expect(currentGoal(s)).toBeCloseTo(seasonGoal(s, 3, 'spring') * 1.5);
  });

  it('rival challenges raise rivals at their events; hard Years pay more Seeds', () => {
    const s = yearOf(5);
    s.endless = true;
    s.storyDoneYear = 4;
    const fair = EVENT_BY_ID['lantern-fair'];
    const before = buildBoard(s, fair).find((e) => e.id === 'portember')!.pebbles;
    s.conditions = { year: 5, ids: ['clear-skies', 'sharp-judges', 'long-winter'] };
    expect(buildBoard(s, fair).find((e) => e.id === 'portember')!.pebbles).toBeCloseTo(before * 1.2, -1);
    expect(conditionSeedMult(s)).toBeCloseTo(1 + 2 * BALANCE.conditions.seedsPerChallenge);
  });

  it('Gales halve your best plant', () => {
    const s = yearOf(6);
    s.plants = { auroraWillow: 10, tidepoolOrchid: 10 };
    const willow = derive(s).plantRates.auroraWillow;
    const orchid = derive(s).plantRates.tidepoolOrchid;
    s.conditions = { year: 6, ids: ['gales'] };
    expect(derive(s).plantRates.auroraWillow).toBeCloseTo(willow * CONDITION_BY_ID.gales.effect.x * 1, 5);
    expect(derive(s).plantRates.tidepoolOrchid).toBeCloseTo(orchid);
  });
});

describe('Around Wickhaven', () => {
  function endless(): GameState {
    const s = yearOf(6);
    s.endless = true;
    s.storyDoneYear = 4;
    s.chapter = 13;
    s.features = { league: true, almanac: true, endless: true };
    return s;
  }

  it('a stage needs everything it asks for, and its offering is paid when finished', () => {
    const s = endless();
    s.season = 'summer';
    s.glow = 0;
    expect(stageStatus(s, 'pier').ready).toBe(false); // can't afford the offering
    s.glow = currentGoal(s); // plenty
    const cost = stageStatus(s, 'pier').cost;
    expect(completeStage(s, 'pier')).toBe(true);
    expect(s.glow).toBeCloseTo(currentGoal(s) - cost);
    expect(s.restorations.pier).toBe(1);
    // Stage 2 wants 300 Lamp Lilies growing as well as an offering.
    s.glow = currentGoal(s) * 2;
    expect(stageStatus(s, 'pier').ready).toBe(false);
    s.plants.lampLily = 300;
    expect(stageStatus(s, 'pier').ready).toBe(true);
  });

  it('rewards last through Winter Rest, and the last stage plays its scene', () => {
    const s = endless();
    s.restorations = { pier: 1 };
    expect(restorationTotals(s).overwinterPct).toBe(5);
    const g0 = derive(s).bonuses.globalMult;
    s.restorations.pier = 2;
    expect(derive(s).bonuses.globalMult).toBeCloseTo(g0 * 1.1);
    s.season = 'winter';
    s.fairDone = true;
    winterRest(s);
    expect(s.restorations.pier).toBe(2);
    // The Lantern Walk's last stage: win a Fair this Year.
    s.restorations.lanternwalk = 2;
    s.eventHistory.push({ year: s.year, season: 'winter', eventId: 'lantern-fair', pebbles: 1, place: 1, entrants: 11, board: [], stamps: 0, petals: 0, envelopes: 0, losersTable: false, beatJuniper: true, at: 0 });
    expect(completeStage(s, 'lanternwalk')).toBe(true);
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain(RESTORATION_BY_ID.lanternwalk.sceneId);
    expect(SCENES[RESTORATION_BY_ID.lanternwalk.sceneId]).toBeDefined();
  });

  it('opens only with Endless', () => {
    const s = newGame();
    s.glow = 1e30;
    expect(completeStage(s, 'pier')).toBe(false);
  });
});
