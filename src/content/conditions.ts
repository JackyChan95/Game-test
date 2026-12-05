import type { EventId, PlantId, SeasonId } from '../core/types';

// The Year's page in Wren's almanac. From Year 2 every Year draws one boon and
// one challenge; from Year 5 a harsher challenge joins them (and hard Years pay
// more Seeds at Winter Rest). They change which plants, people and keepsakes
// are worth backing, so no two Years play quite the same.

export type ConditionEffect =
  | { kind: 'plant'; plantId: PlantId; x: number }
  /** Your best plant (the highest rate you can grow). */
  | { kind: 'bestPlant'; x: number }
  | { kind: 'allGlow'; x: number }
  | { kind: 'tend'; x: number }
  | { kind: 'stamps'; x: number }
  | { kind: 'petals'; x: number }
  | { kind: 'offline'; x: number }
  | { kind: 'charm'; x: number }
  /** Rival scores at these events (all of them if none given). */
  | { kind: 'rivals'; x: number; events?: EventId[]; coastalOnly?: boolean }
  /** This season's goal (every season if none given). */
  | { kind: 'goal'; x: number; season?: SeasonId }
  /** Every Bond counts for more (their plant's lift and their part of town). */
  | { kind: 'bond'; x: number };

export interface YearCondition {
  id: string;
  name: string;
  kind: 'boon' | 'challenge';
  /** Harsh challenges only appear from Year 5 (Endless). */
  harsh?: boolean;
  glyph: string;
  /** What it does, in a few words. */
  effectText: string;
  /** Wren's margin note. */
  note: string;
  effect: ConditionEffect;
}

export const CONDITIONS: YearCondition[] = [
  // ------------------------------------------------------------------ boons
  {
    id: 'wet-spring', name: 'A Wet Spring', kind: 'boon', glyph: '☂',
    effectText: 'Lamp Lilies ×2.5 all Year.',
    note: 'Rain from the west all spring. The lilies will drink themselves silly.',
    effect: { kind: 'plant', plantId: 'lampLily', x: 2.5 },
  },
  {
    id: 'bee-year', name: 'A Bee Year', kind: 'boon', glyph: '✿',
    effectText: 'Moonmelons ×2.5 all Year.',
    note: 'Swarms in May. Tell Ansel to build another hive, and plant melons.',
    effect: { kind: 'plant', plantId: 'moonmelon', x: 2.5 },
  },
  {
    id: 'thistle-autumn', name: 'A Thistle Autumn', kind: 'boon', glyph: '✦',
    effectText: 'Starthistle ×2.5 all Year.',
    note: 'Dry and bright, the way Starthistle likes it. Juniper will be unbearable.',
    effect: { kind: 'plant', plantId: 'starthistle', x: 2.5 },
  },
  {
    id: 'salt-winter', name: 'A Salt Winter', kind: 'boon', glyph: '❄',
    effectText: 'Tidepool Orchids ×2 all Year.',
    note: 'Spray on the windows all winter. The orchids will think they are home.',
    effect: { kind: 'plant', plantId: 'tidepoolOrchid', x: 2 },
  },
  {
    id: 'fat-gourds', name: 'Fat Gourds', kind: 'boon', glyph: '◉',
    effectText: 'Lantern Gourds ×2.5 all Year.',
    note: 'A long warm summer. The gourds will hang like moons.',
    effect: { kind: 'plant', plantId: 'lanternGourd', x: 2.5 },
  },
  {
    id: 'clear-skies', name: 'Clear Skies', kind: 'boon', glyph: '☀',
    effectText: 'All Glow +20%.',
    note: 'A clear year, start to finish. Rare. Make the most of it.',
    effect: { kind: 'allGlow', x: 1.2 },
  },
  {
    id: 'kind-post', name: 'A Kind Post', kind: 'boon', glyph: '✉',
    effectText: 'Stamps +50%.',
    note: 'The mail boat runs every day this year. Dilly will be insufferable.',
    effect: { kind: 'stamps', x: 1.5 },
  },
  {
    id: 'petal-fall', name: 'Petal Fall', kind: 'boon', glyph: '❀',
    effectText: 'Petals +50%.',
    note: 'Everything blooms twice. Keep a basket by the door.',
    effect: { kind: 'petals', x: 1.5 },
  },
  {
    id: 'warm-hands', name: 'Warm Hands', kind: 'boon', glyph: '✋',
    effectText: 'Tending gives 75% more.',
    note: 'A year for working with your hands. The glasshouse can tell.',
    effect: { kind: 'tend', x: 1.75 },
  },
  {
    id: 'kind-judges', name: 'Kind Judges', kind: 'boon', glyph: '☺',
    effectText: 'Charm +15% at every event.',
    note: 'The town is in a generous mood. Bring your prettiest keepsakes.',
    effect: { kind: 'charm', x: 1.15 },
  },
  {
    id: 'friends-year', name: 'A Year for Friends', kind: 'boon', glyph: '♥',
    effectText: 'Every Bond counts ×1.5.',
    note: 'Buns on Thursdays, letters every morning, cocoa on the step. A year for friends.',
    effect: { kind: 'bond', x: 1.5 },
  },

  // ------------------------------------------------------------- challenges
  {
    id: 'late-frost', name: 'A Late Frost', kind: 'challenge', glyph: '❆',
    effectText: 'The Spring goal ×1.5.',
    note: 'Frost until May. Nothing will want to wake up.',
    effect: { kind: 'goal', x: 1.5, season: 'spring' },
  },
  {
    id: 'dry-summer', name: 'A Dry Summer', kind: 'challenge', glyph: '☼',
    effectText: 'Tending gives half as much.',
    note: 'No rain to speak of. Water at night and expect little thanks.',
    effect: { kind: 'tend', x: 0.5 },
  },
  {
    id: 'heavy-fog', name: 'Heavy Fog', kind: 'challenge', glyph: '≋',
    effectText: 'Time away counts for half as much.',
    note: 'Fog most mornings. The glasshouse sulks when you are not there.',
    effect: { kind: 'offline', x: 0.5 },
  },
  {
    id: 'quiet-post', name: 'A Quiet Post', kind: 'challenge', glyph: '✉',
    effectText: 'Stamps −30%.',
    note: 'Storms on the crossing. Half the post will come late or not at all.',
    effect: { kind: 'stamps', x: 0.7 },
  },
  {
    id: 'sharp-judges', name: 'Sharp Judges', kind: 'challenge', glyph: '⚖',
    effectText: 'Rivals +10% at the Shows.',
    note: 'Agathe has been asked to judge. Heaven help us all.',
    effect: { kind: 'rivals', x: 1.1, events: ['spring-show', 'summer-show', 'harvest-show'] },
  },
  {
    id: 'early-dark', name: 'Early Dark', kind: 'challenge', glyph: '☾',
    effectText: 'The Autumn goal ×1.5.',
    note: 'The evenings draw in by August. Light every lamp you have.',
    effect: { kind: 'goal', x: 1.5, season: 'autumn' },
  },

  // ----------------------------------------------- harsh challenges (Year 5+)
  {
    id: 'gales', name: 'Gales', kind: 'challenge', harsh: true, glyph: '〰',
    effectText: 'Your best plant grows at half.',
    note: 'Wind all year. The tallest things suffer most. Back something humbler.',
    effect: { kind: 'bestPlant', x: 0.5 },
  },
  {
    id: 'long-winter', name: 'A Long Winter', kind: 'challenge', harsh: true, glyph: '❄',
    effectText: 'Lantern Fair rivals +20%.',
    note: 'Snow by October. The coast will have had all autumn to plan.',
    effect: { kind: 'rivals', x: 1.2, events: ['lantern-fair'] },
  },
  {
    id: 'coastal-rivalry', name: 'A Coastal Rivalry', kind: 'challenge', harsh: true, glyph: '⚓',
    effectText: 'The coastal growers +15% at every event.',
    note: 'Port Ember has bought a new boiler. Augustin has written to tell everyone.',
    effect: { kind: 'rivals', x: 1.15, coastalOnly: true },
  },
  {
    id: 'hard-ground', name: 'Hard Ground', kind: 'challenge', harsh: true, glyph: '▲',
    effectText: 'Every season goal ×1.4.',
    note: 'A stony year. Dig deep and expect blisters.',
    effect: { kind: 'goal', x: 1.4 },
  },
  {
    id: 'thin-light', name: 'Thin Light', kind: 'challenge', harsh: true, glyph: '◌',
    effectText: 'All Glow ×0.75.',
    note: 'Ash in the sky from some far-off mountain. The light comes through grey.',
    effect: { kind: 'allGlow', x: 0.75 },
  },
];

export const CONDITION_BY_ID: Record<string, YearCondition> = Object.fromEntries(CONDITIONS.map((c) => [c.id, c]));
