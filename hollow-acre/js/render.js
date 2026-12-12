'use strict';
/* Hollow Acre: draws the world. Reads S (and M); never changes the rules. */

const Render = (() => {
  let cv = null, ctx = null;
  let Sc = 3;                 // device pixels per art pixel
  let vw = 0, vh = 0;         // view size in art pixels
  let offX = 0, offY = 0;     // camera offset in device pixels
  let groundCv = null, groundKey = '';
  const dirty = new Set();
  const parts = [];
  const floats = [];
  const weather = [];
  const ambient = [];
  let shakeAmt = 0;
  const treeShake = {};
  let lightCv = null, lctx = null;
  let flash = 0, nextBolt = 4;
  let clock = 0;
  let camOverride = null;
  let reduced = false;        // prefers-reduced-motion: no screen shake, softer flashes
  const whites = new WeakMap();

  function init(canvas) {
    cv = canvas;
    ctx = cv.getContext('2d');
    lightCv = document.createElement('canvas');
    lctx = lightCv.getContext('2d');
    resize();
    Bus.on('tile', (t) => { for (const [dx, dy] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) dirty.add((t.y + dy) * 1000 + t.x + dx); });
    Bus.on('loc', () => { groundKey = ''; parts.length = 0; });
    Bus.on('groundAll', () => { groundKey = ''; });
    Bus.on('fx', burst);
    Bus.on('float', (f) => floats.push({ text: f.text, x: f.x, y: f.y, life: 1.1, color: f.color || '#fff', big: !!f.big }));
    Bus.on('shake', (s) => { if (s.tile != null) treeShake[s.tile] = 0.25; else if (!reduced) shakeAmt = Math.max(shakeAmt, s.amt); });
    reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    cv.width = Math.max(1, Math.round(w * dpr));
    cv.height = Math.max(1, Math.round(h * dpr));
    const minX = w < 700 ? 12 : 20, minY = 11;
    Sc = Math.max(1, Math.floor(Math.min(cv.width / (TILE * minX), cv.height / (TILE * minY))));
    vw = cv.width / Sc; vh = cv.height / Sc;
    lightCv.width = Math.ceil(vw / 2); lightCv.height = Math.ceil(vh / 2);
    ctx.imageSmoothingEnabled = false;
  }

  /** Screen point (CSS px) to world tile. */
  function screenToTile(cx, cy) {
    const r = cv.getBoundingClientRect();
    const dx = (cx - r.left) * (cv.width / r.width), dy = (cy - r.top) * (cv.height / r.height);
    return { x: Math.floor((dx + offX) / Sc / TILE), y: Math.floor((dy + offY) / Sc / TILE) };
  }
  function worldToScreen(x, y) {
    const r = cv.getBoundingClientRect();
    return { x: r.left + (x * Sc - offX) * (r.width / cv.width), y: r.top + (y * Sc - offY) * (r.height / cv.height) };
  }

  // ---------------------------------------------------------------- ground cache
  function seasonOf() { return S.demoSeason != null ? S.demoSeason : seasonIdx(); }
  function rebuildGround(m) {
    const w = m.w * TILE, h = m.h * TILE;
    if (!groundCv || groundCv.width !== w || groundCv.height !== h) {
      groundCv = document.createElement('canvas'); groundCv.width = w; groundCv.height = h;
    }
    const p = groundPainter();
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) drawGroundTile(p, m, x, y);
    dirty.clear();
  }
  let painter = null;
  function groundPainter() {
    if (painter && painter.c === groundCv) return painter;
    const x = groundCv.getContext('2d');
    painter = {
      c: groundCv, x,
      r(px, py, w, h, col) { x.fillStyle = col; x.fillRect(px, py, w, h); return painter; },
      p(px, py, col) { x.fillStyle = col; x.fillRect(px, py, 1, 1); return painter; },
      l(x0, y0, x1, y1, col) {
        x.fillStyle = col;
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
        return painter;
      },
    };
    return painter;
  }
  function drawGroundTile(p, m, x, y) {
    if (!inb(m, x, y)) return;
    const i = y * m.w + x;
    const g = m.ground[i];
    const ox = x * TILE, oy = y * TILE;
    const A = Art.ground;
    const same = (v) => [y > 0 && m.ground[i - m.w] === v, x > 0 && m.ground[i - 1] === v, x < m.w - 1 && m.ground[i + 1] === v, y < m.h - 1 && m.ground[i + m.w] === v];
    const si = seasonOf();
    if (g === G_GRASS) A.grass(p, ox, oy, x, y, si);
    else if (g === G_PATH) {
      // Only draw a grassy edge where the path actually meets grass.
      const notGrass = [y > 0 && m.ground[i - m.w] !== G_GRASS, x > 0 && m.ground[i - 1] !== G_GRASS, x < m.w - 1 && m.ground[i + 1] !== G_GRASS, y < m.h - 1 && m.ground[i + m.w] !== G_GRASS];
      A.dirt(p, ox, oy, x, y, si, notGrass);
    }
    else if (g === G_SOIL) { A.soil(p, ox, oy, m.wet[i] > 0, same(G_SOIL), x, y); if (m.mulch[i]) A.mulchMark(p, ox, oy, x, y); }
    else if (g === G_WATER) A.water(p, ox, oy, x, y, same(G_WATER), si === 3);
    else if (g === G_FLOOR) A.caveFloor(p, ox, oy, x, y, themeFor(m.floor));
    else if (g === G_WALL) {
      const fl = (dx, dy) => inb(m, x + dx, y + dy) && m.ground[(y + dy) * m.w + x + dx] === G_FLOOR;
      A.caveWall(p, ox, oy, x, y, themeFor(m.floor), [fl(0, -1), fl(-1, 0), fl(1, 0), fl(0, 1)]);
    }
  }

  // ---------------------------------------------------------------- particles
  function burst(f) {
    const add = (n, o) => { for (let k = 0; k < n; k++) parts.push(Object.assign({ x: f.x, y: f.y, life: 0.6, max: 0.6, size: 1, g: 260, kind: 'sq' }, o(k))); };
    const rv = (a, b) => a + Math.random() * (b - a);
    switch (f.kind) {
      case 'dirt': add(6, () => ({ vx: rv(-40, 40), vy: rv(-70, -30), color: rv(0, 1) < 0.5 ? '#8e5d39' : '#b07a4a', life: rv(0.3, 0.5) })); break;
      case 'water': add(9, () => ({ vx: rv(-35, 35), vy: rv(-60, -10), color: rv(0, 1) < 0.5 ? '#7fc4f0' : '#cfeeff', life: rv(0.3, 0.55) })); break;
      case 'wood': add(6, () => ({ vx: rv(-50, 50), vy: rv(-80, -30), color: rv(0, 1) < 0.5 ? '#9a6a3a' : '#c8a070', life: rv(0.3, 0.6) })); break;
      case 'chip': add(6, () => ({ vx: rv(-50, 50), vy: rv(-80, -30), color: f.tone || '#9a968e', life: rv(0.3, 0.55) })); break;
      case 'leaf': add(7, () => ({ vx: rv(-40, 40), vy: rv(-60, -20), g: 120, color: rv(0, 1) < 0.5 ? '#5aa843' : '#8fd46a', life: rv(0.4, 0.8) })); break;
      case 'burst':
        add(10, () => ({ vx: rv(-70, 70), vy: rv(-100, -30), color: f.tone || '#9a968e', size: rv(0, 1) < 0.3 ? 2 : 1, life: rv(0.35, 0.7) }));
        add(5, () => ({ vx: rv(-20, 20), vy: rv(-30, -5), g: -10, color: 'rgba(220,210,200,0.6)', size: 2, kind: 'circ', life: rv(0.4, 0.7) }));
        break;
      case 'fall': add(16, () => ({ x: f.x + rv(-10, 10), y: f.y - rv(10, 28), vx: rv(-40, 40), vy: rv(-40, 10), g: 90, color: ['#5aa843', '#8fd46a', '#e08a2e', '#9a6a3a'][(Math.random() * 4) | 0], life: rv(0.6, 1.1) })); break;
      case 'harvest':
        add(8, () => ({ vx: rv(-40, 40), vy: rv(-90, -40), color: rv(0, 1) < 0.6 ? f.color : '#ffffff', life: rv(0.35, 0.6), kind: 'spark' }));
        break;
      case 'hit': add(6, (k) => ({ vx: Math.cos(k) * 90, vy: Math.sin(k) * 90, g: 0, color: '#ffffff', life: 0.18, kind: 'spark' })); break;
      case 'poof': add(10, () => ({ vx: rv(-40, 40), vy: rv(-50, 10), g: -20, color: f.color || '#ccc', size: 2, kind: 'circ', life: rv(0.35, 0.7) })); break;
      case 'boom':
        add(26, () => ({ vx: rv(-130, 130), vy: rv(-140, 40), g: 120, color: ['#ffd84a', '#ff8a3a', '#ff5a2a', '#ffffff'][(Math.random() * 4) | 0], size: rv(0, 1) < 0.4 ? 2 : 1, life: rv(0.3, 0.7), kind: 'spark' }));
        add(10, () => ({ vx: rv(-40, 40), vy: rv(-50, -10), g: -30, color: 'rgba(60,50,50,0.6)', size: 3, kind: 'circ', life: rv(0.6, 1.0) }));
        flash = Math.max(flash, 0.35);
        break;
      case 'sparkle': add(12, () => ({ x: f.x + rv(-10, 10), y: f.y + rv(-10, 6), vx: rv(-15, 15), vy: rv(-40, -10), g: 0, color: rv(0, 1) < 0.5 ? '#8ff5e0' : '#fff3a0', life: rv(0.5, 0.9), kind: 'spark' })); break;
    }
  }

  function stepParticles(dt) {
    for (const q of parts) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    for (const f of floats) { f.life -= dt; f.y -= 22 * dt; }
    for (let i = floats.length - 1; i >= 0; i--) if (floats[i].life <= 0) floats.splice(i, 1);
  }

  // ---------------------------------------------------------------- helpers
  function img(c, x, y, alpha) {
    const dx = Math.round(x * Sc) - offX, dy = Math.round(y * Sc) - offY;
    if (dx > cv.width || dy > cv.height || dx + c.width * Sc < 0 || dy + c.height * Sc < 0) return;
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.drawImage(c, dx, dy, c.width * Sc, c.height * Sc);
    if (alpha != null) ctx.globalAlpha = 1;
  }
  function white(c) {
    let w = whites.get(c);
    if (!w) {
      w = document.createElement('canvas'); w.width = c.width; w.height = c.height;
      const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height);
      whites.set(c, w);
    }
    return w;
  }
  function shadow(x, y, rx, ry, a) {
    ctx.fillStyle = `rgba(20,14,10,${a || 0.28})`;
    ctx.beginPath();
    ctx.ellipse(Math.round(x * Sc) - offX, Math.round(y * Sc) - offY, rx * Sc, ry * Sc, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------------------------------------------------------------- sprites
  function collect(m, x0, y0, x1, y1) {
    const list = [];
    const si = seasonOf();
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inb(m, x, y)) continue;
        const i = y * m.w + x;
        const o = m.obj[i];
        if (!o) continue;
        const bx = x * TILE, by = y * TILE;
        let c = null, dx = bx, dy = by, sortY = by + 16;
        switch (o.t) {
          case 'tree': {
            c = Art.tree(o.k, si); dx = bx - 8; dy = by - 24;
            const sh = treeShake[i];
            if (sh > 0) dx += Math.round(Math.sin(clock * 60) * 1.2);
            list.push({ y: sortY, f: () => shadow(bx + 8, by + 14, 9, 3.4, 0.22) });
            break;
          }
          case 'rock': c = Art.rock(o.k, o.tone || '#8e8a84'); break;
          case 'boulder': c = Art.rock('boulder', '#7f7a74'); break;
          case 'meteor': c = Art.meteor(); break;
          case 'weed': c = Art.weed(si, o.v); break;
          case 'twig': c = Art.twig(); break;
          case 'stump': c = Art.stump(); break;
          case 'crop': {
            const st = o.dead ? 0 : (S.demo ? o.g : cropStage(o, i));
            c = Art.cropSprite(o.c, st, o.dead); dy = by - 8;
            if (st === 4 && !o.dead && Math.sin(clock * 3 + x * 1.7 + y) > 0.97) parts.push({ x: bx + 4 + Math.random() * 8, y: by + 2, vx: 0, vy: -20, g: 0, life: 0.5, max: 0.5, size: 1, color: '#fffbe0', kind: 'spark' });
            break;
          }
          case 'scarecrow': c = Art.scarecrow(); dy = by - 8; break;
          case 'sprinkler': c = Art.sprinkler(o.lv); break;
          case 'forage': {
            const ic = Art.icon(o.id);
            const bob = Math.round(Math.sin(clock * 2 + x + y) * 0.6);
            list.push({ y: sortY, f: () => { shadow(bx + 8, by + 13, 4, 1.6, 0.25); img(ic, bx, by - 2 + bob); } });
            continue;
          }
          case 'glint': c = Art.glint(Math.floor(clock * 2.5 + x) % 2); sortY = by; break;
          case 'rope': c = Art.rope(); sortY = by; break;
          case 'ladder': c = Art.ladder(); sortY = by; break;
          case 'chest': c = Art.chest(o.open); break;
          case 'waystone': c = Art.waystone(S.waystones && S.waystones.includes(m.floor)); dy = by - 8; break;
        }
        if (c) list.push({ y: sortY, c, x: dx, yy: dy });
      }
    }
    if (m.structs) {
      const lit = isNight();
      for (const s of m.structs) {
        let c;
        switch (s.t) {
          case 'house': c = Art.house(si, lit); break;
          case 'bin': c = Art.bin(); break;
          case 'well': c = Art.well(si); break;
          case 'stall': c = Art.stall(Math.floor(clock * 1.4) % 2); break;
          case 'shrine': c = Art.shrine(!S.demo && daysToTithe() === 0 ? Math.floor(clock * 3) % 2 === 0 : false); break;
          case 'cave': c = Art.cave(si); break;
        }
        const dx = s.x * TILE + (s.w * TILE - c.width) / 2, dy = (s.y + s.h) * TILE - c.height;
        if (dx > (offX / Sc) + vw + 8 || dx + c.width < offX / Sc - 8 || dy > offY / Sc + vh + 8 || dy + c.height < offY / Sc - 8) continue;
        list.push({ y: (s.y + s.h) * TILE, c, x: dx, yy: dy });
      }
    }
    return list;
  }

  function isNight() { return S.time >= 18.5 * 60 || S.time < 5.5 * 60; }

  function drawPlayer() {
    const p = S.p;
    const frames = Art.human(S.heir.look);
    const a = p.act;
    const walkF = p.walk > 0 ? [1, 0, 2, 0][Math.floor(p.walk * 9) % 4] : 0;
    const spr = frames[p.dir][a ? 0 : walkF];
    shadow(p.x, p.y - 1, 5, 2);
    if (p.inv > 0 && Math.floor(p.inv * 12) % 2 === 0) return;
    if (a && p.dir === 3) drawTool(a);
    img(spr, p.x - 8, p.y - 23);
    if (a && p.dir !== 3) drawTool(a);
  }

  function drawTool(a) {
    const p = S.p;
    const t = clamp(a.t / a.dur, 0, 1);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const icon = Art.icon(a.tool, S.tools[a.tool]);
    let px = p.x, py = p.y - 11, ang, flipX = false;
    if (a.tool === 'can') {
      const d = DIRS[a.dir];
      px = p.x + d[0] * 7; py = p.y - 9 + d[1] * 4;
      ang = -0.8 + e * 0.9; flipX = a.dir === 1;
    } else if (a.dir === 2 || a.dir === 1) {
      ang = lerp(-2.3, 0.6, e); flipX = a.dir === 1; px = p.x + (flipX ? -3 : 3);
    } else if (a.dir === 0) {
      ang = lerp(-1.9, 1.1, e); px = p.x + 4;
    } else {
      ang = lerp(-1.2, -2.6, e); px = p.x - 3; py = p.y - 13;
    }
    ctx.save();
    ctx.translate(Math.round(px * Sc) - offX, Math.round(py * Sc) - offY);
    if (flipX) ctx.scale(-1, 1);
    ctx.rotate(ang + Math.PI / 4);
    ctx.drawImage(icon, -3 * Sc, -14 * Sc, 16 * Sc, 16 * Sc);
    ctx.restore();
    if (a.tool === 'sickle' && t > 0.25 && t < 0.85) {
      const d = DIRS[a.dir];
      const cx = Math.round(p.x * Sc) - offX, cy = Math.round((p.y - 7) * Sc) - offY;
      const base = Math.atan2(d[1], d[0]);
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - Math.abs(t - 0.55) * 2.2)})`;
      ctx.lineWidth = 3 * Sc;
      ctx.beginPath();
      ctx.arc(cx, cy, 15 * Sc, base - 1.1, base + 1.1);
      ctx.stroke();
    }
  }

  function drawMonster(mo) {
    const h = S.hol;
    const th = themeFor(h.floor);
    if (mo.t === 'mimic' && mo.st === 'dormant') {
      img(Art.rock('stone', th.rock), mo.x - 8, mo.y - 15);
      if (Math.sin(clock * 1.3 + mo.ph) > 0.96) img(Art.rock('mimic', th.rock), mo.x - 8, mo.y - 15);
      return;
    }
    const def = MONSTERS[mo.t];
    const f = Math.floor(clock * (mo.t === 'gloombat' ? 8 : 4) + mo.ph) % 2;
    let c = Art.monster(mo.t, mo.t === 'mossling' ? (mo.st === 'hop' ? 1 : f) : f, th);
    let y = mo.y - 15, x = mo.x - 8;
    if (def.fly) { y -= 7 + Math.sin(clock * 5 + mo.ph) * 2; shadow(mo.x, mo.y - 1, 4, 1.5, 0.2); }
    else shadow(mo.x, mo.y - 1, def.r, 2.2, 0.25);
    if (mo.st === 'wind') x += Math.round(Math.sin(clock * 70));
    if (mo.fl > 0) c = white(c);
    const alpha = mo.t === 'wisp' ? 0.82 + Math.sin(clock * 9 + mo.ph) * 0.1 : null;
    if (mo.face < 0 && mo.t !== 'gloombat') {
      ctx.save();
      const dx = Math.round(x * Sc) - offX, dy = Math.round(y * Sc) - offY;
      ctx.translate(dx + 16 * Sc, dy); ctx.scale(-1, 1);
      if (alpha != null) ctx.globalAlpha = alpha;
      ctx.drawImage(c, 0, 0, 16 * Sc, 16 * Sc);
      ctx.restore();
    } else img(c, x, y, alpha);
    if (mo.hp < mo.max) {
      const bx = Math.round((mo.x - 7) * Sc) - offX, by = Math.round((y - 3) * Sc) - offY;
      ctx.fillStyle = 'rgba(20,10,10,0.7)'; ctx.fillRect(bx, by, 14 * Sc, 2 * Sc);
      ctx.fillStyle = '#e8574a'; ctx.fillRect(bx, by, Math.max(0, 14 * Sc * mo.hp / mo.max), 2 * Sc);
    }
  }

  // ---------------------------------------------------------------- lighting and weather
  function lightAlpha() {
    if (S.loc === 'hollow') return Math.min(0.86, 0.6 + S.hol.floor * 0.01);
    const t = S.time;
    let a = 0;
    if (t >= 17.5 * 60) a = Math.min(0.62, (t - 17.5 * 60) / 180 * 0.62);
    if (t < 7 * 60) a = Math.max(0, (7 * 60 - t) / 60 * 0.25);
    if (isWet(S.weather) && S.weather !== 'snow') a = Math.min(0.75, a + 0.14);
    return a;
  }
  function duskTint() {
    if (S.loc === 'hollow') return 0;
    const t = S.time;
    if (t < 16.5 * 60 || t > 21 * 60) return 0;
    return Math.sin(((t - 16.5 * 60) / 270) * Math.PI) * 0.32;
  }

  function lights() {
    const out = [];
    const p = S.p;
    if (S.loc === 'hollow') {
      const h = S.hol;
      const th = themeFor(h.floor);
      out.push([p.x, p.y - 8, 86, 1, th.glow]);
      for (let i = 0; i < h.obj.length; i++) {
        const o = h.obj[i];
        if (!o) continue;
        const x = (i % h.w) * TILE + 8, y = ((i / h.w) | 0) * TILE + 8;
        if (o.t === 'rope') out.push([x, y + 4, 52, 0.9, '#ffe6aa']);
        else if (o.t === 'rock' && (o.k === 'gem' || o.k === 'gold')) out.push([x, y, 22, 0.55, o.k === 'gem' ? '#8ff5e0' : '#ffd84a']);
        else if (o.t === 'forage') out.push([x, y, 26, 0.7, '#7de0c8']);
        else if (o.t === 'waystone') out.push([x, y - 4, 40, 0.85, '#8ff5e0']);
        else if (o.t === 'chest' && !o.open) out.push([x, y, 24, 0.6, '#ffd84a']);
        else if (o.t === 'ladder') out.push([x, y, 20, 0.4, '#b0a0ff']);
      }
      for (const mo of h.mons) if (mo.t === 'wisp') out.push([mo.x, mo.y - 10, 36, 0.8, '#8ff5e0']);
      for (const b of h.bombs) out.push([b.x, b.y - 10, 26, 0.6 + Math.sin(clock * 30) * 0.2, '#ffb060']);
    } else {
      const m = S.farm;
      if (!S.demo) out.push([p.x, p.y - 10, 60, 0.85, '#ffe0a0']);
      for (const s of m.structs) {
        if (s.t === 'house') { out.push([s.x * TILE + 18, s.y * TILE + 56, 30, 0.9, '#ffc870'], [s.x * TILE + 62, s.y * TILE + 56, 30, 0.9, '#ffc870'], [s.x * TILE + 40, (s.y + s.h) * TILE + 6, 40, 0.6, '#ffc870']); }
        if (s.t === 'shrine') out.push([s.x * TILE + 16, s.y * TILE + 14, 40, 0.8 + Math.sin(clock * 2) * 0.1, '#8ff5e0']);
        if (s.t === 'stall') out.push([s.x * TILE + 24, s.y * TILE + 16, 36, 0.7, '#ffc870']);
        if (s.t === 'cave') out.push([s.x * TILE + 24, s.y * TILE + 24, 22, 0.5, '#ffb060']);
      }
      for (const b of m.bombs) out.push([b.x, b.y - 10, 26, 0.7, '#ffb060']);
      for (const q of ambient) if (q.kind === 'fly') out.push([q.x, q.y, 10, 0.6 * q.a, '#e8ff9a']);
    }
    return out;
  }

  function drawLighting() {
    const a = lightAlpha();
    const tint = duskTint();
    if (tint > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(255,${Math.round(150 + 40 * (1 - tint))},${Math.round(110 - 30 * tint)},${tint})`;
      ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    }
    if (a <= 0.01) return;
    const L = lights();
    const k = 0.5; // light map is half the art resolution
    const lw = lightCv.width, lh = lightCv.height;
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, lw, lh);
    const col = S.loc === 'hollow' ? themeFor(S.hol.floor).dark : 'rgba(10,14,40,';
    lctx.fillStyle = col + a + ')';
    lctx.fillRect(0, 0, lw, lh);
    lctx.globalCompositeOperation = 'destination-out';
    const ox = offX / Sc, oy = offY / Sc;
    for (const [x, y, r, inten] of L) {
      const sx = (x - ox) * k, sy = (y - oy) * k, sr = r * k;
      if (sx < -sr || sy < -sr || sx > lw + sr || sy > lh + sr) continue;
      const g = lctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      g.addColorStop(0, `rgba(0,0,0,${inten})`);
      g.addColorStop(0.55, `rgba(0,0,0,${inten * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g;
      lctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lightCv, 0, 0, lw / k * Sc, lh / k * Sc);
    ctx.imageSmoothingEnabled = false;
    // Warm glows on top.
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, inten, c] of L) {
      if (!c) continue;
      const sx = Math.round(x * Sc) - offX, sy = Math.round(y * Sc) - offY, sr = r * Sc * 0.6;
      if (sx < -sr || sy < -sr || sx > cv.width + sr || sy > cv.height + sr) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      const rgb = hexRgb(c);
      g.addColorStop(0, `rgba(${rgb},${0.22 * inten * a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }
    ctx.restore();
  }
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }

  function drawWeather(dt) {
    const w = S.loc === 'farm' ? S.weather : 'none';
    const want = w === 'rain' ? 140 : w === 'storm' ? 220 : w === 'snow' ? 110 : 0;
    while (weather.length < want) weather.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, s: 0.6 + Math.random() * 0.6, ph: Math.random() * 6 });
    if (weather.length > want) weather.length = want;
    if (!want) return;
    if (w === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const q of weather) {
        q.y += 22 * q.s * Sc * dt; q.x += Math.sin(clock + q.ph) * 8 * Sc * dt;
        if (q.y > cv.height) { q.y = -4; q.x = Math.random() * cv.width; }
        const s = Math.max(1, Math.round(Sc * (q.s > 0.9 ? 1.5 : 1)));
        ctx.fillRect(Math.round(q.x), Math.round(q.y), s, s);
      }
      return;
    }
    ctx.strokeStyle = 'rgba(170,200,255,0.5)';
    ctx.lineWidth = Math.max(1, Sc * 0.5);
    ctx.beginPath();
    const vx = (w === 'storm' ? -60 : -30) * Sc, vy = 260 * Sc;
    for (const q of weather) {
      q.x += vx * q.s * dt; q.y += vy * q.s * dt;
      if (q.y > cv.height) { q.y = -10; q.x = Math.random() * (cv.width + 200); }
      if (q.x < -20) q.x += cv.width + 40;
      ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - vx * 0.02, q.y - vy * 0.02 * q.s);
    }
    ctx.stroke();
    if (w === 'storm') {
      nextBolt -= dt;
      if (nextBolt <= 0) { nextBolt = 5 + Math.random() * 9; flash = 0.5; emit('sfx', 'thunder'); }
    }
  }

  function stepAmbient(dt) {
    if (S.loc !== 'farm') { ambient.length = 0; return; }
    const si = seasonOf();
    const night = isNight();
    const kind = night && si < 2 && !isWet(S.weather) ? 'fly' : si === 2 ? 'leaf' : si === 0 && !night ? 'petal' : null;
    const want = kind ? (kind === 'fly' ? 14 : 8) : 0;
    const ox = offX / Sc, oy = offY / Sc;
    while (ambient.length < want) ambient.push({ kind, x: ox + Math.random() * vw, y: oy + Math.random() * vh, ph: Math.random() * 6, a: 0 });
    for (let i = ambient.length - 1; i >= 0; i--) {
      const q = ambient[i];
      q.ph += dt; q.a = Math.min(1, q.a + dt);
      if (q.kind !== kind) { ambient.splice(i, 1); continue; }
      if (kind === 'fly') { q.x += Math.sin(q.ph * 1.3) * 10 * dt; q.y += Math.cos(q.ph * 0.9) * 8 * dt; }
      else { q.x += (Math.sin(q.ph * 2) * 14 - 6) * dt; q.y += 12 * dt; }
      if (q.x < ox - 20 || q.x > ox + vw + 20 || q.y < oy - 20 || q.y > oy + vh + 20) ambient.splice(i, 1);
    }
  }
  function drawAmbient() {
    for (const q of ambient) {
      const x = Math.round(q.x * Sc) - offX, y = Math.round(q.y * Sc) - offY;
      if (q.kind === 'fly') { ctx.fillStyle = `rgba(232,255,154,${(0.5 + Math.sin(q.ph * 4) * 0.5) * q.a})`; ctx.fillRect(x, y, Sc, Sc); }
      else { ctx.fillStyle = q.kind === 'leaf' ? '#d9772e' : '#ffd1e6'; ctx.fillRect(x, y, Sc * 2, Sc); }
    }
  }

  // ---------------------------------------------------------------- frame
  function setCamera(m) {
    let cx, cy;
    if (camOverride) { cx = camOverride.x; cy = camOverride.y; }
    else { cx = S.p.x; cy = S.p.y - 10; }
    const mw = m.w * TILE, mh = m.h * TILE;
    let tx = cx - vw / 2, ty = cy - vh / 2;
    tx = mw <= vw ? (mw - vw) / 2 : clamp(tx, 0, mw - vw);
    ty = mh <= vh ? (mh - vh) / 2 : clamp(ty, 0, mh - vh);
    offX = Math.round(tx * Sc); offY = Math.round(ty * Sc);
    if (shakeAmt > 0) { offX += Math.round((Math.random() - 0.5) * shakeAmt * Sc); offY += Math.round((Math.random() - 0.5) * shakeAmt * Sc); }
  }

  function draw(dt, showTarget) {
    clock += dt;
    shakeAmt = Math.max(0, shakeAmt - dt * 20);
    for (const k in treeShake) { treeShake[k] -= dt; if (treeShake[k] <= 0) delete treeShake[k]; }
    flash = Math.max(0, flash - dt * 1.6);
    const m = loc();
    const key = (S.loc === 'farm' ? 'farm' : 'hol' + m.floor + ':' + S.day) + ':' + seasonOf() + ':' + m.w;
    if (key !== groundKey || !groundCv) { rebuildGround(m); groundKey = key; }
    if (dirty.size) {
      const p = groundPainter();
      for (const k of dirty) drawGroundTile(p, m, k % 1000, Math.floor(k / 1000));
      dirty.clear();
    }
    setCamera(m);
    ctx.fillStyle = S.loc === 'hollow' ? '#07050a' : '#1f3a22';
    ctx.fillRect(0, 0, cv.width, cv.height);
    // ground
    const sx0 = Math.max(0, Math.floor(offX / Sc)), sy0 = Math.max(0, Math.floor(offY / Sc));
    const sx1 = Math.min(groundCv.width, Math.ceil((offX + cv.width) / Sc)), sy1 = Math.min(groundCv.height, Math.ceil((offY + cv.height) / Sc));
    if (sx1 > sx0 && sy1 > sy0) ctx.drawImage(groundCv, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 * Sc - offX, sy0 * Sc - offY, (sx1 - sx0) * Sc, (sy1 - sy0) * Sc);
    const tx0 = Math.floor(offX / Sc / TILE) - 2, ty0 = Math.floor(offY / Sc / TILE) - 1;
    const tx1 = Math.ceil((offX / Sc + vw) / TILE) + 2, ty1 = Math.ceil((offY / Sc + vh) / TILE) + 3;
    // water shimmer
    if (S.loc === 'farm' && seasonOf() !== 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = Math.max(0, ty0); y <= Math.min(m.h - 1, ty1); y++) for (let x = Math.max(0, tx0); x <= Math.min(m.w - 1, tx1); x++) {
        if (m.ground[y * m.w + x] !== G_WATER) continue;
        const ph = hash2(x, y, 3) * 6.28;
        const wx = x * TILE + 3 + ((Math.sin(clock * 0.8 + ph) + 1) * 4 | 0), wy = y * TILE + 4 + ((hash2(x, y, 4) * 8) | 0);
        ctx.fillRect(Math.round(wx * Sc) - offX, Math.round(wy * Sc) - offY, 3 * Sc, Sc);
      }
    }
    // target highlight
    if (showTarget && !S.demo) drawTarget(m);
    // sprites
    const list = collect(m, tx0, ty0, tx1, ty1);
    for (const d of m.drops) list.push({ y: d.y + 4, f: () => { shadow(d.x, d.y + 3, 4, 1.5, 0.25); img(Art.icon(d.id), d.x - 8, d.y - 6 - d.z + Math.sin(clock * 4 + d.x) * (d.z ? 0 : 0.7)); } });
    for (const b of m.bombs) list.push({ y: b.y, f: () => { shadow(b.x, b.y - 1, 5, 2); img(Art.bombSprite(Math.floor(clock * 10) % 2), b.x - 8, b.y - 15); } });
    if (S.loc === 'hollow') for (const mo of S.hol.mons) list.push({ y: mo.y, f: () => drawMonster(mo) });
    if (!S.demo) list.push({ y: S.p.y, f: drawPlayer });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) { if (d.f) d.f(); else img(d.c, d.x, d.yy); }
    // particles
    for (const q of parts) {
      const a = clamp(q.life / q.max * 1.5, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = q.color;
      const x = Math.round(q.x * Sc) - offX, y = Math.round(q.y * Sc) - offY, s = q.size * Sc;
      if (q.kind === 'circ') { ctx.beginPath(); ctx.arc(x, y, s, 0, 6.29); ctx.fill(); }
      else if (q.kind === 'spark') { ctx.fillRect(x - s, y, s * 3, s); ctx.fillRect(x, y - s, s, s * 3); }
      else ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
    stepAmbient(dt);
    drawAmbient();
    drawLighting();
    drawWeather(dt);
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * (reduced ? 0.15 : 0.5)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    // floating text
    const fs = Math.max(14, Math.round(Sc * 6.5));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of floats) {
      const x = Math.round(f.x * Sc) - offX, y = Math.round(f.y * Sc) - offY;
      ctx.globalAlpha = clamp(f.life * 2, 0, 1);
      ctx.font = `${f.big ? Math.round(fs * 1.35) : fs}px "Jersey 15", system-ui, sans-serif`;
      ctx.lineWidth = Math.max(2, Sc * 1.2); ctx.strokeStyle = 'rgba(25,15,10,0.9)';
      ctx.strokeText(f.text, x, y); ctx.fillStyle = f.color; ctx.fillText(f.text, x, y);
    }
    ctx.globalAlpha = 1;
    stepParticles(dt);
  }

  function drawTarget(m) {
    if (RT.busy || S.p.act) return;
    const t = targetTile();
    const it = selItem();
    let tiles = [[t.x, t.y]];
    if (it && (it.id === 'hoe' || it.id === 'can') && S.loc === 'farm') {
      // Preview the area the tool would cover once the player turns to face the target.
      const keep = S.p.dir;
      faceToward(t);
      const dir = S.p.dir;
      S.p.dir = keep;
      tiles = areaTiles(t.x, t.y, dir, effTier(it.id));
    }
    ctx.lineWidth = Math.max(1, Math.round(Sc * 0.6));
    ctx.strokeStyle = 'rgba(255,248,220,0.75)';
    for (const [x, y] of tiles) {
      if (!inb(m, x, y)) continue;
      const dx = x * TILE * Sc - offX, dy = y * TILE * Sc - offY;
      ctx.strokeRect(dx + ctx.lineWidth / 2, dy + ctx.lineWidth / 2, TILE * Sc - ctx.lineWidth, TILE * Sc - ctx.lineWidth);
    }
  }

  return {
    init, resize, draw, screenToTile, worldToScreen,
    setCamOverride(c) { camOverride = c; },
    get scale() { return Sc; },
  };
})();
