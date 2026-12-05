import { BALANCE } from '../../content/balance';
import { PLANT_BY_ID } from '../../content/plants';
import { UPGRADE_BY_ID, UPGRADES } from '../../content/upgrades';
import {
  bulkCost,
  buyPlant,
  buyUpgrade,
  canBuyPlant,
  derive,
  maxBuyable,
  milestoneMult,
  milestonesReached,
  nextMilestone,
  plantCost,
  tend,
  tendGain,
  upgradeStatus,
  visibleUpgrades,
} from '../economy';
import { tick, tendAction } from '../game';
import { applyOffline, previewOffline } from '../offline';
import { plantAvailable, seasonGoal } from '../seasons';
import { newGame, sill } from './helpers';

const moss = PLANT_BY_ID.glowmoss;

describe('plant costs', () => {
  it('cost = base × 1.15^owned', () => {
    expect(plantCost(moss, 0)).toBe(12);
    expect(plantCost(moss, 1)).toBeCloseTo(13.8);
    expect(plantCost(moss, 10)).toBeCloseTo(12 * Math.pow(1.15, 10));
  });

  it('bulk cost is the sum of the next n single costs', () => {
    let sum = 0;
    for (let i = 3; i < 13; i++) sum += plantCost(moss, i);
    expect(bulkCost(moss, 3, 10)).toBeCloseTo(sum, 6);
  });

  it('max buys as many as you can afford', () => {
    const n = maxBuyable(moss, 0, 1000);
    expect(bulkCost(moss, 0, n)).toBeLessThanOrEqual(1000);
    expect(bulkCost(moss, 0, n + 1)).toBeGreaterThan(1000);
  });

  it('a new game can plant the first Glowmoss straight away', () => {
    const s = newGame();
    expect(canBuyPlant(s, 'glowmoss', 1)).toBe(true);
    expect(buyPlant(s, 'glowmoss', 1)).toBe(1);
    expect(s.plants.glowmoss).toBe(1);
    expect(s.glow).toBeCloseTo(BALANCE.start.glow - 12);
  });

  it('×10 needs all ten to be affordable', () => {
    const s = newGame();
    s.glow = bulkCost(moss, 0, 10) - 1;
    expect(buyPlant(s, 'glowmoss', 10)).toBe(0);
    s.glow += 1;
    expect(buyPlant(s, 'glowmoss', 10)).toBe(10);
  });

  it('Next buys exactly up to the next milestone, all or nothing', () => {
    const s = newGame();
    s.plants.glowmoss = 18;
    const run = bulkCost(moss, 18, 7);
    s.glow = run - 1;
    expect(canBuyPlant(s, 'glowmoss', 'next')).toBe(false);
    s.glow = run;
    expect(buyPlant(s, 'glowmoss', 'next')).toBe(7);
    expect(s.plants.glowmoss).toBe(25);
    // From a milestone, the run is to the following one.
    s.glow = bulkCost(moss, 25, 25);
    expect(buyPlant(s, 'glowmoss', 'next')).toBe(25);
    expect(s.plants.glowmoss).toBe(50);
  });
});

describe('plant output', () => {
  it('doubles at 25, 50, 100, 150 and 200 owned', () => {
    expect(milestoneMult(24)).toBe(1);
    expect(milestoneMult(25)).toBe(2);
    expect(milestoneMult(50)).toBe(4);
    expect(milestoneMult(100)).toBe(8);
    expect(milestoneMult(150)).toBe(16);
    expect(milestoneMult(200)).toBe(32);
    // Then one every 50: 250, 300, …
    expect(milestoneMult(249)).toBe(32);
    expect(milestoneMult(250)).toBe(64);
    expect(milestoneMult(500)).toBe(2 ** 11); // 5 listed + 250…500
    expect(nextMilestone(30)).toBe(50);
    expect(nextMilestone(200)).toBe(250);
    expect(nextMilestone(260)).toBe(300);
  });

  it('Glow/s sums plants with their multipliers', () => {
    const s = newGame();
    s.plants = { glowmoss: 10, lampLily: 3 };
    expect(derive(s).glowPerSec).toBeCloseTo(10 * 0.2 + 3 * 1.6);
  });

  it('a milestone doubles its plant and lifts all Glow', () => {
    const s = newGame();
    const lift = BALANCE.plants.milestoneAllGlow;
    s.plants = { glowmoss: 25, lampLily: 3 };
    expect(derive(s).glowPerSec).toBeCloseTo((25 * 0.2 * 2 + 3 * 1.6) * (1 + lift));
    // Lifts add up across plants: Glowmoss at 50 (two) and Lamp Lily at 25 (one).
    s.plants = { glowmoss: 50, lampLily: 25 };
    expect(milestonesReached(s)).toBe(3);
    expect(derive(s).glowPerSec).toBeCloseTo((50 * 0.2 * 4 + 25 * 1.6 * 2) * (1 + 3 * lift));
  });

  it('milestones follow the owned count, so they go when the plants do', () => {
    const s = newGame();
    s.plants = { glowmoss: 100, emberFern: 30 };
    expect(milestonesReached(s)).toBe(4);
    s.plants = {};
    expect(milestonesReached(s)).toBe(0);
    expect(derive(s).bonuses.parts.tended).toBe(1);
  });

  it('applies panes, plant care, seeds and sill Growth', () => {
    const s = newGame();
    const { panes, care } = BALANCE.upgrades;
    s.plants = { glowmoss: 10 };
    s.upgrades = { 'panes-1': true, 'care-glowmoss-1': true };
    s.seedsLifetime = 10; // +20%
    const base = 10 * 0.2 * panes.mult * care.mult * (1 + care.allGlow) * 1.2;
    expect(derive(s).glowPerSec).toBeCloseTo(base);
    // A Gilded Growth-lean keepsake at level 1: +22.5% Growth.
    sill(s, ['return-post']);
    expect(derive(s).glowPerSec).toBeCloseTo(base * 1.225);
  });

  it('a care rank multiplies its plant and lifts all Glow', () => {
    const s = newGame();
    const { care } = BALANCE.upgrades;
    s.plants = { glowmoss: 10, lampLily: 10 };
    s.upgrades = { 'care-glowmoss-1': true, 'care-glowmoss-2': true };
    const d = derive(s);
    expect(d.bonuses.parts.tended).toBeCloseTo(1 + 2 * care.allGlow);
    expect(d.plantRates.glowmoss).toBeCloseTo(10 * 0.2 * care.mult ** 2 * (1 + 2 * care.allGlow));
    // Lamp Lily has no care of its own but still gets the lift.
    expect(d.plantRates.lampLily).toBeCloseTo(10 * 1.6 * (1 + 2 * care.allGlow));
    expect(UPGRADE_BY_ID['care-glowmoss-1'].desc).toContain(`×${care.mult}`);
    expect(UPGRADE_BY_ID['care-glowmoss-1'].desc).toContain(`+${Math.round(care.allGlow * 100)}%`);
  });

  it('accrues Glow over time in the tick', () => {
    const s = newGame();
    s.plants = { lampLily: 10 }; // 16 Glow/s
    const before = s.glow;
    for (let i = 0; i < 10; i++) tick(s, 100);
    expect(s.glow - before).toBeCloseTo(16);
    expect(s.glowThisYear).toBeCloseTo(16);
    expect(s.glowThisSeason).toBeCloseTo(16);
    expect(s.glowLifetime).toBeCloseTo(16);
  });

  it('never credits more than one second of active time per tick', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    const before = s.glow;
    tick(s, 60_000);
    expect(s.glow - before).toBeCloseTo(16);
  });
});

describe('seasonal plant gating', () => {
  it('repeats every Year; Aurora Willow is available all Year from Year 2', () => {
    const s = newGame();
    expect(plantAvailable(PLANT_BY_ID.emberFern, s)).toBe(true);
    expect(plantAvailable(PLANT_BY_ID.moonmelon, s)).toBe(false);
    s.season = 'summer';
    expect(plantAvailable(PLANT_BY_ID.moonmelon, s)).toBe(true);
    expect(plantAvailable(PLANT_BY_ID.starthistle, s)).toBe(false);
    s.year = 2;
    s.season = 'spring';
    expect(plantAvailable(PLANT_BY_ID.moonmelon, s)).toBe(false);
    expect(plantAvailable(PLANT_BY_ID.auroraWillow, s)).toBe(true);
    s.season = 'winter';
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(true);
  });

  it('Endless tiers need Endless', () => {
    const s = newGame();
    s.year = 5;
    expect(plantAvailable(PLANT_BY_ID.saltglassReed, s)).toBe(false);
    s.endless = true;
    expect(plantAvailable(PLANT_BY_ID.saltglassReed, s)).toBe(true);
  });
});

describe('season goals', () => {
  it('goals come from the Year-by-season table and always rise', () => {
    const s = newGame();
    const rows = BALANCE.seasons.goals;
    const seasons = ['spring', 'summer', 'autumn', 'winter'] as const;
    rows.forEach((row, y) => {
      seasons.forEach((season, i) => expect(seasonGoal(s, y + 1, season)).toBe(row[i]));
      // Season to season, and Year to Year.
      for (let i = 1; i < 4; i++) expect(row[i]).toBeGreaterThan(row[i - 1]);
      if (y > 0) row.forEach((g, i) => expect(g).toBeGreaterThan(rows[y - 1][i]));
    });
  });

  it('past the table, goals hold until the story is finished', () => {
    const s = newGame();
    const n = BALANCE.seasons.goals.length;
    expect(seasonGoal(s, n + 1, 'winter')).toBe(seasonGoal(s, n, 'winter'));
    expect(seasonGoal(s, n + 3, 'spring')).toBe(seasonGoal(s, n, 'spring'));
  });

  it('Endless starts the Year after the story ends, with goals of its own that grow each Year', () => {
    const s = newGame();
    const { goals, endlessGoals, endlessGrowth: g } = BALANCE.seasons;
    const n = goals.length;
    s.endless = true;
    s.storyDoneYear = n;
    expect(seasonGoal(s, n, 'winter')).toBe(goals[n - 1][3]);
    expect(seasonGoal(s, n + 1, 'winter')).toBe(endlessGoals[3]);
    expect(seasonGoal(s, n + 1, 'spring')).toBeGreaterThan(goals[n - 1][0]);
    expect(seasonGoal(s, n + 3, 'spring') / seasonGoal(s, n + 2, 'spring')).toBeCloseTo(g);
    // Finishing late (in Year n + 2): Endless starts in Year n + 3.
    s.storyDoneYear = n + 2;
    expect(seasonGoal(s, n + 2, 'summer')).toBe(goals[n - 1][1]);
    expect(seasonGoal(s, n + 3, 'summer')).toBe(endlessGoals[1]);
  });

  it('Early Thaw takes 15% off', () => {
    const s = newGame();
    s.almanac['early-thaw'] = 1;
    expect(seasonGoal(s, 1, 'spring')).toBeCloseTo(BALANCE.seasons.goals[0][0] * 0.85);
  });

  it('reaching the goal opens the event once', () => {
    const s = newGame();
    s.plants = { emberFern: 150 };
    while (!s.goalReached) tick(s, 1000);
    expect(s.glowThisSeason).toBeGreaterThanOrEqual(BALANCE.seasons.goals[0][0]);
    expect(s.notices.some((n) => n.text.includes('Spring Show'))).toBe(true);
  });
});

describe('tending', () => {
  it('gives 1 + 5% of Glow/s', () => {
    const s = newGame();
    s.plants = { lampLily: 10 }; // 16/s
    const d = derive(s);
    expect(tendGain(d)).toBeCloseTo(1 + BALANCE.tending.pctOfRate * 16);
    const before = s.glow;
    tend(s, 0.99, d);
    expect(s.glow - before).toBeCloseTo(1.8);
  });

  it('has a chance of a Petal (balance.tending.petalChance)', () => {
    const s = newGame();
    tend(s, BALANCE.tending.petalChance / 2);
    expect(s.petals).toBe(1);
    tend(s, BALANCE.tending.petalChance * 1.5);
    expect(s.petals).toBe(1);
  });

  it('matches the Petal chance over many taps', () => {
    const s = newGame();
    const n = 20000;
    for (let i = 0; i < n; i++) tendAction(s);
    const p = BALANCE.tending.petalChance;
    expect(s.petals / n).toBeGreaterThan(p * 0.85);
    expect(s.petals / n).toBeLessThan(p * 1.15);
  });

  it('the Copper Watering Can doubles it', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    s.upgrades['watering-can'] = true;
    expect(tendGain(derive(s))).toBeCloseTo((1 + BALANCE.tending.pctOfRate * 16) * 2);
  });

  it('the Rain Chain tends once a second', () => {
    const s = newGame();
    s.upgrades['rain-chain'] = true;
    for (let i = 0; i < 30; i++) tick(s, 100);
    expect(s.stats.tends).toBe(3);
  });

  it('pure idle play reaches about 90% of active output (2 taps a second)', () => {
    const s = newGame();
    s.plants = { emberFern: 40, lampLily: 40 };
    const d = derive(s);
    const idle = d.glowPerSec;
    const active = idle + 2 * tendGain(d);
    expect(idle / active).toBeGreaterThan(0.85);
    expect(idle / active).toBeLessThan(0.95);
  });
});

describe('upgrades', () => {
  it('has the full list: 6 panes, 4 care ranks per plant, 3 tools', () => {
    expect(UPGRADES.filter((u) => u.group === 'panes')).toHaveLength(6);
    expect(UPGRADES.filter((u) => u.group === 'tools')).toHaveLength(3);
    expect(UPGRADES.filter((u) => u.group === 'care-glowmoss')).toHaveLength(4);
  });

  it('plant care costs 25 × base × 30^rank and needs 5 owned', () => {
    expect(UPGRADE_BY_ID['care-glowmoss-1'].cost).toBe(25 * 12);
    expect(UPGRADE_BY_ID['care-glowmoss-2'].cost).toBe(25 * 12 * 30);
    expect(UPGRADE_BY_ID['care-lampLily-4'].cost).toBe(25 * 130 * 27000);
    const s = newGame();
    s.glow = 1e9;
    s.plants.glowmoss = 4;
    expect(upgradeStatus(s, UPGRADE_BY_ID['care-glowmoss-1'])).toBe('locked');
    s.plants.glowmoss = 5;
    expect(buyUpgrade(s, 'care-glowmoss-1')).toBe(true);
    expect(buyUpgrade(s, 'care-glowmoss-1')).toBe(false);
  });

  it('panes come in order, each multiplying all Glow', () => {
    const s = newGame();
    const x = BALANCE.upgrades.panes.mult;
    s.glow = 1e12;
    expect(buyUpgrade(s, 'panes-2')).toBe(false);
    expect(buyUpgrade(s, 'panes-1')).toBe(true);
    expect(buyUpgrade(s, 'panes-2')).toBe(true);
    s.plants = { glowmoss: 1 };
    expect(derive(s).glowPerSec).toBeCloseTo(0.2 * x * x);
  });

  it('shows the next rank of each line', () => {
    const s = newGame();
    s.plants = { glowmoss: 6 };
    const ids = visibleUpgrades(s).map((u) => u.id);
    expect(ids).toContain('panes-1');
    expect(ids).toContain('care-glowmoss-1');
    expect(ids).not.toContain('care-glowmoss-2');
    expect(ids).not.toContain('care-lampLily-1');
  });
});

describe('offline progress', () => {
  it('accrues at 60% for up to 8 hours', () => {
    const s = newGame();
    s.plants = { lampLily: 10 }; // 16/s
    const two = previewOffline(s, 2 * 3600_000);
    expect(two.glow).toBeCloseTo(16 * 7200 * 0.6);
    const ten = previewOffline(s, 10 * 3600_000);
    expect(ten.creditedMs).toBe(8 * 3600_000);
    expect(ten.glow).toBeCloseTo(16 * 8 * 3600 * 0.6);
  });

  it('upgrades raise the cap and efficiency, capped at 100%', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    s.upgrades['rain-barrel'] = true;
    s.almanac['fog-blanket'] = 1;
    expect(previewOffline(s, 20 * 3600_000).creditedMs).toBe(14 * 3600_000);
    s.almanac['night-shift'] = 2;
    expect(previewOffline(s, 3600_000).efficiency).toBeCloseTo(1.0);
    sill(s, ['weather-glass']);
    expect(previewOffline(s, 3600_000).efficiency).toBe(1);
  });

  it('applies Glow and leaves a note for long absences', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    const before = s.glow;
    const r = applyOffline(s, 2 * 3600_000)!;
    expect(s.glow - before).toBeCloseTo(16 * 7200 * 0.6);
    expect(s.glowThisYear).toBeCloseTo(16 * 7200 * 0.6);
    expect(r.writer).toBe('dilly');
    expect(s.offlineReport?.glow).toBeCloseTo(r.glow);
    s.offlineReport = null;
    applyOffline(s, 10_000);
    expect(s.offlineReport).toBeNull();
  });

  it('Theo writes the note once you have met him', () => {
    const s = newGame();
    s.plants = { lampLily: 1 };
    s.chapter = 3;
    expect(applyOffline(s, 3600_000)!.writer).toBe('theo');
  });
});
