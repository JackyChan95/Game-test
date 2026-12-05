import { ALMANAC } from '../../content/almanac';
import { CHAPTERS } from '../../content/chapters';
import { EPILOGUE_SCENE, KEEPSAKES } from '../../content/keepsakes';
import { SCENES } from '../../content/scenes';
import { almanacRankCost, almanacStatus, almanacTotalCost } from '../almanac';
import { derive } from '../economy';
import { buyAlmanacAction, enterEventAction, offeringAction, tick, winterRestAction } from '../game';
import { lampRoseCharm, lampRoseGlowPct, offeringCost, offeringStatus } from '../lampRose';
import { startNewGame } from '../lifecycle';
import { seasonGoal } from '../seasons';
import { canWinterRest, seedsForRest } from '../winter';
import { BALANCE } from '../../content/balance';
import { LAMP_ROSE_STAGES } from '../../content/almanac';
import { newGame, own, reachGoal, sill } from './helpers';

describe('Winter Rest', () => {
  it('only after the Fair', () => {
    const s = newGame();
    s.season = 'winter';
    expect(canWinterRest(s)).toBe(false);
    s.fairDone = true;
    expect(canWinterRest(s)).toBe(true);
  });

  it('Seeds = floor(factor × (earned ÷ Winter goal)^exponent)', () => {
    const { seedsFactor: F, seedsExponent: E } = BALANCE.winterRest;
    const s = newGame();
    s.season = 'winter';
    s.fairDone = true;
    const goal = BALANCE.seasons.goals[0][3];
    s.glowThisYear = goal;
    expect(seedsForRest(s)).toBe(F);
    s.glowThisYear = 16 * goal;
    expect(seedsForRest(s)).toBe(Math.floor(F * Math.pow(16, E)));
    s.glowThisYear = 2 * goal;
    expect(seedsForRest(s)).toBe(Math.floor(F * Math.pow(2, E)));
    // More Glow always means at least as many Seeds, with diminishing returns.
    expect(seedsForRest({ ...s, glowThisYear: 100 * goal })).toBeLessThan(100 * F);
  });

  it('resets Glow, plants, upgrades and season; keeps the rest', () => {
    const s = newGame();
    startNewGame(s);
    s.chapter = 4;
    s.season = 'winter';
    s.fairDone = true;
    reachGoal(s);
    s.glow = 5e8;
    s.plants = { glowmoss: 100, tidepoolOrchid: 10 };
    s.upgrades = { 'panes-1': true };
    s.petals = 77;
    s.stamps = 123;
    own(s, ['rows']);
    const seeds = winterRestAction(s);
    const F = BALANCE.winterRest.seedsFactor;
    expect(seeds).toBe(F);
    expect(s.year).toBe(2);
    expect(s.season).toBe('spring');
    expect(s.plants).toEqual({});
    expect(s.upgrades).toEqual({});
    expect(s.glowThisYear).toBe(0);
    expect(s.glowThisSeason).toBe(0);
    expect(s.petals).toBe(77);
    expect(s.keepsakes.rows).toBeDefined();
    expect(s.seeds).toBe(F);
    expect(s.seedsLifetime).toBe(F);
    // Chapter 5 plays as Year 2 begins.
    expect(s.chapter).toBe(5);
    expect(s.sillOpen).toBe(6);
    expect(s.features.almanac).toBe(true);
  });

  it('every Seed ever earned gives +2% Glow, spent or not', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    s.seedsLifetime = 25;
    s.seeds = 0;
    expect(derive(s).glowPerSec).toBeCloseTo(16 * 1.5);
  });
});

describe('Almanac', () => {
  it('has about 16 ranks, doubling down each branch', () => {
    // The spec's three branches; the Coast branch (Endless) ranks up on its own terms.
    const ranks = ALMANAC.filter((n) => !n.repeat).reduce((a, n) => a + n.ranks, 0);
    expect(ranks).toBeGreaterThanOrEqual(13);
    expect(ranks).toBeLessThanOrEqual(18);
    const roots = ALMANAC.find((n) => n.id === 'deep-roots')!;
    expect([1, 2, 3].map((r) => almanacRankCost(roots, r))).toEqual([2, 4, 8]);
    expect(almanacTotalCost()).toBeLessThan(80);
  });

  it('opens in Chapter 5, the Lamp branch in Chapter 9, and chains within a branch', () => {
    const s = newGame();
    s.seeds = 100;
    expect(almanacStatus(s, 'mossy-start').status).toBe('closed');
    s.features.almanac = true;
    expect(almanacStatus(s, 'deep-roots').status).toBe('locked');
    expect(buyAlmanacAction(s, 'mossy-start')).toBe(true);
    expect(buyAlmanacAction(s, 'deep-roots')).toBe(true);
    expect(s.seeds).toBe(100 - 1 - 2);
    expect(almanacStatus(s, 'warm-memories').status).toBe('closed');
    s.features.almanacLamp = true;
    expect(almanacStatus(s, 'warm-memories').status).toBe('available');
  });

  it('effects: Mossy Start, Deep Roots, Warm Memories, Extra Satchel', () => {
    const s = newGame();
    s.features.almanac = true;
    s.almanac = { 'mossy-start': 1, 'deep-roots': 2, 'warm-memories': 1, 'extra-satchel': 1 };
    own(s, ['rows', 'gloves-on', 'thermos', 'ship-lights']);
    s.plants = { lampLily: 10 };
    expect(derive(s).glowPerSec).toBeCloseTo(16 * 1.5 * 1.04);
    s.season = 'winter';
    s.fairDone = true;
    winterRestAction(s);
    expect(s.plants.glowmoss).toBe(10);
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    expect(r.envelopes).toBe(1);
    expect(s.freeEnvelopes).toBe(1);
  });
});

describe('Lamp Rose', () => {
  it('effects are cumulative: +10%, +25% & Bud Charm, +50%', () => {
    expect(lampRoseGlowPct({ lampRose: 0 })).toBe(0);
    expect(lampRoseGlowPct({ lampRose: 1 })).toBeCloseTo(0.1);
    expect(lampRoseGlowPct({ lampRose: 2 })).toBeCloseTo(0.35);
    expect(lampRoseGlowPct({ lampRose: 3 })).toBeCloseTo(0.85);
    expect(lampRoseCharm({ lampRose: 2 })).toBe(LAMP_ROSE_STAGES[1].charm);
    expect(lampRoseCharm({ lampRose: 3 })).toBe(LAMP_ROSE_STAGES[1].charm);
  });

  it('needs the track, the Year (and season), the keepsakes and the offering', () => {
    const s = newGame();
    s.year = 3;
    expect(offeringStatus(s).ready).toBe(false);
    s.features.lampRose = true;
    own(s, KEEPSAKES.slice(0, 23).map((k) => k.id));
    s.glow = 1e30; // plenty for any offering
    expect(offeringStatus(s)).toMatchObject({ timeOk: true, keepsakesOk: false, ready: false });
    own(s, [KEEPSAKES[23].id]);
    expect(offeringStatus(s).ready).toBe(true);
    s.chapter = 9;
    expect(offeringAction(s)).toBe(true);
    expect(s.lampRose).toBe(1);
    expect(s.chapter).toBe(10); // Chapter 10 plays at First Leaf
    expect(s.keepsakes['winter-bees']).toBeDefined();
    // Bud needs Year 3 Autumn.
    own(s, KEEPSAKES.slice(24, 30).map((k) => k.id));
    expect(offeringStatus(s).timeOk).toBe(false);
    s.season = 'autumn';
    expect(offeringStatus(s).ready).toBe(true);
  });

  it('offerings scale with the season goal; Patient Roots takes 20% off', () => {
    const s = newGame();
    s.year = 3;
    const stage = offeringStatus(s).stage!;
    const base = offeringCost(s, stage);
    expect(base).toBe(Math.floor(seasonGoal(s, 3, 'spring') * 0.25));
    s.almanac['patient-roots'] = 1;
    expect(offeringCost(s, stage)).toBe(Math.floor(base * 0.8));
  });
});

describe('the whole story', () => {
  it('every chapter, keepsake and epilogue has a scene', () => {
    for (const c of CHAPTERS) expect([c.id, !!SCENES[c.sceneId]]).toEqual([c.id, true]);
    for (const k of KEEPSAKES) expect([k.id, !!SCENES[k.sceneId]]).toEqual([k.id, true]);
    for (const id of Object.values(EPILOGUE_SCENE)) expect(SCENES[id!]).toBeDefined();
    expect(SCENES.upset).toBeDefined();
  });

  it('no chapter rewards a pullable keepsake, and no chapter needs a specific pull', () => {
    for (const c of CHAPTERS) {
      for (const r of c.rewards) {
        if (r.kind === 'keepsake') expect(KEEPSAKES.find((k) => k.id === r.id)!.source.kind).toBe('story');
      }
      expect(['newGame', 'goalReached', 'seasonBegins', 'eventEntered', 'yearBegins', 'lampRoseStage', 'fairWon', 'endlessYear', 'beatRival']).toContain(
        c.trigger.kind,
      );
    }
  });

  it('plays all 12 chapters in order across four Years', () => {
    const s = newGame(77);
    startNewGame(s);
    s.plants = { auroraWillow: 3000 };
    const played: number[] = [];
    const fair = () => {
      s.glowThisSeason = seasonGoal(s, s.year, s.season) * 2;
      tick(s, 100);
      enterEventAction(s);
    };
    const runYear = () => {
      for (let i = 0; i < 4; i++) {
        s.glowThisSeason = Math.max(s.glowThisSeason, seasonGoal(s, s.year, s.season) * 1.01);
        for (let t = 0; t < 30; t++) tick(s, 1000);
        if (s.season === 'winter') fair();
        else enterEventAction(s);
        for (let t = 0; t < 30; t++) tick(s, 1000);
      }
    };
    own(s, KEEPSAKES.filter((k) => k.source.kind === 'pull').map((k) => k.id));
    sill(s, ['cocoa-no-comment', 'ship-lights', 'losers-table', 'the-dead-twig', 'torn-out-page', 'a-page-back'], 30, 5);
    runYear();
    played.push(s.chapter);
    s.plants = { auroraWillow: 3000 };
    winterRestAction(s);
    s.plants = { auroraWillow: 3000 };
    runYear();
    played.push(s.chapter);
    winterRestAction(s);
    s.plants = { auroraWillow: 3000 };
    s.glow = 1e18;
    offeringAction(s);
    runYear();
    played.push(s.chapter);
    winterRestAction(s);
    s.plants = { auroraWillow: 3000 };
    s.glow = 1e20;
    s.season = 'autumn';
    offeringAction(s); // Bud
    s.season = 'spring';
    offeringAction(s); // Lamp Rose (Year 4)
    expect(s.lampRose).toBe(3);
    runYear();
    played.push(s.chapter);
    expect(played).toEqual([4, 8, 11, 12]);
    expect(s.endless).toBe(true);
    expect(s.storyDoneYear).toBe(4);
    expect(s.keepsakes['coming-home']).toBeDefined();
  });
});
