import { BALANCE } from '../content/balance';
import { KEEPSAKE_BY_ID, KEEPSAKES } from '../content/keepsakes';
import { DAILY_POST } from '../content/dailyPost';
import { addStamps } from './currency';
import { pushNotice } from './notices';
import { STR } from '../content/strings';
import { grantFirst } from './firsts';
import { grantKeepsake, inPool, uniqueOwned, type GrantResult } from './keepsakes';
import { nextRandom, weightedIndex } from './rng';
import { seasonIndex } from './seasons';
import type { CompanionId, GameState, Keepsake, Rarity } from './types';

const P = BALANCE.post;

// ------------------------------------------------------------------- rates

/** Gilded chance for the next envelope, given envelopes opened since the last Gilded. */
export function gildedChance(pity: number): number {
  const n = pity + 1;
  if (n >= P.hardPity) return 1;
  if (n >= P.softPityStart) return Math.min(1, P.rates.gilded + P.softPityStep * (n - P.softPityStart + 1));
  return P.rates.gilded;
}

export interface Rates {
  sketch: number;
  watercolor: number;
  gilded: number;
}

/** Rates for the next envelope (shown on screen). Soft pity takes from Sketch. */
export function currentRates(state: Pick<GameState, 'pity'>): Rates {
  const gilded = gildedChance(state.pity);
  const watercolor = Math.min(P.rates.watercolor, 1 - gilded);
  return { gilded, watercolor, sketch: Math.max(0, 1 - gilded - watercolor) };
}

// ---------------------------------------------------------------- featured

const ROTATION: CompanionId[] = ['juniper', 'theo', 'dilly', 'ansel'];

/** One companion is featured each season; their Gilded are twice as likely. */
export function featuredCompanion(state: GameState): CompanionId | null {
  const candidates = ROTATION.filter((c) =>
    KEEPSAKES.some((k) => k.companion === c && k.rarity === 'gilded' && inPool(state, k)),
  );
  if (!candidates.length) return null;
  const n = (state.year - 1) * 4 + seasonIndex(state.season);
  return candidates[n % candidates.length];
}

export function poolOf(state: GameState, rarity: Rarity): Keepsake[] {
  return KEEPSAKES.filter((k) => k.rarity === rarity && inPool(state, k));
}

/** Weight of a keepsake within its rarity: featured ×2 (Gilded), "the reply is on its way" ×2. */
export function pullWeight(state: GameState, k: Keepsake, featured: CompanionId | null): number {
  let w = 1;
  if (k.rarity === 'gilded' && featured === k.companion) w *= P.featuredMult;
  if (k.pairId && state.keepsakes[k.pairId] && !state.keepsakes[k.id]) w *= P.pairMult;
  return w;
}

// ------------------------------------------------------------------ opening

export interface PullResult {
  id: string;
  rarity: Rarity;
  grant: GrantResult;
}

function pickFrom(state: GameState, rarity: Rarity): Keepsake | null {
  const order: Rarity[] = rarity === 'gilded' ? ['gilded', 'watercolor', 'sketch'] : rarity === 'watercolor' ? ['watercolor', 'sketch'] : ['sketch'];
  const featured = featuredCompanion(state);
  for (const r of order) {
    const pool = poolOf(state, r);
    if (!pool.length) continue;
    const i = weightedIndex(state, pool.map((k) => pullWeight(state, k, featured)));
    if (i >= 0) return pool[i];
  }
  return null;
}

/** Open one envelope. With `atLeastWatercolor`, a Sketch roll becomes Watercolor or Gilded. */
export function openEnvelope(state: GameState, atLeastWatercolor = false): PullResult | null {
  const rates = currentRates(state);
  const roll = nextRandom(state);
  let rarity: Rarity = roll < rates.gilded ? 'gilded' : roll < rates.gilded + rates.watercolor ? 'watercolor' : 'sketch';
  if (atLeastWatercolor && rarity === 'sketch') {
    rarity = nextRandom(state) < rates.gilded / (rates.gilded + rates.watercolor) ? 'gilded' : 'watercolor';
  }
  const k = pickFrom(state, rarity);
  if (!k) return null;
  state.envelopesOpened += 1;
  if (k.rarity === 'gilded') state.pity = 0;
  else state.pity += 1;
  if (state.envelopesOpened % P.specialOrderEvery === 0) state.specialOrderSlips += 1;
  const grant = grantKeepsake(state, k.id);
  grantFirst(state, 'first-envelope');
  if (k.rarity === 'watercolor') grantFirst(state, 'first-watercolor');
  if (k.rarity === 'gilded') grantFirst(state, 'first-gilded');
  if (grant.kind === 'star') grantFirst(state, 'first-star');
  checkCollectionFirsts(state);
  return { id: k.id, rarity: k.rarity, grant };
}

/** Open several; a bundle guarantees at least one Watercolor or better. */
export function openMany(state: GameState, count: number, guarantee: boolean): PullResult[] {
  const out: PullResult[] = [];
  for (let i = 0; i < count; i++) {
    const last = i === count - 1;
    const needs = guarantee && last && !out.some((r) => r.rarity !== 'sketch');
    const r = openEnvelope(state, needs);
    if (r) out.push(r);
  }
  return out;
}

export function canBuy(state: GameState, count: 1 | 10): boolean {
  return state.stamps >= (count === 10 ? P.bundleCost : P.envelopeCost) && poolOf(state, 'sketch').length > 0;
}

/** One envelope for 100 Stamps, or a bundle of 10 for 1,000 (Watercolor or better guaranteed). */
export function buyEnvelopes(state: GameState, count: 1 | 10): PullResult[] {
  if (!canBuy(state, count)) return [];
  state.stamps -= count === 10 ? P.bundleCost : P.envelopeCost;
  return openMany(state, count, count === 10);
}

/** Free envelopes (Extra Satchel) and gift bundles (Chapter 2). */
export function openGifts(state: GameState): PullResult[] {
  const out: PullResult[] = [];
  while (state.giftBundles > 0) {
    state.giftBundles -= 1;
    out.push(...openMany(state, P.bundleSize, true));
  }
  if (state.freeEnvelopes > 0) {
    const n = state.freeEnvelopes;
    state.freeEnvelopes = 0;
    out.push(...openMany(state, n, false));
  }
  return out;
}

// ------------------------------------------------------------ special order

/** Pullable Gilded keepsakes in the pool that you don't own yet. */
export function specialOrderOptions(state: GameState): Keepsake[] {
  return poolOf(state, 'gilded').filter((k) => !state.keepsakes[k.id]);
}

export function specialOrderProgress(state: GameState): { opened: number; every: number } {
  return { opened: state.envelopesOpened % P.specialOrderEvery, every: P.specialOrderEvery };
}

export function useSpecialOrder(state: GameState, id: string): PullResult | null {
  if (state.specialOrderSlips <= 0) return null;
  const k = KEEPSAKE_BY_ID[id];
  if (!k || !specialOrderOptions(state).includes(k)) return null;
  state.specialOrderSlips -= 1;
  const grant = grantKeepsake(state, id);
  grantFirst(state, 'first-gilded');
  checkCollectionFirsts(state);
  return { id, rarity: k.rarity, grant };
}

// ------------------------------------------------------------------- daily

/** Local calendar date, YYYY-MM-DD. */
export function localDay(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function dailyPostAvailable(state: GameState, today: string): boolean {
  return state.chapter >= 1 && state.lastDailyPost !== today;
}

/** "Dilly left something at the door." once per day, when the post is waiting. */
export function checkDailyNotice(state: GameState, today: string): void {
  if (!dailyPostAvailable(state, today) || state.flags.dailyNotice === today) return;
  state.flags.dailyNotice = today;
  pushNotice(state, STR.notices.dailyPost);
}

export interface DailyPostLetter {
  stamps: number;
  news: string;
}

/** Once per real day: 100 Stamps and a line of town news. No streaks. */
export function claimDailyPost(state: GameState, today: string): DailyPostLetter | null {
  if (!dailyPostAvailable(state, today)) return null;
  state.lastDailyPost = today;
  const lines = DAILY_POST.news.filter((n) => state.chapter >= (n.minChapter ?? 0));
  const news = lines[state.dailyPostCount % lines.length].text;
  state.dailyPostCount += 1;
  const stamps = addStamps(state, P.dailyStamps);
  grantFirst(state, 'first-daily-post');
  return { stamps, news };
}

export function checkCollectionFirsts(state: GameState): void {
  const n = uniqueOwned(state);
  if (n >= 19) grantFirst(state, 'pressbook-half');
  if (n >= KEEPSAKES.length) grantFirst(state, 'pressbook-full');
}
