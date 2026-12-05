// Shared types for game logic and content. No React Native imports anywhere in src/core.

import type { Num } from './num';

export type Hue = 'dawn' | 'noon' | 'dusk' | 'night';
export type Rarity = 'sketch' | 'watercolor' | 'gilded' | 'postmarked';
export type CompanionId = 'juniper' | 'theo' | 'dilly' | 'ansel' | 'wren';
/** The four people you can grow close to (Wren is away at sea). */
export type HeartId = 'dilly' | 'ansel' | 'juniper' | 'theo';

/** One person's hard season: their plant dims until you help. */
export interface Struggle {
  status: 'on' | 'mended';
  /** The Year it began. It mends by itself when that season ends. */
  year: number;
  /** Play time (ms) with their keepsakes on the sill, counted once per keepsake. */
  companyMs: number;
  how?: 'visit' | 'company' | 'time';
}
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type Lean = 'growth' | 'charm' | 'balanced';
export type PlantId = string;

export const HUES: Hue[] = ['dawn', 'noon', 'dusk', 'night'];
export const SEASONS: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

// ------------------------------------------------------------------ plants

export interface PlantArt {
  /** Overall silhouette used by the procedural drawing. */
  form: 'moss' | 'lily' | 'fern' | 'melon' | 'gourd' | 'thistle' | 'orchid' | 'willow' | 'reed' | 'bell' | 'kelp';
  /** Glow colour of the bulbs/blooms. */
  glow: string;
  /** Leaf/stem colour. */
  leaf: string;
}

export interface PlantDef {
  id: PlantId;
  name: string;
  baseCost: Num;
  /** Glow per second for one plant, before multipliers. */
  rate: Num;
  availableFrom: { year: number; season: SeasonId };
  /** Endless-only tiers (9 and up). */
  endless?: boolean;
  /** Arrives only once this chapter has played (the coastal towns' gifts). */
  unlockChapter?: number;
  flavor: string;
  art: PlantArt;
}

// ---------------------------------------------------------------- upgrades

export type UpgradeEffect =
  | { kind: 'globalMult'; x: number }
  | { kind: 'plantMult'; plantId: PlantId; x: number; /** Also added to all Glow (0.02 = +2%). */ allGlow?: number }
  | { kind: 'tendMult'; x: number }
  | { kind: 'autoTend'; perSec: number }
  | { kind: 'offlineCapHours'; hours: number };

export interface UpgradeDef {
  id: string;
  name: string;
  desc: string;
  cost: Num;
  effect: UpgradeEffect;
  /** Line it belongs to, for grouping (panes, care-glowmoss, tools). */
  group: string;
  /** Rank within its group (1-based); rank n needs rank n-1. */
  rank: number;
  requires?: { plantId?: PlantId; owned?: number; upgrade?: string };
}

// ---------------------------------------------------------------- keepsakes

export type Knack =
  | { type: 'plantMult'; plantId: string; x: number }
  | { type: 'neighborGrowth'; pct: number }
  | { type: 'perHue'; hue: Hue; charm: number }
  | { type: 'eventPebbles'; hue: Hue; pct: number }
  | { type: 'tendMult' | 'petalMult' | 'stampMult' | 'offlineRate'; pct: number }
  | { type: 'offlineCapHours'; hours: number };

export interface Keepsake {
  id: string;
  title: string;
  companion: CompanionId;
  rarity: Rarity;
  hue: Hue;
  lean: Lean;
  knack?: Knack;
  /** Other half of a Correspondence pair. */
  pairId?: string;
  /** Which half of the pair (A is the first letter, B the reply). */
  pairHalf?: 'A' | 'B';
  sceneId: string;
  /** One-line scene seed shown on the card back. */
  seed: string;
  /** Illustration slot, empty in v1. */
  art?: string;
  source:
    | { kind: 'pull'; poolAfterChapter: number }
    | { kind: 'story'; chapter: number };
}

// ------------------------------------------------------------------ story

export type RivalId = string;
export type Speaker = CompanionId | 'you' | 'narration' | 'note' | 'margot' | RivalId;
export type Placement = 'win' | 'podium' | 'other';
export type Condition =
  | { sweetheart: CompanionId }
  | { placement: Placement }
  | { notPlacement: Placement }
  | { notSweetheart: true }
  /** Anyone but this person is your sweetheart (or nobody is): their friend lines. */
  | { notSweetheartOf: CompanionId }
  | { flag: string; value: string };

export type Beat =
  | { kind: 'line'; who: Speaker; text: string; onlyIf?: Condition }
  | {
      kind: 'choice';
      options: { label: string; then: Beat[]; setFlag?: [string, string] }[];
      onlyIf?: Condition;
    };

export interface Scene {
  id: string;
  title: string;
  hue: Hue;
  beats: Beat[];
}

export type ChapterTrigger =
  | { kind: 'newGame' }
  | { kind: 'goalReached'; season: SeasonId }
  | { kind: 'seasonBegins'; season: SeasonId; minYear: number; delaySec?: number }
  | { kind: 'eventEntered'; season: SeasonId; minYear: number }
  | { kind: 'yearBegins'; minYear: number }
  | { kind: 'lampRoseStage'; stage: number }
  | { kind: 'fairWon'; minYear: number; lampRoseStage: number }
  /** The first Year after the story's finale (Endless). */
  | { kind: 'endlessYear' }
  /** Place above this rival at one of these events (any event if none are given). */
  | { kind: 'beatRival'; rival: RivalId; events?: EventId[] };

export type Reward =
  | { kind: 'keepsake'; id: string }
  | { kind: 'stamps'; amount: number }
  | { kind: 'petals'; amount: number }
  | { kind: 'envelopes'; count: number; guarantee: boolean }
  | { kind: 'sillSlot'; slot: number }
  | { kind: 'unlock'; feature: Feature };

export type Feature =
  | 'league'
  | 'winterRest'
  | 'almanac'
  | 'almanacLamp'
  | 'lampRose'
  | 'endless'
  /** The coastal towns' lamps, relit with Rose cuttings in Act IV. */
  | 'lightSaltmarsh'
  | 'lightGullsReach'
  | 'lightPortEmber'
  | 'coastLit';

export interface Chapter {
  id: number;
  title: string;
  year: number;
  sceneId: string;
  trigger: ChapterTrigger;
  rewards: Reward[];
  /** Short line shown in the Journal for chapters not yet reached. */
  hint: string;
}

// ------------------------------------------------------------------ rivals

export type Banter = { above: string[]; below: string[] };

export interface Rival {
  id: RivalId;
  name: string;
  glasshouse: string;
  note: string;
  hue: Hue;
  /** Lantern Fair Pebbles in `baseYear` (Year 1 unless given). */
  fairScoreY1: number;
  growthPerYear: number;
  /** The Year `fairScoreY1` is for (the Coastal League starts from Year 5). */
  baseYear?: number;
  /** Once their town's lamp is relit (a feature), they speak as friends. */
  litBy?: Feature;
  banter: { default: Banter; byYear?: Partial<Record<1 | 2 | 3 | 4, Banter>>; sweetheart?: Banter; lit?: Banter };
  /** Coastal League rivals only appear in Endless. */
  coastal?: boolean;
  /** Visiting growers imported from share codes. */
  visiting?: boolean;
}

// ------------------------------------------------------------------ events

export type EventId = 'spring-show' | 'summer-show' | 'harvest-show' | 'lantern-fair';

export interface EventDef {
  id: EventId;
  season: SeasonId;
  name: string;
  hue: Hue;
  scale: number;
  isFair: boolean;
}

export interface BoardEntry {
  id: string;
  name: string;
  glasshouse: string;
  hue: Hue;
  pebbles: number;
  isPlayer: boolean;
  visiting?: boolean;
  coastal?: boolean;
}

export interface EventResult {
  year: number;
  season: SeasonId;
  eventId: EventId;
  pebbles: number;
  place: number;
  entrants: number;
  board: BoardEntry[];
  stamps: number;
  petals: number;
  envelopes: number;
  losersTable: boolean;
  above?: { rivalId: string; line: string };
  below?: { rivalId: string; line: string };
  beatJuniper: boolean;
  at: number;
}

// ------------------------------------------------------------------ almanac

export type AlmanacEffect =
  | { kind: 'mossyStart'; count: number }
  | { kind: 'allPlants'; pct: number }
  | { kind: 'goalDiscount'; pct: number }
  | { kind: 'eventEnvelope'; count: number }
  | { kind: 'stampMult'; pct: number }
  | { kind: 'levelDiscount'; pct: number }
  | { kind: 'offlineCapHours'; hours: number }
  | { kind: 'offlineRate'; pct: number }
  | { kind: 'perKeepsakeGlow'; pct: number }
  | { kind: 'offeringDiscount'; pct: number }
  | { kind: 'petalMult'; pct: number }
  | { kind: 'tendMult'; pct: number }
  /** Pebbles at every event (the Coast branch). */
  | { kind: 'pebblePct'; pct: number }
  /** Every keepsake's level cap goes up. */
  | { kind: 'maxLevel'; levels: number }
  /** More of every plant overwinters (Endless). */
  | { kind: 'overwinterPct'; pct: number };

export type AlmanacBranch = 'soil' | 'post' | 'weather' | 'lamp' | 'coast';

export interface AlmanacNode {
  id: string;
  branch: AlmanacBranch;
  name: string;
  desc: string;
  ranks: number;
  /** Depth of this node's first rank within its branch (1-based). Cost doubles with depth. */
  depth: number;
  effect: AlmanacEffect;
  /** Coast branch: rank r costs base + step × (r − 1) Seeds, with no last rank unless ranks > 0. */
  repeat?: { base: number; step: number };
}

// ---------------------------------------------------------------- lamp rose

export interface LampRoseStage {
  stage: number;
  name: string;
  minYear: number;
  minSeason: SeasonId;
  keepsakes: number;
  /** Offering as a fraction of this Year's goal for the stage's earliest season. */
  offeringGoalFraction: number;
  glowPct: number;
  charm: number;
  desc: string;
}

// ------------------------------------------------------------------ firsts

export type FirstId = string;

export interface FirstDef {
  id: FirstId;
  title: string;
  desc: string;
  stamps: number;
}

// ------------------------------------------------------------------- state

export interface OwnedKeepsake {
  level: number;
  stars: number;
  /** Order in which it was obtained (for sorting). */
  n: number;
  /** Scene not read yet. */
  fresh?: boolean;
}

export type SillSlots = (string | null)[];

export interface Arrangement {
  name: string;
  sill: SillSlots;
}

export interface PendingScene {
  sceneId: string;
  kind: 'chapter' | 'keepsake' | 'epilogue' | 'bonus';
  chapter?: number;
  placement?: Placement;
}

export interface Notice {
  id: number;
  text: string;
  at: number;
}

export interface Settings {
  haptics: boolean;
  sound: boolean;
  sci: boolean;
  reduceMotion: 'system' | 'on' | 'off';
  autoAdvance: boolean;
  growerName: string;
  glasshouseName: string;
}

export interface VisitingGrower {
  id: string;
  name: string;
  glasshouse: string;
  year: number;
  pebbles: number;
}

export interface OfflineReport {
  awayMs: number;
  creditedMs: number;
  glow: Num;
  efficiency: number;
  writer: 'theo' | 'dilly';
}

export interface GameState {
  version: number;
  /** Seeded RNG state for envelopes, petals and banter. */
  rng: number;
  createdAt: number;

  year: number;
  season: SeasonId;
  /** This Year's Lantern Fair has been entered; you stay in Winter until you rest. */
  fairDone: boolean;
  /** The current season's goal has been reached (event open). */
  goalReached: boolean;
  /** Play time (ms) spent in the current season, for delayed chapter triggers. */
  seasonPlayMs: number;
  /** Active play time (ms) this Year. */
  yearPlayMs: number;

  glow: Num;
  glowThisYear: Num;
  /** Glow earned since this season began. The season's goal counts this, so each season starts from zero. */
  glowThisSeason: Num;
  glowLifetime: Num;

  plants: Record<PlantId, number>;
  /** Highest milestone index reached per plant this Year (for Petal rewards). */
  milestones: Record<PlantId, number>;
  /** Endless: how many of each plant came through the last Winter Rest. They don't raise prices, so prices start fresh each spring. */
  overwintered: Record<PlantId, number>;
  upgrades: Record<string, true>;
  autoTendCarry: number;

  petals: number;
  stamps: number;
  seeds: number;
  seedsLifetime: number;
  almanac: Record<string, number>;

  keepsakes: Record<string, OwnedKeepsake>;
  sill: SillSlots;
  sillOpen: number;
  arrangements: Arrangement[];

  pity: number;
  envelopesOpened: number;
  specialOrderSlips: number;
  freeEnvelopes: number;
  /** Free bundles of 10 (Watercolor or better guaranteed) waiting at the Post. */
  giftBundles: number;

  chapter: number; // highest chapter played
  chapterPlacement: Record<number, Placement>;
  scenesSeen: Record<string, true>;
  pendingScenes: PendingScene[];
  flags: Record<string, string>;
  /** Each person's hard season, once it has begun. */
  struggles: Partial<Record<HeartId, Struggle>>;
  /** This Year's page in Wren's almanac: its boon and challenges. */
  conditions: { year: number; ids: string[] } | null;
  /** Around Wickhaven: stages finished per restoration project (kept through Winter Rest). */
  restorations: Record<string, number>;
  features: Partial<Record<Feature, true>>;
  firsts: Record<FirstId, true>;

  eventHistory: EventResult[];
  lampRose: number;
  endless: boolean;
  /** The Year Chapter 12 played (0 until then). Endless goal growth counts from it. */
  storyDoneYear: number;
  /** The first Year that began with plants overwintered (0 until then). Established plants and the extra goal growth count from it. */
  overwinterFrom: number;

  lastSeen: number;
  lastDailyPost: string | null;
  dailyPostCount: number;
  noticeSeq: number;
  notices: Notice[];
  /** Offline note waiting to be shown. */
  offlineReport: OfflineReport | null;

  visitors: VisitingGrower[];
  stats: {
    tends: number;
    playMs: number;
    petalsEarned: number;
    stampsEarned: number;
  };
  settings: Settings;
}
