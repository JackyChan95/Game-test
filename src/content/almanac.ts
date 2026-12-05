import type { AlmanacBranch, AlmanacNode, LampRoseStage } from '../core/types';

// Wren's almanac. Each branch is a chain: a rank needs the one above it, and
// cost doubles with depth (1, 2, 4, 8, 16 Seeds). The Lamp branch opens in Chapter 9.

export const ALMANAC_BRANCHES: { id: AlmanacBranch; name: string; blurb: string }[] = [
  { id: 'soil', name: 'Soil', blurb: 'What goes in the ground, and when.' },
  { id: 'post', name: 'Post', blurb: 'Notes on letters, envelopes and the pressing of things.' },
  { id: 'weather', name: 'Weather', blurb: 'Fog, frost and how to leave a glasshouse alone.' },
  { id: 'lamp', name: 'Lamp', blurb: 'The back pages, unglued.' },
  { id: 'coast', name: 'Coast', blurb: "Wren's sea notes, written on the long way home. No last page: every rank can be learned again." },
];

export const ALMANAC: AlmanacNode[] = [
  {
    id: 'mossy-start', branch: 'soil', depth: 1, ranks: 1, name: 'Mossy Start',
    desc: 'Begin each Year with 10 Glowmoss already planted.',
    effect: { kind: 'mossyStart', count: 10 },
  },
  {
    id: 'deep-roots', branch: 'soil', depth: 2, ranks: 3, name: 'Deep Roots',
    desc: 'All plants +25% per rank.',
    effect: { kind: 'allPlants', pct: 25 },
  },
  {
    id: 'early-thaw', branch: 'soil', depth: 5, ranks: 1, name: 'Early Thaw',
    desc: 'Season goals −15%.',
    effect: { kind: 'goalDiscount', pct: 15 },
  },
  {
    id: 'extra-satchel', branch: 'post', depth: 1, ranks: 1, name: 'Extra Satchel',
    desc: 'One free envelope for every event you enter.',
    effect: { kind: 'eventEnvelope', count: 1 },
  },
  {
    id: 'dillys-favor', branch: 'post', depth: 2, ranks: 1, name: "Dilly's Favor",
    desc: '+15% Stamps from everything.',
    effect: { kind: 'stampMult', pct: 15 },
  },
  {
    id: 'pressing-paper', branch: 'post', depth: 3, ranks: 1, name: 'Pressing Paper',
    desc: 'Keepsake levels cost 15% fewer Petals.',
    effect: { kind: 'levelDiscount', pct: 15 },
  },
  {
    id: 'flower-press', branch: 'post', depth: 4, ranks: 1, name: 'Flower Press',
    desc: '+15% Petals from everything.',
    effect: { kind: 'petalMult', pct: 15 },
  },
  {
    id: 'fog-blanket', branch: 'weather', depth: 1, ranks: 1, name: 'Fog Blanket',
    desc: 'Time away counts for 4 hours more.',
    effect: { kind: 'offlineCapHours', hours: 4 },
  },
  {
    id: 'night-shift', branch: 'weather', depth: 2, ranks: 2, name: 'Night Shift',
    desc: 'Offline efficiency +20% per rank.',
    effect: { kind: 'offlineRate', pct: 20 },
  },
  {
    id: 'rain-gauge', branch: 'weather', depth: 4, ranks: 1, name: 'Rain Gauge',
    desc: 'Tending gives 25% more.',
    effect: { kind: 'tendMult', pct: 25 },
  },
  {
    id: 'warm-memories', branch: 'lamp', depth: 1, ranks: 1, name: 'Warm Memories',
    desc: '+1% Glow for every unique keepsake you own.',
    effect: { kind: 'perKeepsakeGlow', pct: 1 },
  },
  {
    id: 'patient-roots', branch: 'lamp', depth: 2, ranks: 1, name: 'Patient Roots',
    desc: 'Lamp Rose offerings cost 20% less.',
    effect: { kind: 'offeringDiscount', pct: 20 },
  },
  {
    id: 'every-window-lit', branch: 'lamp', depth: 3, ranks: 1, name: 'Every Window Lit',
    desc: 'Another +1% Glow for every unique keepsake you own.',
    effect: { kind: 'perKeepsakeGlow', pct: 1 },
  },
  // The Coast branch opens with Endless. Each node stands alone and never runs out.
  {
    id: 'lantern-craft', branch: 'coast', depth: 1, ranks: 0, name: 'Lantern Craft',
    desc: '+4% Pebbles at every event, per rank.',
    effect: { kind: 'pebblePct', pct: 4 },
    repeat: { base: 3, step: 1 },
  },
  {
    id: 'heirloom-strains', branch: 'coast', depth: 1, ranks: 0, name: 'Heirloom Strains',
    desc: 'All plants +20% per rank.',
    effect: { kind: 'allPlants', pct: 20 },
    repeat: { base: 2, step: 1 },
  },
  {
    id: 'pressed-deeper', branch: 'coast', depth: 1, ranks: 0, name: 'Pressed Deeper',
    desc: 'Every keepsake can level 5 higher, per rank.',
    effect: { kind: 'maxLevel', levels: 5 },
    repeat: { base: 3, step: 2 },
  },
  {
    id: 'cold-frames', branch: 'coast', depth: 1, ranks: 16, name: 'Cold Frames',
    desc: 'Frames of harbor glass along the south wall: 5% more of every plant overwinters, per rank.',
    effect: { kind: 'overwinterPct', pct: 5 },
    repeat: { base: 2, step: 1 },
  },
];

export const ALMANAC_BY_ID: Record<string, AlmanacNode> = Object.fromEntries(ALMANAC.map((n) => [n.id, n]));

// The Lamp Rose. Effects are cumulative: each stage adds to the ones before.
// At full bloom the Rose also doubles your Charm at events (balance.lampRose).
export const LAMP_ROSE_STAGES: LampRoseStage[] = [
  {
    stage: 1, name: 'First Leaf', minYear: 3, minSeason: 'spring', keepsakes: 24,
    offeringGoalFraction: 0.25, glowPct: 0.1, charm: 0,
    desc: 'One leaf, about the size of a thumbnail, glowing like a coal.',
  },
  {
    stage: 2, name: 'Bud', minYear: 3, minSeason: 'autumn', keepsakes: 28,
    offeringGoalFraction: 0.25, glowPct: 0.25, charm: 285, // spec start: +25 Charm
    desc: 'A bud, closed tight, warm as a cup of tea.',
  },
  {
    stage: 3, name: 'Lamp Rose', minYear: 4, minSeason: 'spring', keepsakes: 32,
    offeringGoalFraction: 0.25, glowPct: 0.5, charm: 0,
    desc: 'Full bloom. Too bright to look at directly, too warm to look away from. Doubles your Charm at events.',
  },
];

export const LAMP_ROSE_STAGE_NAMES = ['Twig in a Jar', ...LAMP_ROSE_STAGES.map((s) => s.name)];
