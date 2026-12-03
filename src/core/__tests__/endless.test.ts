import { almanacRankCost, almanacStatus, buyAlmanac } from '../almanac';
import { ALMANAC_BY_ID } from '../../content/almanac';
import { BALANCE } from '../../content/balance';
import { EVENT_BY_ID } from '../../content/events';
import { KEEPSAKE_BY_ID } from '../../content/keepsakes';
import { PLANT_BY_ID } from '../../content/plants';
import { COASTAL_RIVALS, RIVAL_BY_ID } from '../../content/rivals';
import { SCENES } from '../../content/scenes';
import { derive } from '../economy';
import { checkHearts } from '../hearts';
import { canLevelUp, maxLevel } from '../keepsakes';
import { buildBoard, coastPebbles, playerPebbles, rivalScore } from '../league';
import { poolOf } from '../post';
import { finishScene } from '../scenesQueue';
import { coastPlantsUnlocked, plantAvailable, seasonGoal } from '../seasons';
import { bondTierFor, evaluateSill, isFriend } from '../sill';
import { checkChapters, sweetheartSwap } from '../story';
import type { EventResult, GameState } from '../types';
import { newGame, own, sill } from './helpers';

/** A save just into its first Endless Year (the story finished in Year 4). */
function endless(year = 5): GameState {
  const s = newGame();
  s.year = year;
  s.endless = true;
  s.storyDoneYear = 4;
  s.chapter = 12;
  s.lampRose = 3;
  s.features = { league: true, almanac: true, almanacLamp: true, lampRose: true, winterRest: true, endless: true };
  return s;
}

/** An event result with the player at a given place relative to one rival. */
function result(s: GameState, eventId: EventResult['eventId'], youAbove: string[], youBelow: string[] = []): EventResult {
  const board = [
    ...youBelow.map((id) => ({ id, name: id, glasshouse: '', hue: 'dawn' as const, pebbles: 3, isPlayer: false })),
    { id: 'you', name: '', glasshouse: '', hue: 'dawn' as const, pebbles: 2, isPlayer: true },
    ...youAbove.map((id) => ({ id, name: id, glasshouse: '', hue: 'dawn' as const, pebbles: 1, isPlayer: false })),
  ];
  return {
    year: s.year, season: EVENT_BY_ID[eventId].season, eventId, pebbles: 2, place: youBelow.length + 1, entrants: board.length, board,
    stamps: 0, petals: 0, envelopes: 0, losersTable: false, beatJuniper: true, at: 0,
  };
}

describe('the Coastal League', () => {
  it('starts from Year 5, grows slowly, and slows down further after its peak Year', () => {
    const fair = EVENT_BY_ID['lantern-fair'];
    const r = RIVAL_BY_ID.portember;
    expect(rivalScore(r, 5, fair)).toBe(r.fairScoreY1);
    expect(rivalScore(r, 6, fair)).toBe(Math.floor(r.fairScoreY1 * r.growthPerYear));
    const peak = BALANCE.events.coastalPeakYear;
    const atPeak = rivalScore(r, peak, fair);
    expect(rivalScore(r, peak + 1, fair) / atPeak).toBeCloseTo(BALANCE.events.coastalLateGrowth, 2);
    for (const c of COASTAL_RIVALS) expect(c.growthPerYear).toBeLessThan(1.3);
  });

  it('joins the board only in Endless, with named growers', () => {
    const s = endless();
    const ids = buildBoard(s, EVENT_BY_ID['lantern-fair']).map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(['saltmarsh', 'gullsreach', 'portember']));
    expect(RIVAL_BY_ID.saltmarsh.name).toBe('Nell Carrow');
    s.endless = false;
    expect(buildBoard(s, EVENT_BY_ID['lantern-fair']).map((e) => e.id)).not.toContain('portember');
  });
});

describe('Act IV', () => {
  it('Chapter 13 plays in the first Year after the finale, not before', () => {
    const s = endless(4);
    checkChapters(s);
    expect(s.chapter).toBe(12);
    s.year = 5;
    checkChapters(s);
    expect(s.chapter).toBe(13);
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain('ch13');
  });

  it('each coastal lamp is relit by beating its grower at any event after the Spring Show, in order', () => {
    const s = endless();
    s.chapter = 13;
    checkChapters(s, { event: result(s, 'spring-show', ['saltmarsh', 'gullsreach', 'portember']) });
    expect(s.chapter).toBe(13); // the Spring Show doesn't count
    checkChapters(s, { event: result(s, 'harvest-show', ['saltmarsh'], ['gullsreach', 'portember']) });
    expect(s.chapter).toBe(14);
    expect(s.features.lightSaltmarsh).toBe(true);
    checkChapters(s, { event: result(s, 'lantern-fair', ['saltmarsh'], ['gullsreach', 'portember']) });
    expect(s.chapter).toBe(14); // still below Gull's Reach
    checkChapters(s, { event: result(s, 'lantern-fair', ['saltmarsh', 'gullsreach'], ['portember']) });
    expect(s.chapter).toBe(15);
  });

  it("a relit lamp brings its town's plant, and adds Pebbles", () => {
    const s = endless();
    s.chapter = 13;
    expect(plantAvailable(PLANT_BY_ID.marshCandle, s)).toBe(false);
    const before = playerPebbles(s, EVENT_BY_ID['lantern-fair']);
    s.chapter = 14;
    s.features.lightSaltmarsh = true;
    expect(plantAvailable(PLANT_BY_ID.marshCandle, s)).toBe(true);
    expect(plantAvailable(PLANT_BY_ID.cliffThrift, s)).toBe(false);
    expect(coastPebbles(s)).toBeCloseTo(BALANCE.coast.lightPebbles);
    expect(playerPebbles(s, EVENT_BY_ID['lantern-fair'])).toBeGreaterThanOrEqual(before);
  });

  it('Endless goals grow with each coastal plant you have been given', () => {
    const s = endless(6);
    const g0 = seasonGoal(s, 6, 'summer');
    s.chapter = 15;
    expect(coastPlantsUnlocked(s)).toBe(2);
    expect(seasonGoal(s, 6, 'summer')).toBeCloseTo(g0 * BALANCE.seasons.coastPlantGoal ** 2);
  });

  it('every new chapter has a scene, and the Endless keepsakes only arrive after the finale', () => {
    for (const id of ['ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'k-every-light-on-the-coast']) expect(SCENES[id]).toBeDefined();
    const s = endless();
    s.chapter = 11;
    expect(poolOf(s, 'gilded').map((k) => k.id)).not.toContain('gloves-off');
    s.chapter = 12;
    expect(poolOf(s, 'gilded').map((k) => k.id)).toEqual(expect.arrayContaining(['gloves-off', 'two-short-blasts', 'glowing-honey', 'lamp-room-lunch']));
  });
});

describe("Wren's Almanac: the Coast branch", () => {
  it('opens with Endless and never runs out', () => {
    const s = endless();
    delete s.features.endless;
    expect(almanacStatus(s, 'lantern-craft').status).toBe('closed');
    s.features.endless = true;
    s.seeds = 1000;
    for (let r = 1; r <= 30; r++) {
      const cost = almanacRankCost(ALMANAC_BY_ID['lantern-craft'], r);
      expect(buyAlmanac(s, 'lantern-craft')).toBe(true);
      expect(cost).toBe(ALMANAC_BY_ID['lantern-craft'].repeat!.base + ALMANAC_BY_ID['lantern-craft'].repeat!.step * (r - 1));
    }
    expect(almanacStatus(s, 'lantern-craft').status).not.toBe('owned');
  });

  it('Lantern Craft adds Pebbles, Heirloom Strains adds Glow, Pressed Deeper raises the level cap', () => {
    const s = endless();
    s.plants = { emberKelp: 20 };
    own(s, ['gloves-off'], 40);
    sill(s, ['gloves-off'], 40);
    const fair = EVENT_BY_ID['lantern-fair'];
    const p0 = playerPebbles(s, fair);
    const g0 = derive(s).glowPerSec;
    s.almanac['lantern-craft'] = 5;
    s.almanac['heirloom-strains'] = 5;
    expect(playerPebbles(s, fair)).toBeGreaterThan(p0 * 1.15);
    expect(derive(s).glowPerSec).toBeGreaterThan(g0);
    s.petals = 1e9;
    const def = KEEPSAKE_BY_ID['gloves-off'];
    expect(canLevelUp(s, 'gloves-off')).toBe(false); // at the Gilded cap
    s.almanac['pressed-deeper'] = 1;
    expect(maxLevel(def, s)).toBe(BALANCE.keepsakes.rarity.gilded.maxLevel + 5);
    expect(canLevelUp(s, 'gloves-off')).toBe(true);
  });
});

describe('friends', () => {
  it('a friend is anyone whose letter you answered who is not your sweetheart', () => {
    const s = newGame();
    expect(isFriend(s.flags, 'ansel')).toBe(false);
    s.flags['reply:ansel'] = 'friend';
    expect(isFriend(s.flags, 'ansel')).toBe(true);
    s.flags['reply:dilly'] = 'more';
    s.flags.sweetheart = 'dilly';
    expect(isFriend(s.flags, 'dilly')).toBe(false);
    s.flags.sweetheart = 'theo'; // a former sweetheart stays a friend
    expect(isFriend(s.flags, 'dilly')).toBe(true);
  });

  it("a friend's Bond counts one tier higher: on with none on the sill, Full from four", () => {
    expect(bondTierFor(0, true)).toBe(1);
    expect(bondTierFor(2, true)).toBe(2);
    expect(bondTierFor(4, true)).toBe(3);
    expect(bondTierFor(6, true)).toBe(3);
    const s = endless();
    s.plants = { moonmelon: 10 };
    const base = derive(s).plantRates.moonmelon;
    s.flags['reply:ansel'] = 'friend';
    expect(evaluateSill(s).bonds.ansel).toBe(1);
    expect(derive(s).plantRates.moonmelon).toBeGreaterThan(base * 2);
    expect(evaluateSill(s).bondBonus.petalsAndTending).toBeCloseTo(BALANCE.sill.bonds.ansel.petalsAndTending[0]);
  });

  it('a sweetheart gets the same extra tier as a friend, and theirs counts double', () => {
    const s = endless();
    s.plants = { moonmelon: 10 };
    s.flags['reply:ansel'] = 'more';
    s.flags.sweetheart = 'ansel';
    expect(evaluateSill(s).bonds.ansel).toBe(1); // on with none of his keepsakes on the sill
    expect(evaluateSill(s).bondBonus.petalsAndTending).toBeCloseTo(BALANCE.sill.bonds.ansel.petalsAndTending[0] * BALANCE.sill.bonds.sweetheart);
    const asSweet = evaluateSill(s).bondPlants.moonmelon;
    s.flags.sweetheart = 'dilly'; // someone else's letter answered with something more
    expect(isFriend(s.flags, 'ansel')).toBe(true);
    expect(evaluateSill(s).bonds.ansel).toBe(1);
    expect(evaluateSill(s).bondPlants.moonmelon).toBeCloseTo(asSweet / BALANCE.sill.bonds.sweetheart);
  });

  it("a letter's answer screen names the sweetheart it would replace", () => {
    expect(sweetheartSwap('epilogue-dilly', { sweetheart: 'juniper' })).toBe('juniper');
    expect(sweetheartSwap('epilogue-dilly', { sweetheart: 'dilly' })).toBeNull();
    expect(sweetheartSwap('epilogue-dilly', {})).toBeNull();
    expect(sweetheartSwap('k-a-page-back', { sweetheart: 'juniper' })).toBeNull();
  });

  it("a friend's plant arrives from Spring", () => {
    const s = newGame();
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(false);
    s.flags['reply:theo'] = 'friend';
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(true);
  });
});

describe('after the letter', () => {
  function clear(s: GameState) {
    for (const p of [...s.pendingScenes]) finishScene(s, p.sceneId);
  }

  it('two more scenes play in their season, a Year apart, with friend and sweetheart lines', () => {
    const s = endless(6);
    s.season = 'summer';
    s.seasonPlayMs = 10 * 60_000;
    s.stats.playMs = 60 * 60_000;
    s.flags['plant:ansel'] = '1';
    s.struggles.ansel = { status: 'mended', year: 2, companyMs: 0, how: 'visit' };
    checkHearts(s);
    expect(s.pendingScenes.map((p) => p.sceneId)).not.toContain('after1-ansel'); // no letter answered yet
    s.flags['reply:ansel'] = 'friend';
    checkHearts(s);
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain('after1-ansel');
    clear(s);
    s.stats.playMs += 10 * 60_000;
    checkHearts(s);
    expect(s.pendingScenes).toEqual([]); // the second waits a Year
    s.year = 7;
    checkHearts(s);
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain('after2-ansel');
    const lines = JSON.stringify(SCENES['after1-ansel'].beats);
    expect(lines).toContain('"sweetheart":"ansel"');
    expect(lines).toContain('"notSweetheartOf":"ansel"');
  });
});
