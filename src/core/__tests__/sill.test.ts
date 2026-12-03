import { BALANCE } from '../../content/balance';
import { evaluateSill, hasWholeDay, sillHints } from '../sill';
import { deleteArrangement, loadArrangement, placeKeepsake, removeFromSill, renameArrangement, saveArrangement, setSill } from '../windowsill';
import { suggestedSill } from '../suggest';
import { derive } from '../economy';
import { plantAvailable } from '../seasons';
import { PLANT_BY_ID } from '../../content/plants';
import { newGame, own, sill } from './helpers';

describe('windowsill synergies', () => {
  it('sums Growth into Glow/s', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    sill(s, ['rows', 'coast-road']); // Sketch Growth-lean: 6% each
    expect(evaluateSill(s).growth).toBeCloseTo(0.12);
    expect(derive(s).glowPerSec).toBeCloseTo(16 * 1.12);
  });

  it('Harmony: 3 of a hue +10% Growth; 6 → +30% and +30 Charm', () => {
    const s = newGame();
    sill(s, ['gloves-on', 'thermos', 'flour-handprint']);
    const h = evaluateSill(s).synergies.find((x) => x.kind === 'harmony');
    expect(h).toMatchObject({ hue: 'dawn', full: false, growth: 0.1 });
    sill(s, ['gloves-on', 'thermos', 'flour-handprint', 'special-delivery', 'return-post', 'grandmothers-recipe']);
    const full = evaluateSill(s).synergies.find((x) => x.kind === 'harmony');
    expect(full).toMatchObject({ full: true, growth: 0.3, charm: 30 });
  });

  it('A Whole Day: Dawn, Noon, Dusk and Night anywhere on the sill', () => {
    expect(hasWholeDay(['dawn', 'noon', 'dusk', 'night'])).toBe(true);
    expect(hasWholeDay(['dawn', null, 'noon', 'dawn', 'dusk', 'night'])).toBe(true);
    expect(hasWholeDay(['night', 'dusk', null, 'noon', 'dawn'])).toBe(true);
    expect(hasWholeDay(['noon', 'dawn', 'dusk', 'dusk'])).toBe(false);
    const s = newGame();
    sill(s, ['gloves-on', 'rows', '211-stairs', 'ship-lights']);
    expect(evaluateSill(s).synergies.some((x) => x.kind === 'wholeDay')).toBe(true);
  });

  it('Bonds at 2, 4 and 6 lift that person\'s plant toward your best plant; a sweetheart counts double', () => {
    const s = newGame();
    s.year = 2; // Aurora Willow is the best plant from Year 2
    s.plants = { tidepoolOrchid: 10, lampLily: 10 };
    const B = BALANCE.sill.bonds;
    const ratio = PLANT_BY_ID.auroraWillow.rate / PLANT_BY_ID.tidepoolOrchid.rate;
    const base = derive(s).plantRates.tidepoolOrchid;
    const lily = derive(s).plantRates.lampLily;
    const theo = ['night-10957', 'thermos', 'ship-lights', 'weather-glass', '211-stairs', 'torn-out-page'];
    sill(s, theo.slice(0, 2));
    expect(evaluateSill(s).bonds.theo).toBe(1);
    // Sill Growth applies to every plant; the Bond applies to Theo's only.
    const growth = 1 + evaluateSill(s).growth;
    const lift1 = Math.max(B.minLift[0], B.liftScale.theo[0] * ratio ** B.liftPower);
    expect(derive(s).plantRates.tidepoolOrchid / base).toBeCloseTo(lift1 * growth);
    expect(derive(s).plantRates.lampLily / lily).toBeCloseTo(growth);
    sill(s, theo.slice(0, 4));
    expect(evaluateSill(s).bonds.theo).toBe(2);
    sill(s, theo);
    expect(evaluateSill(s).bonds.theo).toBe(3);
    const lift3 = Math.max(B.minLift[2], B.liftScale.theo[2] * ratio ** B.liftPower);
    expect(evaluateSill(s).bondPlants.tidepoolOrchid).toBeCloseTo(lift3);
    s.flags.sweetheart = 'theo';
    expect(evaluateSill(s).bondPlants.tidepoolOrchid).toBeCloseTo(lift3 * B.sweetheart);
    expect(evaluateSill(s).bondBonus.capHours).toBe(B.theo.capHours[2] * B.sweetheart);
  });

  it('a Bond on a far-behind plant lifts it much further, so it stays worth growing', () => {
    const s = newGame();
    s.year = 3;
    const dilly = ['special-delivery', 'coast-road', 'strictly-confidential', 'stamp-album'];
    sill(s, dilly);
    const lily = evaluateSill(s).bondPlants.lampLily;
    expect(lily).toBeCloseTo(BALANCE.sill.bonds.liftScale.dilly[1] * (PLANT_BY_ID.auroraWillow.rate / PLANT_BY_ID.lampLily.rate) ** BALANCE.sill.bonds.liftPower);
    expect(lily).toBeGreaterThan(1000);
  });

  it('when theirs is already your best plant, a Bond still gives a little', () => {
    const s = newGame();
    s.season = 'winter'; // Year 1 Winter: the Tidepool Orchid is the best plant
    sill(s, ['night-10957', 'thermos']);
    expect(evaluateSill(s).bondPlants.tidepoolOrchid).toBeCloseTo(BALANCE.sill.bonds.minLift[0]);
  });

  it('a Bond brings that person\'s plant in from Spring', () => {
    const s = newGame();
    expect(s.season).toBe('spring');
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(false);
    sill(s, ['night-10957']);
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(false);
    sill(s, ['night-10957', 'thermos']);
    expect(plantAvailable(PLANT_BY_ID.tidepoolOrchid, s)).toBe(true);
    expect(plantAvailable(PLANT_BY_ID.starthistle, s)).toBe(false);
  });

  it('Bonds at 2 and 4 keepsakes of one companion', () => {
    const s = newGame();
    s.plants = { lampLily: 1 };
    sill(s, ['flour-handprint', 'bee-in-your-hair']);
    expect(evaluateSill(s).bonds.ansel).toBe(1);
    expect(derive(s).bonuses.petalMult).toBeCloseTo(1 + BALANCE.sill.bonds.ansel.petalsAndTending[0]);
    sill(s, ['flour-handprint', 'bee-in-your-hair', 'losers-table', 'last-place-again']);
    expect(evaluateSill(s).bonds.ansel).toBe(2);
    expect(derive(s).bonuses.tendMult).toBeCloseTo(1 + BALANCE.sill.bonds.ansel.petalsAndTending[1]);
    sill(s, ['thermos', 'ship-lights']);
    expect(derive(s).bonuses.offlineCapHours).toBe(10);
    expect(derive(s).bonuses.offlineEfficiency).toBeCloseTo(0.7);
  });

  it('Correspondence: both halves of a pair', () => {
    const s = newGame();
    sill(s, ['a-note-under-the-door', 'return-post']);
    const c = evaluateSill(s).synergies.find((x) => x.kind === 'correspondence');
    expect(c).toMatchObject({ growth: 0.2, charm: 20 });
  });

  it('counts matching-hue Charm (×hueMatchCharm) and perHue knacks', () => {
    const s = newGame();
    // Ribbons: +4 Charm per *other* Dusk keepsake.
    sill(s, ['second-place-ribbons', '211-stairs', 'last-place-again']);
    const plain = evaluateSill(s);
    expect(plain.knackCharm).toBe(8);
    const dusk = evaluateSill(s, 'dusk');
    expect(dusk.keepsakeCharm).toBeCloseTo(plain.keepsakeCharm * BALANCE.pebbles.hueMatchCharm);
  });

  it('211 Stairs boosts the Growth of keepsakes on either side by 20%', () => {
    const s = newGame();
    sill(s, ['rows', '211-stairs', 'coast-road']);
    const e = evaluateSill(s);
    expect(e.slots[0]!.growth).toBeCloseTo(0.06 * 1.2);
    expect(e.slots[2]!.growth).toBeCloseTo(0.06 * 1.2);
    expect(e.slots[1]!.growth).toBeCloseTo(0.08);
  });

  it('knacks only count on the sill', () => {
    const s = newGame();
    s.plants = { starthistle: 10 };
    own(s, ['borrowed-shears']);
    const off = derive(s).glowPerSec;
    sill(s, ['borrowed-shears']);
    expect(derive(s).glowPerSec).toBeCloseTo(off * 1.5 * 1.12);
  });

  it('ignores locked slots', () => {
    const s = newGame();
    own(s, ['rows', 'coast-road', 'thermos', 'ship-lights']);
    s.sill = ['rows', 'coast-road', 'thermos', 'ship-lights', null, null];
    s.sillOpen = 3;
    expect(evaluateSill(s).slots.filter(Boolean)).toHaveLength(3);
  });
});

describe('readout hints', () => {
  it('says what is one keepsake away', () => {
    const s = newGame();
    s.sillOpen = 6;
    sill(s, ['gloves-on', 'thermos', null, null, null, null]);
    s.sillOpen = 6;
    const hints = sillHints(s);
    expect(hints).toContainEqual({ kind: 'harmony', hue: 'dawn', full: false });
    own(s, ['a-note-under-the-door']);
    s.sill[2] = 'a-note-under-the-door';
    expect(sillHints(s)).toContainEqual({ kind: 'correspondence', on: 'a-note-under-the-door', missing: 'return-post', owned: false });
  });
});

describe('placing and arrangements', () => {
  it('places, swaps and removes', () => {
    const s = newGame();
    own(s, ['rows', 'gloves-on']);
    expect(placeKeepsake(s, 'rows', 0)).toBe(true);
    expect(placeKeepsake(s, 'gloves-on', 1)).toBe(true);
    expect(placeKeepsake(s, 'rows', 1)).toBe(true);
    expect(s.sill.slice(0, 2)).toEqual(['gloves-on', 'rows']);
    expect(placeKeepsake(s, 'rows', 4)).toBe(false); // locked slot
    expect(removeFromSill(s, 0)).toBe(true);
    expect(s.sill[0]).toBeNull();
    expect(s.firsts['first-placed']).toBe(true);
  });

  it('saves named arrangements (up to the limit), renames, saves over and deletes them', () => {
    const s = newGame();
    own(s, ['rows', 'gloves-on', 'thermos']);
    placeKeepsake(s, 'rows', 0);
    expect(saveArrangement(s, 0, '  Growing  ')).toBe(true);
    expect(s.arrangements[0].name).toBe('Growing'); // trimmed
    placeKeepsake(s, 'gloves-on', 0);
    placeKeepsake(s, 'thermos', 1);
    expect(saveArrangement(s, 2, 'Skips a place')).toBe(false); // new ones go at the end
    expect(saveArrangement(s, 1, 'Fair night')).toBe(true);
    loadArrangement(s, 0);
    expect(s.sill.slice(0, 3)).toEqual(['rows', null, null]);
    expect(renameArrangement(s, 1, 'Harvest')).toBe(true);
    expect(renameArrangement(s, 1, '   ')).toBe(true);
    expect(s.arrangements[1].name).toBe('Harvest'); // a blank name keeps the old one
    saveArrangement(s, 1, 'Harvest'); // save the current sill over it
    expect(s.arrangements[1].sill.slice(0, 3)).toEqual(['rows', null, null]);
    deleteArrangement(s, 0);
    expect(s.arrangements.map((a) => a.name)).toEqual(['Harvest']);
    const max = BALANCE.sill.maxArrangements;
    for (let i = s.arrangements.length; i < max; i++) expect(saveArrangement(s, i, `No. ${i}`)).toBe(true);
    expect(saveArrangement(s, max, 'Too many')).toBe(false);
    expect(s.arrangements).toHaveLength(max);
  });

  it('suggests a sill from your own keepsakes: the most Growth, or the most Pebbles at the event', () => {
    const s = newGame();
    s.sillOpen = 6;
    s.plants = { lampLily: 30, emberFern: 10 };
    own(s, ['rows', 'gloves-on', 'thermos', 'coast-road', 'flour-handprint', 'ship-lights', 'bee-in-your-hair', 'stamp-album'], 5);
    for (const kind of ['growth', 'event'] as const) {
      const sill = suggestedSill(s, kind);
      const ids = sill.filter((x): x is string => !!x);
      expect(ids.length).toBe(6);
      expect(new Set(ids).size).toBe(6);
      for (const id of ids) expect(s.keepsakes[id]).toBeDefined();
    }
    setSill(s, suggestedSill(s, 'growth'));
    const best = evaluateSill(s).growth;
    sill(s, ['rows', 'gloves-on', 'thermos', null, null, null], 5);
    expect(evaluateSill(s).growth).toBeLessThan(best);
  });

  it('queues the epilogue the first time a pair completes', () => {
    const s = newGame();
    own(s, ['torn-out-page', 'a-page-back']);
    placeKeepsake(s, 'torn-out-page', 0);
    placeKeepsake(s, 'a-page-back', 1);
    expect(s.pendingScenes).toContainEqual({ sceneId: 'epilogue-theo', kind: 'epilogue' });
    removeFromSill(s, 1);
    placeKeepsake(s, 'a-page-back', 2);
    expect(s.pendingScenes.filter((p) => p.sceneId === 'epilogue-theo')).toHaveLength(1);
  });
});
