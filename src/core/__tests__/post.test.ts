import { BALANCE } from '../../content/balance';
import { KEEPSAKE_BY_ID, KEEPSAKES, PULLABLE } from '../../content/keepsakes';
import { levelCost, levelUp, grantKeepsake, keepsakeStats, statMultiplier, uniqueOwned, poolKeepsakes } from '../keepsakes';
import {
  buyEnvelopes,
  claimDailyPost,
  currentRates,
  dailyPostAvailable,
  featuredCompanion,
  gildedChance,
  openEnvelope,
  openGifts,
  openMany,
  pullWeight,
  specialOrderOptions,
  useSpecialOrder,
} from '../post';
import { newGame, own } from './helpers';

describe('keepsake data', () => {
  it('has 43 keepsakes: pool of 10 Sketch, 8 Watercolor, 12 Gilded (4 from the Endless Years); 13 story', () => {
    expect(KEEPSAKES).toHaveLength(43);
    const count = (r: string) => PULLABLE.filter((k) => k.rarity === r).length;
    expect(count('sketch')).toBe(10);
    expect(count('watercolor')).toBe(8);
    expect(count('gilded')).toBe(12);
    expect(PULLABLE.filter((k) => k.source.kind === 'pull' && k.source.poolAfterChapter >= 12)).toHaveLength(4);
    expect(KEEPSAKES.filter((k) => k.source.kind === 'story')).toHaveLength(13);
  });

  it('every Watercolor, Gilded and Postmarked keepsake has a knack; pairs point at each other', () => {
    for (const k of KEEPSAKES) {
      if (k.rarity !== 'sketch') expect(k.knack).toBeDefined();
      if (k.pairId) expect(KEEPSAKE_BY_ID[k.pairId].pairId).toBe(k.id);
    }
  });

  it('companions enter the pool when met; Dilly\'s pair after Chapter 11', () => {
    const s = newGame();
    s.chapter = 1;
    expect(new Set(poolKeepsakes(s).map((k) => k.companion))).toEqual(new Set(['dilly']));
    s.chapter = 2;
    expect(new Set(poolKeepsakes(s).map((k) => k.companion))).toEqual(new Set(['dilly', 'juniper', 'ansel']));
    s.chapter = 3;
    expect(poolKeepsakes(s).some((k) => k.companion === 'theo')).toBe(true);
    expect(poolKeepsakes(s).some((k) => k.id === 'dear-margot')).toBe(false);
    s.chapter = 11;
    expect(poolKeepsakes(s).some((k) => k.id === 'dear-margot')).toBe(true);
    expect(poolKeepsakes(s)).toHaveLength(26);
  });
});

describe('keepsake stats', () => {
  it('base by rarity and lean (Growth-lean ×1.5 / ×0.5, Charm-lean the reverse)', () => {
    const R = BALANCE.keepsakes.rarity;
    const g = keepsakeStats(KEEPSAKE_BY_ID['return-post'], 1, 0); // Gilded, Growth-lean
    expect(g.growth).toBeCloseTo(R.gilded.growth * 1.5);
    expect(g.charm).toBeCloseTo(R.gilded.charm * 0.5);
    const c = keepsakeStats(KEEPSAKE_BY_ID['gloves-on'], 1, 0); // Sketch, Charm-lean
    expect(c.growth).toBeCloseTo(R.sketch.growth * 0.5);
    expect(c.charm).toBeCloseTo(R.sketch.charm * 1.5);
    const b = keepsakeStats(KEEPSAKE_BY_ID['211-stairs'], 1, 0); // Watercolor, Balanced
    expect(b.growth).toBeCloseTo(R.watercolor.growth);
    expect(b.charm).toBeCloseTo(R.watercolor.charm);
    const p = keepsakeStats(KEEPSAKE_BY_ID['free-to-a-good-grower'], 1, 0); // Postmarked, Growth-lean
    expect(p.growth).toBeCloseTo(R.postmarked.growth * 1.5);
    expect(p.charm).toBeCloseTo(R.postmarked.charm * 0.5);
    // Spec ordering holds: rarer means stronger Growth.
    expect(R.sketch.growth < R.watercolor.growth && R.watercolor.growth < R.gilded.growth).toBe(true);
  });

  it('+10% of base per level, +15% per bloom star', () => {
    expect(statMultiplier(1, 0)).toBe(1);
    expect(statMultiplier(11, 0)).toBeCloseTo(2);
    expect(statMultiplier(1, 5)).toBeCloseTo(1.75);
    const base = BALANCE.keepsakes.rarity.sketch.charm * 1.5;
    expect(keepsakeStats(KEEPSAKE_BY_ID['gloves-on'], 6, 2).charm).toBeCloseTo(base * (1 + 0.5 + 0.3));
  });

  it('level cost = ceil(5 × 1.22^(level − 1)), with Pressing Paper −15%', () => {
    const s = newGame();
    expect([1, 2, 3, 4, 5].map((l) => levelCost(s, l))).toEqual([5, 7, 8, 10, 12]);
    s.almanac['pressing-paper'] = 1;
    expect(levelCost(s, 1)).toBe(Math.ceil(5 * 0.85));
  });

  it('levels up to the rarity cap', () => {
    const s = newGame();
    own(s, ['gloves-on'], 19);
    s.petals = 1e6;
    expect(levelUp(s, 'gloves-on')).toBe(true);
    expect(s.keepsakes['gloves-on'].level).toBe(20);
    expect(levelUp(s, 'gloves-on')).toBe(false);
  });

  it('duplicates add bloom stars up to 5, then become 40 Petals + 15 Stamps', () => {
    const s = newGame();
    expect(grantKeepsake(s, 'rows').kind).toBe('new');
    for (let i = 1; i <= 5; i++) expect(grantKeepsake(s, 'rows')).toMatchObject({ kind: 'star', stars: i });
    expect(grantKeepsake(s, 'rows')).toMatchObject({ kind: 'overflow', petals: 40, stamps: 15 });
    expect(s.petals).toBe(40);
    expect(s.stamps).toBe(15);
    expect(uniqueOwned(s)).toBe(1);
  });
});

describe('pull rates and pity', () => {
  it('78 / 19 / 3, soft pity from the 40th envelope (+6% each), hard pity at 50', () => {
    expect(currentRates({ pity: 0 })).toEqual({ gilded: 0.03, watercolor: 0.19, sketch: expect.closeTo(0.78) });
    expect(gildedChance(38)).toBeCloseTo(0.03); // 39th envelope
    expect(gildedChance(39)).toBeCloseTo(0.09); // 40th
    expect(gildedChance(40)).toBeCloseTo(0.15); // 41st
    expect(gildedChance(48)).toBeCloseTo(0.63); // 49th
    expect(gildedChance(49)).toBe(1); // 50th
  });

  it('never goes 50 envelopes without a Gilded', () => {
    const s = newGame(42);
    s.chapter = 11;
    let since = 0;
    let worst = 0;
    for (let i = 0; i < 3000; i++) {
      const r = openEnvelope(s)!;
      since = r.rarity === 'gilded' ? 0 : since + 1;
      worst = Math.max(worst, since);
    }
    expect(worst).toBeLessThan(50);
  });

  it('roughly matches the base rates over many pulls', () => {
    const s = newGame(7);
    s.chapter = 11;
    const n = 20000;
    const c = { sketch: 0, watercolor: 0, gilded: 0, postmarked: 0 };
    for (let i = 0; i < n; i++) c[openEnvelope(s)!.rarity]++;
    expect(c.watercolor / n).toBeGreaterThan(0.17);
    expect(c.watercolor / n).toBeLessThan(0.21);
    // Pity lifts the effective Gilded rate a little above 3%.
    expect(c.gilded / n).toBeGreaterThan(0.03);
    expect(c.gilded / n).toBeLessThan(0.05);
  });

  it('a bundle of 10 always has a Watercolor or better', () => {
    for (let seed = 1; seed < 200; seed++) {
      const s = newGame(seed);
      s.chapter = 3;
      s.stamps = 1000;
      const rs = buyEnvelopes(s, 10);
      expect(rs).toHaveLength(10);
      expect(rs.some((r) => r.rarity !== 'sketch')).toBe(true);
      expect(s.envelopesOpened).toBe(10);
    }
  });

  it('costs 100 per envelope and 1,000 per bundle', () => {
    const s = newGame();
    s.chapter = 2;
    s.stamps = 150;
    expect(buyEnvelopes(s, 10)).toEqual([]);
    expect(buyEnvelopes(s, 1)).toHaveLength(1);
    expect(s.envelopesOpened).toBe(1);
  });

  it('story keepsakes never come out of envelopes', () => {
    const s = newGame(3);
    s.chapter = 12;
    for (let i = 0; i < 2000; i++) {
      const r = openEnvelope(s)!;
      expect(KEEPSAKE_BY_ID[r.id].source.kind).toBe('pull');
    }
  });
});

describe('featured companion and pair weighting', () => {
  it('rotates each season among companions with Gilded in the pool', () => {
    const s = newGame();
    s.chapter = 3;
    const seen = new Set<string>();
    for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
      s.season = season;
      seen.add(featuredCompanion(s)!);
    }
    expect(seen).toEqual(new Set(['juniper', 'theo', 'ansel']));
  });

  it("doubles the featured companion's Gilded and the missing half of an owned pair", () => {
    const s = newGame();
    s.chapter = 3;
    const note = KEEPSAKE_BY_ID['a-note-under-the-door'];
    const reply = KEEPSAKE_BY_ID['return-post'];
    expect(pullWeight(s, reply, null)).toBe(1);
    expect(pullWeight(s, reply, 'juniper')).toBe(2);
    own(s, [note.id]);
    expect(pullWeight(s, reply, 'juniper')).toBe(4);
    expect(pullWeight(s, note, 'juniper')).toBe(2);
  });
});

describe('special orders', () => {
  it('every N envelopes (balance.post.specialOrderEvery) earns a slip for any unowned pool Gilded', () => {
    const s = newGame(5);
    s.chapter = 3;
    const every = BALANCE.post.specialOrderEvery;
    openMany(s, every - 1, false);
    expect(s.specialOrderSlips).toBe(0);
    openMany(s, 1, false);
    expect(s.specialOrderSlips).toBe(1);
    const opts = specialOrderOptions(s);
    expect(opts.every((k) => k.rarity === 'gilded' && !s.keepsakes[k.id])).toBe(true);
    expect(opts.some((k) => k.id === 'dear-margot')).toBe(false);
    const pick = opts[0];
    expect(useSpecialOrder(s, pick.id)?.grant.kind).toBe('new');
    expect(s.specialOrderSlips).toBe(0);
    expect(useSpecialOrder(s, opts[1]?.id ?? pick.id)).toBeNull();
  });
});

describe('gifts and the Daily Post', () => {
  it('opens gift bundles with the guarantee', () => {
    const s = newGame(9);
    s.chapter = 2;
    s.giftBundles = 1;
    s.freeEnvelopes = 2;
    const rs = openGifts(s);
    expect(rs).toHaveLength(12);
    expect(rs.slice(0, 10).some((r) => r.rarity !== 'sketch')).toBe(true);
    expect(s.giftBundles).toBe(0);
    expect(s.freeEnvelopes).toBe(0);
  });

  it('once per real day, no streaks', () => {
    const s = newGame();
    s.chapter = 1;
    expect(dailyPostAvailable(s, '2026-11-28')).toBe(true);
    const a = claimDailyPost(s, '2026-11-28')!;
    expect(a.stamps).toBe(100);
    expect(a.news.length).toBeGreaterThan(10);
    expect(claimDailyPost(s, '2026-11-28')).toBeNull();
    // Skipping days loses nothing; the next day pays the same.
    expect(claimDailyPost(s, '2026-12-05')!.stamps).toBe(100);
  });
});
