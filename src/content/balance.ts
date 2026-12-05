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
    /** After the last listed milestone, another every this many (250, 300, …). */
    milestoneEvery: 50,
    milestoneMult: 2,
    /** Every milestone reached, on any plant, also adds this to all Glow (they add up). */
    milestoneAllGlow: 0.1, // not in the spec; added so early plants stay worth growing
    /** Petals for each milestone, × petalYearScale^(Year−1). */
    milestonePetals: [1, 2, 2, 3, 5], // not in the spec; tuned (smaller since milestones also lift all Glow)
  },

  tending: {
    flat: 1,
    pctOfRate: 0.05,
    petalChance: 0.018, // spec start: 0.10
  },

  upgrades: {
    panes: { costs: [2e3, 1e5, 5e6, 2.5e8, 1.2e10, 6e11], mult: 1.5 }, // spec start: ×1.25
    /** Each care rank multiplies its plant by mult and adds allGlow to all Glow. */
    care: { ranks: 4, costFactor: 25, costGrowth: 30, mult: 3, allGlow: 0.02, minOwned: 5 }, // spec start: ×2, no allGlow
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
    /**
     * Glow to earn within each season to open its event, counted from the
     * season's start. One row per Year: spring, summer, autumn, winter. Tuned
     * with the sim so seasons last about the same time.
     * Spec start: 30K, 1M, 30M, 800M Glow this Year, ×50 every Year.
     */
    goals: [
      [3.3e8, 5.4e11, 1.5e13, 2.55e14], // Year 1 (raised with Bonds: a Bond brings its plant in early)
      [6.5e11, 4.86e14, 3.72e15, 1.21e16], // Year 2 (raised again with Year conditions)
      [1.56e15, 2.28e16, 3.66e16, 5.76e16], // Year 3
      [2.86e16, 1.19e17, 1.47e17, 1.86e17], // Year 4
    ] as [number, number, number, number][],
    /** Past the last row, goals hold at it until the story is finished (no fail states). */
    /** The first Endless Year, when the Endless plants arrive. */
    endlessGoals: [3.9e19, 9.8e19, 1.1e20, 1.22e20] as [number, number, number, number],
    /** Each later Endless Year, every goal grows this much. */
    endlessGrowth: 1.3,
    /** …and this much more for each of Act IV's coastal plants you've been given (they arrive with these chapters). */
    coastPlantGoal: 8,
    coastPlantChapters: [14, 15, 16],
  },

  events: {
    /** Wickhaven rivals stop improving after this Year, so a player who misses
     *  the Year 4 win can still catch up (no fail states). Coastal rivals keep growing. */
    rivalPeakYear: 4,
    /** The Coastal League (Endless) grows ×1.15 a Year until this one… */
    coastalPeakYear: 8,
    /** …and after it only this much a Year: slower than Lantern Craft and levels can carry you. */
    coastalLateGrowth: 1.03,
    scale: { spring: 0.3, summer: 0.5, autumn: 0.75, winter: 1 } as Record<SeasonId, number>,
    /** Rivals score ×1.2 at a Show whose hue matches theirs (not at the Fair). */
    rivalHueMatch: 1.2,
    stamps: [600, 450, 350, 300, 250, 200, 175, 150],
    fairMult: 2,
    /** Petals by place, × petalYearScale^(Year−1). Fair pays double. */
    petals: [40, 34, 30, 26, 23, 20, 18, 16], // spec: 'plus Petals' (amounts tuned)
    losersTablePetals: 10,
  },

  /**
   * Endless: with the Lamp lit, Winter Rest no longer clears the glasshouse.
   * This share of every plant overwinters to start; town projects and Cold
   * Frames (Almanac) add to it, up to all of it.
   */
  /**
   * Endless: what Winter Rest keeps. A share of every plant overwinters:
   * basePct to start, perYearPct more for every Year it has (so nobody is
   * left behind for good), and more from town projects and Cold Frames. Of
   * what came through, up to establishedPerYear × (Years overwintering so far)
   * of each plant are established, and established plants don't raise prices,
   * so the garden can keep growing past where prices used to stop it. Goals
   * rise by goalLevel over the first goalRampYears (a garden that no longer
   * starts from nothing gets through a Year much faster), then grow by
   * goalGrowth more each Year, easing by goalEase a Year from goalEaseFrom
   * on, as the rest of the glasshouse's growth slows. Tuned with the Endless sim.
   */
  overwinter: {
    basePct: 20,
    perYearPct: 5,
    establishedPerYear: 25,
    goalLevel: 4.3,
    goalRampYears: 2,
    goalGrowth: 1.66,
    goalEase: 0.92,
    goalEaseFrom: 5,
  },

  /** Year conditions: a boon and a challenge each Year from fromYear, and a harsh challenge from harshFromYear. */
  conditions: {
    fromYear: 2,
    harshFromYear: 5,
    /** …and two harsh challenges a Year from here on. */
    harsherFromYear: 8,
    /** Each challenge this Year adds this much to the Seeds from Winter Rest. */
    seedsPerChallenge: 0.25,
  },

  /** Act IV: each relit coastal lamp adds Pebbles at every event; the whole coast lit adds more. */
  coast: {
    lightPebbles: 0.04,
    litPebbles: 0.08,
  },

  /** Petal rewards (events, milestones) grow each Year so the sill keeps levelling. */
  petalYearScale: 3.8, // not in the spec; tuned so levels reach ~6/12/18/25

  pebbles: {
    base: 32, // spec start: 100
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
      /** Keepsakes of one person on the sill for each Bond: 2, 4, then all 6. */
      tiers: [2, 4, 6],
      /**
       * Their plant is lifted toward your best plant: × scale × (best ÷ theirs)^power.
       * The power keeps every person's plant at a similar share of Glow whatever
       * its tier (a far-behind plant is cheap, so it is lifted to stay a little
       * further behind); the scale grows with the Bond so committing to one
       * person beats spreading thin (not in the spec; tuned with the route sim).
       */
      liftPower: 0.85,
      liftScale: {
        // Dilly's last keepsakes arrive late in her story (after Chapter 11), so
        // her Close Bond carries her route for longer and lifts more.
        dilly: [0.06, 0.5, 1.2],
        ansel: [0.06, 0.25, 0.9],
        juniper: [0.06, 0.3, 0.9],
        theo: [0.06, 0.3, 1.0],
      } as Record<string, number[]>,
      /** …but at least this much, for when theirs is close to your best plant already. */
      minLift: [1.25, 2, 3],
      juniper: { pebbles: [0.1, 0.25, 0.45] },
      theo: { capHours: [2, 4, 8], offlineRate: [0.1, 0.25, 0.4] },
      dilly: { stamps: [0.1, 0.25, 0.5] },
      ansel: { petalsAndTending: [0.1, 0.25, 0.5] },
      /** Your sweetheart's Bond counts double: their plant and their bonus. */
      sweetheart: 2,
    },
    correspondence: { growth: 0.2, charm: 20 },
    /** Saved sill arrangements, each named by you. */
    maxArrangements: 12,
    arrangementNameMax: 24,
  },

  /** The four people's own stories: why their plant matters, and one hard season each. */
  hearts: {
    /** Grow this many of someone's plant and they tell you why it matters to them. */
    plantSceneAt: 10,
    /** Play time between two of these scenes, so they don't arrive in a heap. */
    gapSec: 45,
    /** After their Correspondence: play time into their season before each of their next two scenes. */
    afterDelaySec: 40,
    struggle: {
      /** Each person's hard season comes in their own season, from this Year. */
      fromYear: 2,
      /** Play time into their season before it starts. */
      delaySec: 75,
      /** Their plant while they're struggling. */
      dip: 0.5,
      /** Their plant for good once you've helped. */
      mended: 2,
      /** Play time with one of their keepsakes on the sill (two halve it). */
      companySec: 180,
      /** Petals to visit, × petalYearScale^(Year−1). */
      visitPetals: 30,
    },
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
