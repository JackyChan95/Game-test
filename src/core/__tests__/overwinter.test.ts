import { ALMANAC_BY_ID } from '../../content/almanac';
import { BALANCE } from '../../content/balance';
import { RESTORATIONS } from '../../content/restorations';
import { PLANT_BY_ID } from '../../content/plants';
import { almanacStatus } from '../almanac';
import { bulkCost, buyCost, establishedCap, establishedCapNext, establishedCount, priceIndex } from '../economy';
import { almanacPointless, buyAlmanacAction } from '../game';
import { milestoneCount } from '../milestones';
import { overwinterBasePct, overwinterPlan, overwinterShare } from '../overwinter';
import { overwinterGoalMult, seasonGoal } from '../seasons';
import { winterRest } from '../winter';
import type { GameState } from '../types';
import { newGame } from './helpers';

/** A Winter-night save, ready for Winter Rest, with a full glasshouse. */
function atRest(endless: boolean): GameState {
  const s = newGame();
  s.year = endless ? 6 : 3;
  s.season = 'winter';
  s.fairDone = true;
  if (endless) {
    s.endless = true;
    s.storyDoneYear = 4;
    s.chapter = 13;
    s.features = { league: true, almanac: true, almanacLamp: true, lampRose: true, winterRest: true, endless: true };
  }
  s.plants = { lampLily: 210, emberFern: 104, starthistle: 49, glowmoss: 3 };
  s.milestones = { lampLily: milestoneCount(210), emberFern: milestoneCount(104), starthistle: milestoneCount(49) };
  s.upgrades = { 'panes-1': true, 'watering-can': true, 'care-lampLily-1': true, 'care-lampLily-2': true };
  return s;
}

describe('overwintering', () => {
  it('Years 1 to 4 still start over: nothing overwinters before Endless', () => {
    const s = atRest(false);
    expect(overwinterShare(s)).toBe(0);
    winterRest(s);
    expect(s.year).toBe(4);
    expect(s.plants.lampLily ?? 0).toBe(0);
    expect(s.milestones).toEqual({});
    expect(s.upgrades).toEqual({});
    expect(s.overwinterFrom).toBe(0);
  });

  it('in Endless a share of every plant overwinters, with the milestones that count reaches', () => {
    const s = atRest(true);
    expect(overwinterShare(s)).toBeCloseTo(BALANCE.overwinter.basePct / 100);
    const share = BALANCE.overwinter.basePct / 100;
    winterRest(s);
    expect(s.year).toBe(7);
    expect(s.season).toBe('spring');
    expect(s.plants.lampLily).toBe(Math.floor(210 * share));
    expect(s.plants.emberFern).toBe(Math.floor(104 * share));
    expect(s.plants.starthistle).toBe(Math.floor(49 * share));
    // Milestone Petals were paid for what stayed; ones past it pay again this Year.
    expect(s.milestones.lampLily).toBe(milestoneCount(Math.floor(210 * share)));
    // No town project has seen to the upgrades yet.
    expect(s.upgrades).toEqual({});
    expect(s.glow).toBe(BALANCE.start.glow);
  });

  it('town projects let more overwinter, and can keep plant care and the tools', () => {
    const s = atRest(true);
    s.restorations = { pier: 1 };
    expect(overwinterShare(s)).toBeCloseTo((BALANCE.overwinter.basePct + 5) / 100);
    // The School Garden's third stage keeps plant care; the Bandstand's keeps panes and tools.
    s.restorations = { school: 3 };
    let plan = overwinterPlan(s);
    expect(plan.care).toBe(true);
    expect(plan.tools).toBe(false);
    s.restorations = { school: 3, bandstand: 3 };
    plan = overwinterPlan(s);
    expect(plan.tools).toBe(true);
    winterRest(s);
    expect(s.upgrades).toEqual({ 'panes-1': true, 'watering-can': true, 'care-lampLily-1': true, 'care-lampLily-2': true });
  });

  it('every project finished means the whole garden overwinters, and never more than all of it', () => {
    const s = atRest(true);
    s.restorations = Object.fromEntries(RESTORATIONS.map((r) => [r.id, r.stages.length]));
    expect(overwinterShare(s)).toBe(1);
    s.almanac['cold-frames'] = 5;
    expect(overwinterShare(s)).toBe(1);
    winterRest(s);
    expect(s.plants.lampLily).toBe(210);
    expect(s.plants.starthistle).toBe(49);
  });

  it('Cold Frames: sixteen ranks of 5%, and no use buying once everything overwinters', () => {
    const s = atRest(true);
    const node = ALMANAC_BY_ID['cold-frames'];
    expect(node.ranks).toBe(16);
    s.seeds = 1000;
    expect(buyAlmanacAction(s, 'cold-frames')).toBe(true);
    expect(overwinterShare(s)).toBeCloseTo((BALANCE.overwinter.basePct + 5) / 100);
    s.almanac['cold-frames'] = 16;
    expect(almanacStatus(s, 'cold-frames').status).toBe('owned');
    expect(overwinterShare(s)).toBe(1);
    // With every plant already overwintering, more ranks would be wasted Seeds.
    s.almanac['cold-frames'] = 4;
    s.restorations = Object.fromEntries(RESTORATIONS.map((r) => [r.id, r.stages.length]));
    expect(almanacPointless(s, 'cold-frames')).toBe(true);
    const seeds = s.seeds;
    expect(buyAlmanacAction(s, 'cold-frames')).toBe(false);
    expect(s.seeds).toBe(seeds);
  });

  it('a Mossy start still tops Glowmoss up when too little of it overwinters', () => {
    const s = atRest(true);
    s.almanac['mossy-start'] = 1;
    winterRest(s);
    expect(s.plants.glowmoss).toBeGreaterThanOrEqual(1);
  });

  it('town quests add up to everything: 20% to start, 80% from finishing every project', () => {
    let total = 0;
    for (const r of RESTORATIONS) for (const st of r.stages) if (st.reward.kind === 'overwinterPct') total += st.reward.pct;
    expect(BALANCE.overwinter.basePct + total).toBe(100);
  });
});

describe('established plants', () => {
  const per = BALANCE.overwinter.establishedPerYear;

  it('none until plants first overwinter', () => {
    const s = atRest(true);
    s.overwintered = { lampLily: 100 };
    expect(establishedCap(s)).toBe(0);
    expect(establishedCount(s, 'lampLily')).toBe(0);
    expect(priceIndex(s, 'lampLily')).toBe(210);
  });

  it('the first Winter Rest that overwinters marks the Year it began, once', () => {
    const s = atRest(true);
    winterRest(s);
    expect(s.overwinterFrom).toBe(7);
    expect(s.overwintered.lampLily).toBe(s.plants.lampLily);
    s.season = 'winter';
    s.fairDone = true;
    winterRest(s);
    expect(s.year).toBe(8);
    expect(s.overwinterFrom).toBe(7);
  });

  it('about 25 more of each plant every Year, and never more than overwintered', () => {
    const s = atRest(true);
    s.year = 7;
    s.overwinterFrom = 7;
    s.overwintered = { lampLily: 120, emberFern: 10 };
    s.plants = { lampLily: 150, emberFern: 30 };
    expect(establishedCap(s)).toBe(per);
    expect(establishedCount(s, 'lampLily')).toBe(per);
    expect(establishedCount(s, 'emberFern')).toBe(10);
    s.year = 9;
    expect(establishedCap(s)).toBe(per * 3);
    expect(establishedCount(s, 'lampLily')).toBe(Math.min(120, per * 3));
    expect(establishedCount(s, 'starthistle')).toBe(0);
  });

  it("established plants don't push the price up", () => {
    const s = atRest(true);
    s.year = 9;
    s.overwinterFrom = 7;
    s.overwintered = { lampLily: 120 };
    s.plants = { lampLily: 150 };
    const p = PLANT_BY_ID.lampLily;
    const est = establishedCount(s, 'lampLily');
    expect(priceIndex(s, 'lampLily')).toBe(150 - est);
    expect(buyCost(s, p, 10)).toBeCloseTo(bulkCost(p, 150 - est, 10));
    expect(buyCost(s, p, 1)).toBeLessThan(bulkCost(p, 150, 1));
  });

  it("the Winter Rest card's number: next Year's cap", () => {
    const s = atRest(true);
    expect(establishedCapNext(s)).toBe(per);
    s.overwinterFrom = 7;
    s.year = 9;
    expect(establishedCapNext(s)).toBe(per * 4);
  });

  it('a little more of every plant overwinters by itself each Year', () => {
    const O = BALANCE.overwinter;
    expect(overwinterBasePct({ overwinterFrom: 0, year: 9 })).toBe(O.basePct);
    expect(overwinterBasePct({ overwinterFrom: 7, year: 7 })).toBe(O.basePct);
    expect(overwinterBasePct({ overwinterFrom: 7, year: 9 })).toBe(O.basePct + 2 * O.perYearPct);
    const s = atRest(true);
    s.overwinterFrom = 7;
    s.year = 7 + Math.ceil((100 - O.basePct) / O.perYearPct);
    expect(overwinterShare(s)).toBe(1);
  });
});

describe('Endless goals once plants overwinter', () => {
  const O = BALANCE.overwinter;

  it("don't change in the first Year plants overwinter", () => {
    expect(overwinterGoalMult(0, 12)).toBe(1);
    expect(overwinterGoalMult(7, 7)).toBe(1);
    expect(overwinterGoalMult(7, 6)).toBe(1);
  });

  it('rise over the first Years, then keep growing, more gently later on', () => {
    expect(overwinterGoalMult(7, 8)).toBeCloseTo(Math.pow(O.goalLevel, 1 / O.goalRampYears) * O.goalGrowth);
    let prev = 1;
    for (let y = 8; y < 40; y++) {
      const m = overwinterGoalMult(7, y);
      expect(m).toBeGreaterThan(prev);
      prev = m;
    }
    const step = (n: number) => overwinterGoalMult(7, 7 + n) / overwinterGoalMult(7, 7 + n - 1);
    expect(step(O.goalRampYears + 1)).toBeCloseTo(O.goalGrowth);
    expect(step(O.goalEaseFrom + 3)).toBeLessThan(step(O.goalRampYears + 1));
    expect(step(30)).toBeGreaterThan(1);
  });

  it('only Endless goals use it', () => {
    const s = atRest(true);
    s.year = 10;
    const plain = seasonGoal(s, 10, 'summer');
    s.overwinterFrom = 7;
    expect(seasonGoal(s, 10, 'summer') / plain).toBeCloseTo(overwinterGoalMult(7, 10));
    // Years 1 to 4 don't change.
    expect(seasonGoal(s, 3, 'summer')).toBe(seasonGoal({ ...s, overwinterFrom: 0 }, 3, 'summer'));
  });
});

