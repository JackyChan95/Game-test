import { ALMANAC } from '../content/almanac';
import { BALANCE } from '../content/balance';
import { PLANTS } from '../content/plants';
import { almanacStatus } from './almanac';
import {
  bulkCost,
  buyPlant,
  buyUpgrade,
  derive,
  milestoneCount,
  milestoneMult,
  nextMilestone,
  plantCost,
  priceIndex,
  tend,
  tendGain,
  upgradeStatus,
  visibleUpgrades,
  type Derived,
} from './economy';
import { almanacPointless, buyAlmanacAction, enterEventAction, levelUpAction, offeringAction, tick, visitAction, winterRestAction } from './game';
import { activeStruggle, canVisit } from './hearts';
import { completeStage, restorationsOpen, stageStatus } from './restorations';
import { RESTORATIONS } from '../content/restorations';
import { canLevelUp, levelCost } from './keepsakes';
import { lampRoseCharm, offeringStatus } from './lampRose';
import { canEnter, projection } from './league';
import { buyEnvelopes, canBuy, claimDailyPost, openGifts, specialOrderOptions, useSpecialOrder } from './post';
import { nextRandom } from './rng';
import { finishScene } from './scenesQueue';
import { eventFor, plantAvailable } from './seasons';
import { evaluateSill } from './sill';
import { KEEPSAKES } from '../content/keepsakes';
import type { GameState, HeartId, Hue, SeasonId, SillSlots } from './types';
import { canWinterRest, seedsRaw } from './winter';
import { setSill } from './windowsill';

// A headless player for the balance sim and the debug screen. It buys
// whatever pays back fastest (counting the wait to afford it), tends twice a
// second, opens envelopes in tens, levels its best keepsakes, rearranges its
// sill for each event's hue, enters an event once five more minutes of waiting
// wouldn't gain a place, and Winter-Rests when Seeds per minute peaks.

export interface BotConfig {
  stepMs: number;
  tendsPerSec: number;
  lookaheadMin: number;
  lookaheadStepMs: number;
  checkEveryMs: number;
  maxWaitMs: number;
  /** Claim one Daily Post at the start of each Year (one play session per Year). */
  dailyPostPerYear: boolean;
  /** Spend Stamps on envelopes (off proves the story never needs a pull). */
  buyEnvelopes: boolean;
  /** Stop buying to save for a Lamp Rose offering when it's this many seconds of income away. */
  offeringSaveSec: number;
  /** A town offering is saved for only when it's this close (seconds of Glow): a player keeps growing meanwhile. */
  townSaveSec: number;
  /** Visit a struggling friend as soon as the Petals allow (otherwise wait for the season to end). */
  visitStruggles: boolean;
  /** Commit to one person: keep as many of their keepsakes on the growing sill as it holds (events still pick freely). Null picks freely. */
  route: HeartId | null;
}

export const DEFAULT_BOT: BotConfig = {
  stepMs: 1000,
  tendsPerSec: 2,
  lookaheadMin: 5,
  lookaheadStepMs: 5000,
  checkEveryMs: 60_000,
  maxWaitMs: 30 * 60_000,
  dailyPostPerYear: true,
  buyEnvelopes: true,
  offeringSaveSec: 600,
  townSaveSec: 120,
  visitStruggles: true,
  route: null,
};

export interface EventLog {
  year: number;
  season: SeasonId;
  place: number;
  pebbles: number;
  juniper: number;
  minute: number;
}

export interface YearLog {
  year: number;
  /** Minutes since the Year began when each season's event was entered. */
  enterMinute: Partial<Record<SeasonId, number>>;
  events: EventLog[];
  restMinute: number | null;
  seeds: number;
  uniqueAtEnd: number;
  /** The most of any one plant when the Year ended (before Winter Rest). */
  bestPlantAtEnd: number;
  sillLevel: number;
  paidEnvelopes: number;
  giftEnvelopes: number;
  stamps: number;
  petals: number;
  lampStages: { stage: number; season: SeasonId; minute: number }[];
  chapters: number[];
}

interface Memory {
  growthSill: SillSlots | null;
  growthKey: string;
  lastOptimize: number;
  eventSill: SillSlots | null;
  eventKey: string;
  waitingSince: number | null;
  lastCheck: number;
  bestSeedRate: number;
  restCheck: number;
}

export function newMemory(): Memory {
  return {
    growthSill: null,
    growthKey: '',
    lastOptimize: -Infinity,
    eventSill: null,
    eventKey: '',
    waitingSince: null,
    lastCheck: -Infinity,
    bestSeedRate: 0,
    restCheck: 0,
  };
}

export function cloneState(s: GameState): GameState {
  const sc = (globalThis as { structuredClone?: <T>(x: T) => T }).structuredClone;
  return sc ? sc(s) : (JSON.parse(JSON.stringify(s)) as GameState);
}

// ---------------------------------------------------------------- the sill

/** Plant output before sill knacks and global multipliers, for weighting plantMult knacks. */
function baseShares(s: GameState): Map<string, number> {
  const out = new Map<string, number>();
  let care: Record<string, number> = {};
  for (const id of Object.keys(s.upgrades)) {
    const m = /^care-(.+)-\d+$/.exec(id);
    if (m) care = { ...care, [m[1]]: (care[m[1]] ?? 1) * BALANCE.upgrades.care.mult };
  }
  for (const p of PLANTS) {
    const o = s.plants[p.id] ?? 0;
    if (o > 0) out.set(p.id, p.rate * o * milestoneMult(o) * (care[p.id] ?? 1));
  }
  return out;
}

function growthFactor(s: GameState, sill: SillSlots, shares: Map<string, number>, total: number): number {
  const ev = evaluateSill({ ...s, sill });
  let w = 0;
  for (const [pid, v] of shares) w += v * (ev.knacks.plantMult[pid] ?? 1);
  const plantPart = total > 0 ? w / total : 1;
  // Small tie-breakers so the bot also values Petals and tending.
  return (1 + ev.growth) * plantPart * (1 + ev.knacks.petalPct * 0.02 + ev.knacks.tendPct * 0.02);
}

/**
 * Greedy fill then local search (swaps and replacements). Target 'growth'
 * maximises Glow/s; a hue maximises Pebbles at an event of that hue.
 */
/** A route's keepsakes for the sill: that person's best, as many as make their highest Bond that fits. */
export function routeKeep(s: GameState, route: HeartId | null): string[] {
  if (!route) return [];
  const mine = KEEPSAKES.filter((k) => k.companion === route && s.keepsakes[k.id]).sort(
    (a, b) => s.keepsakes[b.id].level - s.keepsakes[a.id].level || s.keepsakes[b.id].stars - s.keepsakes[a.id].stars,
  );
  const room = Math.min(s.sillOpen, mine.length);
  const n = [...BALANCE.sill.bonds.tiers].reverse().find((t) => t <= room) ?? 0;
  return mine.slice(0, n).map((k) => k.id);
}

export function optimizeSill(s: GameState, target: 'growth' | Hue, keep: string[] = []): SillSlots {
  const owned = Object.keys(s.keepsakes);
  const slots = s.sillOpen;
  const fixed = Math.min(keep.length, slots);
  const shares = baseShares(s);
  let total = 0;
  for (const v of shares.values()) total += v;
  const d = derive(s);
  const currentFactor = growthFactor(s, s.sill, shares, total);
  const gpsNoSill = d.glowPerSec / Math.max(1e-9, currentFactor);
  const lamp = lampRoseCharm(s);
  const SB = BALANCE.sill.bonds;

  const score = (sill: SillSlots): number => {
    if (target === 'growth') return growthFactor(s, sill, shares, total);
    const ev = evaluateSill({ ...s, sill }, target);
    let w = 0;
    for (const [pid, v] of shares) w += v * (ev.knacks.plantMult[pid] ?? 1);
    const gps = gpsNoSill * (1 + ev.growth) * (total > 0 ? w / total : 1);
    const bonus = ev.bondBonus.pebbles + ev.knacks.eventPebblesPct[target];
    const bloom = s.lampRose >= 3 ? BALANCE.lampRose.fullBloomCharmMult : 1;
    return Math.log10(1 + gps) * (1 + ((ev.charm + lamp) * bloom) / BALANCE.pebbles.charmDivisor) * (1 + bonus);
  };

  let sill: SillSlots = Array.from({ length: BALANCE.sill.slots }, (_, i) => (i < fixed ? keep[i] : null));
  for (let k = fixed; k < Math.min(slots, owned.length); k++) {
    let best: SillSlots | null = null;
    let bestScore = -Infinity;
    for (const id of owned) {
      if (sill.includes(id)) continue;
      const trial = sill.slice();
      trial[k] = id;
      const sc = score(trial);
      if (sc > bestScore) {
        bestScore = sc;
        best = trial;
      }
    }
    if (best) sill = best;
  }
  let cur = score(sill);
  for (let pass = 0; pass < 2; pass++) {
    let improved = false;
    for (let i = fixed; i < slots; i++) {
      for (const id of owned) {
        if (sill.includes(id)) continue;
        const trial = sill.slice();
        trial[i] = id;
        const sc = score(trial);
        if (sc > cur + 1e-12) {
          sill = trial;
          cur = sc;
          improved = true;
        }
      }
      for (let j = i + 1; j < slots; j++) {
        const trial = sill.slice();
        [trial[i], trial[j]] = [trial[j], trial[i]];
        const sc = score(trial);
        if (sc > cur + 1e-12) {
          sill = trial;
          cur = sc;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }
  return sill;
}

function collectionKey(s: GameState): string {
  return `${Object.keys(s.keepsakes).length}|${s.sillOpen}|${s.season}`;
}

function maybeOptimizeGrowth(s: GameState, mem: Memory, cfg: BotConfig): void {
  const key = collectionKey(s);
  if (key !== mem.growthKey || s.stats.playMs - mem.lastOptimize > 5 * 60_000) {
    mem.growthKey = key;
    mem.lastOptimize = s.stats.playMs;
    mem.growthSill = optimizeSill(s, 'growth', routeKeep(s, cfg.route));
    setSill(s, mem.growthSill);
  }
}

// --------------------------------------------------------------- spending

function levelBest(s: GameState, mem: Memory): void {
  const pool = new Set<string>([...(mem.growthSill ?? []), ...(mem.eventSill ?? [])].filter((x): x is string => !!x));
  for (let guard = 0; guard < 400; guard++) {
    let pick: string | null = null;
    let cheapest = Infinity;
    for (const id of pool) {
      if (!canLevelUp(s, id)) continue;
      const c = levelCost(s, s.keepsakes[id].level);
      if (c < cheapest) {
        cheapest = c;
        pick = id;
      }
    }
    if (!pick) return;
    levelUpAction(s, pick);
  }
}

const ALMANAC_ORDER = [
  'deep-roots',
  'extra-satchel',
  'pressing-paper',
  'dillys-favor',
  'flower-press',
  'warm-memories',
  'patient-roots',
  'every-window-lit',
  'early-thaw',
  'mossy-start',
  'rain-gauge',
  'fog-blanket',
  'night-shift',
];

/** The Coast branch, once everything else is learned: Pebbles first, then Glow, overwintering and level caps in turn. */
const COAST_ORDER = ['lantern-craft', 'heirloom-strains', 'cold-frames', 'lantern-craft', 'pressed-deeper'];

function buyAlmanacGreedy(s: GameState): void {
  if (!s.features.almanac) return;
  for (let guard = 0; guard < 200; guard++) {
    let bought = false;
    for (const id of ALMANAC_ORDER) {
      if (!ALMANAC.some((n) => n.id === id)) continue;
      if (almanacStatus(s, id).status === 'available' && buyAlmanacAction(s, id)) {
        bought = true;
        break;
      }
    }
    if (!bought && ALMANAC_ORDER.every((id) => almanacStatus(s, id).status === 'owned')) {
      // Cycle through the Coast nodes, buying the next one in turn whenever it's affordable
      // (skipping any that are finished, like Cold Frames once everything overwinters).
      const total = COAST_ORDER.reduce((n, id) => n + (s.almanac[id] ?? 0), 0);
      for (let k = 0; k < COAST_ORDER.length; k++) {
        const id = COAST_ORDER[(total + k) % COAST_ORDER.length];
        const st = almanacStatus(s, id);
        if (st.status === 'owned' || almanacPointless(s, id)) continue;
        if (st.status === 'available' && buyAlmanacAction(s, id)) bought = true;
        break;
      }
    }
    if (!bought) return;
  }
}

function chooseSpecialOrder(s: GameState): string | null {
  const opts = specialOrderOptions(s);
  if (!opts.length) return null;
  const pairing = opts.find((k) => k.pairId && s.keepsakes[k.pairId]);
  return (pairing ?? opts.find((k) => k.lean === 'charm') ?? opts[0]).id;
}

/**
 * Buy whatever pays back fastest, counting the wait to afford it. A plant is
 * weighed both one at a time and as a run up to its next milestone, since a
 * milestone's lift to all Glow is what keeps early plants worth growing.
 */
export function buyGreedy(s: GameState, cfg: BotConfig = DEFAULT_BOT): number {
  let bought = 0;
  let d: Derived = derive(s);
  const step = BALANCE.plants.milestoneAllGlow;
  for (let guard = 0; guard < 4000; guard++) {
    const tg = tendGain(d);
    const taps = cfg.tendsPerSec + d.bonuses.autoTendPerSec;
    const tendShare = BALANCE.tending.pctOfRate * d.bonuses.tendMult * taps;
    const effRate = Math.max(1e-9, d.glowPerSec + taps * tg);
    // Adding x to the all-Glow lift scales everything by (tended + x) / tended.
    const lifted = (x: number, extra: number) => ((d.glowPerSec + extra) * x) / d.bonuses.parts.tended;
    let bestScore = Infinity;
    let best: { kind: 'plant' | 'upgrade'; id: string; cost: number; first: number } | null = null;
    for (const p of PLANTS) {
      if (!plantAvailable(p, s)) continue;
      const o = s.plants[p.id] ?? 0;
      const pi = priceIndex(s, p.id);
      const unit = p.rate * (d.bonuses.plantMult[p.id] ?? 1) * d.bonuses.globalMult;
      const first = plantCost(p, pi);
      const next = nextMilestone(o);
      for (const t of next && next > o + 1 ? [o + 1, next] : [o + 1]) {
        const own = unit * (t * milestoneMult(t) - o * milestoneMult(o));
        const delta = (own + lifted(step * (milestoneCount(t) - milestoneCount(o)), own)) * (1 + tendShare);
        if (delta <= 0) continue;
        const cost = t === o + 1 ? first : bulkCost(p, pi, t - o);
        const sc = Math.max(0, (cost - s.glow) / effRate) + cost / delta;
        if (sc < bestScore) {
          bestScore = sc;
          best = { kind: 'plant', id: p.id, cost, first };
        }
      }
    }
    for (const u of visibleUpgrades(s)) {
      const st = upgradeStatus(s, u);
      if (st !== 'available' && st !== 'poor') continue;
      let delta = 0;
      const e = u.effect;
      if (e.kind === 'globalMult') delta = d.glowPerSec * (e.x - 1) * (1 + tendShare);
      else if (e.kind === 'plantMult') {
        const own = (d.plantRates[e.plantId] ?? 0) * (e.x - 1);
        delta = (own + lifted(e.allGlow ?? 0, own)) * (1 + tendShare);
      } else if (e.kind === 'tendMult') delta = taps * tg * (e.x - 1);
      else if (e.kind === 'autoTend') delta = e.perSec * tg;
      if (delta <= 0) continue;
      const sc = Math.max(0, (u.cost - s.glow) / effRate) + u.cost / delta;
      if (sc < bestScore) {
        bestScore = sc;
        best = { kind: 'upgrade', id: u.id, cost: u.cost, first: u.cost };
      }
    }
    // A run toward a milestone is bought a plant at a time, as soon as the next one is affordable.
    if (!best || best.first > s.glow) break;
    if (best.kind === 'plant') {
      const p = PLANTS.find((x) => x.id === best!.id)!;
      const before = s.plants[p.id] ?? 0;
      buyPlant(s, best.id, 1);
      bought++;
      const o = s.plants[p.id];
      if (milestoneCount(o) !== milestoneCount(before)) {
        d = derive(s);
        continue;
      }
      // Cheap incremental update: only this plant's output changed.
      const r = p.rate * o * milestoneMult(o) * (d.bonuses.plantMult[p.id] ?? 1) * d.bonuses.globalMult;
      d = { ...d, plantRates: { ...d.plantRates, [p.id]: r }, glowPerSec: d.glowPerSec - (d.plantRates[p.id] ?? 0) + r };
    } else {
      buyUpgrade(s, best.id);
      bought++;
      d = derive(s);
    }
  }
  return bought;
}

// ------------------------------------------------------------------ events

function lookaheadPlace(s: GameState, cfg: BotConfig, hue: Hue): number {
  const c = cloneState(s);
  if (c.pendingScenes.length) c.pendingScenes = [];
  const steps = Math.round((cfg.lookaheadMin * 60_000) / cfg.lookaheadStepMs);
  for (let i = 0; i < steps; i++) {
    buyGreedy(c, cfg);
    const d = derive(c);
    const taps = Math.round(cfg.tendsPerSec * (cfg.lookaheadStepMs / 1000));
    for (let t = 0; t < taps; t++) tend(c, nextRandom(c), d, true);
    // Credit the step in one-second ticks so goals and chapters behave.
    for (let ms = 0; ms < cfg.lookaheadStepMs; ms += 1000) tick(c, 1000);
  }
  setSill(c, optimizeSill(c, hue));
  return projection(c).place;
}

function maybeEnter(s: GameState, mem: Memory, cfg: BotConfig, log: YearLog): void {
  const now = s.stats.playMs;
  if (mem.waitingSince === null) mem.waitingSince = now;
  const waited = now - mem.waitingSince;
  if (now - mem.lastCheck < cfg.checkEveryMs && waited < cfg.maxWaitMs) return;
  mem.lastCheck = now;
  const ev = eventFor(s.season);
  const key = `${collectionKey(s)}|${ev.hue}|${Math.floor(now / 300_000)}`;
  if (key !== mem.eventKey || !mem.eventSill) {
    mem.eventKey = key;
    mem.eventSill = optimizeSill(s, ev.hue);
  }
  const growth = s.sill.slice();
  setSill(s, mem.eventSill);
  const now1 = projection(s);
  let enter = waited >= cfg.maxWaitMs || now1.place === 1;
  if (!enter) {
    setSill(s, growth);
    const later = lookaheadPlace(s, cfg, ev.hue);
    setSill(s, mem.eventSill);
    enter = later >= now1.place;
  }
  if (!enter) {
    setSill(s, growth);
    return;
  }
  const r = enterEventAction(s);
  if (r) {
    const juniper = r.board.find((e) => e.id === 'juniper')?.pebbles ?? 0;
    log.events.push({ year: r.year, season: r.season, place: r.place, pebbles: r.pebbles, juniper, minute: s.yearPlayMs / 60_000 });
    log.enterMinute[r.season] = s.yearPlayMs / 60_000;
  }
  mem.waitingSince = null;
  mem.lastCheck = -Infinity;
  mem.growthKey = '';
}

// -------------------------------------------------------------------- loop

/** A town stage with everything but its offering, and the offering within reach. */
function townOfferingWaiting(s: GameState, window: number): boolean {
  if (!restorationsOpen(s)) return false;
  for (const r of RESTORATIONS) {
    const st = stageStatus(s, r.id);
    if (st.finished || st.ready || st.cost <= 0) continue;
    if (st.needs.every((n) => n.met || n.req.kind === 'offering') && st.cost - s.glow <= window) return true;
  }
  return false;
}

export function botStep(s: GameState, mem: Memory, cfg: BotConfig, log: YearLog): void {
  if (s.pendingScenes.length) for (const p of [...s.pendingScenes]) finishScene(s, p.sceneId);

  if (s.giftBundles > 0 || s.freeEnvelopes > 0) {
    log.giftEnvelopes += s.giftBundles * BALANCE.post.bundleSize + s.freeEnvelopes;
    openGifts(s);
  }
  while (cfg.buyEnvelopes && s.stamps >= BALANCE.post.bundleCost && canBuy(s, 10)) {
    buyEnvelopes(s, 10);
    log.paidEnvelopes += 10;
  }
  while (s.specialOrderSlips > 0) {
    const pick = chooseSpecialOrder(s);
    if (!pick || !useSpecialOrder(s, pick)) break;
  }
  buyAlmanacGreedy(s);
  const troubled = activeStruggle(s);
  if (troubled && cfg.visitStruggles && canVisit(s, troubled)) visitAction(s, troubled);
  maybeOptimizeGrowth(s, mem, cfg);
  levelBest(s, mem);
  const before = s.lampRose;
  if (offeringStatus(s).ready && offeringAction(s) && s.lampRose > before) {
    log.lampStages.push({ stage: s.lampRose, season: s.season, minute: s.yearPlayMs / 60_000 });
    mem.growthKey = '';
  }
  // Around Wickhaven: finish any restoration stage that's ready, as a player would.
  if (restorationsOpen(s)) for (const r of RESTORATIONS) if (stageStatus(s, r.id).ready) completeStage(s, r.id);
  // Save up for a Lamp Rose offering, or a town stage, that's only waiting on
  // Glow (as a player would), unless it's far out of reach.
  const st = offeringStatus(s);
  const gps = derive(s).glowPerSec;
  const saving =
    (st.trackOpen && st.timeOk && st.keepsakesOk && !st.affordable && st.cost - s.glow <= gps * cfg.offeringSaveSec) ||
    townOfferingWaiting(s, gps * cfg.townSaveSec);
  if (!saving) buyGreedy(s, cfg);

  const d = derive(s);
  const taps = Math.round(cfg.tendsPerSec * (cfg.stepMs / 1000));
  for (let i = 0; i < taps; i++) tend(s, nextRandom(s), d, true);
  for (let ms = 0; ms < cfg.stepMs; ms += 1000) tick(s, Math.min(1000, cfg.stepMs - ms));

  if (canEnter(s)) maybeEnter(s, mem, cfg, log);
}

export function emptyLog(year: number): YearLog {
  return {
    year,
    enterMinute: {},
    events: [],
    restMinute: null,
    seeds: 0,
    bestPlantAtEnd: 0,
    uniqueAtEnd: 0,
    sillLevel: 0,
    paidEnvelopes: 0,
    giftEnvelopes: 0,
    stamps: 0,
    petals: 0,
    lampStages: [],
    chapters: [],
  };
}

function avgSillLevel(s: GameState, sill: SillSlots | null): number {
  const ids = (sill ?? s.sill).filter((x): x is string => !!x && !!s.keepsakes[x]);
  if (!ids.length) return 0;
  return ids.reduce((a, id) => a + s.keepsakes[id].level, 0) / ids.length;
}

/**
 * Play one Year: from wherever the state is until the glasshouse is put to bed
 * (or Chapter 12 plays, or the time limit). Returns the Year's log.
 */
export function runBotYear(s: GameState, cfg: BotConfig = DEFAULT_BOT, maxMinutes = 240, mem: Memory = newMemory()): YearLog {
  const log = emptyLog(s.year);
  const stamps0 = s.stats.stampsEarned;
  const petals0 = s.stats.petalsEarned;
  const chapter0 = s.chapter;
  const year = s.year;
  if (cfg.dailyPostPerYear) claimDailyPost(s, `sim-year-${s.year}`);
  const limit = s.yearPlayMs + maxMinutes * 60_000;
  while (s.year === year && s.yearPlayMs < limit) {
    botStep(s, mem, cfg, log);
    // The story run ends at the Fair where Chapter 12 plays; Endless Years carry on to Winter Rest.
    if (chapter0 < 12 && s.chapter >= 12 && s.fairDone) break;
    if (canWinterRest(s)) {
      if (s.stats.playMs - mem.restCheck >= 30_000) {
        mem.restCheck = s.stats.playMs;
        const rate = seedsRaw(s) / Math.max(1, s.yearPlayMs / 60_000);
        if (rate >= mem.bestSeedRate) mem.bestSeedRate = rate;
        else {
          log.uniqueAtEnd = Object.keys(s.keepsakes).length;
          log.sillLevel = avgSillLevel(s, mem.growthSill);
          log.bestPlantAtEnd = Math.max(0, ...Object.values(s.plants).map((n) => n ?? 0));
          log.restMinute = s.yearPlayMs / 60_000;
          log.seeds = winterRestAction(s);
          mem.bestSeedRate = 0;
          mem.growthKey = '';
          break;
        }
      }
    }
  }
  if (log.restMinute === null) {
    // The run ended at the finale: open what the Year's Stamps still pay for, as a player would.
    while (s.stamps >= BALANCE.post.bundleCost && canBuy(s, 10)) {
      buyEnvelopes(s, 10);
      log.paidEnvelopes += 10;
    }
    log.uniqueAtEnd = Object.keys(s.keepsakes).length;
    log.sillLevel = avgSillLevel(s, mem.growthSill);
  }
  log.stamps = s.stats.stampsEarned - stamps0;
  log.petals = s.stats.petalsEarned - petals0;
  for (let c = chapter0 + 1; c <= s.chapter; c++) log.chapters.push(c);
  return log;
}
