'use strict';
/* Hollow Acre: the rules. Reads and writes S; reaches the screen only through emit(). */

let S = null;   // the run: plain JSON, saved every morning
let M = null;   // modifiers from the heir's trait, blessings and family upgrades
let FAM = null; // family progress that outlives each heir

const RUN_KEY = 'hollow-acre.run.v1';
const FAM_KEY = 'hollow-acre.family.v1';
/** Runtime-only state, never saved. */
const RT = { aim: null, busy: false };

// ---------------------------------------------------------------- randomness kept in the save
function rnd() {
  S.rs = (S.rs + 0x6d2b79f5) >>> 0;
  let t = S.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const rchance = (p) => rnd() < p;
const rpick = (arr) => arr[Math.floor(rnd() * arr.length)];
function rshuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  return arr;
}

// ---------------------------------------------------------------- calendar
const seasonNo = (day) => Math.floor(((day == null ? S.day : day) - 1) / DAYS_PER_SEASON);
const seasonIdx = (day) => seasonNo(day) % 4;
const dayInSeason = (day) => (((day == null ? S.day : day) - 1) % DAYS_PER_SEASON) + 1;
const yearNo = () => Math.floor(seasonNo() / 4) + 1;
const daysToTithe = () => DAYS_PER_SEASON - dayInSeason();
function titheDue() { return Math.round(titheBase(seasonNo()) * M.titheMult * S.titheBump / 10) * 10; }
const isWet = (w) => w === 'rain' || w === 'storm' || w === 'snow';

// ---------------------------------------------------------------- family
function loadFamily() {
  FAM = Store.get(FAM_KEY);
  if (!FAM || FAM.v !== 1) {
    FAM = { v: 1, seeds: 0, lv: {}, runs: 0, wins: 0, best: 0, history: [], surname: SURNAMES[Math.floor(Math.random() * SURNAMES.length)] };
  }
}
function saveFamily() { Store.set(FAM_KEY, FAM); }
const famLv = (id) => FAM.lv[id] || 0;
function famCost(u) { const l = famLv(u.id); return l < u.cost.length ? u.cost[l] : null; }
function buyFamily(id) {
  const u = META_UPGRADES.find((x) => x.id === id);
  const c = u && famCost(u);
  if (c == null || FAM.seeds < c) return false;
  FAM.seeds -= c; FAM.lv[id] = famLv(id) + 1; saveFamily();
  return true;
}

function rollHeirs(n) {
  const r = () => Math.random();
  const pick = (a) => a[Math.floor(r() * a.length)];
  const traits = Object.keys(TRAITS).sort(() => r() - 0.5);
  const names = FIRST_NAMES.slice().sort(() => r() - 0.5);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      name: names[i] + ' ' + FAM.surname, trait: traits[i],
      look: { skin: pick(SKINS), hair: pick(HAIRS), shirt: pick(SHIRTS), pants: pick(PANTS), style: Math.floor(r() * 3) },
    });
  }
  return out;
}

// ---------------------------------------------------------------- modifiers
function computeMods() {
  const b = (id) => S.blessings.includes(id);
  const t = S.heir.trait;
  const lv = (id) => S.fam[id] || 0;
  M = {
    growBonus: (b('quick') ? 1 : 0) + (t === 'green' ? 1 : 0),
    bounty: b('bounty') ? 0.3 : 0,
    cropSell: b('gilded') ? 1.25 : 1,
    sellAll: b('bloodpact') ? 1.6 : 1,
    areaBonus: b('plough') ? 1 : 0,
    bottomless: b('bottomless'),
    seedKeep: b('keeper') ? 0.35 : 0,
    noCrows: b('truce'),
    wetNights: b('roots') ? 2 : 1,
    evergreen: b('evergreen'),
    fairy: b('fairy'),
    maxEnergy: 100 + (b('ox') ? 40 : 0) + (t === 'strong' ? 30 : 0) + (t === 'wealthy' ? -20 : 0) + 15 * lv('stamina'),
    speed: (b('swift') ? 1.25 : 1) * (t === 'sprinter' ? 1.15 : 1),
    secondWind: b('second'),
    toolMult: b('feather') ? 0.5 : 1,
    lateLimit: b('owl') ? 28 * 60 : t === 'insomniac' ? 27 * 60 : PASS_OUT,
    noLatePenalty: b('owl') || t === 'insomniac',
    foodMult: b('appetite') ? 2 : 1,
    shopMult: (b('tongue') ? 0.75 : 1) * (t === 'haggler' ? 0.85 : 1),
    interest: b('interest'),
    lucky: b('lucky') ? 0.12 : 0,
    titheMult: b('pious') ? 0.8 : 1,
    forageMult: (b('forager') ? 3 : 1) * (t === 'forager' ? 2 : 1),
    forageSell: b('forager') ? 2 : 1,
    woodMult: b('woodsman') ? 2 : 1,
    axeBonus: b('woodsman') ? 2 : 0,
    maxHp: 100 + (b('ironskin') ? 40 : 0) + (t === 'brawler' ? 30 : 0) + 20 * lv('vigor'),
    dmgTaken: b('ironskin') ? 0.75 : 1,
    sickleMult: (b('keen') ? 1.6 : 1) * (t === 'brawler' ? 1.4 : 1),
    oreBonus: (b('prospector') ? 1 : 0) + (t === 'miner' ? 1 : 0),
    lifesteal: b('bloodroot') ? 6 : 0,
    gemMult: b('gemsense') ? 3 : 1,
    gemSell: b('gemsense') ? 1.5 : 1,
    ladderMult: b('delver') ? 2 : 1,
    seedDrop: b('grim') ? 0.35 : 0.05,
    rainMult: t === 'rainmaker' ? 2 : 1,
    rainCaller: b('rain'),
    choices: 3 + (t === 'lucky' ? 1 : 0) + lv('choice'),
  };
}

// ---------------------------------------------------------------- a new heir
function newRun(heir) {
  const seed = (Math.random() * 4294967296) >>> 0;
  const fam = Object.assign({}, FAM.lv);
  S = {
    v: 1, seed, rs: (seed ^ 0x5bd1e995) >>> 0,
    heir, gen: FAM.runs + 1, fam,
    day: 1, time: DAY_START,
    gold: 150 + 100 * (fam.savings || 0) + (heir.trait === 'wealthy' ? 300 : 0),
    earned: 0, energy: 0, hp: 0,
    blessings: [],
    tools: { hoe: fam.hoe ? 1 : 0, can: fam.can ? 1 : 0, axe: 0, pick: (fam.pick || heir.trait === 'miner') ? 1 : 0, sickle: 0 },
    water: 0,
    inv: new Array(INV_SIZE).fill(null), sel: 0,
    loc: 'farm', farm: genFarm(seed), hol: null,
    waystones: fam.map ? [1, 5] : [1], relics: [],
    deepest: 0, weather: 'sun', event: null, sale: false, tremor: false,
    shipped: [], shop: null,
    tithesPaid: 0, titheBump: 1, endless: false, won: false, over: null,
    stats: { harvested: 0, monsters: 0, crafted: 0, floors: 0 },
    flags: {},
    p: spawnPlayer(),
    pending: [], rerolls: 0,
    report: null,
  };
  computeMods();
  S.energy = M.maxEnergy; S.hp = M.maxHp; S.water = canCap();
  for (const t of ['hoe', 'can', 'axe', 'pick', 'sickle']) invAdd(t, 1);
  invAdd('radish_seed', 10 + 8 * (fam.cellar || 0) + (heir.trait === 'frugal' ? 16 : 0));
  const spr = 2 * (fam.sprinklers || 0) + (heir.trait === 'tinker' ? 2 : 0);
  if (spr) invAdd('sprinkler', spr);
  if (fam.gift) {
    const pool = Object.keys(BLESSINGS).filter((b) => !BLESSINGS[b].cursed);
    takeBlessing(rpick(pool), true);
  }
  rollShop();
  S.report = {
    day: 1, first: true, lines: [
      `${heir.name} inherits Hollow Acre, and the pact that comes with it.`,
      `At the end of each season, the Hollow takes its tithe. This season it wants ${fmtGold(titheDue())}.`,
    ],
  };
  saveRun();
}

function spawnPlayer() {
  return { x: FARM_SPOTS.spawn.x * TILE + 8, y: FARM_SPOTS.spawn.y * TILE + 12, dir: 0, act: null, inv: 0, kx: 0, ky: 0, walk: 0 };
}

function saveRun() { if (S && !S.over) Store.set(RUN_KEY, S); }
function loadRun() {
  const s = Store.get(RUN_KEY);
  if (!s || s.v !== 1) return false;
  S = s; computeMods();
  return true;
}
function hasSave() { const s = Store.get(RUN_KEY); return !!(s && s.v === 1); }

// ---------------------------------------------------------------- inventory
const isTool = (id) => ITEMS[id] && ITEMS[id].kind === 'tool';
function invCount(id) { let n = 0; for (const s of S.inv) if (s && s.id === id) n += s.n; return n; }
function invFits(id) {
  if (!isTool(id)) for (const s of S.inv) if (s && s.id === id) return true;
  return S.inv.some((s) => !s);
}
/** Returns how many did not fit. */
function invAdd(id, n) {
  if (!isTool(id)) {
    for (const s of S.inv) if (s && s.id === id) { s.n += n; emit('inv'); return 0; }
  }
  const i = S.inv.findIndex((s) => !s);
  if (i < 0) return n;
  S.inv[i] = { id, n };
  emit('inv');
  return 0;
}
function invRemove(id, n) {
  for (let i = S.inv.length - 1; i >= 0 && n > 0; i--) {
    const s = S.inv[i];
    if (!s || s.id !== id) continue;
    const k = Math.min(n, s.n);
    s.n -= k; n -= k;
    if (s.n <= 0) S.inv[i] = null;
  }
  emit('inv');
}
function selItem() { return S.inv[S.sel]; }
function swapSlots(a, b) { const t = S.inv[a]; S.inv[a] = S.inv[b]; S.inv[b] = t; emit('inv'); }

/** Give items straight to the bag, or drop what doesn't fit. */
function give(id, n, px, py) {
  const left = invAdd(id, n);
  emit('pickup', { id, n: n - left, x: px, y: py });
  if (left) { spawnDrop(id, left, px, py); emit('toast', 'Your bag is full.'); }
}

function spawnDrop(id, n, px, py) {
  const m = loc();
  const a = Math.random() * Math.PI * 2;
  m.drops.push({ id, n, x: px, y: py, z: 4, vz: 70 + Math.random() * 30, vx: Math.cos(a) * 28, vy: Math.sin(a) * 18, t: 0 });
}

// ---------------------------------------------------------------- map access
const loc = () => (S.loc === 'farm' ? S.farm : S.hol);
const inb = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
const objAt = (m, x, y) => (inb(m, x, y) ? m.obj[y * m.w + x] : null);
function structIn(m, x, y) {
  if (!m.structs) return null;
  for (const s of m.structs) if (x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h) return s;
  return null;
}
const SOLID = { tree: 1, rock: 1, boulder: 1, stump: 1, twig: 1, weed: 1, scarecrow: 1, sprinkler: 1, meteor: 1, chest: 1, waystone: 1 };
/** mode 0: walkers. mode 1: flyers and wisps (cross rocks and water, never walls). */
function tileSolid(m, x, y, mode) {
  if (!inb(m, x, y)) return true;
  const i = y * m.w + x;
  const g = m.ground[i];
  if (g === G_WALL) return true;
  if (mode === 1) return false;
  if (g === G_WATER) return true;
  if (m.structs && structIn(m, x, y)) return true;
  const o = m.obj[i];
  return !!(o && SOLID[o.t]);
}
function boxBlocked(m, x, y, hw, hh, mode) {
  const x0 = Math.floor((x - hw) / TILE), x1 = Math.floor((x + hw - 0.01) / TILE);
  const y0 = Math.floor((y - hh) / TILE), y1 = Math.floor((y - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tileSolid(m, tx, ty, mode)) return true;
  return false;
}
function moveEntity(e, dx, dy, hw, hh, mode) {
  const m = loc();
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  const sx = dx / steps, sy = dy / steps;
  let hitX = false, hitY = false;
  for (let k = 0; k < steps; k++) {
    if (sx) { if (!boxBlocked(m, e.x + sx, e.y, hw, hh, mode)) e.x += sx; else hitX = true; }
    if (sy) { if (!boxBlocked(m, e.x, e.y + sy, hw, hh, mode)) e.y += sy; else hitY = true; }
  }
  return { hitX, hitY };
}

const ptile = () => ({ x: Math.floor(S.p.x / TILE), y: Math.floor((S.p.y - 3) / TILE) });
function targetTile() {
  const pt = ptile();
  const a = RT.aim;
  if (a && Math.max(Math.abs(a.x - pt.x), Math.abs(a.y - pt.y)) === 1) return { x: a.x, y: a.y };
  const d = DIRS[S.p.dir];
  return { x: pt.x + d[0], y: pt.y + d[1] };
}
function faceToward(t) {
  const pt = ptile();
  const dx = t.x - pt.x, dy = t.y - pt.y;
  if (!dx && !dy) return;
  if (Math.abs(dx) > Math.abs(dy)) S.p.dir = dx < 0 ? 1 : 2;
  else if (Math.abs(dy) > Math.abs(dx)) S.p.dir = dy < 0 ? 3 : 0;
  else if (!((S.p.dir === 1 && dx < 0) || (S.p.dir === 2 && dx > 0) || (S.p.dir === 3 && dy < 0) || (S.p.dir === 0 && dy > 0))) S.p.dir = dx < 0 ? 1 : 2;
}

// ---------------------------------------------------------------- tools
const canCap = () => CAN_CAP[S.tools.can];
const effTier = (tool) => Math.min(3, S.tools[tool] + ((tool === 'hoe' || tool === 'can') ? M.areaBonus : 0));
function toolCost(tool) {
  let c = TOOL_BASE_COST[tool];
  if (tool === 'hoe' || tool === 'can') c += effTier(tool);
  return Math.round(c * M.toolMult);
}
function areaTiles(tx, ty, dir, tier) {
  const [f, hw] = TOOL_AREA[tier];
  const d = DIRS[dir], px = -d[1], py = d[0];
  const out = [];
  for (let k = 0; k < f; k++) for (let l = -hw; l <= hw; l++) out.push([tx + d[0] * k + px * l, ty + d[1] * k + py * l]);
  return out;
}
function spend(n) { S.energy = Math.max(0, S.energy - n); }
function tired(cost) {
  if (cost > 0 && S.energy < cost) { emit('toast', S.energy <= 0 ? 'You are exhausted. Eat something, or sleep.' : 'Not enough energy for that.'); emit('sfx', 'nope'); return true; }
  return false;
}

/** The main action button: harvest, open, pick up, or use what you hold. */
function useAt(t) {
  const p = S.p;
  if (p.act || RT.busy) return;
  faceToward(t);
  if (interactAt(t, true)) return;
  const it = selItem();
  if (!it) return;
  const def = ITEMS[it.id];
  switch (def.kind) {
    case 'tool': {
      const cost = toolCost(it.id);
      if (it.id !== 'can' || !isWaterSource(t.x, t.y)) { if (tired(cost)) return; }
      p.act = { tool: it.id, t: 0, dur: it.id === 'sickle' ? 0.26 : 0.32, hit: false, tx: t.x, ty: t.y, dir: p.dir };
      emit('sfx', 'swing');
      return;
    }
    case 'seed': plant(t, it); return;
    case 'place': place(t, it); return;
    case 'use':
      if (it.id === 'mulch') spreadMulch(t);
      else if (it.id === 'bomb') dropBomb(t);
      return;
    case 'food': eatSlot(S.sel); return;
    default:
      if (def.food && !RT.foodHint) { RT.foodHint = 1; emit('toast', 'Press F (or the eat button) to eat this.'); }
  }
}

/** Returns true if something was there to interact with. */
function interactAt(t, fromUse) {
  const m = loc();
  if (S.loc === 'farm') {
    const st = structIn(m, t.x, t.y);
    if (st) { interactStruct(st); return true; }
  }
  const o = objAt(m, t.x, t.y);
  const i = t.y * m.w + t.x;
  if (o) {
    if (o.t === 'crop' && !o.dead && cropReady(o, i)) { harvest(t.x, t.y); return true; }
    if (o.t === 'forage') {
      m.obj[i] = null;
      give(o.id, 1, t.x * TILE + 8, t.y * TILE + 8);
      emit('sfx', 'pop');
      return true;
    }
    if (o.t === 'ladder') { descend(); return true; }
    if (o.t === 'rope') { leaveHollow(); return true; }
    if (o.t === 'chest' && !o.open) { openChest(o); return true; }
    if (o.t === 'waystone') { attune(); return true; }
  }
  if (!fromUse) {
    // The tile you stand on (a ladder or the rope).
    const pt = ptile();
    const po = objAt(m, pt.x, pt.y);
    if (po && po.t === 'ladder') { descend(); return true; }
    if (po && po.t === 'rope') { leaveHollow(); return true; }
    if (o && o.t === 'crop' && !o.dead) { emit('toast', cropStatus(o, i)); return true; }
  }
  return false;
}

function cropStatus(o, i) {
  const c = CROPS[o.c];
  const left = cropNeed(o, i) - o.g;
  const wet = S.farm.wet[i] > 0 || c.dry;
  return `${c.name}: ready in ${left} day${left === 1 ? '' : 's'}${wet ? '' : ' (needs water)'}.`;
}

function interactStruct(st) {
  switch (st.t) {
    case 'house': emit('open', 'sleep'); break;
    case 'bin': emit('open', 'ship'); break;
    case 'stall': emit('open', 'shop'); break;
    case 'shrine': emit('open', 'shrine'); break;
    case 'well': {
      const it = selItem();
      if (it && it.id === 'can') refill();
      else emit('toast', 'The well is deep and cold. Hold your watering can to fill it.');
      break;
    }
    case 'cave':
      if (S.waystones.length > 1) emit('open', 'floors');
      else enterHollow(1);
      break;
  }
}

function isWaterSource(x, y) {
  if (S.loc !== 'farm') return false;
  const m = S.farm;
  if (!inb(m, x, y)) return false;
  const st = structIn(m, x, y);
  if (st && st.t === 'well') return true;
  return m.ground[y * m.w + x] === G_WATER && seasonIdx() !== 3;
}
function refill() {
  S.water = canCap();
  emit('sfx', 'splash');
  emit('toast', 'Watering can filled.');
}

function updateAct(dt) {
  const a = S.p.act;
  if (!a) return;
  a.t += dt;
  if (!a.hit && a.t >= a.dur * 0.5) { a.hit = true; applyTool(a); }
  if (a.t >= a.dur) S.p.act = null;
}

function applyTool(a) {
  const m = loc();
  switch (a.tool) {
    case 'hoe': {
      if (S.loc !== 'farm') { emit('sfx', 'thud'); return; }
      let did = 0;
      for (const [x, y] of areaTiles(a.tx, a.ty, a.dir, effTier('hoe'))) did += till(m, x, y);
      if (did) { spend(toolCost('hoe')); emit('sfx', 'till'); }
      else { emit('sfx', 'thud'); hoeHint(m, a.tx, a.ty); }
      return;
    }
    case 'can': {
      if (isWaterSource(a.tx, a.ty)) { refill(); return; }
      if (S.loc === 'farm' && inb(m, a.tx, a.ty) && m.ground[a.ty * m.w + a.tx] === G_WATER) { emit('toast', 'The pond is frozen. Use the well.'); return; }
      if (S.water <= 0 && !M.bottomless) { emit('toast', 'Your can is empty. Refill it at the pond or the well.'); emit('sfx', 'nope'); return; }
      let did = 0;
      if (S.loc === 'farm') for (const [x, y] of areaTiles(a.tx, a.ty, a.dir, effTier('can'))) did += waterTile(m, x, y);
      emit('fx', { kind: 'water', x: a.tx * TILE + 8, y: a.ty * TILE + 8 });
      emit('sfx', 'water');
      if (!did) return;
      if (!M.bottomless) S.water--;
      spend(toolCost('can'));
      return;
    }
    case 'axe': hitTile(m, a.tx, a.ty, 'axe', TOOL_POWER[S.tools.axe] + M.axeBonus); return;
    case 'pick': hitTile(m, a.tx, a.ty, 'pick', TOOL_POWER[S.tools.pick]); return;
    case 'sickle': sickleSwing(a); return;
  }
}

/** Says why the hoe did nothing, so a new player isn't left guessing. */
function hoeHint(m, x, y) {
  if (!inb(m, x, y) || structIn(m, x, y)) return;
  const o = m.obj[y * m.w + x];
  const g = m.ground[y * m.w + x];
  if (o) {
    if (o.t === 'weed') emit('toast', 'Cut the weeds with your sickle first.');
    else if (o.t === 'twig' || o.t === 'stump' || o.t === 'tree') emit('toast', 'Clear that with your axe first.');
    else if (o.t === 'rock' || o.t === 'boulder' || o.t === 'meteor') emit('toast', 'Break that with your pickaxe first.');
  } else if (g === G_PATH) emit('toast', 'The path is packed too hard to till.');
}

function till(m, x, y) {
  if (!inb(m, x, y) || structIn(m, x, y)) return 0;
  const i = y * m.w + x;
  const o = m.obj[i];
  if (o && o.t === 'crop' && o.dead) { m.obj[i] = null; emit('fx', { kind: 'leaf', x: x * TILE + 8, y: y * TILE + 10 }); return 1; }
  if (m.ground[i] !== G_GRASS) return 0;
  if (o && o.t !== 'glint') return 0;
  if (o && o.t === 'glint') { m.obj[i] = null; digGlint(x, y); }
  m.ground[i] = G_SOIL;
  if (isWet(S.weather)) m.wet[i] = 1;
  emit('tile', { x, y });
  emit('fx', { kind: 'dirt', x: x * TILE + 8, y: y * TILE + 10 });
  return 1;
}

function digGlint(x, y) {
  const si = seasonIdx();
  const roll = rnd();
  const px = x * TILE + 8, py = y * TILE + 8;
  if (roll < 0.3) give('old_coin', 1, px, py);
  else if (roll < 0.45) give('trinket', 1, px, py);
  else if (roll < 0.75) {
    const seeds = Object.keys(CROPS).filter((id) => CROPS[id].seasons[0] === si && !CROPS[id].hollow);
    give(rpick(seeds) + '_seed', rint(2, 4), px, py);
  } else if (roll < 0.9) give(rpick(['quartz', 'amethyst']), 1, px, py);
  else { const g = rint(30, 90); S.gold += g; S.earned += g; emit('float', { text: '+' + g + 'g', x: px, y: py, color: '#f2c14e' }); emit('gold'); }
  emit('sfx', 'treasure');
}

function waterTile(m, x, y) {
  if (!inb(m, x, y)) return 0;
  const i = y * m.w + x;
  if (m.ground[i] !== G_SOIL) return 0;
  if (m.wet[i] < M.wetNights) { m.wet[i] = M.wetNights; emit('tile', { x, y }); }
  return 1;
}

const NEEDS = { weed: 'any', twig: 'axe', stump: 'axe', tree: 'axe', rock: 'pick', boulder: 'pick', meteor: 'pick' };

function hitTile(m, x, y, tool, power) {
  if (!inb(m, x, y)) return;
  const i = y * m.w + x;
  // A sleeping mimic looks just like a rock.
  if (S.loc === 'hollow') {
    const mo = monsterAtTile(x, y);
    if (mo) { if (!tired(2)) { spend(2); damageMonster(mo, TOOL_POWER[S.tools.pick] * 4, DIRS[S.p.dir]); } return; }
  }
  const o = m.obj[i];
  const cost = toolCost(tool);
  if (!o) {
    if (tool === 'pick' && S.loc === 'farm' && m.ground[i] === G_SOIL) {
      if (tired(cost)) return;
      m.ground[i] = G_GRASS; m.wet[i] = 0; m.mulch[i] = 0;
      spend(cost); emit('tile', { x, y }); emit('sfx', 'till');
    } else emit('sfx', 'whiff');
    return;
  }
  if (tool === 'pick' && (o.t === 'scarecrow' || o.t === 'sprinkler')) {
    const id = o.t === 'scarecrow' ? 'scarecrow' : ['', 'sprinkler', 'sprinkler2', 'sprinkler3'][o.lv];
    if (!invFits(id)) { emit('toast', 'Your bag is full.'); return; }
    m.obj[i] = null; give(id, 1, x * TILE + 8, y * TILE + 8); emit('sfx', 'pop');
    return;
  }
  if (o.t === 'crop' && o.dead) { m.obj[i] = null; emit('fx', { kind: 'leaf', x: x * TILE + 8, y: y * TILE + 10 }); emit('sfx', 'cut'); return; }
  const need = NEEDS[o.t];
  if (!need) { emit('sfx', 'whiff'); return; }
  if (need !== 'any' && need !== tool) {
    emit('toast', need === 'axe' ? 'That needs the axe.' : 'That needs the pickaxe.');
    emit('sfx', 'nope');
    return;
  }
  if (o.b) { emit('toast', "This old tree won't budge."); emit('sfx', 'thud'); return; }
  if (tired(cost)) return;
  spend(cost);
  o.hp -= power;
  const px = x * TILE + 8, py = y * TILE + 9;
  emit('fx', { kind: tool === 'pick' ? 'chip' : 'wood', x: px, y: py, tone: o.tone });
  emit('sfx', tool === 'pick' ? 'clink' : 'chop');
  if (o.t === 'tree') emit('shake', { tile: i, amt: 1 });
  if (o.hp <= 0) breakObject(m, x, y, o);
}

function breakObject(m, x, y, o) {
  const i = y * m.w + x;
  const px = x * TILE + 8, py = y * TILE + 9;
  const drop = (id, n) => { for (let k = 0; k < n; k++) spawnDrop(id, 1, px, py); };
  m.obj[i] = null;
  switch (o.t) {
    case 'weed':
      if (rchance(0.6)) drop('fiber', 1);
      if (rchance(0.04)) { const s = Object.keys(CROPS).filter((id) => CROPS[id].seasons[0] === seasonIdx() && !CROPS[id].hollow); drop(rpick(s) + '_seed', 1); }
      emit('fx', { kind: 'leaf', x: px, y: py });
      emit('sfx', 'cut');
      break;
    case 'twig': drop('wood', rint(1, 2) * M.woodMult); emit('fx', { kind: 'wood', x: px, y: py }); break;
    case 'stump': drop('wood', rint(4, 6) * M.woodMult); emit('fx', { kind: 'wood', x: px, y: py }); emit('sfx', 'crack'); break;
    case 'tree':
      drop('wood', rint(7, 10) * M.woodMult);
      m.obj[i] = { t: 'stump', hp: 5 };
      emit('fx', { kind: 'fall', x: px, y: py });
      emit('sfx', 'fall');
      break;
    case 'boulder': drop('stone', rint(6, 9)); if (rchance(0.5)) drop('copper_ore', rint(1, 2)); emit('fx', { kind: 'burst', x: px, y: py }); emit('sfx', 'crack'); break;
    case 'meteor':
      drop('gold_ore', rint(2, 4)); drop('iron_ore', rint(2, 3)); drop('stone', 4); drop(rpick(['amethyst', 'ruby', 'emerald']), 1);
      emit('fx', { kind: 'burst', x: px, y: py }); emit('sfx', 'crack');
      break;
    case 'rock': {
      if (S.loc === 'farm') { drop('stone', rint(1, 2)); if (rchance(0.07)) drop('copper_ore', 1); }
      else {
        if (rchance(0.7)) drop('stone', 1);
        if (o.k === 'copper' || o.k === 'iron' || o.k === 'gold') drop(o.k + '_ore', 1 + M.oreBonus + (rchance(0.3) ? 1 : 0));
        if (o.k === 'gem') drop(o.gem, 1);
        if (o.k === 'stone' && rchance(0.04 * M.gemMult)) drop(gemFor(S.hol.floor, { next: rnd, chance: rchance, weighted: weightedR }), 1);
        S.hol.broken++; S.hol.rocks--;
        maybeLadder(x, y, false);
      }
      emit('fx', { kind: 'burst', x: px, y: py, tone: o.tone });
      emit('sfx', 'crack');
      break;
    }
  }
}

function weightedR(pairs) {
  let total = 0;
  for (const p of pairs) total += p[1];
  let x = rnd() * total;
  for (const p of pairs) { x -= p[1]; if (x < 0) return p[0]; }
  return pairs[pairs.length - 1][0];
}

function sickleSwing(a) {
  const m = loc();
  const d = DIRS[a.dir], px = -d[1], py = d[0];
  for (const l of [0, -1, 1]) {
    const x = a.tx + px * l, y = a.ty + py * l;
    const o = objAt(m, x, y);
    if (!o) continue;
    if (o.t === 'weed') breakObject(m, x, y, o);
    else if (o.t === 'crop' && o.dead) { m.obj[y * m.w + x] = null; emit('fx', { kind: 'leaf', x: x * TILE + 8, y: y * TILE + 10 }); }
  }
  if (S.loc !== 'hollow') return;
  const p = S.p;
  const cx = p.x, cy = p.y - 7;
  for (const mo of S.hol.mons) {
    if (mo.dead) continue;
    const mx = mo.x - cx, my = (mo.y - 6) - cy;
    const dist = Math.hypot(mx, my);
    const r = MONSTERS[mo.t].r;
    if (dist > 22 + r) continue;
    const dot = dist > 0 ? (mx * d[0] + my * d[1]) / dist : 1;
    if (dot < 0.15 && dist > 9) continue;
    let dmg = Math.round(SICKLE_DMG[S.tools.sickle] * M.sickleMult * (0.85 + rnd() * 0.3));
    const crit = rchance(0.08);
    if (crit) dmg *= 2;
    damageMonster(mo, dmg, d, crit);
  }
}

// ---------------------------------------------------------------- crops
function cropNeed(o, i) {
  const c = CROPS[o.c];
  const base = o.r ? c.regrow : c.grow;
  return Math.max(1, base - M.growBonus - (S.farm.mulch[i] ? 1 : 0));
}
const cropReady = (o, i) => !o.dead && o.g >= cropNeed(o, i);
function cropStage(o, i) {
  const need = cropNeed(o, i);
  if (o.g >= need) return 4;
  if (o.r) return 3;
  if (o.g <= 0) return 0;
  return Math.min(3, 1 + Math.floor((o.g / need) * 3));
}

function plant(t, it) {
  const m = loc();
  if (S.loc !== 'farm') { emit('toast', 'Seeds need farm soil.'); return; }
  if (!inb(m, t.x, t.y)) return;
  const i = t.y * m.w + t.x;
  if (m.ground[i] !== G_SOIL) { if (!m.obj[i]) emit('toast', 'Till the ground with your hoe first.'); return; }
  if (m.obj[i]) return;
  const cid = ITEMS[it.id].crop;
  const c = CROPS[cid];
  const si = seasonIdx();
  if (!c.seasons.includes(si)) { emit('toast', `${c.name} won't grow in ${SEASONS[si].name}.`); emit('sfx', 'nope'); return; }
  m.obj[i] = { t: 'crop', c: cid, g: 0 };
  invRemove(it.id, 1);
  emit('fx', { kind: 'dirt', x: t.x * TILE + 8, y: t.y * TILE + 11 });
  emit('sfx', 'plant');
}

function harvest(x, y) {
  const m = S.farm;
  const i = y * m.w + x;
  const o = m.obj[i];
  const c = CROPS[o.c];
  const n = M.bounty && rchance(M.bounty) ? 2 : 1;
  const px = x * TILE + 8, py = y * TILE + 6;
  give(o.c, n, px, py);
  if (M.seedKeep && rchance(M.seedKeep)) give(o.c + '_seed', 1, px, py);
  S.stats.harvested += n;
  if (c.regrow) { o.g = 0; o.r = 1; } else m.obj[i] = null;
  emit('fx', { kind: 'harvest', x: px, y: py, color: c.c });
  emit('sfx', n > 1 ? 'harvest2' : 'harvest');
  if (n > 1) emit('float', { text: 'Double!', x: px, y: py - 8, color: '#ffe36b' });
}

function place(t, it) {
  const m = loc();
  if (S.loc !== 'farm') { emit('toast', 'That belongs on the farm.'); return; }
  if (!inb(m, t.x, t.y) || structIn(m, t.x, t.y)) return;
  const i = t.y * m.w + t.x;
  if (m.obj[i] || m.ground[i] === G_WATER) { emit('toast', 'Something is in the way.'); return; }
  const def = ITEMS[it.id];
  m.obj[i] = it.id === 'scarecrow' ? { t: 'scarecrow' } : { t: 'sprinkler', lv: def.lv };
  invRemove(it.id, 1);
  emit('sfx', 'place');
}

function spreadMulch(t) {
  const m = loc();
  if (S.loc !== 'farm' || !inb(m, t.x, t.y)) return;
  const i = t.y * m.w + t.x;
  if (m.ground[i] !== G_SOIL) { emit('toast', 'Spread mulch on tilled soil.'); return; }
  if (m.mulch[i]) { emit('toast', 'This soil is already mulched.'); return; }
  m.mulch[i] = 1;
  invRemove('mulch', 1);
  emit('tile', { x: t.x, y: t.y });
  emit('fx', { kind: 'dirt', x: t.x * TILE + 8, y: t.y * TILE + 10 });
  emit('sfx', 'plant');
}

function dropBomb(t) {
  const m = loc();
  if (tileSolid(m, t.x, t.y, 0)) { emit('toast', 'No room to set a bomb there.'); return; }
  m.bombs.push({ x: t.x * TILE + 8, y: t.y * TILE + 12, t: 1.6 });
  invRemove('bomb', 1);
  emit('sfx', 'fuse');
}

function updateBombs(dt) {
  const m = loc();
  for (const b of m.bombs) {
    b.t -= dt;
    if (b.t > 0) continue;
    b.done = true;
    const bx = Math.floor(b.x / TILE), by = Math.floor((b.y - 4) / TILE);
    for (let y = by - 2; y <= by + 2; y++) for (let x = bx - 2; x <= bx + 2; x++) {
      if (!inb(m, x, y) || Math.hypot(x - bx, y - by) > 2.5) continue;
      const o = m.obj[y * m.w + x];
      if (o && (o.t === 'rock' || o.t === 'weed' || o.t === 'twig' || o.t === 'boulder' || o.t === 'stump' || (o.t === 'tree' && !o.b))) breakObject(m, x, y, o);
    }
    if (S.loc === 'hollow') {
      for (const mo of S.hol.mons) {
        const dd = Math.hypot(mo.x - b.x, mo.y - b.y);
        if (!mo.dead && dd < 44) damageMonster(mo, 60, [Math.sign(mo.x - b.x), Math.sign(mo.y - b.y)]);
      }
    }
    const pd = Math.hypot(S.p.x - b.x, S.p.y - b.y);
    if (pd < 34) { S.p.inv = 0; hurtPlayer(25, b.x, b.y); }
    emit('fx', { kind: 'boom', x: b.x, y: b.y - 6 });
    emit('shake', { amt: 6 });
    emit('sfx', 'boom');
  }
  m.bombs = m.bombs.filter((b) => !b.done);
}

// ---------------------------------------------------------------- eating, crafting, buying, shipping
function eatSlot(i) {
  const s = S.inv[i];
  if (!s) return false;
  const it = ITEMS[s.id];
  if (!it.food && !it.hp) { emit('toast', `You can't eat ${it.name.toLowerCase()}.`); return false; }
  const e = it.food ? Math.round(it.food * M.foodMult) : 0;
  const h = Math.round((it.hp || (it.food || 0) / 2) * M.foodMult);
  if ((!e || S.energy >= M.maxEnergy) && (!h || S.hp >= M.maxHp)) { emit('toast', "You're already full."); return false; }
  S.energy = Math.min(M.maxEnergy, S.energy + e);
  S.hp = Math.min(M.maxHp, S.hp + h);
  invRemove(s.id, 1);
  emit('sfx', 'eat');
  emit('float', { text: e ? `+${e} energy` : `+${h} HP`, x: S.p.x, y: S.p.y - 26, color: e ? '#9be36a' : '#ff8a7a' });
  return true;
}

function canCraft(r) { for (const id in r.need) if (invCount(id) < r.need[id]) return false; return true; }
function craft(r) {
  if (!canCraft(r)) return false;
  if (!invFits(r.out)) { emit('toast', 'Your bag is full.'); return false; }
  for (const id in r.need) invRemove(id, r.need[id]);
  invAdd(r.out, r.n);
  S.stats.crafted++;
  emit('sfx', 'craft');
  return true;
}

function priceOf(base) { return Math.max(1, Math.ceil(base * M.shopMult * (S.sale ? 0.7 : 1))); }
function sellPrice(id) {
  const it = ITEMS[id];
  let p = it.sell;
  if (it.kind === 'crop') p *= M.cropSell;
  if (it.kind === 'forage') p *= M.forageSell;
  if (it.kind === 'gem') p *= M.gemSell;
  return Math.floor(p * M.sellAll);
}

function rollShop() {
  const si = seasonIdx();
  const seeds = [];
  for (const id in CROPS) {
    const c = CROPS[id];
    if (c.hollow || c.seasons[0] !== si) continue;
    if (c.rare) {
      if (S.fam.peddler) seeds.push({ id: id + '_seed', base: c.seed, qty: 8 });
      else if (rchance(0.65)) seeds.push({ id: id + '_seed', base: c.seed, qty: 5 });
    } else seeds.push({ id: id + '_seed', base: c.seed, qty: null });
  }
  const goods = [];
  for (const g of GOODS) {
    if (g.from && seasonNo() < g.from) continue;
    if (rchance(g.odds)) goods.push({ id: g.id, base: g.price, qty: g.limit || null });
  }
  S.shop = { seeds, goods };
}

function buy(entry, n) {
  n = entry.qty == null ? n : Math.min(n, entry.qty);
  if (n <= 0) return false;
  const cost = priceOf(entry.base) * n;
  if (S.gold < cost) { emit('toast', 'Not enough gold.'); emit('sfx', 'nope'); return false; }
  if (!invFits(entry.id)) { emit('toast', 'Your bag is full.'); return false; }
  S.gold -= cost;
  invAdd(entry.id, n);
  if (entry.qty != null) entry.qty -= n;
  emit('gold');
  emit('sfx', 'buy');
  return true;
}

function upgradeCost(tool) {
  const next = S.tools[tool] + 1;
  if (next > 3) return null;
  const u = TOOL_UPGRADE[next];
  return { gold: priceOf(u.gold), ore: u.ore, n: u.n, tier: next };
}
function upgradeTool(tool) {
  const c = upgradeCost(tool);
  if (!c) return false;
  if (S.gold < c.gold || invCount(c.ore) < c.n) { emit('toast', 'You need more gold or ore.'); emit('sfx', 'nope'); return false; }
  S.gold -= c.gold; invRemove(c.ore, c.n);
  S.tools[tool] = c.tier;
  if (tool === 'can') S.water = canCap();
  emit('gold'); emit('inv'); emit('sfx', 'upgrade');
  return true;
}

function shipSlot(i, n) {
  const s = S.inv[i];
  if (!s || !ITEMS[s.id].sell || isTool(s.id)) return;
  n = Math.min(n, s.n);
  const b = S.shipped.find((x) => x.id === s.id);
  if (b) b.n += n; else S.shipped.push({ id: s.id, n });
  s.n -= n;
  if (s.n <= 0) S.inv[i] = null;
  emit('inv'); emit('sfx', 'ship');
}
function unship(k) {
  const b = S.shipped[k];
  if (!b || !invFits(b.id)) return;
  invAdd(b.id, b.n);
  S.shipped.splice(k, 1);
}
const shippedValue = () => S.shipped.reduce((a, b) => a + sellPrice(b.id) * b.n, 0);

// ---------------------------------------------------------------- blessings
function blessingOffer() {
  const pool = Object.keys(BLESSINGS).filter((id) => !S.blessings.includes(id));
  rshuffle(pool);
  // Keep at most one cursed pact in a hand.
  const out = [];
  let cursed = 0;
  for (const id of pool) {
    if (BLESSINGS[id].cursed && cursed++) continue;
    out.push(id);
    if (out.length >= M.choices) break;
  }
  return out;
}
function takeBlessing(id, silent) {
  if (S.blessings.includes(id)) return;
  const before = M;
  S.blessings.push(id);
  if (id === 'bloodpact') S.titheBump = 1.5;
  computeMods();
  if (before) {
    S.energy = Math.min(M.maxEnergy, S.energy + Math.max(0, M.maxEnergy - before.maxEnergy));
    S.hp = Math.min(M.maxHp, S.hp + Math.max(0, M.maxHp - before.maxHp));
  }
  if (id === 'bottomless') S.water = canCap();
  if (!silent) emit('sfx', 'bless');
}

// ---------------------------------------------------------------- the Hollow
function enterHollow(floor) {
  const seed = (S.seed ^ Math.imul(S.day, 7919) ^ Math.imul(floor, 104729) ^ rint(0, 1 << 30)) >>> 0;
  S.hol = genFloor(floor, seed, { gemMult: M.gemMult * (S.tremor ? 2 : 1), relicTaken: S.relics.includes(floor) });
  S.loc = 'hollow';
  S.deepest = Math.max(S.deepest, floor);
  S.stats.floors++;
  S.p.x = S.hol.spawn.x * TILE + 8; S.p.y = S.hol.spawn.y * TILE + 14; S.p.dir = 0; S.p.act = null; S.p.kx = S.p.ky = 0;
  emit('loc');
  emit('sfx', 'descend');
  emit('banner', `Floor ${floor}`);
}
function descend() { enterHollow(S.hol.floor + 1); }
function leaveHollow() {
  S.loc = 'farm'; S.hol = null;
  S.p.x = FARM_SPOTS.caveFront.x * TILE + 8; S.p.y = FARM_SPOTS.caveFront.y * TILE + 13; S.p.dir = 0; S.p.act = null; S.p.kx = S.p.ky = 0;
  emit('loc');
  emit('sfx', 'ascend');
}
function attune() {
  const f = S.hol.floor;
  if (S.waystones.includes(f)) { emit('toast', `The waystone hums. You can start from floor ${f}.`); return; }
  S.waystones.push(f);
  S.waystones.sort((a, b) => a - b);
  emit('toast', `Waystone attuned. Next time you can start from floor ${f}.`);
  emit('sfx', 'bless');
  emit('fx', { kind: 'sparkle', x: S.p.x, y: S.p.y - 16 });
}
function openChest(o) {
  o.open = 1;
  const x = S.p.x, y = S.p.y - 10;
  emit('sfx', 'treasure');
  if (o.relic) {
    S.relics.push(S.hol.floor);
    emit('open', 'blessing', { source: 'relic' });
    return;
  }
  const f = S.hol.floor;
  const roll = rnd();
  if (roll < 0.4) { const g = rint(40, 90) + f * 12; S.gold += g; S.earned += g; emit('float', { text: '+' + g + 'g', x, y, color: '#f2c14e' }); emit('gold'); }
  else if (roll < 0.6) give('bomb', rint(2, 3), x, y);
  else if (roll < 0.8) give(rchance(0.5) ? 'gloomcap_seed' : 'lily_seed', rint(2, 4), x, y);
  else give(gemFor(f, { next: rnd, chance: rchance, weighted: weightedR }), 1, x, y);
}

function monsterAtTile(x, y) {
  if (!S.hol) return null;
  for (const mo of S.hol.mons) {
    if (mo.dead) continue;
    if (Math.floor(mo.x / TILE) === x && Math.floor((mo.y - 3) / TILE) === y) return mo;
  }
  return null;
}

function damageMonster(mo, dmg, dir, crit) {
  if (mo.dead) return;
  if (mo.st === 'dormant') { mo.st = 'chase'; emit('toast', 'The rock opens its eyes!'); }
  mo.hp -= dmg;
  mo.fl = 0.14;
  mo.stun = 0.18;
  const kb = MONSTERS[mo.t].fly ? 190 : 150;
  mo.kx = (dir[0] || 0) * kb; mo.ky = (dir[1] || 0) * kb;
  emit('float', { text: String(dmg), x: mo.x, y: mo.y - 16, color: crit ? '#ffd84a' : '#ffffff', big: crit });
  emit('sfx', 'hit');
  emit('fx', { kind: 'hit', x: mo.x, y: mo.y - 6 });
  if (mo.hp <= 0) killMonster(mo);
}

function killMonster(mo) {
  mo.dead = true;
  const def = MONSTERS[mo.t];
  const h = S.hol;
  S.stats.monsters++;
  const px = mo.x, py = mo.y - 4;
  if (def.loot === 'ore') { spawnDrop(oreFor(h.floor, { next: rnd, chance: rchance, weighted: weightedR }) + '_ore', 1, px, py); spawnDrop('stone', 1, px, py); if (rchance(0.3)) spawnDrop(gemFor(h.floor, { next: rnd, chance: rchance, weighted: weightedR }), 1, px, py); }
  else if (rchance(0.65)) spawnDrop(def.loot, 1, px, py);
  if (rchance(M.seedDrop)) {
    const si = seasonIdx();
    const pool = Object.keys(CROPS).filter((id) => CROPS[id].seasons.includes(si) && !CROPS[id].hollow && !CROPS[id].rare);
    spawnDrop(rpick(pool) + '_seed', 1, px, py);
  }
  if (rchance(0.05)) spawnDrop('gloomcap_seed', 1, px, py);
  if (h.floor >= 12 && rchance(0.03)) spawnDrop('lily_seed', 1, px, py);
  if (M.lifesteal) { S.hp = Math.min(M.maxHp, S.hp + M.lifesteal); emit('float', { text: '+' + M.lifesteal, x: S.p.x, y: S.p.y - 26, color: '#ff8a7a' }); }
  emit('fx', { kind: 'poof', x: px, y: py, color: mo.t === 'mossling' ? '#7fcf5a' : mo.t === 'wisp' ? '#8ff5e0' : '#9a8aa8' });
  emit('sfx', 'kill');
  const alive = h.mons.filter((m) => !m.dead).length;
  maybeLadder(Math.floor(mo.x / TILE), Math.floor((mo.y - 3) / TILE), alive === 0);
}

function maybeLadder(x, y, force) {
  const h = S.hol;
  if (h.ladder) return;
  const p = force ? 1 : Math.min(0.5, (0.07 + 0.45 / (h.rocks + 2)) * M.ladderMult);
  if (!rchance(p) && !(h.rocks <= 2)) return;
  if (!inb(h, x, y) || h.ground[y * h.w + x] !== G_FLOOR || h.obj[y * h.w + x]) {
    // Find the nearest free floor tile.
    let best = null, bd = 1e9;
    for (let yy = y - 3; yy <= y + 3; yy++) for (let xx = x - 3; xx <= x + 3; xx++) {
      if (!inb(h, xx, yy) || h.ground[yy * h.w + xx] !== G_FLOOR || h.obj[yy * h.w + xx]) continue;
      const d = Math.abs(xx - x) + Math.abs(yy - y);
      if (d < bd) { bd = d; best = [xx, yy]; }
    }
    if (!best) return;
    [x, y] = best;
  }
  h.obj[y * h.w + x] = { t: 'ladder' };
  h.ladder = true;
  emit('fx', { kind: 'sparkle', x: x * TILE + 8, y: y * TILE + 8 });
  emit('sfx', 'ladder');
  emit('toast', 'A way down opens up.');
}

function hurtPlayer(dmg, fx, fy) {
  const p = S.p;
  if (p.inv > 0 || RT.busy || S.hp <= 0) return;
  dmg = Math.max(1, Math.round(dmg * M.dmgTaken));
  S.hp -= dmg;
  p.inv = 1.0;
  const dx = p.x - fx, dy = p.y - fy, d = Math.hypot(dx, dy) || 1;
  p.kx = dx / d * 170; p.ky = dy / d * 170;
  p.act = null;
  emit('float', { text: '-' + dmg, x: p.x, y: p.y - 26, color: '#ff6a5a', big: true });
  emit('sfx', 'hurt');
  emit('shake', { amt: 4 });
  if (S.hp <= 0) { S.hp = 0; emit('endday', 'faint'); }
}

function updateMonsters(dt) {
  const h = S.hol, p = S.p;
  for (const mo of h.mons) {
    if (mo.dead) continue;
    const def = MONSTERS[mo.t];
    const mode = def.fly || def.phase ? 1 : 0;
    mo.ph += dt;
    if (mo.fl > 0) mo.fl -= dt;
    if (mo.kx || mo.ky) {
      moveEntity(mo, mo.kx * dt, mo.ky * dt, def.r, 8, mode);
      const k = Math.pow(0.002, dt);
      mo.kx *= k; mo.ky *= k;
      if (Math.abs(mo.kx) + Math.abs(mo.ky) < 6) mo.kx = mo.ky = 0;
    }
    if (mo.stun > 0) { mo.stun -= dt; continue; }
    const dx = p.x - mo.x, dy = p.y - mo.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d, uy = dy / d;
    mo.tm -= dt;
    if (Math.abs(dx) > 1) mo.face = dx < 0 ? -1 : 1;
    switch (mo.t) {
      case 'mossling': {
        if (mo.st === 'hop') {
          moveEntity(mo, mo.vx * dt, mo.vy * dt, def.r, 8, 0);
          if (mo.tm <= 0) { mo.st = 'idle'; mo.tm = 0.5 + Math.random() * 0.6; }
        } else if (mo.tm <= 0) {
          mo.st = 'hop'; mo.tm = 0.32;
          if (d < 130) { mo.vx = ux * def.speed * 2.3; mo.vy = uy * def.speed * 2.3; }
          else { const a = Math.random() * 6.28; mo.vx = Math.cos(a) * 40; mo.vy = Math.sin(a) * 40; }
        }
        break;
      }
      case 'gloombat': {
        if (d < 150) {
          const wob = Math.sin(mo.ph * 7) * 0.8;
          moveEntity(mo, (ux - uy * wob) * def.speed * dt, (uy + ux * wob) * def.speed * dt, def.r, 8, 1);
        } else {
          moveEntity(mo, Math.cos(mo.ph) * 20 * dt, Math.sin(mo.ph * 1.3) * 20 * dt, def.r, 8, 1);
        }
        break;
      }
      case 'crawler': {
        if (mo.st === 'charge') {
          const r = moveEntity(mo, mo.vx * dt, mo.vy * dt, def.r, 8, 0);
          if (r.hitX || r.hitY || mo.tm <= 0) { mo.st = 'rest'; mo.tm = 0.9; emit('shake', { amt: 1 }); }
        } else if (mo.st === 'wind') {
          if (mo.tm <= 0) { mo.st = 'charge'; mo.tm = 1.1; }
        } else if (mo.st === 'rest') {
          if (mo.tm <= 0) mo.st = 'idle';
        } else {
          if (mo.tm <= 0) { const a = Math.random() * 6.28; mo.vx = Math.cos(a) * 18; mo.vy = Math.sin(a) * 18; mo.tm = 1.2 + Math.random(); }
          moveEntity(mo, mo.vx * dt, mo.vy * dt, def.r, 8, 0);
          const aligned = Math.abs(dx) < 10 || Math.abs(dy) < 10;
          if (aligned && d < 120 && d > 14) {
            mo.st = 'wind'; mo.tm = 0.45;
            if (Math.abs(dx) < 10) { mo.vx = 0; mo.vy = Math.sign(dy) * 165; } else { mo.vy = 0; mo.vx = Math.sign(dx) * 165; }
          }
        }
        break;
      }
      case 'mimic': {
        if (mo.st === 'dormant') { if (d < 24) { mo.st = 'chase'; emit('sfx', 'growl'); } break; }
        moveEntity(mo, ux * def.speed * dt, uy * def.speed * dt, def.r, 8, 0);
        break;
      }
      case 'wisp': {
        moveEntity(mo, ux * def.speed * dt, uy * def.speed * dt, def.r, 8, 1);
        if (mo.tm <= 0) {
          mo.tm = 3.5 + Math.random() * 2;
          if (d < 170) {
            for (let k = 0; k < 12; k++) {
              const a = Math.random() * 6.28, r = 26 + Math.random() * 20;
              const nx = p.x + Math.cos(a) * r, ny = p.y + Math.sin(a) * r;
              if (!boxBlocked(h, nx, ny, 5, 6, 0)) {
                emit('fx', { kind: 'poof', x: mo.x, y: mo.y - 6, color: '#8ff5e0' });
                mo.x = nx; mo.y = ny;
                emit('sfx', 'blink');
                break;
              }
            }
          }
        }
        break;
      }
    }
    if (mo.st !== 'dormant' && Math.hypot(p.x - mo.x, (p.y - 4) - (mo.y - 4)) < def.r + 6) hurtPlayer(mo.dmg, mo.x, mo.y);
  }
  if (h.mons.some((m) => m.dead)) h.mons = h.mons.filter((m) => !m.dead);
}

// ---------------------------------------------------------------- drops on the ground
function updateDrops(dt) {
  const m = loc();
  const p = S.p;
  for (const d of m.drops) {
    d.t += dt;
    if (d.z > 0 || d.vz > 0) {
      d.vz -= 300 * dt; d.z += d.vz * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.z <= 0) { d.z = 0; d.vz = d.vz < -50 ? -d.vz * 0.35 : 0; d.vx *= 0.5; d.vy *= 0.5; }
    }
    if (d.t < 0.45) continue;
    const dx = p.x - d.x, dy = (p.y - 6) - d.y, dist = Math.hypot(dx, dy);
    if (dist < 44 && invFits(d.id)) {
      const sp = 60 + (44 - dist) * 6;
      d.x += dx / dist * sp * dt; d.y += dy / dist * sp * dt;
      if (dist < 7) {
        invAdd(d.id, d.n);
        d.gone = true;
        emit('pickup', { id: d.id, n: d.n, x: d.x, y: d.y });
        emit('sfx', 'pickup');
      }
    }
  }
  if (m.drops.some((d) => d.gone)) m.drops = m.drops.filter((d) => !d.gone);
}

// ---------------------------------------------------------------- the main update
/** input: { mx, my, use, interact } (movement axes in -1..1, buttons held/pressed this frame). */
function update(dt, input) {
  const p = S.p;
  if (p.inv > 0) p.inv -= dt;
  if (p.kx || p.ky) {
    moveEntity(p, p.kx * dt, p.ky * dt, 5, 6, 0);
    const k = Math.pow(0.0015, dt);
    p.kx *= k; p.ky *= k;
    if (Math.abs(p.kx) + Math.abs(p.ky) < 8) p.kx = p.ky = 0;
  }
  updateAct(dt);
  let moving = false;
  if (!p.act && (input.mx || input.my)) {
    const ix = input.mx, iy = input.my;
    if (Math.abs(ix) > Math.abs(iy) + 0.01) p.dir = ix < 0 ? 1 : 2;
    else if (Math.abs(iy) > 0.01) p.dir = iy < 0 ? 3 : 0;
    const len = Math.hypot(ix, iy);
    const k = len > 1 ? 1 / len : 1;
    const spd = 80 * M.speed * (S.energy <= 0 ? 0.65 : 1);
    const dx = ix * k * spd * dt, dy = iy * k * spd * dt;
    const r = moveEntity(p, dx, dy, 5, 6, 0);
    const m = loc();
    // Corner help: slide around the edge of a blocking tile.
    if (r.hitX && Math.abs(iy) < 0.3) nudge(p, m, 'y', Math.sign(dx), spd * dt);
    if (r.hitY && Math.abs(ix) < 0.3) nudge(p, m, 'x', Math.sign(dy), spd * dt);
    moving = true;
  }
  p.walk = moving ? p.walk + dt : 0;
  if (input.interact && !p.act) { const t = targetTile(); faceToward(t); interactAt(t, false); }
  if (input.use) useAt(targetTile());
  updateDrops(dt);
  updateBombs(dt);
  if (S.loc === 'hollow') updateMonsters(dt);
  updateClock(dt);
}

function nudge(p, m, axis, dirSign, step) {
  for (let d = 1; d <= 6; d++) {
    for (const s of [-1, 1]) {
      const ox = axis === 'x' ? s * d : 0, oy = axis === 'y' ? s * d : 0;
      const ax = axis === 'y' ? dirSign * 2 : 0, ay = axis === 'x' ? dirSign * 2 : 0;
      if (!boxBlocked(m, p.x + ox, p.y + oy, 5, 6, 0) && !boxBlocked(m, p.x + ox + ax, p.y + oy + ay, 5, 6, 0)) {
        const mv = Math.min(d, step);
        if (axis === 'x') p.x += s * mv; else p.y += s * mv;
        return;
      }
    }
  }
}

function updateClock(dt) {
  S.time += dt * MIN_PER_SEC;
  if (M.secondWind && !S.flags.sw && S.time >= 12 * 60) {
    S.flags.sw = 1;
    S.energy = Math.min(M.maxEnergy, S.energy + 40);
    emit('toast', 'Second wind: +40 energy.');
  }
  if (!S.flags.late && S.time >= MIDNIGHT) { S.flags.late = 1; emit('toast', "It's getting late. Head to bed soon."); }
  if (!S.flags.later && S.time >= M.lateLimit - 60) { S.flags.later = 1; emit('toast', 'You can barely keep your eyes open...'); }
  if (S.time >= M.lateLimit) emit('endday', 'passout');
}

// ---------------------------------------------------------------- night
function endDay(reason) {
  const rep = { day: S.day, lines: [], ship: [], shipTotal: 0, reason };
  const late = S.time >= MIDNIGHT && !M.noLatePenalty;
  if (reason === 'passout') {
    const loss = Math.min(Math.floor(S.gold * 0.1), 250);
    S.gold -= loss;
    rep.lines.push(`You passed out in the night. Someone carried you home and took ${fmtGold(loss)} for the trouble.`);
  } else if (reason === 'faint') {
    const loss = Math.floor(S.gold * 0.25);
    S.gold -= loss;
    rep.lines.push(`You collapsed in the Hollow. Something dragged you back up, and ${fmtGold(loss)} went missing along the way.`);
  }
  S.loc = 'farm'; S.hol = null;

  // Shipping.
  let total = 0;
  for (const s of S.shipped) {
    let v = sellPrice(s.id) * s.n;
    const lucky = M.lucky > 0 && rchance(M.lucky);
    if (lucky) v *= 3;
    total += v;
    rep.ship.push({ id: s.id, n: s.n, v, lucky });
  }
  S.shipped = [];
  S.gold += total; S.earned += total; rep.shipTotal = total;

  growCrops(rep);

  const endedSeason = dayInSeason() === DAYS_PER_SEASON;
  const due = endedSeason ? titheDue() : 0;
  S.day++;
  if (endedSeason) {
    if (S.gold >= due) {
      S.gold -= due; S.tithesPaid++; S.titheBump = 1;
      rep.tithe = { due, paid: true };
      if (S.tithesPaid === 4 && !S.endless) { S.won = true; rep.won = true; S.pending.push('victory'); }
      S.pending.push('blessing');
    } else {
      rep.tithe = { due, paid: false };
      S.over = 'lost';
      S.report = rep;
      return rep;
    }
    computeMods();
    witherCrops(rep);
    rollShop();
  }
  morning(rep, reason, late);
  S.report = rep;
  saveRun();
  return rep;
}

function growCrops(rep) {
  const f = S.farm;
  const grow = [];
  for (let i = 0; i < f.obj.length; i++) {
    const o = f.obj[i];
    if (!o || o.t !== 'crop' || o.dead) continue;
    const c = CROPS[o.c];
    if (f.wet[i] > 0 || c.dry) { o.g++; grow.push(i); }
  }
  for (let i = 0; i < f.wet.length; i++) if (f.wet[i] > 0) f.wet[i]--;
  if (M.fairy && grow.length) {
    const lucky = rshuffle(grow.filter((i) => !cropReady(f.obj[i], i))).slice(0, 3);
    for (const i of lucky) f.obj[i].g++;
    if (lucky.length) rep.lines.push(`The fairy ring hummed: ${lucky.length} crop${lucky.length > 1 ? 's' : ''} grew an extra day.`);
  }
}

function witherCrops(rep) {
  if (M.evergreen) return;
  const si = seasonIdx();
  const f = S.farm;
  let n = 0;
  for (const o of f.obj) {
    if (o && o.t === 'crop' && !o.dead && !CROPS[o.c].seasons.includes(si)) { o.dead = 1; n++; }
  }
  if (n) rep.lines.push(`${n} crop${n > 1 ? 's' : ''} withered as ${SEASONS[si].name} arrived.`);
}

function rollWeather() {
  const si = seasonIdx();
  const base = [0.28, 0.2, 0.28, 0.32][si] * M.rainMult;
  let wet = rchance(Math.min(0.85, base));
  if (M.rainCaller && !isWet(S.weather)) wet = true;
  S.weather = !wet ? 'sun' : si === 3 ? 'snow' : (si === 1 && rchance(0.4)) ? 'storm' : 'rain';
}

function freeGrass(f, x, y) {
  if (!inb(f, x, y)) return false;
  const i = y * f.w + x;
  if (f.ground[i] !== G_GRASS || f.obj[i] || structIn(f, x, y)) return false;
  return Math.abs(x - FARM_SPOTS.spawn.x) + Math.abs(y - FARM_SPOTS.spawn.y) > 2;
}
function randomFreeGrass(f) {
  for (let k = 0; k < 80; k++) {
    const x = rint(3, f.w - 4), y = rint(3, f.h - 4);
    if (freeGrass(f, x, y)) return [x, y];
  }
  return null;
}

function morning(rep, reason, late) {
  const f = S.farm;
  const si = seasonIdx();
  rollWeather();
  if (isWet(S.weather)) for (let i = 0; i < f.ground.length; i++) if (f.ground[i] === G_SOIL) f.wet[i] = Math.max(f.wet[i], 1);

  // Sprinklers.
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const o = f.obj[y * f.w + x];
    if (!o || o.t !== 'sprinkler') continue;
    const r = o.lv === 3 ? 2 : 1;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (!dx && !dy) continue;
      if (o.lv === 1 && dx && dy) continue;
      const tx = x + dx, ty = y + dy;
      if (inb(f, tx, ty) && f.ground[ty * f.w + tx] === G_SOIL) f.wet[ty * f.w + tx] = Math.max(f.wet[ty * f.w + tx], M.wetNights);
    }
  }

  // Crows.
  if (si !== 3 && !M.noCrows) {
    const crops = [], guards = [];
    for (let i = 0; i < f.obj.length; i++) {
      const o = f.obj[i];
      if (o && o.t === 'crop' && !o.dead) crops.push(i);
      if (o && o.t === 'scarecrow') guards.push([i % f.w, (i / f.w) | 0]);
    }
    if (crops.length >= 10) {
      let eaten = 0;
      for (const i of rshuffle(crops)) {
        if (eaten >= 3) break;
        const x = i % f.w, y = (i / f.w) | 0;
        if (guards.some(([gx, gy]) => Math.hypot(gx - x, gy - y) <= 7.5)) continue;
        if (rchance(0.035)) { f.obj[i] = null; eaten++; }
      }
      if (eaten) rep.lines.push(`Crows got into the field and ate ${eaten} crop${eaten > 1 ? 's' : ''}. A scarecrow would help.`);
    }
  }

  // Daily event.
  S.event = null; S.sale = false; S.tremor = false;
  if (S.day > 2 && rchance(0.35)) {
    const ev = rpick(['fairy', 'meteor', 'sale', 'forage', 'tremor']);
    S.event = ev;
    if (ev === 'fairy') {
      const cands = [];
      for (let i = 0; i < f.obj.length; i++) { const o = f.obj[i]; if (o && o.t === 'crop' && !o.dead && !cropReady(o, i)) cands.push(i); }
      const n = Math.min(cands.length, rint(4, 8));
      for (const i of rshuffle(cands).slice(0, n)) f.obj[i].g++;
      rep.lines.push(n ? `A fairy danced through the field. ${n} crop${n > 1 ? 's' : ''} grew overnight.` : 'A fairy passed by, but found nothing growing.');
    } else if (ev === 'meteor') {
      const spot = randomFreeGrass(f);
      if (spot) { f.obj[spot[1] * f.w + spot[0]] = { t: 'meteor', hp: 12 }; rep.lines.push('Something fell from the sky last night and landed on the farm.'); }
      else S.event = null;
    } else if (ev === 'sale') rep.lines.push('The peddler is having a sale: 30% off everything today.');
    else if (ev === 'forage') rep.lines.push('Wild things grew all over the farm overnight.');
    else if (ev === 'tremor') { S.tremor = true; rep.lines.push('The Hollow trembled in the night. Its gems glitter brighter today.'); }
    if (ev === 'sale') S.sale = true;
  }

  // New weeds, forage and glinting earth.
  for (let k = rint(2, 5); k > 0; k--) { const s = randomFreeGrass(f); if (s) f.obj[s[1] * f.w + s[0]] = { t: 'weed', v: rint(0, 1), hp: 1 }; }
  let forage = 0;
  for (const o of f.obj) if (o && o.t === 'forage') forage++;
  const fc = Math.round(rint(2, 4) * M.forageMult * (S.event === 'forage' ? 3 : 1));
  for (let k = 0; k < fc && forage < 30; k++) { const s = randomFreeGrass(f); if (s) { f.obj[s[1] * f.w + s[0]] = { t: 'forage', id: rpick(FORAGE[si]) }; forage++; } }
  for (let k = rint(0, 2); k > 0; k--) { const s = randomFreeGrass(f); if (s) f.obj[s[1] * f.w + s[0]] = { t: 'glint' }; }

  if (M.interest) {
    const g = Math.min(200, Math.floor(S.gold * 0.06));
    if (g > 0) { S.gold += g; S.earned += g; rep.lines.push(`Compound interest paid ${fmtGold(g)}.`); }
  }

  let e = M.maxEnergy;
  if (reason === 'passout' || reason === 'faint') e = Math.round(M.maxEnergy * 0.5);
  else if (late) { e = Math.round(M.maxEnergy * 0.75); rep.lines.push('You went to bed late and woke up tired.'); }
  S.energy = e; S.hp = M.maxHp;
  S.time = DAY_START; S.flags = {};
  S.p = spawnPlayer();
  f.bombs = [];
}

/** Heirloom seeds earned by the run that just ended. */
function runReward(outcome) {
  const extra = S.endless ? Math.max(0, S.tithesPaid - 4) * 3 : 0;
  const base = S.tithesPaid * 3 + Math.floor(S.earned / 1000) + Math.floor(S.deepest / 5) * 2 + (S.won ? 10 : 0) + extra;
  // Quitting before paying anything earns only what the run actually achieved.
  const quit = outcome === 'gave up' || outcome === 'abandoned';
  return quit && !S.tithesPaid ? base : Math.max(1, base);
}

function finishRun(outcome) {
  const seeds = runReward(outcome);
  FAM.seeds += seeds;
  FAM.runs++;
  if (S.won) FAM.wins++;
  FAM.best = Math.max(FAM.best || 0, S.tithesPaid);
  FAM.history.unshift({
    name: S.heir.name, trait: S.heir.trait, look: S.heir.look,
    outcome, won: S.won, day: S.day, season: seasonIdx(Math.max(1, S.day - (outcome === 'lost' ? 1 : 0))), tithes: S.tithesPaid, earned: S.earned, deepest: S.deepest, seeds,
  });
  FAM.history = FAM.history.slice(0, 30);
  saveFamily();
  Store.del(RUN_KEY);
  return seeds;
}
