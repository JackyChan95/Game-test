// UI text. Components never hold their own copy: everything readable lives
// here or in the other content files.

import type { Hue, Lean, Rarity, SeasonId } from '../core/types';

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const STR = {
  app: {
    title: 'Lantern & Loam',
    loading: 'Opening the glasshouse…',
  },
  tabs: {
    glasshouse: 'Glasshouse',
    windowsill: 'Windowsill',
    post: 'Post',
    league: 'League',
    journal: 'Journal',
  },
  currency: {
    glow: 'Glow',
    petals: 'Petals',
    stamps: 'Stamps',
    seeds: 'Seeds',
    seedsLong: 'Heirloom Seeds',
    pebbles: 'Pebbles',
    perSec: '/s',
  },
  seasons: { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' } as Record<SeasonId, string>,
  hues: { dawn: 'Dawn', noon: 'Noon', dusk: 'Dusk', night: 'Night' } as Record<Hue, string>,
  rarity: { sketch: 'Sketch', watercolor: 'Watercolor', gilded: 'Gilded', postmarked: 'Postmarked' } as Record<Rarity, string>,
  lean: { growth: 'Growth', charm: 'Charm', balanced: 'Balanced' } as Record<Lean, string>,
  common: {
    close: 'Close',
    cancel: 'Not yet',
    confirm: 'Yes',
    back: 'Back',
    done: 'Done',
    locked: 'Not yet',
    owned: 'Owned',
    continue: 'Continue',
  },

  glasshouse: {
    yearSeason: (year: number, season: string) => `Year ${year} · ${season}`,
    perSec: (rate: string) => `${rate} Glow/s`,
    goalLabel: (season: string) => `${season} goal`,
    goalProgress: (earned: string, goal: string) => `${earned} / ${goal} Glow this Year`,
    goalDone: (eventName: string) => `The ${eventName} is open. Enter from the League whenever you're ready.`,
    fairDone: 'The Fair is over for this Year. Stay as long as you like.',
    tendHint: 'Tap the glasshouse to tend it.',
    tendA11y: 'Tend the glasshouse',
    twigA11y: 'The twig in the jam jar',
    plantsTitle: 'Plants',
    upgradesTitle: 'Upgrades',
    buyModes: { one: '×1', ten: '×10', max: 'Max' },
    owned: (n: number) => `${n} grown`,
    plantRate: (rate: string) => `${rate}/s`,
    nextDouble: (n: number) => `light doubles at ${n}`,
    maxDoubled: 'fully doubled',
    buy: (n: number, cost: string) => `Plant ${n > 1 ? `${n} · ` : ''}${cost}`,
    buyNone: 'Plant',
    upgradeBuy: (cost: string) => cost,
    upgradeNeeds: (n: number, plant: string) => `Needs ${n} ${plant}`,
    noUpgrades: 'Nothing to mend right now.',
    plantLocked: (season: string) => `Arrives in ${season}`,
    plantLockedYear: (year: number) => `Arrives in Year ${year}`,
  },

  league: {
    title: 'The Lantern League',
    yearEvent: (year: number, event: string) => `Year ${year} · ${event}`,
    locked: (goal: string, event: string) => `Reach ${goal} Glow this Year to open the ${event}.`,
    open: 'Open now. Enter whenever you are ready.',
    fairDone: 'The Lantern Fair is over for this Year.',
    enterNow: (pebbles: string, place: string) => `Enter now: ${pebbles} Pebbles, ${place}`,
    projected: (pebbles: string, place: string) => `If you entered now: ${pebbles} Pebbles, ${place}`,
    enter: 'Enter',
    confirmShow: (event: string, next: string) => `Enter the ${event}? You'll move on to ${next} and its new plants.`,
    confirmFair: 'Enter the Lantern Fair? You can stay in Winter as long as you like afterwards.',
    confirmYes: 'Enter',
    confirmNo: 'Not yet',
    waitHint: 'Waiting earns more Pebbles. Moving on grows you faster.',
    breakdown: (logPart: string, charm: string, bonus: string) => `Glow ${logPart} × Charm ${charm}${bonus}`,
    board: 'The board',
    you: 'You',
    visiting: 'visiting',
    coastal: 'coastal',
    past: 'Past results',
    pastRow: (year: number, event: string, place: string, pebbles: string) => `Year ${year} · ${event}: ${place}, ${pebbles} Pebbles`,
    none: 'No results yet. The first Show opens in Spring.',
    ordinal: (n: number) => {
      const s = ['th', 'st', 'nd', 'rd'];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    },
  },

  results: {
    walk: 'The harbor walk',
    lanternsLit: 'The lanterns are lit along the harbor wall.',
    pebblesIn: 'Townsfolk walk the line and drop their pebbles in.',
    youPlaced: (place: string, pebbles: string) => `You placed ${place} with ${pebbles} Pebbles.`,
    aboveYou: (name: string) => `${name}, just above you`,
    belowYou: (name: string) => `${name}, just below you`,
    rewards: 'You take home',
    stamps: (n: string) => `${n} Stamps`,
    petals: (n: string) => `${n} Petals`,
    envelopes: (n: number) => `${n} free ${n === 1 ? 'envelope' : 'envelopes'}`,
    losersTable: "And a slice of honey cake from Ansel's losers' table.",
    tapToSkip: 'Tap to skip',
    continue: 'Walk home',
  },

  notices: {
    petal: 'A petal fell.',
    milestone: (plant: string, count: number, petals: number) =>
      `${count} ${plant}: their light doubles.${petals > 0 ? ` +${petals} ${plural(petals, 'Petal', 'Petals')}.` : ''}`,
    first: (title: string, stamps: number) => `${title}. +${stamps} Stamps.`,
    goalReached: (eventName: string) => `The ${eventName} is open.`,
    dailyPost: 'Dilly left something at the door.',
    saved: 'Saved.',
    imported: 'Save loaded.',
    importFailed: "That code didn't take. Check it was copied whole.",
  },

  offline: {
    theo: [
      (amount: string) => `Kept an eye on the place. It glowed ${amount} while you were out.`,
      (amount: string) => `Came by at the usual hour. Everything glowing, ${amount} of it. — T.`,
      (amount: string) => `Fog all morning. The glasshouse made ${amount} anyway.`,
      (amount: string) => `Barometer steady. Your glasshouse: ${amount} while you were gone. I checked twice.`,
    ],
    dilly: [
      (amount: string) => `Cycled past on my round. Your glasshouse glowed ${amount} while you were out. Not that I was looking.`,
      (amount: string) => `Peeked through the panes. ${amount}, give or take. Don't tell anyone I peeked.`,
    ],
    signOff: { theo: '— Theo', dilly: '— D.' },
    away: (time: string) => `You were away ${time}.`,
    capped: (cap: string) => `The glasshouse only keeps ${cap} of light while it's alone.`,
    efficiency: (pct: string) => `Glowing at ${pct} while you're away.`,
    ok: 'Thank you',
  },
};
