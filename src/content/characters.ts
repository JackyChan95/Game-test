import type { CompanionId, PlantId, SeasonId } from '../core/types';

// The four people you can grow close to, each a season and a plant, plus
// Wren (offstage, the willow). The plant is theirs because of who they are:
// the stories in their scenes explain why it matters between the two of you.

export type HeartId = 'dilly' | 'ansel' | 'juniper' | 'theo';
export const HEARTS: HeartId[] = ['dilly', 'ansel', 'juniper', 'theo'];

export type BondSystem = 'post' | 'tending' | 'league' | 'away';

export interface CharacterDef {
  id: CompanionId;
  name: string;
  fullName: string;
  role: string;
  season: SeasonId | null;
  /** Their plant: their keepsakes on your sill make it grow brighter. */
  plant: PlantId | null;
  system: BondSystem | null;
  /** One line about who they are. */
  blurb: string;
  /** Why their plant matters, as the bond screen puts it. */
  plantWhy: string;
  /** What their bond does to the rest of the glasshouse, in a few words. */
  systemLine: string;
}

export const CHARACTERS: Record<CompanionId, CharacterDef> = {
  dilly: {
    id: 'dilly',
    name: 'Dilly',
    fullName: 'Odile "Dilly" Fairweather',
    role: 'Postmistress',
    season: 'spring',
    plant: 'lampLily',
    system: 'post',
    blurb: 'Cycles the coast road, knows everyone\'s business, and keeps a drawer of letters she never sent.',
    plantWhy: 'Her mother kept a Lamp Lily in the post office window, so the ferry could find the letters in the fog.',
    systemLine: 'More Stamps, so more envelopes',
  },
  ansel: {
    id: 'ansel',
    name: 'Ansel',
    fullName: 'Ansel Lindqvist',
    role: 'Baker and beekeeper',
    season: 'summer',
    plant: 'moonmelon',
    system: 'tending',
    blurb: 'Famous cardamom buns. Places last at every Fair and runs the losers\' table, which has the cake.',
    plantWhy: 'His bees are the only ones in Wickhaven that work Moonmelons by moonlight.',
    systemLine: 'Tending gives more, and finds more Petals',
  },
  juniper: {
    id: 'juniper',
    name: 'Juniper',
    fullName: 'Juniper Vale',
    role: 'Three-time champion',
    season: 'autumn',
    plant: 'starthistle',
    system: 'league',
    blurb: 'Wren\'s former apprentice, gloves always on. Leaves things on your step and denies it.',
    plantWhy: 'Wren gave her a Starthistle cutting the year she started, and she has grown a row of it along her fence ever since.',
    systemLine: 'More Pebbles at every event',
  },
  theo: {
    id: 'theo',
    name: 'Theo',
    fullName: 'Theo Adeyemi',
    role: 'Lighthouse keeper',
    season: 'winter',
    plant: 'tidepoolOrchid',
    system: 'away',
    blurb: 'Keeps a lighthouse with no light. Has logged every night since the Lamp went out.',
    plantWhy: 'His father grew Tidepool Orchids in the lamp room on the salt air. Theo has kept one alive on the stairs for thirty years.',
    systemLine: 'Time away counts for longer, and for more',
  },
  wren: {
    id: 'wren',
    name: 'Wren',
    fullName: 'Wren Ashdown',
    role: 'At sea',
    season: null,
    plant: 'auroraWillow',
    system: null,
    blurb: 'Won twenty Fairs, then stopped. Left you her glasshouse and went to sea to see the southern lights.',
    plantWhy: 'She brought the willow cutting back from the far north.',
    systemLine: '',
  },
};

/** Whose season is it? */
export const HEART_FOR_SEASON: Record<SeasonId, HeartId> = {
  spring: 'dilly',
  summer: 'ansel',
  autumn: 'juniper',
  winter: 'theo',
};

/** Whose plant is it? */
export const HEART_FOR_PLANT: Partial<Record<PlantId, HeartId>> = {
  lampLily: 'dilly',
  moonmelon: 'ansel',
  starthistle: 'juniper',
  tidepoolOrchid: 'theo',
};
