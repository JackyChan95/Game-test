// Every tunable number in the game lives here. Tuned with scripts/sim.ts (see README).

import type { Hue, SeasonId } from '../core/types';

export const BALANCE = {
  loop: {
    tickMs: 100,
    /** A single tick never credits more than this much active time. */
    maxTickMs: 1000,
    /** Gaps longer than this (app suspended, tab hidden) count as time away. */
    offlineGapMs: 5_000,
    autosaveMs: 10_000,
    /** Shorter absences don't show the offline note. */
    minAwayForNoteMs: 60_000,
  },

  start: {
    /** Enough for the first Glowmoss straight after Chapter 1. */
    glow: 15,
  },

  plants: {
    costGrowth: 1.15,
    milestones: [25, 50, 100, 150, 200],
    milestoneMult: 2,
    /** Petals for each milestone, × petalYearScale^(Year−1). */
    milestonePetals: [3, 5, 7, 10, 13], // not in the spec; tuned
  },

  tending: {
    flat: 1,
    pctOfRate: 0.05,
    petalChance: 0.018, // spec start: 0.10
  },

  upgrades: {
    panes: { costs: [2e3, 1e5, 5e6, 2.5e8, 1.2e10, 6e11], mult: 1.25 },
    care: { ranks: 4, costFactor: 25, costGrowth: 30, mult: 2, minOwned: 5 },
    wateringCan: { cost: 300, tendMult: 2 },
    rainChain: { cost: 25e3, perSec: 1 },
    rainBarrel: { cost: 2e6, hours: 2 },
  },

  offline: {
    efficiency: 0.6,
    capHours: 8,
    /** Offline efficiency bonuses stack as percentage points up to this. */
    maxEfficiency: 1,
  },

  seasons: {
    /** Glow earned this Year to open each season's event. */
    goals: [600e3, 20e6, 600e6, 16e9] as [number, number, number, number], // spec start: 30K, 1M, 30M, 800M
    perYear: 50,
    /** Goal growth into Year 2, Year 3, …; the last value repeats (Endless). Empty = perYear every Year. */
    perYearList: [200, 60, 10] as number[], // spec start: ×50 every Year (decaying schedule agreed)
  },

  events: {
    /** Wickhaven rivals stop improving after this Year, so a player who misses
     *  the Year 4 win can still catch up (no fail states). Coastal rivals keep growing. */
    rivalPeakYear: 4,
    scale: { spring: 0.3, summer: 0.5, autumn: 0.75, winter: 1 } as Record<SeasonId, number>,
    /** Rivals score ×1.2 at a Show whose hue matches theirs (not at the Fair). */
    rivalHueMatch: 1.2,
    stamps: [600, 450, 350, 300, 250, 200, 175, 150],
    fairMult: 2,
    /** Petals by place, × petalYearScale^(Year−1). Fair pays double. */
    petals: [40, 34, 30, 26, 23, 20, 18, 16], // spec: 'plus Petals' (amounts tuned)
    losersTablePetals: 10,
  },

  /** Petal rewards (events, milestones) grow each Year so the sill keeps levelling. */
  petalYearScale: 3.8, // not in the spec; tuned so levels reach ~6/12/18/25

  pebbles: {
    base: 47.5, // spec start: 100
    /** Pebbles = base × log10(1 + Glow/s) × (1 + Charm / charmDivisor) × bonuses. */
    charmDivisor: 100,
    /** Keepsakes matching the event's hue count ×1.3 toward Charm. */
    hueMatchCharm: 1.3, // spec start: 1.5
  },

  keepsakes: {
    rarity: {
      sketch: { growth: 0.04, charm: 11, maxLevel: 20, stars: 3 }, // spec start: Charm 6
      watercolor: { growth: 0.08, charm: 10, maxLevel: 30, stars: 4 }, // spec start: Charm 12
      gilded: { growth: 0.15, charm: 18, maxLevel: 40, stars: 5 }, // spec start: Charm 22
      postmarked: { growth: 0.2, charm: 10, maxLevel: 40, stars: 0 },
    },
    lean: {
      growth: { growth: 1.5, charm: 0.5 },
      charm: { growth: 0.5, charm: 1.5 },
      balanced: { growth: 1, charm: 1 },
    },
    /** +10% of base stats per level above 1. */
    levelPct: 0.1,
    /** +15% of base stats per bloom star. */
    starPct: 0.15,
    maxStars: 5,
    levelCost: { base: 5, growth: 1.22 },
    /** A duplicate past 5 stars becomes this instead. */
    overflow: { petals: 40, stamps: 15 },
  },

  sill: {
    slots: 6,
    startOpen: 3,
    harmony: { small: { count: 3, growth: 0.1 }, full: { count: 6, growth: 0.3, charm: 30 } },
    wholeDay: { growth: 0.2, charm: 20 },
    bonds: {
      tiers: [2, 4],
      juniper: { pebbles: [0.1, 0.25] },
      theo: { capHours: [2, 4], offlineRate: [0.1, 0.25] },
      dilly: { stamps: [0.1, 0.25] },
      ansel: { petalsAndTending: [0.15, 0.4] },
    },
    correspondence: { growth: 0.2, charm: 20 },
    maxArrangements: 3,
  },

  post: {
    envelopeCost: 100,
    bundleCost: 1000,
    bundleSize: 10,
    rates: { gilded: 0.03, watercolor: 0.19 },
    softPityStart: 40,
    softPityStep: 0.06,
    hardPity: 50,
    featuredMult: 2,
    pairMult: 2,
    specialOrderEvery: 60, // spec start: 80
    dailyStamps: 100,
  },

  winterRest: {
    seedsFactor: 12, // spec start: 25
    /** Seeds = floor(factor × (earned ÷ Winter goal)^exponent). */
    seedsExponent: 0.25, // spec start: ½ (fourth root agreed)
    /** Every Seed ever earned: +2% Glow. */
    seedGlowPct: 0.02,
  },

  almanac: {
    /** Cost of a rank at depth d within its branch: 2^(d−1). */
    costBase: 1,
    costGrowth: 2,
  },

  lampRose: {
    /** Offerings are a fraction of the current season's goal. */
    offeringFloor: 1e6,
    /** At full bloom the Rose doubles your Charm at events (and gives +50% Glow). */
    fullBloomCharmMult: 2,
  },

  endless: {
    coastalGrowth: 1.8,
    /** Placeholder tiers 9+: each tier costs and yields this much more. */
    tierCostRatio: 13,
    tierRateRatio: 8,
  },
};

export type Balance = typeof BALANCE;

export const HUE_ORDER: Hue[] = ['dawn', 'noon', 'dusk', 'night'];
