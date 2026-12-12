'use strict';
/* Hollow Acre: procedural farm and Hollow floors. Pure data, no DOM. */

const G_GRASS = 0, G_PATH = 1, G_WATER = 2, G_SOIL = 3, G_FLOOR = 4, G_WALL = 5;

const FARM_W = 44, FARM_H = 34;
/** Fixed spots on the farm. Everything else is rolled per run. */
const FARM_SPOTS = {
  spawn: { x: 7, y: 7 },       // in front of the house door
  caveFront: { x: 35, y: 4 },  // where you come out of the Hollow
};

function addStruct(f, t, x, y, w, h) { f.structs.push({ t, x, y, w, h }); }

function genFarm(seed) {
  const R = makeRng(seed);
  const w = FARM_W, h = FARM_H, n = w * h;
  const f = {
    w, h,
    ground: new Array(n).fill(G_GRASS),
    obj: new Array(n).fill(null),
    wet: new Array(n).fill(0),
    mulch: new Array(n).fill(0),
    structs: [],
    drops: [],
    bombs: [],
  };
  const I = (x, y) => y * w + x;
  addStruct(f, 'house', 5, 3, 5, 4);
  addStruct(f, 'bin', 11, 6, 2, 1);
  addStruct(f, 'well', 3, 6, 1, 1);
  addStruct(f, 'stall', 5, 12, 3, 2);
  addStruct(f, 'shrine', 29, 3, 2, 2);
  addStruct(f, 'cave', 34, 2, 3, 2);

  const reserved = new Uint8Array(n);
  const reserve = (x0, y0, x1, y1) => {
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) reserved[I(x, y)] = 1;
  };
  for (const s of f.structs) reserve(s.x - 1, s.y - 1, s.x + s.w, s.y + s.h);

  // Paths: along the yard, up to the shrine and the cave, down to the stall.
  const path = (x0, y0, x1, y1) => {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      f.ground[I(x, y)] = G_PATH; reserved[I(x, y)] = 1;
    }
  };
  path(3, 8, 35, 8);
  path(7, 7, 7, 8);
  path(35, 4, 35, 8);
  path(29, 5, 30, 8);
  path(6, 9, 6, 14);
  path(3, 7, 3, 8);
  path(11, 7, 12, 7);
  // Wiggle the long path a little so it doesn't look ruled.
  for (let x = 14; x < 33; x++) {
    if (R.chance(0.25)) { f.ground[I(x, 9)] = G_PATH; reserved[I(x, 9)] = 1; }
  }

  // A clear patch near the house to start planting straight away.
  const clearX = R.int(12, 16), clearY = R.int(10, 12);
  reserve(clearX, clearY, clearX + 7, clearY + 5);

  // Border forest, ragged on its inner edge.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.min(x, y, w - 1 - x, h - 1 - y);
      const i = I(x, y);
      if (reserved[i] && d > 0) continue;
      if (d <= 1 || (d === 2 && R.chance(0.65)) || (d === 3 && R.chance(0.22))) {
        f.obj[i] = { t: 'tree', k: R.chance(0.45) ? 1 : 0, hp: 99, b: 1 };
      }
    }
  }
  // Keep the forest from swallowing the cave approach and the house corner.
  for (let y = 1; y <= 4; y++) for (let x = 33; x <= 37; x++) if (f.obj[I(x, y)] && !reserved[I(x, y)]) f.obj[I(x, y)] = null;

  // Ponds.
  const ponds = [];
  const pondCount = R.chance(0.5) ? 2 : 1;
  for (let k = 0; k < pondCount; k++) {
    for (let tries = 0; tries < 40; tries++) {
      const cx = R.int(8, w - 9), cy = R.int(17, h - 6);
      const rx = k === 0 ? R.int(3, 4) + 0.5 : R.int(2, 3) + 0.2, ry = k === 0 ? R.int(2, 3) + 0.5 : 2.2;
      let ok = true;
      for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2 && ok; y++) {
        for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
          if (x < 3 || y < 3 || x >= w - 3 || y >= h - 3 || reserved[I(x, y)]) { ok = false; break; }
        }
      }
      if (!ok) continue;
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1 + (hash2(x, y, seed & 255) - 0.5) * 0.5) {
            f.ground[I(x, y)] = G_WATER; f.obj[I(x, y)] = null; reserved[I(x, y)] = 1;
          }
        }
      }
      ponds.push({ cx, cy });
      reserve(Math.floor(cx - rx - 1), Math.floor(cy - ry - 1), Math.ceil(cx + rx + 1), Math.ceil(cy + ry + 1));
      break;
    }
  }
  // Remove single water tiles that would look like holes.
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (f.ground[I(x, y)] !== G_WATER) continue;
    let nb = 0;
    for (const [dx, dy] of DIRS) if (f.ground[I(x + dx, y + dy)] === G_WATER) nb++;
    if (nb <= 1) f.ground[I(x, y)] = G_GRASS;
  }

  const free = (x, y) => x > 2 && y > 2 && x < w - 3 && y < h - 3 && !reserved[I(x, y)] && !f.obj[I(x, y)] && f.ground[I(x, y)] === G_GRASS;
  const scatter = (count, make, clusterChance) => {
    let placed = 0, guard = 0;
    while (placed < count && guard++ < count * 40) {
      const x = R.int(3, w - 4), y = R.int(3, h - 4);
      if (!free(x, y)) continue;
      f.obj[I(x, y)] = make();
      placed++;
      if (R.chance(clusterChance)) {
        for (let k = 0; k < 4 && placed < count; k++) {
          const nx = x + R.int(-2, 2), ny = y + R.int(-2, 2);
          if (free(nx, ny)) { f.obj[I(nx, ny)] = make(); placed++; }
        }
      }
    }
  };
  // Groves of trees, then debris.
  for (let g = 0; g < 4; g++) {
    const gx = R.int(6, w - 7), gy = R.int(12, h - 5);
    const kind = R.chance(0.5) ? 1 : 0;
    for (let k = 0; k < 7; k++) {
      const x = gx + R.int(-3, 3), y = gy + R.int(-2, 2);
      if (free(x, y) && (x + y) % 2 === 0) f.obj[I(x, y)] = { t: 'tree', k: R.chance(0.8) ? kind : 1 - kind, hp: 8 };
    }
  }
  scatter(120, () => ({ t: 'weed', v: R.int(0, 1), hp: 1 }), 0.6);
  scatter(28, () => ({ t: 'twig', hp: 1 }), 0.2);
  scatter(38, () => ({ t: 'rock', k: 'stone', hp: 1 }), 0.3);
  scatter(12, () => ({ t: 'stump', hp: 5 }), 0.1);
  scatter(6, () => ({ t: 'boulder', hp: 8 }), 0);
  scatter(10, () => ({ t: 'tree', k: R.chance(0.5) ? 1 : 0, hp: 8 }), 0.2);
  // A few weeds in the starter patch so it isn't perfectly bare.
  for (let k = 0; k < 4; k++) {
    const x = clearX + R.int(0, 7), y = clearY + R.int(0, 5);
    if (!f.obj[I(x, y)] && f.ground[I(x, y)] === G_GRASS) f.obj[I(x, y)] = { t: 'weed', v: 0, hp: 1 };
  }
  return f;
}

// ------------------------------------------------------------------ the Hollow
const FLOOR_W = 34, FLOOR_H = 26;

function oreFor(floor, R) {
  if (floor < 5) return 'copper';
  if (floor < 10) return R.chance(0.5) ? 'copper' : 'iron';
  if (floor < 15) return R.weighted([['copper', 0.15], ['iron', 0.5], ['gold', 0.35]]);
  return R.chance(0.35) ? 'iron' : 'gold';
}

function gemFor(floor, R) {
  const pairs = [['quartz', 1]];
  if (floor >= 3) pairs.push(['amethyst', 0.6]);
  if (floor >= 8) pairs.push(['ruby', 0.4]);
  if (floor >= 12) pairs.push(['emerald', 0.3]);
  if (floor >= 16) pairs.push(['pearl', 0.14]);
  return R.weighted(pairs);
}

function monsterFor(floor, R) {
  const pairs = [];
  pairs.push(['mossling', floor < 10 ? 1 : 0.4]);
  if (floor >= 3) pairs.push(['gloombat', 0.6]);
  if (floor >= 6) pairs.push(['crawler', 0.55]);
  if (floor >= 11) pairs.push(['wisp', 0.5]);
  return R.weighted(pairs);
}

function makeMonster(type, tx, ty, floor) {
  const d = MONSTERS[type];
  const hp = Math.round(d.hp * (1 + 0.07 * (floor - 1)));
  return {
    t: type, x: tx * TILE + 8, y: ty * TILE + 13, hp, max: hp,
    dmg: Math.round(d.dmg * (1 + 0.045 * (floor - 1))),
    st: type === 'mimic' ? 'dormant' : 'idle', tm: Math.random() * 1.5, vx: 0, vy: 0, kx: 0, ky: 0, fl: 0, stun: 0, face: 1, ph: Math.random() * 6,
  };
}

/**
 * opts: { gemMult, relicTaken }
 * Floors that are multiples of 5 are waystone chambers: no monsters, a relic chest, a visible ladder.
 */
function genFloor(floor, seed, opts) {
  const R = makeRng(seed);
  const w = FLOOR_W, h = FLOOR_H, n = w * h;
  const special = floor % 5 === 0;
  const I = (x, y) => y * w + x;
  let g = null;
  let region = null;
  for (let attempt = 0; attempt < 30 && !region; attempt++) {
    g = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const edge = x < 2 || y < 2 || x >= w - 2 || y >= h - 2;
      g[I(x, y)] = edge ? 1 : R.chance(special ? 0.38 : 0.45) ? 1 : 0;
    }
    for (let it = 0; it < 5; it++) {
      const ng = new Uint8Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) { ng[I(x, y)] = 1; continue; }
        let c = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += g[I(x + dx, y + dy)];
        ng[I(x, y)] = c >= 5 ? 1 : 0;
      }
      g = ng;
    }
    // Keep only the biggest open region.
    const seen = new Int32Array(n).fill(-1);
    let best = null;
    for (let i = 0; i < n; i++) {
      if (g[i] || seen[i] >= 0) continue;
      const cells = [i]; seen[i] = i;
      for (let k = 0; k < cells.length; k++) {
        const c = cells[k], cx = c % w, cy = (c / w) | 0;
        for (const [dx, dy] of DIRS) {
          const j = I(cx + dx, cy + dy);
          if (!g[j] && seen[j] < 0) { seen[j] = i; cells.push(j); }
        }
      }
      if (!best || cells.length > best.length) best = cells;
    }
    if (best && best.length > n * 0.32) {
      region = new Uint8Array(n);
      for (const c of best) region[c] = 1;
    }
  }
  const ground = new Array(n);
  for (let i = 0; i < n; i++) ground[i] = region[i] ? G_FLOOR : G_WALL;

  const isOpen = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && ground[I(x, y)] === G_FLOOR;
  // Entrance: an open spot with open ground all around it.
  const cand = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    let ok = true;
    for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!isOpen(x + dx, y + dy)) { ok = false; break; }
    if (ok) cand.push(I(x, y));
  }
  const si = cand.length ? R.pick(cand) : region.indexOf(1);
  const sx = si % w, sy = (si / w) | 0;

  // Distance from the entrance, for placing things far away.
  const dist = new Int32Array(n).fill(-1);
  dist[si] = 0;
  const q = [si];
  for (let k = 0; k < q.length; k++) {
    const c = q[k], cx = c % w, cy = (c / w) | 0;
    for (const [dx, dy] of DIRS) {
      const j = I(cx + dx, cy + dy);
      if (ground[j] === G_FLOOR && dist[j] < 0) { dist[j] = dist[c] + 1; q.push(j); }
    }
  }
  const far = q.slice(Math.floor(q.length * 0.6));

  const obj = new Array(n).fill(null);
  obj[si] = { t: 'rope' };
  const tone = themeFor(floor).rock;
  const gemMult = (opts && opts.gemMult) || 1;
  const stoneHp = 1 + Math.floor(floor / 8);
  let rocks = 0;
  for (const c of q) {
    if (dist[c] < 3) continue;
    const x = c % w, y = (c / w) | 0;
    const dens = (special ? 0.1 : 0.2) + hash2(x >> 2, y >> 2, seed & 1023) * (special ? 0.1 : 0.28);
    if (!R.chance(dens)) continue;
    const roll = R.next();
    let o;
    if (roll < 0.035 * gemMult) o = { t: 'rock', k: 'gem', hp: 3, gem: gemFor(floor, R) };
    else if (roll < 0.035 * gemMult + 0.18) { const ore = oreFor(floor, R); o = { t: 'rock', k: ore, hp: { copper: 2, iron: 3, gold: 4 }[ore] + Math.floor(floor / 12) }; }
    else o = { t: 'rock', k: 'stone', hp: stoneHp };
    o.tone = tone;
    obj[c] = o;
    rocks++;
  }
  const mons = [];
  const openFar = far.filter((c) => !obj[c]);
  if (!special) {
    const count = Math.min(3 + Math.floor(floor * 0.55), 14);
    R.shuffle(openFar);
    for (let k = 0; k < count && k < openFar.length; k++) {
      const c = openFar[k];
      mons.push(makeMonster(monsterFor(floor, R), c % w, (c / w) | 0, floor));
    }
    // Stone mimics sit among the rocks from floor 8.
    if (floor >= 8) {
      const mimics = R.int(1, 2);
      for (let k = 0; k < mimics; k++) {
        const c = R.pick(far);
        if (obj[c] && obj[c].t === 'rock') { obj[c] = null; rocks--; mons.push(makeMonster('mimic', c % w, (c / w) | 0, floor)); }
      }
    }
  }
  // Glowcaps and the odd chest.
  for (let k = R.int(0, 2); k > 0; k--) {
    const c = R.pick(q);
    if (!obj[c] && dist[c] > 2) obj[c] = { t: 'forage', id: 'glowcap' };
  }
  let ladder = false;
  if (special) {
    // Waystone near the entrance, relic chest further in, ladder at the far end.
    const near = q.filter((c) => dist[c] >= 3 && dist[c] <= 5 && !obj[c]);
    const wc = near.length ? R.pick(near) : q[Math.min(q.length - 1, 4)];
    obj[wc] = { t: 'waystone' };
    const mid = q.filter((c) => dist[c] >= 7 && !obj[c]);
    if (mid.length && !(opts && opts.relicTaken)) obj[R.pick(mid)] = { t: 'chest', relic: 1 };
    const lc = far.filter((c) => !obj[c]);
    if (lc.length) { obj[lc[lc.length - 1]] = { t: 'ladder' }; ladder = true; }
  } else if (R.chance(0.1)) {
    const c = R.pick(openFar.length ? openFar : q);
    if (!obj[c]) obj[c] = { t: 'chest' };
  }
  return {
    floor, w, h, ground, obj, mons, drops: [], bombs: [], special,
    spawn: { x: sx, y: sy }, rocks, broken: 0, ladder,
  };
}
