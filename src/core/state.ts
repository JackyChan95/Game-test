import { BALANCE } from '../content/balance';
import { hashString } from './rng';
import type { GameState, Settings } from './types';

export const SAVE_VERSION = 1;

export function defaultSettings(): Settings {
  return {
    haptics: true,
    sound: false,
    sci: false,
    reduceMotion: 'system',
    autoAdvance: false,
    growerName: '',
    glasshouseName: "Wren's Glasshouse",
  };
}

export function createNewGame(now: number, seed?: number): GameState {
  return {
    version: SAVE_VERSION,
    rng: (seed ?? hashString(`wickhaven:${now}`)) >>> 0,
    createdAt: now,

    year: 1,
    season: 'spring',
    fairDone: false,
    goalReached: false,
    seasonPlayMs: 0,
    yearPlayMs: 0,

    glow: BALANCE.start.glow,
    glowThisYear: 0,
    glowThisSeason: 0,
    glowLifetime: 0,

    plants: {},
    milestones: {},
    overwintered: {},
    upgrades: {},
    autoTendCarry: 0,

    petals: 0,
    stamps: 0,
    seeds: 0,
    seedsLifetime: 0,
    almanac: {},

    keepsakes: {},
    sill: Array.from({ length: BALANCE.sill.slots }, () => null),
    sillOpen: BALANCE.sill.startOpen,
    arrangements: [],

    pity: 0,
    envelopesOpened: 0,
    specialOrderSlips: 0,
    freeEnvelopes: 0,
    giftBundles: 0,

    chapter: 0,
    chapterPlacement: {},
    scenesSeen: {},
    pendingScenes: [],
    flags: {},
    struggles: {},
    conditions: null,
    restorations: {},
    features: {},
    firsts: {},

    eventHistory: [],
    lampRose: 0,
    endless: false,
    storyDoneYear: 0,
    overwinterFrom: 0,

    lastSeen: now,
    lastDailyPost: null,
    dailyPostCount: 0,
    noticeSeq: 0,
    notices: [],
    offlineReport: null,

    visitors: [],
    stats: { tends: 0, playMs: 0, petalsEarned: 0, stampsEarned: 0 },
    settings: defaultSettings(),
  };
}
