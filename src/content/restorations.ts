import type { CompanionId, EventId, HeartId, PlantId, Rarity, SeasonId } from '../core/types';

// Around Wickhaven: long projects in the spirit of the twig in the jar. With
// the Lamp lit (Endless), the town starts mending the things the storm broke.
// Each project has stages; each stage asks for a few things at once (an
// offering of Glow, plants growing, a Bond, a result at an event, keepsakes)
// and leaves something behind for good. Progress survives Winter Rest, and
// most of what it leaves helps your garden through it: more of every plant
// overwinters, and plant care and the mended panes can stay.

export type Requirement =
  /** Pay this share of the current season's goal in Glow. */
  | { kind: 'offering'; goalFraction: number }
  /** Have this many of a plant growing at once. */
  | { kind: 'plants'; plantId: PlantId; count: number }
  /** That person's Bond at this tier or better, right now. */
  | { kind: 'bond'; who: HeartId; tier: 1 | 2 | 3 }
  /** Place this well (or better) at this event this Year. */
  | { kind: 'place'; event: EventId; place: number }
  /** Own this many different keepsakes (of a rarity, if given). */
  | { kind: 'keepsakes'; count: number; rarity?: Rarity }
  /** Any keepsake at this level or higher. */
  | { kind: 'level'; level: number }
  /** Only in this season. */
  | { kind: 'season'; season: SeasonId };

export type RestorationReward =
  /** More of every plant overwinters (stays through Winter Rest). */
  | { kind: 'overwinterPct'; pct: number }
  /** Plant care ranks stay through Winter Rest. */
  | { kind: 'keepCare' }
  /** Mend the Panes and the tools stay through Winter Rest. */
  | { kind: 'keepTools' }
  | { kind: 'glowPct'; pct: number }
  | { kind: 'pebblePct'; pct: number }
  | { kind: 'charmPct'; pct: number }
  | { kind: 'stampPct'; pct: number }
  | { kind: 'petalPct'; pct: number }
  | { kind: 'seedPct'; pct: number }
  | { kind: 'offlineHours'; hours: number }
  | { kind: 'offlinePct'; pct: number };

export interface RestorationStage {
  name: string;
  needs: Requirement[];
  reward: RestorationReward;
  /** A line for when it's done. */
  done: string;
}

export interface Restoration {
  id: string;
  name: string;
  /** Who leads it (their portrait on the panel). */
  who: CompanionId;
  blurb: string;
  stages: RestorationStage[];
  /** Plays when the last stage is done. */
  sceneId: string;
}

export const RESTORATIONS: Restoration[] = [
  {
    id: 'pier', name: 'The Old Pier', who: 'dilly',
    blurb: 'Where the mail boat tied up before the storm. Dilly has wanted it back for thirty years.',
    sceneId: 'restore-pier',
    stages: [
      {
        name: 'Clear the planks', reward: { kind: 'overwinterPct', pct: 5 },
        needs: [{ kind: 'offering', goalFraction: 0.1 }],
        done: 'Thirty years of weed off the planks. Dilly finds a mail bag from 1994 and reads every letter, professionally.',
      },
      {
        name: 'Lamps along the rail', reward: { kind: 'glowPct', pct: 10 },
        needs: [{ kind: 'plants', plantId: 'lampLily', count: 300 }, { kind: 'offering', goalFraction: 0.2 }],
        done: 'A Lamp Lily on every post, all the way to the end. The ferry slows down to look.',
      },
      {
        name: 'The mail boat comes back', reward: { kind: 'stampPct', pct: 15 },
        needs: [{ kind: 'place', event: 'spring-show', place: 1 }, { kind: 'bond', who: 'dilly', tier: 1 }],
        done: 'The mail boat ties up at Wickhaven pier for the first time in thirty years. Dilly signs for the sack with a flourish.',
      },
      {
        name: 'Two short blasts', reward: { kind: 'overwinterPct', pct: 10 },
        needs: [{ kind: 'season', season: 'winter' }, { kind: 'offering', goalFraction: 0.25 }],
        done: 'The pier lamps, lit for the Fair. Every boat that passes sounds twice.',
      },
    ],
  },
  {
    id: 'bandstand', name: 'The Bandstand', who: 'ansel',
    blurb: "Music on Fair night, the way Ansel's grandmother remembered it. Currently a home for seagulls.",
    sceneId: 'restore-bandstand',
    stages: [
      {
        name: 'Evict the gulls', reward: { kind: 'overwinterPct', pct: 5 },
        needs: [{ kind: 'offering', goalFraction: 0.1 }],
        done: 'The gulls leave under protest. Ansel bribes them with crusts, which is cheating, and works.',
      },
      {
        name: 'A roof of gourds', reward: { kind: 'glowPct', pct: 10 },
        needs: [{ kind: 'plants', plantId: 'lanternGourd', count: 250 }, { kind: 'plants', plantId: 'moonmelon', count: 250 }],
        done: 'Lantern Gourds trained over the rafters, Moonmelons along the steps. It glows like a cake.',
      },
      {
        name: 'Something to play', reward: { kind: 'keepTools' },
        needs: [{ kind: 'place', event: 'summer-show', place: 2 }, { kind: 'bond', who: 'ansel', tier: 1 }],
        done: "The losers' table chips in for instruments. Nobody can play them. Everybody tries.",
      },
      {
        name: 'Fair-night music', reward: { kind: 'overwinterPct', pct: 10 },
        needs: [{ kind: 'season', season: 'summer' }, { kind: 'offering', goalFraction: 0.25 }],
        done: 'A band, of sorts, on the bandstand, on Fair night. The town dances anyway.',
      },
    ],
  },
  {
    id: 'school', name: 'The School Garden', who: 'juniper',
    blurb: 'A patch behind the schoolhouse, thirty children, and Juniper, who has said yes before thinking.',
    sceneId: 'restore-school',
    stages: [
      {
        name: 'Dig the beds', reward: { kind: 'overwinterPct', pct: 5 },
        needs: [{ kind: 'offering', goalFraction: 0.1 }],
        done: 'Six beds, dug straight. Juniper measured. The children did not, and the beds are wonderful anyway.',
      },
      {
        name: 'A row of thistles', reward: { kind: 'seedPct', pct: 10 },
        needs: [{ kind: 'plants', plantId: 'starthistle', count: 250 }],
        done: 'Every child plants a Starthistle and names it. There are four called Juniper.',
      },
      {
        name: 'Lessons', reward: { kind: 'keepCare' },
        needs: [{ kind: 'level', level: 30 }, { kind: 'bond', who: 'juniper', tier: 1 }],
        done: 'Juniper teaches grafting with her gloves off. Thirty small grafts take; she pretends not to be proud.',
      },
      {
        name: 'The children\'s lantern', reward: { kind: 'pebblePct', pct: 5 },
        needs: [{ kind: 'place', event: 'harvest-show', place: 1 }],
        done: 'The school enters its own lantern at the Harvest Show. It is lopsided, and the town loves it best.',
      },
    ],
  },
  {
    id: 'stair', name: 'The Lighthouse Stair', who: 'theo',
    blurb: 'Two hundred and eleven iron steps, rusted since the storm. Theo would like to repaint them, one a night.',
    sceneId: 'restore-stair',
    stages: [
      {
        name: 'Scrape the rust', reward: { kind: 'overwinterPct', pct: 5 },
        needs: [{ kind: 'offering', goalFraction: 0.1 }],
        done: 'Theo scrapes, you sweep. He counts every step; you lose count at ninety and he lets you.',
      },
      {
        name: 'Orchids on the landings', reward: { kind: 'offlinePct', pct: 10 },
        needs: [{ kind: 'plants', plantId: 'tidepoolOrchid', count: 250 }],
        done: 'An orchid on every landing, salt air and all. Climbing the stair is like walking up a garden.',
      },
      {
        name: 'Paint', reward: { kind: 'glowPct', pct: 10 },
        needs: [{ kind: 'bond', who: 'theo', tier: 2 }, { kind: 'offering', goalFraction: 0.2 }],
        done: "Sea-green paint, two coats. Theo writes each night's steps in the log.",
      },
      {
        name: 'The last step', reward: { kind: 'overwinterPct', pct: 10 },
        needs: [{ kind: 'season', season: 'winter' }, { kind: 'place', event: 'lantern-fair', place: 3 }],
        done: 'Step two hundred and eleven, painted on Fair night. Theo signs it, very small, in the corner.',
      },
    ],
  },
  {
    id: 'lanternwalk', name: 'The Lantern Walk', who: 'wren',
    blurb: 'A lantern on every post along the harbor wall, each lit by a different grower. Wren drew it on a napkin.',
    sceneId: 'restore-lanternwalk',
    stages: [
      {
        name: 'Every grower a lantern', reward: { kind: 'charmPct', pct: 5 },
        needs: [{ kind: 'keepsakes', count: 40 }],
        done: 'Forty keepsakes on forty posts, one for every story. People stop to read them.',
      },
      {
        name: 'Light the wall', reward: { kind: 'overwinterPct', pct: 15 },
        needs: [{ kind: 'keepsakes', count: 10, rarity: 'gilded' }, { kind: 'offering', goalFraction: 0.25 }],
        done: 'The harbor wall, lit end to end. You can see it from the lighthouse gallery, and from the ferry, and from Saltmarsh.',
      },
      {
        name: "Everyone's lantern", reward: { kind: 'overwinterPct', pct: 15 },
        needs: [{ kind: 'place', event: 'lantern-fair', place: 1 }],
        done: 'The Lantern Walk on Fair night, every lantern on it lit, and yours at the end.',
      },
    ],
  },
];

export const RESTORATION_BY_ID: Record<string, Restoration> = Object.fromEntries(RESTORATIONS.map((r) => [r.id, r]));
