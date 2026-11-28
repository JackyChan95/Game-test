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
