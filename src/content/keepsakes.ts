import type { CompanionId, Keepsake } from '../core/types';

// Format: title · rarity · hue · lean · source — scene seed. Each keepsake's
// scene lives in content/scenes/keepsakes*.ts under its sceneId.

const pull = (poolAfterChapter: number) => ({ kind: 'pull' as const, poolAfterChapter });
const story = (chapter: number) => ({ kind: 'story' as const, chapter });

export const KEEPSAKES: Keepsake[] = [
  // ------------------------------------------------------------- Juniper
  {
    id: 'gloves-on', title: 'Gloves On', companion: 'juniper', rarity: 'sketch', hue: 'dawn', lean: 'charm',
    source: pull(2), sceneId: 'k-gloves-on', seed: 'Pruning at 5 a.m.; she pretends not to see you.',
  },
  {
    id: 'rows', title: 'Rows', companion: 'juniper', rarity: 'sketch', hue: 'noon', lean: 'growth',
    source: pull(2), sceneId: 'k-rows', seed: 'She corrects the angle of your pot without asking.',
  },
  {
    id: 'cocoa-no-comment', title: 'Cocoa, No Comment', companion: 'juniper', rarity: 'sketch', hue: 'night', lean: 'balanced',
    source: pull(2), sceneId: 'k-cocoa-no-comment', seed: 'Cocoa on your step after a Show.',
  },
  {
    id: 'borrowed-shears', title: 'Borrowed Shears', companion: 'juniper', rarity: 'watercolor', hue: 'noon', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'starthistle', x: 1.5 },
    source: pull(2), sceneId: 'k-borrowed-shears', seed: 'Lent "because yours are an embarrassment."',
  },
  {
    id: 'second-place-ribbons', title: 'Second-Place Ribbons', companion: 'juniper', rarity: 'watercolor', hue: 'dusk', lean: 'charm',
    knack: { type: 'perHue', hue: 'dusk', charm: 4 },
    source: pull(2), sceneId: 'k-second-place-ribbons', seed: 'A drawer of every ribbon she won behind Wren.',
  },
  {
    id: 'the-dead-twig', title: 'The Dead Twig', companion: 'juniper', rarity: 'gilded', hue: 'night', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'night', pct: 12 },
    source: story(6), sceneId: 'k-the-dead-twig', seed: 'The jar she never threw out.',
  },
  {
    id: 'a-note-under-the-door', title: 'A Note Under the Door', companion: 'juniper', rarity: 'gilded', hue: 'dusk', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'dusk', pct: 10 },
    pairId: 'return-post', pairHalf: 'A',
    source: pull(2), sceneId: 'k-a-note-under-the-door', seed: '"Close your vents by a third." P.S. Good show.',
  },
  {
    id: 'return-post', title: 'Return Post', companion: 'juniper', rarity: 'gilded', hue: 'dawn', lean: 'growth',
    knack: { type: 'eventPebbles', hue: 'dawn', pct: 10 },
    pairId: 'a-note-under-the-door', pairHalf: 'B',
    source: pull(2), sceneId: 'k-return-post', seed: 'You write back and choose the P.S.',
  },

  {
    id: 'gloves-off', title: 'Gloves Off', companion: 'juniper', rarity: 'gilded', hue: 'dusk', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'dusk', pct: 12 },
    source: pull(12), sceneId: 'k-gloves-off', seed: "Grafting by hand. Her gloves go in the ribbon drawer.",
  },

  // ---------------------------------------------------------------- Theo
  {
    id: 'night-10957', title: 'Night 10,957', companion: 'theo', rarity: 'sketch', hue: 'night', lean: 'growth',
    source: story(3), sceneId: 'k-night-10957', seed: 'The logbook, open to tonight.',
  },
  {
    id: 'thermos', title: 'Thermos', companion: 'theo', rarity: 'sketch', hue: 'dawn', lean: 'growth',
    source: pull(3), sceneId: 'k-thermos', seed: 'Tea after a sleepless night.',
  },
  {
    id: 'ship-lights', title: 'Ship Lights', companion: 'theo', rarity: 'sketch', hue: 'night', lean: 'charm',
    source: pull(3), sceneId: 'k-ship-lights', seed: 'Counting the boats in.',
  },
  {
    id: 'weather-glass', title: 'Weather Glass', companion: 'theo', rarity: 'watercolor', hue: 'noon', lean: 'growth',
    knack: { type: 'offlineRate', pct: 15 },
    source: pull(3), sceneId: 'k-weather-glass', seed: 'The barometer lesson: "Fog by four."',
  },
  {
    id: '211-stairs', title: '211 Stairs', companion: 'theo', rarity: 'watercolor', hue: 'dusk', lean: 'balanced',
    knack: { type: 'neighborGrowth', pct: 20 },
    source: pull(3), sceneId: 'k-211-stairs', seed: 'Counting the stairs together, losing count.',
  },
  {
    id: 'the-empty-lamp-room', title: 'The Empty Lamp Room', companion: 'theo', rarity: 'gilded', hue: 'night', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'tidepoolOrchid', x: 1.5 },
    source: story(7), sceneId: 'k-the-empty-lamp-room', seed: 'The iron planter at the top of the tower.',
  },
  {
    id: 'torn-out-page', title: 'Torn-Out Page', companion: 'theo', rarity: 'gilded', hue: 'night', lean: 'growth',
    knack: { type: 'offlineRate', pct: 10 },
    pairId: 'a-page-back', pairHalf: 'A',
    source: pull(3), sceneId: 'k-torn-out-page', seed: 'He gives you the page about the night you arrived.',
  },
  {
    id: 'a-page-back', title: 'A Page Back', companion: 'theo', rarity: 'gilded', hue: 'dawn', lean: 'charm',
    knack: { type: 'perHue', hue: 'night', charm: 5 },
    pairId: 'torn-out-page', pairHalf: 'B',
    source: pull(3), sceneId: 'k-a-page-back', seed: 'You write an entry in his logbook.',
  },

  {
    id: 'lamp-room-lunch', title: 'Lamp-Room Lunch', companion: 'theo', rarity: 'gilded', hue: 'noon', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'night', pct: 12 },
    source: pull(12), sceneId: 'k-lamp-room-lunch', seed: 'Soup by the Rose, and a second chair.',
  },

  // --------------------------------------------------------------- Dilly
  {
    id: 'special-delivery', title: 'Special Delivery', companion: 'dilly', rarity: 'sketch', hue: 'dawn', lean: 'balanced',
    source: story(2), sceneId: 'k-special-delivery', seed: 'Your first envelope, with commentary.',
  },
  {
    id: 'coast-road', title: 'Coast Road', companion: 'dilly', rarity: 'sketch', hue: 'noon', lean: 'growth',
    source: pull(1), sceneId: 'k-coast-road', seed: 'The mail route in sideways rain.',
  },
  {
    id: 'strictly-confidential', title: 'Strictly Confidential', companion: 'dilly', rarity: 'sketch', hue: 'noon', lean: 'charm',
    source: pull(1), sceneId: 'k-strictly-confidential', seed: "Gossip she swears she isn't telling you.",
  },
  {
    id: 'stamp-album', title: 'Stamp Album', companion: 'dilly', rarity: 'watercolor', hue: 'noon', lean: 'growth',
    knack: { type: 'stampMult', pct: 10 },
    source: pull(1), sceneId: 'k-stamp-album', seed: 'A stamp from everywhere a Wickhaven letter has gone.',
  },
  {
    id: 'return-to-sender', title: 'Return to Sender', companion: 'dilly', rarity: 'watercolor', hue: 'dusk', lean: 'charm',
    knack: { type: 'stampMult', pct: 8 },
    source: pull(1), sceneId: 'k-return-to-sender', seed: 'The drawer of letters she never sent.',
  },
  {
    id: 'midnight-sorting', title: 'Midnight Sorting', companion: 'dilly', rarity: 'gilded', hue: 'night', lean: 'growth',
    knack: { type: 'neighborGrowth', pct: 15 },
    source: story(11), sceneId: 'k-midnight-sorting', seed: 'A thousand Fair invitations by lamplight.',
  },
  {
    id: 'dear-margot', title: 'Dear Margot', companion: 'dilly', rarity: 'gilded', hue: 'dusk', lean: 'charm',
    knack: { type: 'perHue', hue: 'noon', charm: 4 },
    pairId: 'dear-dilly', pairHalf: 'A',
    source: pull(11), sceneId: 'k-dear-margot', seed: 'The letter, finally sealed.',
  },
  {
    id: 'dear-dilly', title: 'Dear Dilly', companion: 'dilly', rarity: 'gilded', hue: 'dawn', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'lampLily', x: 1.5 },
    pairId: 'dear-margot', pairHalf: 'B',
    source: pull(11), sceneId: 'k-dear-dilly', seed: "Margot's reply, read in the sorting room, laughing and crying.",
  },

  {
    id: 'two-short-blasts', title: 'Two Short Blasts', companion: 'dilly', rarity: 'gilded', hue: 'night', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'dawn', pct: 12 },
    source: pull(12), sceneId: 'k-two-short-blasts', seed: "The ferry's goodnight to the postmistress.",
  },

  // --------------------------------------------------------------- Ansel
  {
    id: 'flour-handprint', title: 'Flour Handprint', companion: 'ansel', rarity: 'sketch', hue: 'dawn', lean: 'growth',
    source: pull(2), sceneId: 'k-flour-handprint', seed: 'He shakes your hand; you wear it all day.',
  },
  {
    id: 'bee-in-your-hair', title: 'Bee in Your Hair', companion: 'ansel', rarity: 'sketch', hue: 'noon', lean: 'balanced',
    source: pull(2), sceneId: 'k-bee-in-your-hair', seed: '"Don\'t move. She likes you."',
  },
  {
    id: 'losers-table', title: "Losers' Table", companion: 'ansel', rarity: 'sketch', hue: 'night', lean: 'charm',
    source: pull(2), sceneId: 'k-losers-table', seed: "Honey cake for everyone who didn't win.",
  },
  {
    id: 'last-place-again', title: 'Last Place, Again', companion: 'ansel', rarity: 'watercolor', hue: 'dusk', lean: 'charm',
    knack: { type: 'perHue', hue: 'dawn', charm: 4 },
    source: pull(2), sceneId: 'k-last-place-again', seed: "His lumpy lantern. He's delighted.",
  },
  {
    id: 'hives-at-cairn-head', title: 'The Hives at Cairn Head', companion: 'ansel', rarity: 'watercolor', hue: 'noon', lean: 'growth',
    knack: { type: 'petalMult', pct: 25 },
    source: pull(2), sceneId: 'k-hives-at-cairn-head', seed: 'Fewer hives than last year.',
  },
  {
    id: 'winter-bees', title: 'Winter Bees', companion: 'ansel', rarity: 'gilded', hue: 'night', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'moonmelon', x: 1.5 },
    source: story(10), sceneId: 'k-winter-bees', seed: 'The bees move into your glasshouse.',
  },
  {
    id: 'grandmothers-recipe', title: "Grandmother's Recipe", companion: 'ansel', rarity: 'gilded', hue: 'dawn', lean: 'growth',
    knack: { type: 'tendMult', pct: 25 },
    pairId: 'your-variation', pairHalf: 'A',
    source: pull(2), sceneId: 'k-grandmothers-recipe', seed: 'A recipe card written out for you.',
  },
  {
    id: 'your-variation', title: 'Your Variation', companion: 'ansel', rarity: 'gilded', hue: 'dusk', lean: 'charm',
    knack: { type: 'petalMult', pct: 15 },
    pairId: 'grandmothers-recipe', pairHalf: 'B',
    source: pull(2), sceneId: 'k-your-variation', seed: 'Your note in the margin; he bakes it.',
  },

  {
    id: 'glowing-honey', title: 'Glowing Honey', companion: 'ansel', rarity: 'gilded', hue: 'dawn', lean: 'charm',
    knack: { type: 'eventPebbles', hue: 'noon', pct: 12 },
    source: pull(12), sceneId: 'k-glowing-honey', seed: 'The first jar of every harvest, on your windowsill.',
  },

  // ------------------------------------------------ Wren (Postmarked, story-only)
  {
    id: 'free-to-a-good-grower', title: 'Free to a Good Grower', companion: 'wren', rarity: 'postmarked', hue: 'dawn', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'glowmoss', x: 2 },
    source: story(1), sceneId: 'k-free-to-a-good-grower', seed: 'The ad itself, folded soft.',
  },
  {
    id: 'from-the-southern-sea', title: 'From the Southern Sea', companion: 'wren', rarity: 'postmarked', hue: 'night', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'tidepoolOrchid', x: 1.5 },
    source: story(4), sceneId: 'k-from-the-southern-sea', seed: '"Did you beat her? No? Good."',
  },
  {
    id: 'it-isnt-a-lamp', title: "It Isn't a Lamp", companion: 'wren', rarity: 'postmarked', hue: 'dusk', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'starthistle', x: 1.5 },
    source: story(7), sceneId: 'k-it-isnt-a-lamp', seed: 'Four words and a pressed petal.',
  },
  {
    id: 'on-juniper', title: 'On Juniper', companion: 'wren', rarity: 'postmarked', hue: 'dawn', lean: 'charm',
    knack: { type: 'plantMult', plantId: 'emberFern', x: 1.5 },
    source: story(9), sceneId: 'k-on-juniper', seed: "Why Wren didn't leave her the glasshouse.",
  },
  {
    id: 'the-glasshouse-remembers', title: 'The Glasshouse Remembers', companion: 'wren', rarity: 'postmarked', hue: 'noon', lean: 'growth',
    knack: { type: 'plantMult', plantId: 'auroraWillow', x: 1.5 },
    source: story(11), sceneId: 'k-the-glasshouse-remembers', seed: "What the back pages didn't say.",
  },
  {
    id: 'coming-home', title: 'Coming Home', companion: 'wren', rarity: 'postmarked', hue: 'night', lean: 'charm',
    knack: { type: 'plantMult', plantId: 'lanternGourd', x: 1.5 },
    source: story(12), sceneId: 'k-coming-home', seed: 'Written on the ship, delivered by hand.',
  },
  {
    id: 'every-light-on-the-coast', title: 'Every Light on the Coast', companion: 'wren', rarity: 'postmarked', hue: 'night', lean: 'balanced',
    knack: { type: 'plantMult', plantId: 'foundryFig', x: 1.5 },
    source: story(17), sceneId: 'k-every-light-on-the-coast', seed: 'Three postcards, three relit lamps.',
  },
];

export const KEEPSAKE_BY_ID: Record<string, Keepsake> = Object.fromEntries(KEEPSAKES.map((k) => [k.id, k]));

export const PULLABLE = KEEPSAKES.filter((k) => k.source.kind === 'pull');

export const COMPANIONS: { id: CompanionId; name: string; short: string }[] = [
  { id: 'juniper', name: 'Juniper Vale', short: 'Juniper' },
  { id: 'theo', name: 'Theo Adeyemi', short: 'Theo' },
  { id: 'dilly', name: 'Odile "Dilly" Fairweather', short: 'Dilly' },
  { id: 'ansel', name: 'Ansel Lindqvist', short: 'Ansel' },
  { id: 'wren', name: 'Wren Ashdown', short: 'Wren' },
];

export const COMPANION_NAME: Record<CompanionId, string> = Object.fromEntries(
  COMPANIONS.map((c) => [c.id, c.short]),
) as Record<CompanionId, string>;

/** Companions whose pairs have Correspondence epilogues. */
export const EPILOGUE_SCENE: Partial<Record<CompanionId, string>> = {
  juniper: 'epilogue-juniper',
  theo: 'epilogue-theo',
  dilly: 'epilogue-dilly',
  ansel: 'epilogue-ansel',
};
