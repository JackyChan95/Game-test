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
  nextMilestone,
  plantCost,
  tend,
  tendGain,
  upgradeStatus,
  visibleUpgrades,
} from '../economy';
import { tick, tendAction } from '../game';
import { applyOffline, previewOffline } from '../offline';
import { plantAvailable, seasonGoal, yearGoalFactor } from '../seasons';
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
});

describe('plant output', () => {
  it('doubles at 25, 50, 100, 150 and 200 owned', () => {
    expect(milestoneMult(24)).toBe(1);
    expect(milestoneMult(25)).toBe(2);
    expect(milestoneMult(50)).toBe(4);
    expect(milestoneMult(100)).toBe(8);
    expect(milestoneMult(150)).toBe(16);
    expect(milestoneMult(200)).toBe(32);
    expect(milestoneMult(500)).toBe(32);
    expect(nextMilestone(30)).toBe(50);
    expect(nextMilestone(200)).toBeNull();
  });

  it('Glow/s sums plants with their multipliers', () => {
    const s = newGame();
    s.plants = { glowmoss: 10, lampLily: 3 };
    expect(derive(s).glowPerSec).toBeCloseTo(10 * 0.2 + 3 * 1.6);
    s.plants.glowmoss = 25;
    expect(derive(s).glowPerSec).toBeCloseTo(25 * 0.2 * 2 + 3 * 1.6);
  });

  it('applies panes, plant care, seeds and sill Growth', () => {
    const s = newGame();
    s.plants = { glowmoss: 10 };
    s.upgrades = { 'panes-1': true, 'care-glowmoss-1': true };
    s.seedsLifetime = 10; // +20%
    expect(derive(s).glowPerSec).toBeCloseTo(10 * 0.2 * 1.25 * 2 * 1.2);
    // A Gilded Growth-lean keepsake at level 1: +22.5% Growth.
    sill(s, ['return-post']);
    expect(derive(s).glowPerSec).toBeCloseTo(10 * 0.2 * 1.25 * 2 * 1.2 * 1.225);
  });

  it('accrues Glow over time in the tick', () => {
    const s = newGame();
    s.plants = { lampLily: 10 }; // 16 Glow/s
    const before = s.glow;
    for (let i = 0; i < 10; i++) tick(s, 100);
    expect(s.glow - before).toBeCloseTo(16);
    expect(s.glowThisYear).toBeCloseTo(16);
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
  it('Year 1 goals from balance, growing by the per-Year schedule', () => {
    const s = newGame();
    const [sp, su, au, wi] = BALANCE.seasons.goals;
    expect(seasonGoal(s, 1, 'spring')).toBe(sp);
    expect(seasonGoal(s, 1, 'summer')).toBe(su);
    expect(seasonGoal(s, 1, 'autumn')).toBe(au);
    expect(seasonGoal(s, 1, 'winter')).toBe(wi);
    expect(seasonGoal(s, 2, 'spring')).toBe(sp * yearGoalFactor(2));
    expect(seasonGoal(s, 3, 'winter')).toBe(wi * yearGoalFactor(3));
    // Goals always rise season to season and Year to Year.
    expect(sp < su && su < au && au < wi).toBe(true);
    expect(yearGoalFactor(2)).toBeGreaterThan(1);
    expect(yearGoalFactor(5)).toBeGreaterThan(yearGoalFactor(4));
  });

  it('the per-Year schedule repeats its last value (Endless)', () => {
    const list = BALANCE.seasons.perYearList;
    if (!list.length) return;
    const last = list[list.length - 1];
    expect(yearGoalFactor(list.length + 3) / yearGoalFactor(list.length + 2)).toBeCloseTo(last);
  });

  it('Early Thaw takes 15% off', () => {
    const s = newGame();
    s.almanac['early-thaw'] = 1;
    expect(seasonGoal(s, 1, 'spring')).toBeCloseTo(BALANCE.seasons.goals[0] * 0.85);
  });

  it('reaching the goal opens the event once', () => {
    const s = newGame();
    s.plants = { emberFern: 150 };
    while (!s.goalReached) tick(s, 1000);
    expect(s.glowThisYear).toBeGreaterThanOrEqual(BALANCE.seasons.goals[0]);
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

  it('panes come in order, each ×1.25', () => {
    const s = newGame();
    s.glow = 1e12;
    expect(buyUpgrade(s, 'panes-2')).toBe(false);
    expect(buyUpgrade(s, 'panes-1')).toBe(true);
    expect(buyUpgrade(s, 'panes-2')).toBe(true);
    s.plants = { glowmoss: 1 };
    expect(derive(s).glowPerSec).toBeCloseTo(0.2 * 1.25 * 1.25);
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
