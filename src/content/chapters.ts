import type { Chapter } from '../core/types';

// The main story: 12 chapters over 4 Years. Chapters play strictly in order;
// a chapter's trigger is only checked once the one before it has played.
// Chapters 1–11 never need a placement. Only Chapter 12 needs a win.

export const CHAPTERS: Chapter[] = [
  {
    id: 1, title: 'The Key Under the Mat', year: 1, sceneId: 'ch1',
    trigger: { kind: 'newGame' },
    rewards: [{ kind: 'keepsake', id: 'free-to-a-good-grower' }],
    hint: 'A new grower arrives in Wickhaven.',
  },
  {
    id: 2, title: 'The Champion Next Door', year: 1, sceneId: 'ch2',
    trigger: { kind: 'goalReached', season: 'spring' },
    rewards: [
      { kind: 'keepsake', id: 'special-delivery' },
      { kind: 'envelopes', count: 10, guarantee: true },
      { kind: 'sillSlot', slot: 4 },
      { kind: 'unlock', feature: 'league' },
    ],
    hint: 'Reach the Spring goal.',
  },
  {
    id: 3, title: 'Lighthouse Hours', year: 1, sceneId: 'ch3',
    trigger: { kind: 'seasonBegins', season: 'summer', minYear: 1 },
    rewards: [
      { kind: 'keepsake', id: 'night-10957' },
      { kind: 'stamps', amount: 800 }, // tuned so Year 1 opens ~25 envelopes
    ],
    hint: 'Summer begins.',
  },
  {
    id: 4, title: 'Pebbles', year: 1, sceneId: 'ch4',
    trigger: { kind: 'eventEntered', season: 'winter', minYear: 1 },
    rewards: [
      { kind: 'keepsake', id: 'from-the-southern-sea' },
      { kind: 'sillSlot', slot: 5 },
      { kind: 'unlock', feature: 'winterRest' },
    ],
    hint: 'Enter the Lantern Fair.',
  },
  {
    id: 5, title: 'Heirlooms', year: 2, sceneId: 'ch5',
    trigger: { kind: 'yearBegins', minYear: 2 },
    rewards: [
      { kind: 'sillSlot', slot: 6 },
      { kind: 'unlock', feature: 'almanac' },
    ],
    hint: 'Begin a second Year.',
  },
  {
    id: 6, title: 'The Second Jar', year: 2, sceneId: 'ch6',
    trigger: { kind: 'eventEntered', season: 'summer', minYear: 2 },
    rewards: [{ kind: 'keepsake', id: 'the-dead-twig' }],
    hint: 'Enter the Summer Show.',
  },
  {
    id: 7, title: 'The Night the Lamp Went Out', year: 2, sceneId: 'ch7',
    trigger: { kind: 'seasonBegins', season: 'autumn', minYear: 2, delaySec: 20 },
    rewards: [
      { kind: 'keepsake', id: 'the-empty-lamp-room' },
      { kind: 'keepsake', id: 'it-isnt-a-lamp' },
    ],
    hint: 'Autumn begins.',
  },
  {
    id: 8, title: 'Podium', year: 2, sceneId: 'ch8',
    trigger: { kind: 'eventEntered', season: 'winter', minYear: 2 },
    rewards: [{ kind: 'stamps', amount: 500 }],
    hint: 'Enter the Lantern Fair.',
  },
  {
    id: 9, title: 'The Back Pages', year: 3, sceneId: 'ch9',
    trigger: { kind: 'yearBegins', minYear: 3 },
    rewards: [
      { kind: 'keepsake', id: 'on-juniper' },
      { kind: 'unlock', feature: 'lampRose' },
      { kind: 'unlock', feature: 'almanacLamp' },
    ],
    hint: 'Begin a third Year.',
  },
  {
    id: 10, title: 'First Leaf', year: 3, sceneId: 'ch10',
    trigger: { kind: 'lampRoseStage', stage: 1 },
    rewards: [{ kind: 'keepsake', id: 'winter-bees' }],
    hint: 'Wake the twig in the jar.',
  },
  {
    id: 11, title: 'Neck and Neck', year: 3, sceneId: 'ch11',
    trigger: { kind: 'eventEntered', season: 'winter', minYear: 3 },
    rewards: [
      { kind: 'keepsake', id: 'midnight-sorting' },
      { kind: 'keepsake', id: 'the-glasshouse-remembers' },
    ],
    hint: 'Enter the Lantern Fair.',
  },
  {
    id: 12, title: "Everyone's Lantern", year: 4, sceneId: 'ch12',
    trigger: { kind: 'fairWon', minYear: 4, lampRoseStage: 3 },
    rewards: [
      { kind: 'keepsake', id: 'coming-home' },
      { kind: 'unlock', feature: 'endless' },
    ],
    hint: 'Win the Lantern Fair with the Lamp Rose in full bloom.',
  },

  // ------------------------------------------------ Act IV — The Coastal League (Endless)
  {
    id: 13, title: 'Letters from the Coast', year: 5, sceneId: 'ch13',
    trigger: { kind: 'endlessYear' },
    rewards: [{ kind: 'envelopes', count: 10, guarantee: true }],
    hint: 'Begin a new Year after the Lamp Rose is lit.',
  },
  {
    id: 14, title: 'The Marsh Light', year: 5, sceneId: 'ch14',
    trigger: { kind: 'beatRival', rival: 'saltmarsh', events: ['summer-show', 'harvest-show', 'lantern-fair'] },
    rewards: [{ kind: 'unlock', feature: 'lightSaltmarsh' }],
    hint: 'Place above Nell Carrow of Saltmarsh at any event after the Spring Show.',
  },
  {
    id: 15, title: 'The Cliff Light', year: 5, sceneId: 'ch15',
    trigger: { kind: 'beatRival', rival: 'gullsreach', events: ['summer-show', 'harvest-show', 'lantern-fair'] },
    rewards: [{ kind: 'unlock', feature: 'lightGullsReach' }],
    hint: "Place above Wynn Talbot of Gull's Reach at any event after the Spring Show.",
  },
  {
    id: 16, title: 'The Foundry Light', year: 6, sceneId: 'ch16',
    trigger: { kind: 'beatRival', rival: 'portember', events: ['summer-show', 'harvest-show', 'lantern-fair'] },
    rewards: [{ kind: 'unlock', feature: 'lightPortEmber' }],
    hint: 'Place above Augustin Ferro of Port Ember at any event after the Spring Show.',
  },
  {
    id: 17, title: 'Every Light on the Coast', year: 6, sceneId: 'ch17',
    trigger: { kind: 'fairWon', minYear: 5, lampRoseStage: 3 },
    rewards: [
      { kind: 'keepsake', id: 'every-light-on-the-coast' },
      { kind: 'unlock', feature: 'coastLit' },
    ],
    hint: 'Win a Lantern Fair against the whole coast.',
  },
];

/** The chapter whose scene ends the main story (Endless opens after it). */
export const FINALE_CHAPTER = 12;

export const CHAPTER_BY_ID: Record<number, Chapter> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
