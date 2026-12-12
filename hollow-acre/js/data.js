'use strict';
/* Hollow Acre: content and tuning numbers. Everything balance-related lives here. */

const MIN_PER_SEC = 4.6;          // game minutes that pass per real second
const DAY_START = 6 * 60;         // 6:00am
const MIDNIGHT = 24 * 60;
const PASS_OUT = 26 * 60;         // 2:00am
const DAYS_PER_SEASON = 7;
const INV_SIZE = 24;
const HOTBAR = 10;

const SEASONS = [
  { id: 'spring', name: 'Spring' },
  { id: 'summer', name: 'Summer' },
  { id: 'fall', name: 'Fall' },
  { id: 'winter', name: 'Winter' },
];

/** Gold the Hollow takes at the end of each season (one season = one week). */
const TITHE_BASE = [250, 900, 3000, 6500];
function titheBase(n) {
  if (n < TITHE_BASE.length) return TITHE_BASE[n];
  return Math.round(TITHE_BASE[3] * Math.pow(1.55, n - 3) / 50) * 50;
}

// ---------------------------------------------------------------- crops
// grow: nights of watering until the first harvest. regrow: nights between later harvests.
// shape: how the plant is drawn. icon: how the produce is drawn.
const CROPS = {
  radish:    { name: 'Radish', seasons: [0], grow: 2, seed: 10, sell: 28, shape: 'root', icon: 'bulb', c: '#e2455c', d: '#a72844', l: '#5aa843' },
  leek:      { name: 'Leek', seasons: [0], grow: 3, seed: 20, sell: 55, shape: 'stalk', icon: 'leek', c: '#eef2d6', d: '#9fc27a', l: '#4f9e45' },
  pea:       { name: 'Snap pea', seasons: [0, 1], grow: 3, regrow: 2, seed: 40, sell: 26, shape: 'vine', icon: 'pod', c: '#8fd862', d: '#4f9a3a', l: '#4a9c3f' },
  moonbloom: { name: 'Moonbloom', seasons: [0], grow: 5, seed: 60, sell: 190, shape: 'flower', icon: 'bloom', c: '#c8d8ff', d: '#7f95e0', l: '#3f8a4c', rare: true },
  pepper:    { name: 'Ember pepper', seasons: [1], grow: 3, seed: 22, sell: 58, shape: 'bush', icon: 'pepper', c: '#ff6a2a', d: '#c23b16', l: '#3f8f3a' },
  corn:      { name: 'Corn', seasons: [1], grow: 4, seed: 32, sell: 92, shape: 'tall', icon: 'cob', c: '#f4d248', d: '#d19a22', l: '#5ea844' },
  tomato:    { name: 'Tomato', seasons: [1, 2], grow: 4, regrow: 2, seed: 45, sell: 34, shape: 'bush', icon: 'round', c: '#e8402f', d: '#a8261d', l: '#468f3a' },
  sunmelon:  { name: 'Sunmelon', seasons: [1], grow: 6, seed: 80, sell: 330, shape: 'melon', icon: 'melon', c: '#f5cf4a', d: '#c48a1e', l: '#4a943b', rare: true },
  wheat:     { name: 'Wheat', seasons: [2], grow: 2, seed: 6, sell: 20, shape: 'grain', icon: 'wheat', c: '#e6c472', d: '#b98d3c', l: '#9fb24a' },
  beet:      { name: 'Ruby beet', seasons: [2], grow: 3, seed: 20, sell: 58, shape: 'root', icon: 'bulb', c: '#b02550', d: '#76173a', l: '#4f9441' },
  pumpkin:   { name: 'Pumpkin', seasons: [2], grow: 5, seed: 55, sell: 210, shape: 'melon', icon: 'pumpkin', c: '#eb8a2a', d: '#b55a16', l: '#4b8a3a' },
  grape:     { name: 'Gloam grape', seasons: [2, 3], grow: 4, regrow: 2, seed: 90, sell: 75, shape: 'vine', icon: 'grapes', c: '#5b72d9', d: '#36479a', l: '#4e8a46', rare: true },
  glimmer:   { name: 'Glimmer root', seasons: [3], grow: 2, seed: 18, sell: 48, shape: 'root', icon: 'bulb', c: '#9fe8f0', d: '#4fb0c4', l: '#5a9a6a' },
  kale:      { name: 'Frost kale', seasons: [3], grow: 3, seed: 35, sell: 95, shape: 'leafy', icon: 'kale', c: '#8cc4b4', d: '#4f8577', l: '#6aa88f' },
  yam:       { name: 'Snow yam', seasons: [3], grow: 5, seed: 70, sell: 250, shape: 'root', icon: 'yam', c: '#c58fd8', d: '#8b56a3', l: '#5b9a54' },
  starpetal: { name: 'Starpetal', seasons: [3], grow: 5, seed: 90, sell: 320, shape: 'flower', icon: 'bloom', c: '#ffe68a', d: '#e0a83a', l: '#4a8a52', rare: true },
  gloomcap:  { name: 'Gloomcap', seasons: [0, 1, 2, 3], grow: 3, seed: 0, sell: 60, shape: 'mushroom', icon: 'cap', c: '#6fd6c2', d: '#3a8f84', l: '#d8c8ae', dry: true, hollow: true },
  lily:      { name: 'Hollow lily', seasons: [0, 1, 2, 3], grow: 5, seed: 0, sell: 260, shape: 'flower', icon: 'bloom', c: '#eaf4ff', d: '#9fc0e0', l: '#3d7a6a', hollow: true },
};

// ---------------------------------------------------------------- items
const ITEMS = {};
function defItem(id, o) { ITEMS[id] = Object.assign({ id, sell: 0 }, o); }

defItem('hoe', { name: 'Hoe', kind: 'tool', desc: 'Turns grass into soil you can plant in.' });
defItem('can', { name: 'Watering can', kind: 'tool', desc: 'Watered soil lets crops grow overnight. Refill it at the pond or the well.' });
defItem('axe', { name: 'Axe', kind: 'tool', desc: 'Chops twigs, stumps and trees into wood.' });
defItem('pick', { name: 'Pickaxe', kind: 'tool', desc: 'Breaks rocks and ore. Also picks up placed things and clears soil.' });
defItem('sickle', { name: 'Sickle', kind: 'tool', desc: 'Cuts weeds, clears dead crops, and fights what lives in the Hollow.' });

const SEASON_NAMES = ['Spring', 'Summer', 'Fall', 'Winter'];
function seasonList(arr) {
  if (arr.length === 4) return 'any season';
  return arr.map((i) => SEASON_NAMES[i]).join(' and ');
}

for (const id in CROPS) {
  const c = CROPS[id];
  const grows = c.regrow
    ? `Grows in ${c.grow} days, then gives another every ${c.regrow}.`
    : `Grows in ${c.grow} days.`;
  defItem(id, { name: c.name, kind: 'crop', sell: c.sell, food: Math.round(8 + c.sell * 0.18), crop: id, desc: `Sells for ${c.sell}g. Eat it for energy.` });
  defItem(id + '_seed', {
    name: c.name + ' seeds', kind: 'seed', crop: id, price: c.seed, sell: Math.floor(c.seed / 2),
    desc: `${grows} ${c.dry ? 'Needs no water. ' : ''}Plant in ${seasonList(c.seasons)}. Sells for ${c.sell}g.`,
  });
}

// Forage grows wild on the farm, two kinds per season.
const FORAGE = [['garlic', 'daffodil'], ['sweetberry', 'sunlily'], ['puffcap', 'hazelnut'], ['holly', 'rimefruit']];
defItem('garlic', { name: 'Wild garlic', kind: 'forage', sell: 18, food: 14, icon: 'garlic' });
defItem('daffodil', { name: 'Daffodil', kind: 'forage', sell: 24, icon: 'flower', c: '#ffd84a', d: '#e09a1a' });
defItem('sweetberry', { name: 'Sweetberry', kind: 'forage', sell: 20, food: 16, icon: 'berries', c: '#d23a6a', d: '#8f1f45' });
defItem('sunlily', { name: 'Sun lily', kind: 'forage', sell: 30, icon: 'flower', c: '#ff9d3a', d: '#d0601a' });
defItem('puffcap', { name: 'Puffcap', kind: 'forage', sell: 28, food: 18, icon: 'mushroom', c: '#c98f5a', d: '#8f5a32' });
defItem('hazelnut', { name: 'Hazelnut', kind: 'forage', sell: 26, food: 12, icon: 'nut' });
defItem('holly', { name: 'Holly', kind: 'forage', sell: 30, icon: 'holly' });
defItem('rimefruit', { name: 'Rimefruit', kind: 'forage', sell: 40, food: 22, icon: 'rime' });
defItem('glowcap', { name: 'Glowcap', kind: 'forage', sell: 45, food: 24, icon: 'mushroom', c: '#7de0c8', d: '#3a9f8c' });

defItem('wood', { name: 'Wood', kind: 'mat', sell: 2, desc: 'For crafting scarecrows and mulch.' });
defItem('stone', { name: 'Stone', kind: 'mat', sell: 2, desc: 'For crafting sprinklers and bombs.' });
defItem('fiber', { name: 'Fiber', kind: 'mat', sell: 1, desc: 'Cut from weeds. For crafting.' });
defItem('copper_ore', { name: 'Copper ore', kind: 'ore', sell: 8, desc: 'Upgrades tools to copper. Crafts sprinklers.' });
defItem('iron_ore', { name: 'Iron ore', kind: 'ore', sell: 15, desc: 'Upgrades tools to iron.' });
defItem('gold_ore', { name: 'Hollowgold ore', kind: 'ore', sell: 30, desc: 'Upgrades tools to hollowgold.' });
defItem('quartz', { name: 'Quartz', kind: 'gem', sell: 25, c: '#f2f6fa', d: '#b8c4d0' });
defItem('amethyst', { name: 'Amethyst', kind: 'gem', sell: 75, c: '#b57cf0', d: '#7442b8' });
defItem('ruby', { name: 'Ruby', kind: 'gem', sell: 130, c: '#f04a5a', d: '#a01a2e' });
defItem('emerald', { name: 'Emerald', kind: 'gem', sell: 170, c: '#3ee08a', d: '#16985a' });
defItem('pearl', { name: 'Hollow pearl', kind: 'gem', sell: 420, c: '#8ff5e0', d: '#2fb5a0' });
defItem('moss_gel', { name: 'Moss gel', kind: 'loot', sell: 6, desc: 'Dropped by mosslings. For salves and bombs.' });
defItem('bat_wing', { name: 'Bat wing', kind: 'loot', sell: 12 });
defItem('chitin', { name: 'Chitin', kind: 'loot', sell: 20 });
defItem('wisp_ash', { name: 'Wisp ash', kind: 'loot', sell: 34 });
defItem('old_coin', { name: 'Old coin', kind: 'loot', sell: 55, desc: 'Dug up from a glinting patch of earth.' });
defItem('trinket', { name: 'Lost trinket', kind: 'loot', sell: 95, desc: 'Somebody lost this long ago.' });

defItem('scarecrow', { name: 'Scarecrow', kind: 'place', sell: 20, desc: 'Keeps crows off crops within 7 tiles.' });
defItem('sprinkler', { name: 'Sprinkler', kind: 'place', lv: 1, sell: 40, desc: 'Waters the 4 tiles beside it every morning.' });
defItem('sprinkler2', { name: 'Quality sprinkler', kind: 'place', lv: 2, sell: 90, desc: 'Waters the 8 tiles around it every morning.' });
defItem('sprinkler3', { name: 'Hollow sprinkler', kind: 'place', lv: 3, sell: 200, desc: 'Waters a 5 by 5 square every morning.' });
defItem('mulch', { name: 'Grow mulch', kind: 'use', sell: 4, desc: 'Spread on soil: crops there grow a day faster.' });
defItem('bomb', { name: 'Bomb', kind: 'use', sell: 15, desc: 'Bursts rocks and monsters nearby. Stand back.' });
defItem('salve', { name: 'Healing salve', kind: 'food', sell: 15, hp: 45, desc: 'Restores 45 HP.' });
defItem('tonic', { name: 'Energy tonic', kind: 'food', sell: 20, food: 60, desc: 'Restores 60 energy.' });

const RECIPES = [
  { out: 'scarecrow', n: 1, need: { wood: 12, fiber: 8 } },
  { out: 'mulch', n: 5, need: { fiber: 8, wood: 2 } },
  { out: 'salve', n: 1, need: { fiber: 5, moss_gel: 2 } },
  { out: 'bomb', n: 2, need: { copper_ore: 1, stone: 6, moss_gel: 1 } },
  { out: 'sprinkler', n: 1, need: { copper_ore: 4, stone: 10 } },
  { out: 'sprinkler2', n: 1, need: { iron_ore: 4, copper_ore: 2, stone: 10 } },
  { out: 'sprinkler3', n: 1, need: { gold_ore: 4, iron_ore: 2, amethyst: 1 } },
];

/** What the peddler may stock besides seeds. Rolled each season. */
const GOODS = [
  { id: 'mulch', price: 18, odds: 1 },
  { id: 'scarecrow', price: 90, odds: 1 },
  { id: 'salve', price: 70, odds: 1 },
  { id: 'tonic', price: 110, odds: 0.6 },
  { id: 'bomb', price: 60, odds: 0.6 },
  { id: 'sprinkler', price: 300, odds: 0.5, limit: 2 },
  { id: 'sprinkler2', price: 700, odds: 0.35, limit: 1, from: 1 },
];

// ---------------------------------------------------------------- tools
const TIER_NAMES = ['Rusty', 'Copper', 'Iron', 'Hollowgold'];
const TOOL_UPGRADE = [null, { gold: 250, ore: 'copper_ore', n: 5 }, { gold: 600, ore: 'iron_ore', n: 5 }, { gold: 1500, ore: 'gold_ore', n: 5 }];
const TOOL_BASE_COST = { hoe: 2, can: 1, axe: 2, pick: 2, sickle: 0 };
const CAN_CAP = [30, 45, 70, 100];
const TOOL_POWER = [1, 2, 3, 5];          // axe and pickaxe damage per swing
const SICKLE_DMG = [10, 16, 24, 36];
/** Hoe and can reach by tier: [forward tiles, half-width]. */
const TOOL_AREA = [[1, 0], [3, 0], [3, 1], [5, 2]];

// ---------------------------------------------------------------- blessings
const BLESSINGS = {
  rain:       { name: 'Rain caller', desc: 'Rain falls at least every other day.' },
  quick:      { name: 'Quickening soil', desc: 'Crops grow 1 day faster.' },
  bounty:     { name: 'Bountiful harvest', desc: 'Harvests have a 30% chance to yield double.' },
  gilded:     { name: 'Gilded leaves', desc: 'Crops sell for 25% more.' },
  plough:     { name: "Ploughman's charm", desc: 'Your hoe and watering can reach one tier wider.' },
  bottomless: { name: 'Bottomless can', desc: 'Your watering can never runs dry.' },
  keeper:     { name: 'Seed keeper', desc: 'Harvests have a 35% chance to give back a seed.' },
  truce:      { name: "Crow's truce", desc: 'Crows never touch your crops.' },
  roots:      { name: 'Deep roots', desc: 'Watered soil stays wet for two nights.' },
  evergreen:  { name: 'Evergreen', desc: 'Crops no longer wither when the season turns.' },
  fairy:      { name: 'Fairy ring', desc: 'Each night, a few crops grow an extra day.' },
  ox:         { name: 'Ox heart', desc: '+40 max energy.' },
  swift:      { name: 'Swift feet', desc: 'Move 25% faster.' },
  second:     { name: 'Second wind', desc: 'Regain 40 energy at noon each day.' },
  feather:    { name: 'Featherweight tools', desc: 'Tools cost half as much energy.' },
  owl:        { name: 'Night owl', desc: 'Stay up until 4am, and late nights cost no energy.' },
  appetite:   { name: 'Hearty appetite', desc: 'Food restores twice as much.' },
  tongue:     { name: 'Silver tongue', desc: 'The peddler charges 25% less.' },
  interest:   { name: 'Compound interest', desc: 'Each morning, gain 6% of your gold (up to 200g).' },
  lucky:      { name: 'Lucky coin', desc: 'Each shipped stack has a 12% chance to sell for triple.' },
  pious:      { name: 'Pious offering', desc: 'Every later tithe is 20% lower.' },
  bloodpact:  { name: 'Blood pact', desc: 'Everything sells for 60% more, but the next tithe is 50% higher.', cursed: true },
  forager:    { name: "Forager's eye", desc: 'Three times as much forage, and it sells for double.' },
  woodsman:   { name: 'Woodsman', desc: 'Chop in fewer swings, and wood drops double.' },
  ironskin:   { name: 'Iron skin', desc: '+40 max HP, and take 25% less damage.' },
  keen:       { name: 'Keen edge', desc: 'Your sickle deals 60% more damage.' },
  prospector: { name: 'Prospector', desc: 'Ore veins drop an extra ore.' },
  bloodroot:  { name: 'Bloodroot', desc: 'Defeating a monster restores 6 HP.' },
  gemsense:   { name: 'Gem sense', desc: 'Gems are three times as common and sell for 50% more.' },
  delver:     { name: 'Deep delver', desc: 'Ladders turn up twice as often.' },
  grim:       { name: 'Grim harvest', desc: 'Monsters often drop seeds.' },
};

// ---------------------------------------------------------------- heirs
const TRAITS = {
  green:    { name: 'Green thumb', desc: 'Crops grow 1 day faster.' },
  strong:   { name: 'Strong back', desc: '+30 max energy.' },
  haggler:  { name: 'Haggler', desc: 'The peddler charges 15% less.' },
  brawler:  { name: 'Brawler', desc: '+30 max HP and 40% more sickle damage.' },
  miner:    { name: "Miner's child", desc: 'Starts with a copper pickaxe. Ore veins drop an extra ore.' },
  wealthy:  { name: 'Old money', desc: 'Starts with 300 more gold, but 20 less max energy.' },
  insomniac:{ name: 'Insomniac', desc: 'Stays up until 3am, and late nights cost no energy.' },
  rainmaker:{ name: 'Rainmaker', desc: 'Rain is twice as likely.' },
  forager:  { name: 'Forager', desc: 'Twice as much forage.' },
  lucky:    { name: 'Lucky star', desc: 'Blessing choices offer one more option.' },
  sprinter: { name: 'Sprinter', desc: 'Moves 15% faster.' },
  tinker:   { name: 'Tinkerer', desc: 'Starts with 2 sprinklers.' },
  frugal:   { name: 'Seed saver', desc: 'Starts with 16 more radish seeds.' },
};

const FIRST_NAMES = ['Wren', 'Ash', 'Bram', 'Juniper', 'Tamsin', 'Orrin', 'Fen', 'Rowan', 'Sorrel', 'Hollis', 'Briar', 'Linden',
  'Moss', 'Clem', 'Quill', 'Teo', 'Ines', 'Marlow', 'Pip', 'Sage', 'Alder', 'Hazel', 'Rue', 'Odile', 'Basil', 'Jory', 'Nell',
  'Ivo', 'Kit', 'Lark', 'Mabry', 'Nico', 'Oona', 'Perrin', 'Reed', 'Sable', 'Thea', 'Ulla', 'Vesper', 'Wynn', 'Yarrow', 'Zinnia'];
const SURNAMES = ['Hale', 'Thorne', 'Marsh', 'Fairweather', 'Blackwood', 'Crane', 'Ashby', 'Holloway', 'Wick', 'Bramble', 'Fenn', 'Rook'];
const SKINS = ['#f2d3b3', '#e8bf96', '#c99470', '#a8714e', '#7d5236', '#5c3b27'];
const HAIRS = ['#2b1d16', '#5a3420', '#8a5a2a', '#c98a3a', '#e3c27a', '#b8452e', '#d9d4cc', '#3a4a6a'];
const SHIRTS = ['#3f7fbf', '#c0463a', '#4f9a5a', '#d8a03a', '#7a5ab0', '#2f8f8a', '#e07a50', '#5a6a7a'];
const PANTS = ['#3a3f5a', '#5a4030', '#2f4a3a', '#4a3a5a', '#6a5a4a'];

// ---------------------------------------------------------------- family (meta progression)
const META_UPGRADES = [
  { id: 'savings', name: 'Family savings', desc: 'Start with 100 more gold per level.', cost: [4, 8, 14] },
  { id: 'cellar', name: 'Seed cellar', desc: 'Start with 8 more radish seeds per level.', cost: [3, 7] },
  { id: 'stamina', name: 'Hardy stock', desc: '+15 max energy per level.', cost: [5, 10, 16] },
  { id: 'vigor', name: 'Sturdy lineage', desc: '+20 max HP per level.', cost: [4, 9] },
  { id: 'can', name: 'Heirloom can', desc: 'Start with a copper watering can.', cost: [8] },
  { id: 'hoe', name: 'Heirloom hoe', desc: 'Start with a copper hoe.', cost: [8] },
  { id: 'pick', name: 'Heirloom pickaxe', desc: 'Start with a copper pickaxe.', cost: [7] },
  { id: 'sprinklers', name: 'Old sprinklers', desc: 'Start with 2 sprinklers per level.', cost: [6, 12] },
  { id: 'choice', name: 'Wider fortune', desc: 'Blessing choices offer one more option.', cost: [12] },
  { id: 'reroll', name: 'Second thoughts', desc: 'Reroll each blessing choice once.', cost: [10] },
  { id: 'peddler', name: "Peddler's favor", desc: 'The rare seed of the season is always in stock, 8 at a time.', cost: [9] },
  { id: 'map', name: 'Family map', desc: 'Start with the floor 5 waystone attuned.', cost: [10] },
  { id: 'gift', name: "Ancestor's gift", desc: 'Begin each run with a random blessing.', cost: [15] },
];

// ---------------------------------------------------------------- the Hollow
const MONSTERS = {
  mossling: { name: 'Mossling', hp: 18, dmg: 7, speed: 46, loot: 'moss_gel', min: 1, max: 14, r: 6 },
  gloombat: { name: 'Gloombat', hp: 13, dmg: 8, speed: 56, loot: 'bat_wing', min: 3, fly: true, r: 6 },
  crawler:  { name: 'Rootcrawler', hp: 32, dmg: 12, speed: 30, loot: 'chitin', min: 6, r: 6 },
  mimic:    { name: 'Stone mimic', hp: 44, dmg: 14, speed: 40, loot: 'ore', min: 8, r: 7 },
  wisp:     { name: 'Hollow wisp', hp: 36, dmg: 15, speed: 34, loot: 'wisp_ash', min: 11, phase: true, r: 6 },
};

const THEMES = [
  { name: 'Earthen Hollow', from: 1, floor: '#6e5640', floor2: '#5f4936', dot: '#86694c', wall: '#3a2a1f', face: '#4f3828', rim: '#8a6c50', rock: '#8e8a84', dark: 'rgba(14,9,6,', glow: '#ffcf8a' },
  { name: 'Mossy Hollow', from: 5, floor: '#4c5a44', floor2: '#414e3a', dot: '#62764f', wall: '#1f2b22', face: '#2c3b2e', rim: '#5d7a55', rock: '#7f8a7c', dark: 'rgba(6,12,9,', glow: '#b8f0a0' },
  { name: 'Frost Hollow', from: 10, floor: '#566a82', floor2: '#4b5d74', dot: '#7088a4', wall: '#232d3e', face: '#2f3c52', rim: '#8fb0d0', rock: '#a4b4c8', dark: 'rgba(6,9,18,', glow: '#a8e0ff' },
  { name: 'Ember Hollow', from: 15, floor: '#5c3d36', floor2: '#4f332e', dot: '#7a4a3c', wall: '#2a1515', face: '#3c1d1a', rim: '#b4553f', rock: '#8a7470', dark: 'rgba(16,5,4,', glow: '#ffa070' },
  { name: 'Heart of the Hollow', from: 20, floor: '#3a3646', floor2: '#322e3c', dot: '#4f4862', wall: '#141219', face: '#1f1b28', rim: '#6a5f88', rock: '#7a7488', dark: 'rgba(4,3,8,', glow: '#8ff5e0' },
];
function themeFor(floor) {
  let t = THEMES[0];
  for (const th of THEMES) if (floor >= th.from) t = th;
  return t;
}
