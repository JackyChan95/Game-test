import { BALANCE } from '../../content/balance';
import { HEARTS } from '../../content/characters';
import { SCENES } from '../../content/scenes';
import { derive } from '../economy';
import { tick, visitAction } from '../game';
import { activeStruggle, checkHearts, heartPlantMult, mendSceneId, plantSceneId, struggleSceneId, visitCost } from '../hearts';
import { finishScene } from '../scenesQueue';
import type { GameState } from '../types';
import { newGame, sill } from './helpers';

const H = BALANCE.hearts;

function clearScenes(s: GameState): void {
  for (const p of [...s.pendingScenes]) finishScene(s, p.sceneId);
}

/** A Year 2 Summer save with Ansel's plant story told and Moonmelons growing. */
function summerYear2(): GameState {
  const s = newGame();
  s.year = 2;
  s.season = 'summer';
  s.plants = { moonmelon: 20 };
  s.flags['plant:ansel'] = '1';
  s.stats.playMs = 10 * 60_000;
  return s;
}

describe("each person's plant story", () => {
  it('every person has a plant scene, a struggle and a mend', () => {
    for (const who of HEARTS) {
      expect(SCENES[plantSceneId(who)]).toBeDefined();
      expect(SCENES[struggleSceneId(who)]).toBeDefined();
      expect(SCENES[mendSceneId(who)]).toBeDefined();
    }
  });

  it('plays once you grow enough of their plant, one at a time', () => {
    const s = newGame();
    s.stats.playMs = 60_000;
    s.plants = { lampLily: H.plantSceneAt - 1, moonmelon: H.plantSceneAt };
    checkHearts(s);
    expect(s.pendingScenes.map((p) => p.sceneId)).toEqual(['plant-ansel']);
    clearScenes(s);
    s.plants.lampLily = H.plantSceneAt;
    checkHearts(s);
    expect(s.pendingScenes).toEqual([]); // too soon after the last one
    s.stats.playMs += H.gapSec * 1000;
    checkHearts(s);
    expect(s.pendingScenes.map((p) => p.sceneId)).toEqual(['plant-dilly']);
    clearScenes(s);
    s.stats.playMs += H.gapSec * 1000;
    checkHearts(s);
    expect(s.pendingScenes).toEqual([]); // each plays once
  });
});

describe('hard seasons', () => {
  it('begin in their season from Year 2, after a while, and halve their plant', () => {
    const s = summerYear2();
    const before = derive(s).plantRates.moonmelon;
    s.seasonPlayMs = H.struggle.delaySec * 1000 - 1000;
    checkHearts(s);
    expect(activeStruggle(s)).toBeNull();
    s.seasonPlayMs += 1000;
    checkHearts(s);
    expect(activeStruggle(s)).toBe('ansel');
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain('struggle-ansel');
    expect(derive(s).plantRates.moonmelon).toBeCloseTo(before * H.struggle.dip);
  });

  it("don't begin in Year 1, or in someone else's season", () => {
    const s = summerYear2();
    s.year = 1;
    s.seasonPlayMs = 10 * 60_000;
    checkHearts(s);
    expect(activeStruggle(s)).toBeNull();
    s.year = 2;
    s.season = 'spring';
    checkHearts(s);
    expect(activeStruggle(s)).toBeNull();
  });

  it('a visit costs Petals and mends it now; their plant then glows brighter for good', () => {
    const s = summerYear2();
    const before = derive(s).plantRates.moonmelon;
    s.seasonPlayMs = H.struggle.delaySec * 1000;
    checkHearts(s);
    s.petals = visitCost(s) - 1;
    expect(visitAction(s, 'ansel')).toBe(false);
    s.petals = visitCost(s);
    expect(visitAction(s, 'ansel')).toBe(true);
    expect(s.petals).toBe(0);
    expect(s.struggles.ansel).toMatchObject({ status: 'mended', how: 'visit' });
    expect(s.pendingScenes.map((p) => p.sceneId)).toContain('mend-ansel');
    expect(heartPlantMult(s, 'ansel')).toBe(H.struggle.mended);
    expect(derive(s).plantRates.moonmelon).toBeCloseTo(before * H.struggle.mended);
  });

  it('their keepsakes on the sill keep them company; two mend it twice as fast', () => {
    const s = summerYear2();
    s.seasonPlayMs = H.struggle.delaySec * 1000;
    checkHearts(s);
    clearScenes(s);
    sill(s, ['flour-handprint', 'bee-in-your-hair']);
    const half = (H.struggle.companySec * 1000) / 2;
    for (let ms = 0; ms < half - 1000; ms += 1000) tick(s, 1000);
    expect(activeStruggle(s)).toBe('ansel');
    tick(s, 1000);
    expect(s.struggles.ansel).toMatchObject({ status: 'mended', how: 'company' });
  });

  it('mends by itself when the season ends, and happens only once', () => {
    const s = summerYear2();
    s.seasonPlayMs = H.struggle.delaySec * 1000;
    checkHearts(s);
    s.season = 'autumn';
    s.seasonPlayMs = 0;
    checkHearts(s);
    expect(s.struggles.ansel).toMatchObject({ status: 'mended', how: 'time' });
    s.year = 3;
    s.season = 'summer';
    s.seasonPlayMs = 10 * 60_000;
    s.stats.playMs += 10 * 60_000;
    clearScenes(s);
    checkHearts(s);
    expect(activeStruggle(s)).toBeNull();
    expect(s.pendingScenes).toEqual([]);
  });

  it('a save already past Year 2 still gets each one, in their season', () => {
    const s = summerYear2();
    s.year = 4;
    s.seasonPlayMs = H.struggle.delaySec * 1000;
    checkHearts(s);
    expect(activeStruggle(s)).toBe('ansel');
  });
});
