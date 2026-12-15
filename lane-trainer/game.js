/* Lane trainer: drawing, input and controls around the LaneSim simulation (sim.js). */
(() => {
  'use strict';
  const S = window.LaneSim;
  const DT = 1 / 60;
  const YS = 0.72; // ground squash for the three-quarter view
  const HEIGHT = { melee: 118, caster: 120, siege: 140, champ: 178, turret: 560 };
  const TEAM = [
    { base: '#3f8cf0', light: '#a5d2ff', dark: '#1b4b93', bar: '#4ea4ff', glow: '78,164,255' },
    { base: '#e8504c', light: '#ffb0a3', dark: '#8f2529', bar: '#ff6a63', glow: '255,106,99' },
  ];
  const NAMES = { melee: 'melee', caster: 'caster', siege: 'cannon' };
  const SPEEDS = [0.25, 0.5, 1, 1.5, 2];
  const CANNON = [[0, 'Never'], [1, 'Every wave'], [2, 'Every 2nd'], [3, 'Every 3rd'], [4, 'Every 4th']];
  const SLIDERS = [
    { k: 'ad', label: 'Attack damage', min: 30, max: 300, step: 1, fmt: (v) => String(v) },
    { k: 'as', label: 'Attack speed', min: 0.5, max: 2.5, step: 0.01, fmt: (v) => v.toFixed(2) },
    { k: 'range', label: 'Attack range', min: 125, max: 650, step: 5, fmt: (v) => String(v) },
    { k: 'windupPct', label: 'Attack windup', min: 0.1, max: 0.4, step: 0.01, fmt: (v) => Math.round(v * 100) + '%' },
    { k: 'proj', label: 'Missile speed', min: 800, max: 3000, step: 50, fmt: (v) => String(v) },
    { k: 'ms', label: 'Move speed', min: 300, max: 450, step: 5, fmt: (v) => String(v) },
  ];
  const DISPLAY = { zones: true, marker: true, timer: true, forecast: true, ranges: 'near', numbers: 'paused' };
  const PREF = 'laneTrainer.v1';

  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const fmtTime = (s) => {
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };
  const copy = (o) => JSON.parse(JSON.stringify(o));

  const view = $('view');
  const ctx = view.getContext('2d');
  const map = $('lanemap');
  const mctx = map.getContext('2d');

  // ---------- state ----------
  let cfg;
  let scenario;
  let display;
  let best;
  let world;
  let started = false;
  let paused = true;
  let speed = 1;
  let acc = 0;
  let clock = 0; // animation time; stops while paused
  let analysis = null;
  let verdict = null;
  let fc = null; // latest forecast
  let fcIt = null; // forecast in progress
  let fcStartT = -99;
  let fcDirty = true;
  let fx = [];
  const lunge = new Map(); // unit id → clock time of its last melee swing
  let freeze = { on: false, t: 0 };
  const cam = { x: 0, y: 0, zoom: 1, locked: true };
  const mouse = { x: 0, y: 0, in: false };
  let hover = null;
  let aArmed = false;
  let spaceHeld = false;
  const keys = {};
  let drag = null;
  let mapDrag = false;
  let W = 800;
  let H = 500;
  let K = 0.4;
  let MW = 800;
  const MH = 68;
  let deco = null;
  let decoKey = '';
  let toastTimer = 0;
  let lastVerdictKey = '';

  // ---------- preferences ----------
  function readPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREF) || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function writePrefs() {
    try {
      localStorage.setItem(PREF, JSON.stringify({ cfg, scenario, display, best, speed }));
    } catch (e) {
      /* storage unavailable: settings last for this visit only */
    }
  }
  function mergeCfg(saved) {
    const c = S.defaultConfig();
    if (!saved || typeof saved !== 'object') return c;
    if (S.LANES[saved.lane]) c.lane = saved.lane;
    for (const k of ['waves', 'champInvuln', 'turretInvuln', 'ability']) if (typeof saved[k] === 'boolean') c[k] = saved[k];
    if (Number.isFinite(saved.waveInterval)) c.waveInterval = clamp(saved.waveInterval, 10, 90);
    if (Array.isArray(saved.comp)) {
      for (const t of [0, 1]) {
        const s = saved.comp[t] || {};
        for (const k of ['melee', 'caster', 'cannon']) if (Number.isFinite(s[k])) c.comp[t][k] = clamp(Math.round(s[k]), 0, 9);
      }
    }
    if (saved.champ && typeof saved.champ === 'object') {
      for (const k of Object.keys(c.champ)) if (typeof saved.champ[k] === typeof c.champ[k]) c.champ[k] = saved.champ[k];
      if (!S.CHAMPS[c.champ.preset]) c.champ.preset = 'marksman';
    }
    return c;
  }

  // ---------- world ----------
  function newWorld() {
    world = S.newGame(cfg, scenario);
    fx = [];
    lunge.clear();
    fc = null;
    fcIt = null;
    fcDirty = true;
    freeze = { on: false, t: 0 };
    acc = 0;
    const p = S.player(world);
    cam.x = p.x;
    cam.locked = true;
    hover = null;
    buildDeco();
  }

  // Copy the settings onto the running world (waves read them at spawn time).
  function pushCfg() {
    world.cfg = copy(cfg);
    const p = S.player(world);
    if (p) S.applyChampStats(world, p);
    fcDirty = true;
    writePrefs();
  }

  // ---------- main loop ----------
  let lastNow = 0;
  let panelAt = 0;
  function frame(now) {
    try {
      const real = Math.min(0.1, (now - (lastNow || now)) / 1000);
      lastNow = now;
      if (started && !paused) {
        clock += real * speed;
        acc += real * speed;
        let n = 0;
        while (acc >= DT && n < 40) {
          S.step(world, DT);
          acc -= DT;
          n++;
        }
        if (n === 40) acc = 0;
        drainEvents();
      }
      analysis = S.analyze(world);
      verdict = S.classify(world, analysis);
      if (started && !paused) trackFreeze(real * speed);
      runForecast();
      moveCamera(real);
      draw();
      drawMap();
      if (now - panelAt > 150) {
        panelAt = now;
        updatePanel();
      }
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(frame);
  }

  function drainEvents() {
    for (const ev of world.events) {
      if (ev.e === 'die') {
        if (ev.cs) addText(ev.x, ev.y, '+' + ev.gold, '#ffd35c', 17);
        else if (ev.missed) addText(ev.x, ev.y, ev.early ? 'too early' : 'missed', ev.early ? '#ffb15c' : '#c4cec9', 15);
      } else if (ev.e === 'late') {
        addText(ev.x, ev.y - 40, 'too late', '#ff8a70', 15);
      } else if (ev.e === 'blast') {
        fx.push({ type: 'blast', x: ev.x, y: ev.y, r: ev.r, t0: clock, dur: 0.45 });
      } else if (ev.e === 'attack' && ev.melee) {
        lunge.set(ev.id, clock);
      } else if (ev.e === 'champDeath') {
        toast('You were killed. Back in 6 s at your turret.');
      } else if (ev.e === 'turretDown') {
        toast(ev.team === S.ALLY ? 'Your turret fell. Restart the drill to rebuild it.' : 'Their turret fell. Restart the drill to rebuild it.');
      }
    }
    world.events.length = 0;
    if (fx.length > 80) fx = fx.slice(-80);
    if (lunge.size > 200) lunge.clear();
  }

  function addText(x, y, text, color, size) {
    fx.push({ type: 'text', x, y, text, color, size, t0: clock, dur: 1.1 });
  }

  const aT = () => S.turretX(world, S.ALLY);
  const eT = () => S.turretX(world, S.ENEMY);
  const relX = (x) => (x - aT()) / (eT() - aT());

  // Freeze streak: starts when the wave is frozen at your freeze spot, ends when it
  // crashes into your turret or gets pushed back past the middle of the lane.
  function trackFreeze(dt) {
    if (!freeze.on) {
      if (verdict.key === 'freeze') freeze = { on: true, t: 0 };
      return;
    }
    const a = analysis;
    const x = a.waveX !== null ? a.waveX : a.enemyFront !== null ? a.enemyFront : a.allyFront;
    if (verdict.key === 'crashAlly' || (x !== null && relX(x) > 0.5)) {
      freeze.on = false;
      writePrefs();
      return;
    }
    freeze.t += dt;
    if (freeze.t > best.freeze) best.freeze = freeze.t;
  }

  // The forecast runs a copy of the lane 30 s ahead, spread over a few frames.
  function runForecast() {
    if (!display.forecast) {
      fc = null;
      fcIt = null;
      return;
    }
    if (fcDirty && fcIt) fcIt = null;
    if (!fcIt && (fcDirty || world.t - fcStartT >= 1)) {
      fcIt = S.forecastSteps(world, 30, 1 / 20, 75);
      fcStartT = world.t;
      fcDirty = false;
    }
    let budget = paused || !started ? 10 : 1;
    while (fcIt && budget-- > 0) {
      const r = fcIt.next();
      if (r.done) {
        fc = r.value;
        fcIt = null;
      }
    }
  }

  function moveCamera(real) {
    const p = S.player(world);
    const pan = 2400 * real;
    if (keys.ArrowLeft || keys.ArrowRight) {
      cam.locked = false;
      cam.x += (keys.ArrowRight ? pan : 0) - (keys.ArrowLeft ? pan : 0);
    }
    if ((cam.locked || spaceHeld) && p && p.alive) {
      // Lean toward the wave so the fight in front of you stays in view; Space centres exactly.
      let want = p.x;
      const a = analysis;
      const wx = a ? (a.waveX !== null ? a.waveX : a.enemyFront) : null;
      const half = W / 2 / K;
      if (!spaceHeld && wx !== null && Math.abs(wx - p.x) < half * 2.5) want += clamp((wx - p.x) * 0.5, -half * 0.35, half * 0.35);
      cam.x += (want - cam.x) * (1 - Math.exp(-real * 6));
    }
    cam.x = clamp(cam.x, 0, world.L);
  }

  // ---------- coordinates ----------
  const toScreen = (x, y) => [(x - cam.x) * K + W / 2, (y - cam.y) * K * YS + H / 2];
  const toWorld = (sx, sy) => [(sx - W / 2) / K + cam.x, (sy - H / 2) / (K * YS) + cam.y];

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = view.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = map.getBoundingClientRect();
    MW = Math.max(1, m.width);
    map.width = Math.round(MW * dpr);
    map.height = Math.round(MH * dpr);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- scenery ----------
  function rng(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function laneHalf(x) {
    let h = 500 + 40 * Math.sin(x / 830) + 22 * Math.sin(x / 310 + 1.7);
    h += 170 * Math.exp(-(((x - aT()) / 650) ** 2)) + 170 * Math.exp(-(((x - eT()) / 650) ** 2));
    return h;
  }
  const riverX = () => (aT() + eT()) / 2;
  const riverHalf = (y) => 230 + 30 * Math.sin(y / 260) + 14 * Math.sin(y / 97);

  function buildDeco() {
    const key = world.lane;
    if (deco && decoKey === key) return;
    decoKey = key;
    const L = world.L;
    const r = rng(L + 17);
    const d = { blobs: [], rocks: [], bushes: [], trees: [], tufts: [], flowers: [] };
    const off = (x) => Math.abs(x - riverX()) < 420; // keep the river banks clear
    for (let x = -800; x < L + 800; x += 150) d.blobs.push({ x: x + r() * 150, y: (r() * 2 - 1) * 1700, rx: 140 + r() * 260, ry: 60 + r() * 130, c: r() < 0.55 });
    for (let x = 200; x < L - 200; x += 380) {
      const side = r() < 0.5 ? -1 : 1;
      const rx = x + r() * 360;
      if (!off(rx)) d.rocks.push({ x: rx, y: side * (laneHalf(rx) + 30 + r() * 250), s: 26 + r() * 34 });
    }
    for (let x = 300; x < L - 300; x += 560) {
      for (const side of [-1, 1]) {
        const bx = x + r() * 480;
        if (r() < 0.75 && !off(bx)) d.bushes.push({ x: bx, y: side * (laneHalf(bx) + 200 + r() * 280), s: 70 + r() * 60 });
      }
    }
    for (let x = -600; x < L + 600; x += 330) {
      for (const side of [-1, 1]) {
        const tx = x + r() * 260;
        if (!off(tx)) d.trees.push({ x: tx, y: side * (1080 + r() * 520), s: 140 + r() * 100, h: r() });
      }
    }
    for (let x = 0; x < L; x += 85) for (const side of [-1, 1]) d.tufts.push({ x: x + r() * 80, y: side * (laneHalf(x) + 8 + r() * 60), s: 12 + r() * 12 });
    for (let x = 0; x < L; x += 260) d.flowers.push({ x: x + r() * 240, y: (r() < 0.5 ? -1 : 1) * (laneHalf(x) + 90 + r() * 500), c: r() < 0.5 ? '#f2e6a0' : '#e9b8d8' });
    d.trees.sort((a, b) => a.y - b.y);
    deco = d;
  }

  // ---------- drawing helpers ----------
  function ell(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function lin(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
    return g;
  }

  // ---------- the lane ----------
  function draw() {
    K = (W / clamp(W * 2.4, 1100, 2900)) * cam.zoom;
    const x0 = cam.x - W / 2 / K - 300;
    const x1 = cam.x + W / 2 / K + 300;
    const y0 = cam.y - H / 2 / (K * YS) - 300;
    const y1 = cam.y + H / 2 / (K * YS) + 400;
    drawGround(x0, x1, y0, y1);
    if (display.zones) drawZones(x0, x1);
    drawRanges();
    drawGroundFx();
    const units = world.ents.filter((e) => {
      const sx = (e.x - cam.x) * K + W / 2;
      return sx > -260 && sx < W + 260 && (e.alive || e.kind !== 'champ');
    });
    units.sort((a, b) => a.y - b.y || a.id - b.id);
    for (const e of units) drawShadow(e);
    for (const e of units) drawUnit(e);
    drawProjectiles();
    const incoming = turretIncoming();
    for (const e of units) drawBar(e, incoming);
    drawBadges();
    drawTexts();
  }

  function drawGround(x0, x1, y0, y1) {
    ctx.fillStyle = lin(0, 0, 0, H, ['#203c27', '#2b4d30', '#335a36']);
    ctx.fillRect(0, 0, W, H);
    for (const b of deco.blobs) {
      if (b.x + b.rx < x0 || b.x - b.rx > x1) continue;
      const [sx, sy] = toScreen(b.x, b.y);
      ctx.fillStyle = b.c ? 'rgba(14,34,18,.32)' : 'rgba(110,150,70,.13)';
      ell(sx, sy, b.rx * K, b.ry * K * YS);
      ctx.fill();
    }
    for (const f of deco.flowers) {
      if (f.x < x0 || f.x > x1) continue;
      const [sx, sy] = toScreen(f.x, f.y);
      ctx.fillStyle = f.c;
      for (let i = 0; i < 3; i++) {
        ell(sx + (i - 1) * 6 * K * 4, sy + (i % 2) * 3, 2.2, 1.6);
        ctx.fill();
      }
    }

    // River crossing in the middle of the lane.
    const rx = riverX();
    const showRiver = rx + 700 > x0 && rx - 700 < x1;
    const riverPath = () => {
      ctx.beginPath();
      for (let y = Math.floor(y0 / 80) * 80; y <= y1; y += 80) {
        const [sx, sy] = toScreen(rx - riverHalf(y), y);
        if (y === Math.floor(y0 / 80) * 80) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      for (let y = Math.ceil(y1 / 80) * 80; y >= y0 - 80; y -= 80) {
        const [sx, sy] = toScreen(rx + riverHalf(y + 130), y);
        ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    };
    if (showRiver) {
      riverPath();
      ctx.fillStyle = '#5b6b45';
      ctx.save();
      ctx.lineWidth = 26 * K;
      ctx.strokeStyle = 'rgba(70,64,40,.55)';
      ctx.stroke();
      ctx.restore();
      const [l] = toScreen(rx - 290, 0);
      const [r2] = toScreen(rx + 290, 0);
      ctx.fillStyle = lin(l, 0, r2, 0, ['#2f6f86', '#1f5670', '#2f6f86']);
      ctx.fill();
    }

    // The dirt lane.
    const step = 100;
    const xa = Math.max(-150, Math.floor(x0 / step) * step);
    const xb = Math.min(world.L + 150, x1);
    const lanePath = (shrink) => {
      ctx.beginPath();
      for (let x = xa; x <= xb + step; x += step) {
        const [sx, sy] = toScreen(Math.min(x, xb), -laneHalf(x) * shrink);
        if (x === xa) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      for (let x = Math.floor(xb / step) * step + step; x >= xa; x -= step) {
        const [sx, sy] = toScreen(Math.min(x, xb), laneHalf(x) * shrink);
        ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    };
    if (xb > xa) {
      const [, top] = toScreen(0, -560);
      const [, bot] = toScreen(0, 560);
      lanePath(1);
      ctx.fillStyle = lin(0, top, 0, bot, ['#7f6a49', '#a08660', '#a88e66', '#8a7250']);
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, 10 * K);
      ctx.strokeStyle = 'rgba(52,40,22,.45)';
      ctx.stroke();
      lanePath(0.42);
      ctx.fillStyle = 'rgba(206,182,136,.22)';
      ctx.fill();
      // Ruts worn by the waves.
      ctx.strokeStyle = 'rgba(90,70,44,.22)';
      ctx.lineWidth = Math.max(1, 5 * K);
      for (const yy of [-150, 150]) {
        ctx.beginPath();
        for (let x = xa; x <= xb; x += step) {
          const [sx, sy] = toScreen(x, yy + 18 * Math.sin(x / 520));
          if (x === xa) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
    }
    if (showRiver) {
      ctx.save();
      riverPath();
      ctx.clip();
      lanePath(1);
      ctx.fillStyle = 'rgba(58,132,160,.42)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(210,240,250,.28)';
      ctx.lineWidth = Math.max(1, 4 * K);
      for (let i = 0; i < 9; i++) {
        const yy = -900 + i * 220;
        const ph = clock * 0.6 + i * 1.3;
        const [sx, sy] = toScreen(rx - 170 + ((i * 97) % 220) + Math.sin(ph) * 30, yy);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 55 * K, 12 * K, 0, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Paving under each turret, and a gate at each end of the lane.
    for (const t of world.ents) {
      if (t.kind !== 'turret' || t.x < x0 - 400 || t.x > x1 + 400) continue;
      const [sx, sy] = toScreen(t.x, 0);
      ctx.fillStyle = 'rgba(150,146,134,.5)';
      ell(sx, sy, 300 * K, 300 * K * YS);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,56,48,.35)';
      ctx.lineWidth = Math.max(1, 5 * K);
      for (const r of [300, 210]) {
        ell(sx, sy, r * K, r * K * YS);
        ctx.stroke();
      }
    }
    for (const team of [S.ALLY, S.ENEMY]) {
      const gx = team === S.ALLY ? 60 : world.L - 60;
      if (gx < x0 - 600 || gx > x1 + 600) continue;
      drawGate(gx, team);
    }

    for (const t of deco.tufts) {
      if (t.x < x0 || t.x > x1) continue;
      const [sx, sy] = toScreen(t.x, t.y);
      ctx.strokeStyle = 'rgba(120,160,70,.75)';
      ctx.lineWidth = Math.max(1, 3 * K);
      ctx.beginPath();
      for (let i = -1; i <= 1; i++) {
        ctx.moveTo(sx + i * t.s * K * 0.4, sy);
        ctx.lineTo(sx + i * t.s * K * 0.7, sy - t.s * K * 1.4);
      }
      ctx.stroke();
    }
    for (const r of deco.rocks) {
      if (r.x < x0 || r.x > x1) continue;
      const [sx, sy] = toScreen(r.x, r.y);
      const s = r.s * K;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ell(sx + s * 0.3, sy + s * 0.25, s * 1.1, s * 0.5);
      ctx.fill();
      ctx.fillStyle = lin(sx - s, sy - s, sx + s, sy + s * 0.4, ['#b9b6ad', '#8a877d', '#5e5c55']);
      ell(sx, sy - s * 0.35, s, s * 0.7);
      ctx.fill();
    }
    for (const b of deco.bushes) {
      if (b.x < x0 || b.x > x1) continue;
      const [sx, sy] = toScreen(b.x, b.y);
      const s = b.s * K;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ell(sx + s * 0.2, sy + s * 0.15, s * 1.2, s * 0.45);
      ctx.fill();
      for (const [dx, dy, k] of [[-0.55, -0.3, 0.62], [0.5, -0.32, 0.6], [0, -0.55, 0.75]]) {
        ctx.fillStyle = lin(sx + dx * s - s * k, sy + dy * s - s * k, sx + dx * s + s * k, sy + dy * s + s * k, ['#5f9a46', '#36692f', '#21461f']);
        ell(sx + dx * s, sy + dy * s, s * k, s * k * 0.82);
        ctx.fill();
      }
    }
    for (const t of deco.trees) {
      if (t.x < x0 - 300 || t.x > x1 + 300) continue;
      const [sx, sy] = toScreen(t.x, t.y);
      const s = t.s * K;
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ell(sx + s * 0.35, sy + s * 0.12, s * 1.15, s * 0.42);
      ctx.fill();
      ctx.fillStyle = '#4b3423';
      ctx.fillRect(sx - s * 0.12, sy - s * 0.9, s * 0.24, s * 0.9);
      const top = sy - s * (1.45 + t.h * 0.3);
      ctx.fillStyle = lin(sx - s, top - s, sx + s, top + s, ['#4f8a3c', '#2c5a2a', '#173619']);
      ell(sx, top, s * 0.95, s * 0.8);
      ctx.fill();
      ctx.fillStyle = 'rgba(150,200,110,.18)';
      ell(sx - s * 0.3, top - s * 0.3, s * 0.45, s * 0.3);
      ctx.fill();
    }
  }

  function drawGate(gx, team) {
    const c = TEAM[team];
    const [sx, sy] = toScreen(gx, 0);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(K, K);
    ctx.fillStyle = 'rgba(150,146,134,.55)';
    ell(0, 0, 520, 520 * YS);
    ctx.fill();
    ctx.strokeStyle = `rgba(${c.glow},.55)`;
    ctx.lineWidth = 12;
    ell(0, 0, 360, 360 * YS);
    ctx.stroke();
    for (const py of [-380, 380]) {
      const y = py * YS;
      ctx.fillStyle = 'rgba(0,0,0,.25)';
      ell(18, y + 8, 70, 28);
      ctx.fill();
      ctx.fillStyle = lin(-50, 0, 50, 0, ['#c2bdaf', '#8d887c', '#5d594f']);
      ctx.fillRect(-46, y - 330, 92, 330);
      ctx.fillStyle = c.base;
      ctx.beginPath();
      ctx.moveTo(-40, y - 300);
      ctx.lineTo(40, y - 300);
      ctx.lineTo(40, y - 150);
      ctx.lineTo(0, y - 120);
      ctx.lineTo(-40, y - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c.light;
      ell(0, y - 360, 26, 26);
      ctx.fill();
    }
    ctx.restore();
  }

  function zoneBand(a, b, fill, stroke, label) {
    const [sa] = toScreen(a, 0);
    const [sb] = toScreen(b, 0);
    if (sb < -50 || sa > W + 50) return;
    ctx.beginPath();
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      const [sx, sy] = toScreen(x, -laneHalf(x));
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    for (let i = n; i >= 0; i--) {
      const x = a + ((b - a) * i) / n;
      const [sx, sy] = toScreen(x, laneHalf(x));
      ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    for (const x of [a, b]) {
      const [sx, sy0] = toScreen(x, -laneHalf(x));
      const [, sy1] = toScreen(x, laneHalf(x));
      ctx.beginPath();
      ctx.moveTo(sx, sy0);
      ctx.lineTo(sx, sy1);
      ctx.stroke();
    }
    ctx.restore();
    const mid = (a + b) / 2;
    const [tx, ty] = toScreen(mid, -laneHalf(mid));
    ctx.font = "600 15px 'Barlow Condensed', system-ui, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8,16,14,.8)';
    ctx.strokeText(label, clamp(tx, 60, W - 60), ty - 4);
    ctx.fillStyle = stroke;
    ctx.fillText(label, clamp(tx, 60, W - 60), ty - 4);
  }

  function drawZones() {
    const z = S.freezeZones(world);
    zoneBand(z.ally[0], z.ally[1], 'rgba(61,220,132,.17)', '#5ff0a0', 'Your freeze spot');
    zoneBand(z.enemy[0], z.enemy[1], 'rgba(255,106,99,.12)', '#ff8c85', 'Their freeze spot');
  }

  function drawRanges() {
    if (display.ranges === 'never') return;
    const p = S.player(world);
    for (const t of world.ents) {
      if (t.kind !== 'turret' || !t.alive) continue;
      const near = p && p.alive && Math.abs(p.x - t.x) < t.range + 1000;
      if (display.ranges !== 'always' && !near) continue;
      const [sx, sy] = toScreen(t.x, t.y);
      const r = (t.range + 48) * K;
      ctx.fillStyle = `rgba(${TEAM[t.team].glow},.06)`;
      ell(sx, sy, r, r * YS);
      ctx.fill();
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(${TEAM[t.team].glow},.7)`;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawGroundFx() {
    const p = S.player(world);
    // Your current attack target.
    if (p && p.alive && p.cmd.type === 'attack') {
      const t = S.get(world, p.cmd.id);
      if (t && t.alive) {
        const [sx, sy] = toScreen(t.x, t.y);
        ctx.strokeStyle = 'rgba(255,80,70,.9)';
        ctx.lineWidth = 2;
        ell(sx, sy, (t.r + 22) * K, (t.r + 22) * K * YS);
        ctx.stroke();
      }
    }
    if (hover && hover.alive && hover.team !== S.ALLY) {
      const [sx, sy] = toScreen(hover.x, hover.y);
      ctx.strokeStyle = 'rgba(255,120,110,.65)';
      ctx.lineWidth = 3;
      ell(sx, sy, (hover.r + 30) * K, (hover.r + 30) * K * YS);
      ctx.stroke();
    }
    // Ability: aiming circle while casting.
    if (p && p.alive && p.qcast > 0) {
      const [sx, sy] = toScreen(p.qx, p.qy);
      const r = S.ABILITY.radius * K;
      ctx.fillStyle = 'rgba(255,203,87,.14)';
      ell(sx, sy, r, r * YS);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,203,87,.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    for (const f of fx) {
      const k = (clock - f.t0) / f.dur;
      if (k < 0 || k > 1) continue;
      if (f.type === 'ring') {
        let x = f.x;
        let y = f.y;
        if (f.id) {
          const t = S.get(world, f.id);
          if (!t) continue;
          x = t.x;
          y = t.y;
        }
        const [sx, sy] = toScreen(x, y);
        const r = (70 - 40 * k) * K + 4;
        ctx.strokeStyle = f.color;
        ctx.globalAlpha = 1 - k;
        ctx.lineWidth = 3;
        ell(sx, sy, r, r * YS);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (f.type === 'blast') {
        const [sx, sy] = toScreen(f.x, f.y);
        const r = f.r * K * (0.6 + 0.5 * k);
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = 'rgba(255,214,120,.35)';
        ell(sx, sy, r, r * YS);
        ctx.fill();
        ctx.strokeStyle = '#ffe3a1';
        ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    fx = fx.filter((f) => clock - f.t0 <= f.dur);
  }

  function drawShadow(e) {
    const [sx, sy] = toScreen(e.x, e.y);
    const r = e.kind === 'turret' ? 120 : e.r;
    const fade = e.alive ? 1 : Math.max(0, 1 - (world.t - e.deadAt) / 1.2);
    if (fade <= 0) return;
    ctx.fillStyle = `rgba(0,0,0,${0.3 * fade})`;
    ell(sx + r * 0.25 * K, sy + r * 0.12 * K, r * 1.12 * K, r * 0.5 * K);
    ctx.fill();
  }

  function drawUnit(e) {
    const [sx, sy] = toScreen(e.x, e.y);
    if (e.kind === 'turret') return drawTurret(e, sx, sy);
    let alpha = 1;
    let sink = 0;
    if (!e.alive) {
      const k = (world.t - e.deadAt) / 1.2;
      if (k >= 1) return;
      alpha = 1 - k;
      sink = k * 30;
    }
    const flip = Math.cos(e.face) < 0 ? -1 : 1;
    const moving = e.alive && e.moving;
    const bob = moving ? Math.sin(clock * 13 + e.id * 1.7) * 5 : Math.sin(clock * 2.4 + e.id) * 1.5;
    const sw = lunge.get(e.id);
    const lk = sw !== undefined ? clamp(1 - (clock - sw) / 0.22, 0, 1) : 0;
    const hurt = e.alive && e.hurtAt !== undefined && world.t - e.hurtAt < 0.09;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx + flip * lk * 14 * K, sy + sink * K);
    ctx.scale(K * flip, K);
    if (e.kind === 'champ') drawChamp(e, bob, moving);
    else if (e.type === 'melee') drawMelee(TEAM[e.team], bob, lk, moving);
    else if (e.type === 'caster') drawCaster(TEAM[e.team], bob, e);
    else drawSiege(TEAM[e.team], bob, e);
    if (hurt) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ell(0, -HEIGHT[e.type] * 0.45, e.r * 0.95, HEIGHT[e.type] * 0.5);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMelee(c, b, lk, moving) {
    const step = moving ? Math.sin(clock * 13) * 7 : 0;
    ctx.fillStyle = '#2a2f37';
    ctx.fillRect(-20 + step, -30, 13, 30);
    ctx.fillRect(7 - step, -30, 13, 30);
    ctx.fillStyle = lin(-32, -86 + b, 32, -28 + b, [c.light, c.base, c.dark]);
    rrect(ctx, -32, -86 + b, 64, 58, 20);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fillRect(-32, -44 + b, 64, 8);
    // shield on the far side
    ctx.fillStyle = lin(-48, -84 + b, -16, -30 + b, [c.base, c.dark]);
    ell(-32, -58 + b, 17, 27);
    ctx.fill();
    ctx.strokeStyle = '#d2d6dc';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#e3e6ea';
    ell(-32, -58 + b, 5, 5);
    ctx.fill();
    // helmet
    ctx.fillStyle = lin(-16, -124 + b, 24, -84 + b, ['#f1f3f6', '#a9b0ba', '#6c737d']);
    ell(4, -102 + b, 23, 22);
    ctx.fill();
    ctx.fillStyle = '#171b21';
    ctx.fillRect(8, -104 + b, 19, 6);
    ctx.fillStyle = c.base;
    ell(-4, -124 + b, 16, 7);
    ctx.fill();
    // sword
    ctx.save();
    ctx.translate(30, -62 + b);
    ctx.rotate(-1.05 + lk * 1.25);
    ctx.fillStyle = '#e2e6eb';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(52, -4);
    ctx.lineTo(62, 0);
    ctx.lineTo(52, 4);
    ctx.lineTo(0, 5);
    ctx.fill();
    ctx.fillStyle = '#c9a54a';
    ctx.fillRect(-3, -11, 7, 22);
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(-14, -3.5, 12, 7);
    ctx.restore();
  }

  function drawCaster(c, b, e) {
    ctx.fillStyle = lin(-30, -90 + b, 30, 0, [c.light, c.base, c.dark]);
    ctx.beginPath();
    ctx.moveTo(-30, -4);
    ctx.quadraticCurveTo(-32, -52 + b, -17, -86 + b);
    ctx.lineTo(17, -86 + b);
    ctx.quadraticCurveTo(32, -52 + b, 30, -4);
    ctx.quadraticCurveTo(0, 6, -30, -4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,.8)';
    ctx.fillRect(-24, -48 + b, 48, 6);
    ctx.fillStyle = c.dark;
    ell(0, -98 + b, 24, 24);
    ctx.fill();
    ctx.fillStyle = '#10131a';
    ell(8, -95 + b, 12, 13);
    ctx.fill();
    ctx.fillStyle = c.light;
    ell(5, -97 + b, 2.6, 2.6);
    ctx.fill();
    ell(12, -97 + b, 2.6, 2.6);
    ctx.fill();
    ctx.strokeStyle = '#6d4c2f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(26, -8);
    ctx.lineTo(32, -116 + b);
    ctx.stroke();
    const charge = e.wind > 0 ? 1 - e.wind / e.windup : 0;
    const orb = 13 + charge * 7 + Math.sin(clock * 5 + e.id) * 1.5;
    const g = ctx.createRadialGradient(32, -124 + b, 1, 32, -124 + b, orb * 1.8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, c.light);
    g.addColorStop(1, `rgba(${c.glow},0)`);
    ctx.fillStyle = g;
    ell(32, -124 + b, orb * 1.8, orb * 1.8);
    ctx.fill();
  }

  function drawSiege(c, b, e) {
    const roll = (e.x / 22) % (Math.PI * 2);
    for (const wx of [-36, 34]) {
      ctx.fillStyle = '#3a2a1d';
      ell(wx, -24, 24, 24);
      ctx.fill();
      ctx.strokeStyle = '#7a5a3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = roll + (i * Math.PI) / 3;
        ctx.moveTo(wx - Math.cos(a) * 20, -24 - Math.sin(a) * 20);
        ctx.lineTo(wx + Math.cos(a) * 20, -24 + Math.sin(a) * 20);
      }
      ctx.stroke();
      ctx.strokeStyle = '#9aa0a8';
      ctx.lineWidth = 5;
      ell(wx, -24, 24, 24);
      ctx.stroke();
    }
    ctx.fillStyle = lin(-54, -92 + b, 54, -30 + b, [c.light, c.base, c.dark]);
    rrect(ctx, -54, -92 + b, 106, 58, 12);
    ctx.fill();
    ctx.strokeStyle = '#5a3d26';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(-54, -50 + b, 106, 8);
    const recoil = e.wind > 0 ? -6 * (1 - e.wind / e.windup) : 0;
    ctx.save();
    ctx.translate(14 + recoil, -86 + b);
    ctx.rotate(-0.32);
    ctx.fillStyle = lin(0, -13, 0, 13, ['#c4c9d0', '#7d848e', '#4a5058']);
    rrect(ctx, 0, -13, 76, 26, 9);
    ctx.fill();
    ctx.fillStyle = '#2d3238';
    ctx.fillRect(68, -16, 10, 32);
    ctx.restore();
    ctx.strokeStyle = '#4b3726';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-42, -92 + b);
    ctx.lineTo(-42, -156 + b);
    ctx.stroke();
    ctx.fillStyle = c.base;
    ctx.beginPath();
    ctx.moveTo(-42, -156 + b);
    ctx.lineTo(-4, -146 + b + Math.sin(clock * 6) * 3);
    ctx.lineTo(-42, -134 + b);
    ctx.fill();
  }

  function drawChamp(e, b, moving) {
    const preset = cfg.champ.preset;
    const step = moving ? Math.sin(clock * 11) * 9 : 0;
    const wind = e.wind > 0 ? 1 - e.wind / e.windup : 0;
    // cape
    ctx.fillStyle = lin(-40, -150, 10, 0, ['#2f6fd0', '#173f86']);
    ctx.beginPath();
    ctx.moveTo(-20, -142 + b);
    ctx.quadraticCurveTo(-58 - step * 0.6, -70, -46 - step, -16);
    ctx.lineTo(4, -26);
    ctx.lineTo(8, -138 + b);
    ctx.fill();
    // legs
    ctx.fillStyle = '#3b2c22';
    ctx.fillRect(-16 + step, -44, 13, 44);
    ctx.fillRect(4 - step, -44, 13, 44);
    // tunic
    ctx.fillStyle = lin(-26, -148 + b, 26, -40, ['#fbf3df', '#e2d3ae', '#b9a57a']);
    rrect(ctx, -26, -146 + b, 52, 108, 18);
    ctx.fill();
    ctx.fillStyle = '#ffcb57';
    ctx.fillRect(-26, -78 + b, 52, 9);
    ctx.fillRect(-4, -146 + b, 8, 68);
    // head
    ctx.fillStyle = '#e8bf95';
    ell(4, -164 + b, 20, 21);
    ctx.fill();
    ctx.fillStyle = '#2d1e14';
    ctx.beginPath();
    ctx.ellipse(-2, -170 + b, 21, 17, -0.25, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = '#1c1a1a';
    ell(12, -164 + b, 2.6, 3);
    ctx.fill();
    // weapon
    ctx.save();
    ctx.translate(22, -108 + b);
    if (preset === 'marksman') {
      ctx.strokeStyle = '#8b5a2b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(-16, 0, 58, -1.05, 1.05);
      ctx.stroke();
      const pull = wind * 26;
      const tipTop = [-16 + 58 * Math.cos(-1.05), 58 * Math.sin(-1.05)];
      const tipBot = [-16 + 58 * Math.cos(1.05), 58 * Math.sin(1.05)];
      ctx.strokeStyle = 'rgba(240,240,230,.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tipTop[0], tipTop[1]);
      ctx.lineTo(10 - pull, 0);
      ctx.lineTo(tipBot[0], tipBot[1]);
      ctx.stroke();
      if (wind > 0) {
        ctx.strokeStyle = '#f3e7c4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(10 - pull, 0);
        ctx.lineTo(66 - pull, 0);
        ctx.stroke();
      }
    } else if (preset === 'mage') {
      ctx.strokeStyle = '#5d3d22';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(4, 96);
      ctx.lineTo(12, -54);
      ctx.stroke();
      const r = 16 + wind * 12 + Math.sin(clock * 4) * 2;
      const g = ctx.createRadialGradient(12, -64, 1, 12, -64, r * 2);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, '#ffd877');
      g.addColorStop(1, 'rgba(255,203,87,0)');
      ctx.fillStyle = g;
      ell(12, -64, r * 2, r * 2);
      ctx.fill();
    } else {
      ctx.rotate(-1.2 + wind * -0.6 + (e.wind <= 0 && world.t - e.lastAtkT < 0.18 ? 1.6 : 0));
      ctx.fillStyle = '#e9edf2';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(70, -5);
      ctx.lineTo(84, 0);
      ctx.lineTo(70, 5);
      ctx.lineTo(0, 6);
      ctx.fill();
      ctx.fillStyle = '#ffcb57';
      ctx.fillRect(-4, -13, 8, 26);
    }
    ctx.restore();
  }

  function drawTurret(e, sx, sy) {
    const c = TEAM[e.team];
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(K, K);
    if (!e.alive) {
      ctx.fillStyle = '#6a665d';
      for (const [x, y, r] of [[-60, -10, 50], [30, 6, 62], [70, -18, 36], [-10, -40, 44]]) {
        ell(x, y, r, r * 0.6);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#66635b';
    ell(0, 8, 150, 62);
    ctx.fill();
    ctx.fillStyle = '#8d897e';
    ell(0, 0, 138, 54);
    ctx.fill();
    ctx.fillStyle = lin(-96, 0, 96, 0, ['#c8c2b2', '#99937f', '#615c50']);
    ctx.beginPath();
    ctx.moveTo(-96, -6);
    ctx.lineTo(-66, -372);
    ctx.lineTo(66, -372);
    ctx.lineTo(96, -6);
    ctx.quadraticCurveTo(0, 30, -96, -6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,36,28,.32)';
    ctx.lineWidth = 5;
    for (let y = -64; y > -360; y -= 62) {
      const hw = 96 - (30 * -y) / 372;
      ctx.beginPath();
      ctx.moveTo(-hw, y);
      ctx.quadraticCurveTo(0, y + 14, hw, y);
      ctx.stroke();
    }
    ctx.fillStyle = c.dark;
    ctx.fillRect(-82, -410, 164, 42);
    ctx.fillStyle = c.base;
    ctx.fillRect(-82, -410, 164, 13);
    ctx.fillStyle = '#d8b45a';
    ctx.fillRect(-82, -372, 164, 6);
    ctx.fillStyle = '#aaa494';
    for (const x of [-62, 0, 62]) {
      ctx.beginPath();
      ctx.moveTo(x - 16, -410);
      ctx.lineTo(x, -468);
      ctx.lineTo(x + 16, -410);
      ctx.fill();
    }
    const hb = Math.sin(clock * 2.2 + e.team * 2) * 9;
    const cy = -520 + hb;
    const hot = e.wind > 0 ? 1 - e.wind / e.windup : 0;
    const g = ctx.createRadialGradient(0, cy, 4, 0, cy, 130 + hot * 50);
    g.addColorStop(0, `rgba(${c.glow},${0.55 + hot * 0.35})`);
    g.addColorStop(1, `rgba(${c.glow},0)`);
    ctx.fillStyle = g;
    ell(0, cy, 130 + hot * 50, 130 + hot * 50);
    ctx.fill();
    ctx.fillStyle = lin(-32, cy - 60, 32, cy + 60, ['#ffffff', c.light, c.base, c.dark]);
    ctx.beginPath();
    ctx.moveTo(0, cy - 66);
    ctx.lineTo(32, cy);
    ctx.lineTo(0, cy + 58);
    ctx.lineTo(-32, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.moveTo(0, cy - 66);
    ctx.lineTo(-32, cy);
    ctx.lineTo(-8, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Shots on their way to each minion from your turret (for the health-bar preview).
  function turretIncoming() {
    const m = new Map();
    const add = (id, d) => m.set(id, (m.get(id) || 0) + d);
    for (const t of world.ents) {
      if (t.kind !== 'turret' || !t.alive || t.wind <= 0) continue;
      const v = S.get(world, t.windTarget);
      if (v && v.kind === 'minion') add(v.id, S.MINION[v.type].turretPct * v.maxHp);
    }
    for (const p of world.projs) if (p.style === 'turret') add(p.tgt, p.dmg);
    return m;
  }

  function drawBar(e, incoming) {
    if (!e.alive) return;
    if (e.kind === 'turret' && cfg.turretInvuln) return;
    const [sx, sy] = toScreen(e.x, e.y);
    const champ = e.kind === 'champ';
    const turret = e.kind === 'turret';
    const w = turret ? 120 : champ ? clamp(130 * K, 54, 84) : clamp(80 * K, 30, 58);
    const h = champ ? 7 : turret ? 7 : 5;
    const x = sx - w / 2;
    const y = sy - HEIGHT[e.type] * K - (turret ? 30 : 12);
    const p = S.player(world);
    ctx.fillStyle = 'rgba(6,10,12,.85)';
    ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
    const frac = clamp(e.hp / e.maxHp, 0, 1);
    let fill = champ ? '#5fd46d' : TEAM[e.team].bar;
    const enemyMinion = e.kind === 'minion' && e.team === S.ENEMY;
    const killable = enemyMinion && p && e.hp <= p.ad;
    if (killable && display.marker) fill = '#fff1c2';
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w * frac, h);
    if (enemyMinion) {
      const inc = incoming.get(e.id);
      if (inc) {
        // the part of the bar the turret shot on its way will remove
        const after = Math.max(0, e.hp - inc);
        ctx.fillStyle = 'rgba(10,14,20,.55)';
        ctx.fillRect(x + w * (after / e.maxHp), y, w * (frac - after / e.maxHp), h);
        ctx.fillStyle = TEAM[S.ALLY].bar;
        ctx.beginPath();
        ctx.moveTo(sx - 5, y - 9);
        ctx.lineTo(sx + 5, y - 9);
        ctx.lineTo(sx, y - 3);
        ctx.fill();
      }
      if (display.marker && p && !killable) {
        const kx = x + w * clamp(p.ad / e.maxHp, 0, 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(kx - 1, y - 2, 2, h + 4);
      }
      if (killable && display.marker) {
        ctx.strokeStyle = '#ffd35c';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
      }
    }
    if (champ && display.timer) {
      // attack timer under the bar
      const full = 1 / e.as;
      const f = e.cd > 0 ? 1 - e.cd / full : 1;
      ctx.fillStyle = 'rgba(6,10,12,.85)';
      ctx.fillRect(x - 1.5, y + h + 2, w + 3, 4);
      ctx.fillStyle = f >= 1 ? '#ffcb57' : 'rgba(255,203,87,.55)';
      ctx.fillRect(x, y + h + 3, w * f, 2);
    }
    const showNum = display.numbers === 'always' || (display.numbers === 'paused' && (paused || !started));
    if (showNum && !turret) {
      ctx.font = "600 13px 'Barlow Condensed', system-ui, sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const txt = String(Math.ceil(e.hp));
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(6,10,12,.9)';
      ctx.strokeText(txt, sx, y - 2);
      ctx.fillStyle = '#f2f5f3';
      ctx.fillText(txt, sx, y - 2);
    }
  }

  function drawProjectiles() {
    for (const p of world.projs) {
      const t = S.get(world, p.tgt);
      if (!t) continue;
      const total = Math.hypot(t.x - p.sx, t.y - p.sy) || 1;
      const rem = Math.hypot(t.x - p.x, t.y - p.y);
      const f = clamp(rem / total, 0, 1);
      const h0 = p.style === 'turret' ? 520 : p.style === 'champ' ? 110 : p.style === 'siege' ? 100 : 125;
      const hh = (55 + (h0 - 55) * f) * K;
      const [sx, sy] = toScreen(p.x, p.y);
      const y = sy - hh;
      const ang = Math.atan2((t.y - p.y) * YS, t.x - p.x);
      const team = TEAM[p.src.team];
      if (p.style === 'turret') {
        const g = ctx.createRadialGradient(sx, y, 1, sx, y, 26 * K + 8);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, team.light);
        g.addColorStop(1, `rgba(${team.glow},0)`);
        ctx.fillStyle = g;
        ell(sx, y, 26 * K + 8, 26 * K + 8);
        ctx.fill();
      } else if (p.style === 'champ') {
        ctx.save();
        ctx.translate(sx, y);
        ctx.rotate(ang);
        ctx.strokeStyle = cfg.champ.preset === 'mage' ? '#ffe08a' : '#f6ecd0';
        ctx.lineWidth = cfg.champ.preset === 'mage' ? 5 : 3;
        ctx.beginPath();
        ctx.moveTo(-60 * K - 6, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.fillStyle = '#fff6da';
        ell(0, 0, 3.5, 3.5);
        ctx.fill();
        ctx.restore();
      } else if (p.style === 'siege') {
        ctx.fillStyle = 'rgba(40,40,40,.3)';
        ell(sx - Math.cos(ang) * 10, y, 9, 6);
        ctx.fill();
        ctx.fillStyle = '#2b2f35';
        ell(sx, y, 12 * K + 3, 12 * K + 3);
        ctx.fill();
      } else {
        const g = ctx.createRadialGradient(sx, y, 0.5, sx, y, 13 * K + 4);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, team.light);
        g.addColorStop(1, `rgba(${team.glow},0)`);
        ctx.fillStyle = g;
        ell(sx, y, 13 * K + 4, 13 * K + 4);
        ctx.fill();
      }
    }
  }

  // Minion counts floating over the wave.
  function drawBadges() {
    const a = analysis;
    const pill = (x, parts) => {
      const [sx, sy0] = toScreen(x, -laneHalf(x));
      if (sx < -60 || sx > W + 60) return;
      const sy = Math.max(26, sy0 - 34);
      ctx.font = "700 17px 'Barlow Condensed', system-ui, sans-serif";
      const widths = parts.map((p) => ctx.measureText(p.text).width + 18);
      const tw = widths.reduce((s, v) => s + v, 0);
      let px = clamp(sx, tw / 2 + 6, W - tw / 2 - 6) - tw / 2;
      ctx.fillStyle = 'rgba(6,12,12,.78)';
      rrect(ctx, px - 3, sy - 14, tw + 6, 28, 9);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      parts.forEach((p, i) => {
        ctx.fillStyle = p.bg;
        rrect(ctx, px, sy - 11, widths[i], 22, 7);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(p.text, px + widths[i] / 2, sy + 1);
        px += widths[i];
      });
    };
    if (a.engaged) {
      pill(a.waveX, [
        { text: String(a.ally.total), bg: '#2f6fc4' },
        { text: String(a.enemy.total), bg: '#c43b3a' },
      ]);
    } else {
      if (a.ally.total) pill((a.ally.x0 + a.ally.x1) / 2, [{ text: 'Yours ' + a.ally.total, bg: '#2f6fc4' }]);
      if (a.enemy.total) pill((a.enemy.x0 + a.enemy.x1) / 2, [{ text: 'Enemy ' + a.enemy.total, bg: '#c43b3a' }]);
    }
  }

  function drawTexts() {
    for (const f of fx) {
      if (f.type !== 'text') continue;
      const k = (clock - f.t0) / f.dur;
      if (k < 0 || k > 1) continue;
      const [sx, sy] = toScreen(f.x, f.y);
      const y = sy - 140 * K - 26 * k;
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      ctx.font = `700 ${f.size}px 'Barlow Condensed', system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(6,10,12,.9)';
      ctx.strokeText(f.text, sx, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, sx, y);
      ctx.globalAlpha = 1;
    }
  }

  // ---------- lane map ----------
  function drawMap() {
    const c = mctx;
    const pad = 16;
    const X = (x) => pad + (x / world.L) * (MW - pad * 2);
    c.clearRect(0, 0, MW, MH);
    c.fillStyle = '#0a1312';
    c.fillRect(0, 0, MW, MH);
    const cy = 40;
    // lane
    c.fillStyle = '#5d4f38';
    rrect(c, X(0), cy - 9, X(world.L) - X(0), 18, 6);
    c.fill();
    const rx = riverX();
    c.fillStyle = '#2f6f86';
    c.fillRect(X(rx - 250), cy - 13, Math.max(2, X(rx + 250) - X(rx - 250)), 26);
    if (display.zones) {
      const z = S.freezeZones(world);
      c.fillStyle = 'rgba(61,220,132,.5)';
      c.fillRect(X(z.ally[0]), cy - 9, X(z.ally[1]) - X(z.ally[0]), 18);
      c.fillStyle = 'rgba(255,106,99,.38)';
      c.fillRect(X(z.enemy[0]), cy - 9, X(z.enemy[1]) - X(z.enemy[0]), 18);
    }
    c.font = "600 13px 'Barlow Condensed', system-ui, sans-serif";
    c.textBaseline = 'alphabetic';
    for (const t of world.ents) {
      if (t.kind !== 'turret') continue;
      const tx = X(t.x);
      c.fillStyle = `rgba(${TEAM[t.team].glow},.35)`;
      c.fillRect(X(t.x - t.range), cy + 11, X(t.x + t.range) - X(t.x - t.range), 3);
      c.fillStyle = t.alive ? TEAM[t.team].bar : '#555';
      c.fillRect(tx - 4, cy - 16, 8, 14);
      c.beginPath();
      c.moveTo(tx - 6, cy - 16);
      c.lineTo(tx, cy - 23);
      c.lineTo(tx + 6, cy - 16);
      c.fill();
      c.fillStyle = '#c8d4cf';
      c.textAlign = t.team === S.ALLY ? 'right' : 'left';
      c.fillText(t.team === S.ALLY ? 'Your turret' : 'Their turret', tx + (t.team === S.ALLY ? -9 : 9), cy - 14);
    }
    c.fillStyle = TEAM[0].bar;
    c.fillRect(X(0) - 3, cy - 7, 6, 14);
    c.fillStyle = TEAM[1].bar;
    c.fillRect(X(world.L) - 3, cy - 7, 6, 14);
    // minions
    for (const m of world.ents) {
      if (m.kind !== 'minion' || !m.alive) continue;
      const r = m.type === 'siege' ? 3.6 : m.type === 'melee' ? 2.8 : 2.3;
      c.fillStyle = m.team === S.ALLY ? '#7cc0ff' : '#ff8a83';
      c.beginPath();
      c.arc(X(m.x), cy + (m.team === S.ALLY ? -3 : 3) + clamp(m.y / 160, -3, 3), r, 0, Math.PI * 2);
      c.fill();
    }
    // forecast: where the wave will be in 10, 20 and 30 s
    if (display.forecast && fc) {
      const lag = world.t - fc.from;
      const pts = [];
      for (const s of fc.samples) {
        if (s.waveX === null || s.t - lag < 0) continue;
        pts.push([s.t - lag, s.waveX]);
      }
      if (pts.length > 1) {
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.setLineDash([3, 3]);
        c.lineWidth = 1.5;
        c.beginPath();
        pts.forEach(([, x], i) => (i ? c.lineTo(X(x), cy + 18) : c.moveTo(X(x), cy + 18)));
        c.stroke();
        c.setLineDash([]);
        for (const want of [10, 20, 30]) {
          const pt = pts.reduce((bestPt, q) => (Math.abs(q[0] - want) < Math.abs(bestPt[0] - want) ? q : bestPt), pts[0]);
          if (Math.abs(pt[0] - want) > 1.5) continue;
          c.fillStyle = '#0a1312';
          c.strokeStyle = '#ffffff';
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(X(pt[1]), cy + 18, 3.2, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      }
    }
    if (analysis.waveX !== null) {
      const x = X(analysis.waveX);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(x, cy + 13);
      c.lineTo(x + 5, cy + 18);
      c.lineTo(x, cy + 23);
      c.lineTo(x - 5, cy + 18);
      c.fill();
    }
    const p = S.player(world);
    if (p && p.alive) {
      const x = X(p.x);
      c.fillStyle = '#ffcb57';
      c.beginPath();
      c.moveTo(x, cy - 2);
      c.lineTo(x - 5, cy - 12);
      c.lineTo(x + 5, cy - 12);
      c.fill();
    }
    // camera window
    const half = W / 2 / K;
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineWidth = 1.5;
    c.strokeRect(X(cam.x - half), cy - 25, Math.max(6, X(cam.x + half) - X(cam.x - half)), 50);
  }

  // ---------- panel ----------
  const place = (x) => {
    if (x === null) return 'somewhere';
    const z = S.freezeZones(world);
    const r = relX(x);
    if (r < 0.03) return 'at your turret';
    if (x >= z.ally[0] - 150 && x <= z.ally[1] + 150) return 'at your freeze spot';
    if (r > 0.97) return 'at their turret';
    if (x >= z.enemy[0] - 150 && x <= z.enemy[1] + 150) return 'at their freeze spot';
    if (r < 0.42) return 'on your side';
    if (r > 0.58) return 'on their side';
    return 'in the middle';
  };

  function forecastLine() {
    if (!display.forecast) return '';
    if (!fc) return 'Reading the lane…';
    const lag = world.t - fc.from;
    const after = (t) => Math.max(1, Math.round(t - lag));
    const future = fc.samples.filter((s) => s.t - lag >= 0);
    const meetAfter = (fn) => {
      const i = future.findIndex(fn);
      if (i < 0) return null;
      return future.slice(i).find((s) => s.engaged) || null;
    };
    if (verdict.key === 'crashAlly') {
      const m = meetAfter((s) => s.inAllyTurret === 0);
      return m ? `Your turret clears it; the next waves meet <b>${place(m.waveX)}</b> in about ${after(m.t)} s.` : 'Your turret is clearing it.';
    }
    if (verdict.key === 'crashEnemy') {
      const m = meetAfter((s) => s.inEnemyTurret === 0);
      return m ? `Their turret clears it; the next waves meet <b>${place(m.waveX)}</b> in about ${after(m.t)} s.` : 'Their turret is clearing it.';
    }
    const ca = future.find((s) => s.inAllyTurret >= 2);
    const ce = future.find((s) => s.inEnemyTurret >= 2);
    if (ca && (!ce || ca.t < ce.t)) return `If you only last hit, it reaches <b>your turret in about ${after(ca.t)} s</b>.`;
    if (ce) return `If you only last hit, it reaches <b>their turret in about ${after(ce.t)} s</b>.`;
    if (!analysis.engaged) {
      const m = future.find((s) => s.engaged);
      return m ? `The waves meet <b>${place(m.waveX)}</b> in about ${after(m.t)} s.` : 'No fight in the next 30 s.';
    }
    const known = future.filter((s) => s.waveX !== null);
    if (!known.length) return '';
    const end = known[known.length - 1].waveX;
    if (Math.abs(end - analysis.waveX) < 600) return `If you only last hit, it stays <b>${place(end)}</b> for the next 30 s.`;
    return `If you only last hit, it drifts ${end < analysis.waveX ? 'toward you' : 'toward them'}, to <b>${place(end)}</b>.`;
  }

  const compText = (t) => {
    const parts = [];
    if (t.melee) parts.push(t.melee + ' melee');
    if (t.caster) parts.push(t.caster + (t.caster === 1 ? ' caster' : ' casters'));
    if (t.siege) parts.push(t.siege + (t.siege === 1 ? ' cannon' : ' cannons'));
    return parts.join(' · ') || 'none';
  };

  // ratio → position on the strength meter (log scale, ×1/4 … ×4)
  const meterPos = (r) => clamp((Math.log(r) / Math.log(4) + 1) / 2, 0, 1) * 100;

  function updatePanel() {
    const a = analysis;
    const v = verdict;
    const box = $('verdict');
    if (box.dataset.k !== v.key) box.dataset.k = v.key;
    $('vLabel').textContent = v.label;
    $('vDetail').textContent = v.detail;
    $('vForecast').innerHTML = forecastLine();
    $('pauseTag').hidden = !(paused && started);
    $('cntA').textContent = a.ally.total;
    $('cntE').textContent = a.enemy.total;
    $('cmpA').textContent = compText(a.ally);
    $('cmpE').textContent = compText(a.enemy);
    const d = a.adv;
    $('diff').textContent = !a.ally.total && !a.enemy.total ? '' : d === 0 ? 'Even numbers' : d > 0 ? `Enemy +${d} minion${d === 1 ? '' : 's'}` : `You +${-d} minion${d === -1 ? '' : 's'}`;
    const r = a.ally.total || a.enemy.total ? a.ratio : 1;
    $('mark').style.left = meterPos(r === Infinity ? 99 : r || 0.0001) + '%';
    $('ratioTxt').textContent = !a.ally.total && !a.enemy.total ? 'no minions' : r === Infinity ? 'only theirs' : r === 0 ? 'only yours' : r >= 1 ? `theirs ×${r.toFixed(1)}` : `yours ×${(1 / r).toFixed(1)}`;
    const nx = world.nextWaveAt - world.t;
    const nextNo = world.waveNo + 1;
    const cannon = cfg.comp[0].cannon > 0 && nextNo % cfg.comp[0].cannon === 0;
    $('nextWave').textContent = cfg.waves ? `in ${Math.ceil(nx)} s · wave ${nextNo}${cannon ? ' with a cannon' : ''}` : 'waves off';
    $('freezeHeld').textContent = (freeze.on ? `${fmtTime(freeze.t)} now · ` : '') + `best ${fmtTime(best.freeze)}`;

    const st = world.stats;
    $('sCS').textContent = st.cs;
    $('sRate').textContent = st.cs + st.missed ? Math.round((100 * st.cs) / (st.cs + st.missed)) + '%' : '–';
    const mins = (world.t - st.since) / 60;
    $('sPace').textContent = mins > 0.15 ? (st.cs / mins).toFixed(1) : '–';
    $('sGold').textContent = st.gold;
    $('sMissed').textContent = st.missed;
    $('sLate').textContent = st.late;
    $('sEarly').textContent = st.early;
    $('sTurret').textContent = st.missedTurret;
    $('sDeaths').textContent = st.deaths;

    // on-canvas chips
    const p = S.player(world);
    const chips = [
      `<span class="chip">CS <b>${st.cs}</b></span>`,
      `<span class="chip">${fmtTime(world.t)}</span>`,
      `<span class="chip verdict" data-k="${v.key}">${v.label}</span>`,
    ];
    if (aArmed) chips.push('<span class="chip">Attack move</span>');
    if (!cam.locked) chips.push('<span class="chip">Camera free · Y locks</span>');
    if (p && !p.alive) chips.push(`<span class="chip">Respawn in ${Math.ceil(p.respawnIn)} s</span>`);
    const html = chips.join('');
    if ($('hud').innerHTML !== html) $('hud').innerHTML = html;
    const q = $('qKey');
    q.classList.toggle('off', !cfg.ability);
    q.style.setProperty('--cd', p && cfg.ability ? Math.round((p.qcd / S.ABILITY.cd) * 100) + '%' : '0%');
    $('pausedBanner').hidden = !(paused && started);
    if (v.key !== lastVerdictKey) lastVerdictKey = v.key;
  }

  function updateTransport() {
    const b = $('pauseBtn');
    b.textContent = !started ? 'Start' : paused ? 'Resume' : 'Pause';
    b.classList.toggle('primary', !started || paused);
    $('stepBtn').disabled = !(paused && started);
    for (const el of $('speedSeg').children) el.setAttribute('aria-pressed', String(Number(el.dataset.speed) === speed));
    $('pausedBanner').hidden = !(paused && started);
    $('pauseTag').hidden = !(paused && started);
  }

  function buildPanel() {
    $('speedSeg').innerHTML = SPEEDS.map((s) => `<button type="button" data-speed="${s}" aria-pressed="false" title="Game speed">${s === 0.25 ? '¼' : s === 0.5 ? '½' : s === 1.5 ? '1½' : s}×</button>`).join('');
    $('drills').innerHTML = Object.entries(S.SCENARIOS).map(([id, sc]) => `<button type="button" data-drill="${id}" aria-pressed="false">${sc.name}</button>`).join('');
    const stepper = (t, k) => `<td><span class="stepper"><button type="button" data-step="${t}:${k}:-1" aria-label="Fewer">−</button><output id="n_${t}_${k}"></output><button type="button" data-step="${t}:${k}:1" aria-label="More">+</button></span></td>`;
    $('compBody').innerHTML =
      [['melee', 'Melee'], ['caster', 'Casters']].map(([k, l]) => `<tr><th>${l}</th>${stepper(0, k)}${stepper(1, k)}</tr>`).join('') +
      `<tr><th>Cannon</th>${[0, 1].map((t) => `<td><select id="cannon_${t}" aria-label="${t ? 'Enemy' : 'Your'} cannon minions">${CANNON.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></td>`).join('')}</tr>`;
    $('addBox').innerHTML = [0, 1]
      .map((t) => `<div class="${t ? 'enemy' : 'ally'}"><p>Add to ${t ? 'enemy' : 'your'} wave</p>${['melee', 'caster', 'siege'].map((k) => `<button type="button" data-add="${t}:${k}">+ ${NAMES[k]}</button>`).join('')}</div>`)
      .join('');
    $('presets').innerHTML = Object.entries(S.CHAMPS).map(([id, c]) => `<button type="button" data-preset="${id}" aria-pressed="false">${c.name}</button>`).join('');
    $('sliders').innerHTML = SLIDERS.map((s) => `<label class="slider"><span>${s.label}</span><output id="o_${s.k}"></output><input type="range" id="r_${s.k}" min="${s.min}" max="${s.max}" step="${s.step}"></label>`).join('');
    const band = $('band');
    band.style.left = meterPos(S.FREEZE_BAND[0]) + '%';
    band.style.width = meterPos(S.FREEZE_BAND[1]) - meterPos(S.FREEZE_BAND[0]) + '%';
  }

  function syncPanel() {
    for (const el of $('drills').children) el.setAttribute('aria-pressed', String(el.dataset.drill === scenario));
    $('goal').textContent = (S.SCENARIOS[scenario] || S.SCENARIOS.lane).goal;
    $('laneSel').value = cfg.lane;
    for (const t of [0, 1]) {
      for (const k of ['melee', 'caster']) $(`n_${t}_${k}`).textContent = cfg.comp[t][k];
      $(`cannon_${t}`).value = String(cfg.comp[t].cannon);
    }
    $('wavesTog').checked = cfg.waves;
    $('intervalSel').value = String(cfg.waveInterval);
    for (const el of $('presets').children) el.setAttribute('aria-pressed', String(el.dataset.preset === cfg.champ.preset));
    for (const s of SLIDERS) {
      $('r_' + s.k).value = cfg.champ[s.k];
      $('o_' + s.k).textContent = s.k === 'proj' && cfg.champ.range <= 200 ? 'instant' : s.fmt(cfg.champ[s.k]);
    }
    $('r_proj').disabled = cfg.champ.range <= 200;
    $('abilityTog').checked = cfg.ability;
    $('hurtTog').checked = !cfg.champInvuln;
    $('turretTog').checked = !cfg.turretInvuln;
    $('dZones').checked = display.zones;
    $('dMarker').checked = display.marker;
    $('dTimer').checked = display.timer;
    $('dForecast').checked = display.forecast;
    $('dRanges').value = display.ranges;
    $('dNumbers').value = display.numbers;
    updateTransport();
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  }

  // ---------- actions ----------
  function begin() {
    started = true;
    paused = false;
    $('intro').hidden = true;
    view.focus({ preventScroll: true });
    updateTransport();
  }
  function setPaused(v) {
    if (!started) return begin();
    paused = v;
    fcDirty = true;
    updateTransport();
  }
  function stepOnce() {
    if (!(paused && started)) return;
    for (let i = 0; i < 6; i++) S.step(world, DT);
    clock += 0.1;
    drainEvents();
    fcDirty = true;
  }
  function setSpeed(s) {
    speed = s;
    updateTransport();
    writePrefs();
  }
  function restart(pauseIt) {
    newWorld();
    if (started) paused = !!pauseIt;
    updateTransport();
  }
  function setDrill(id) {
    scenario = id;
    writePrefs();
    restart(true);
    syncPanel();
    if (started) toast('Drill ready. Press P to start.');
  }

  function playerCmd(cmd) {
    const p = S.player(world);
    if (!p || !p.alive) return;
    S.command(world, p, cmd);
  }

  // Enemy unit under a screen point, if any (minions first, then turrets).
  function pick(sx, sy, slop) {
    let found = null;
    let bd = Infinity;
    for (const e of world.ents) {
      if (!e.alive || e.team === S.ALLY || e.kind === 'champ') continue;
      const [gx, gy] = toScreen(e.x, e.y);
      const hw = (e.kind === 'turret' ? 100 : e.r * 1.15) * K + slop;
      const top = gy - HEIGHT[e.type] * K - slop;
      const bot = gy + e.r * K * YS + slop;
      if (sx < gx - hw || sx > gx + hw || sy < top || sy > bot) continue;
      const d = Math.hypot(sx - gx, sy - (top + bot) / 2) + (e.kind === 'turret' ? 400 : 0);
      if (d < bd) {
        bd = d;
        found = e;
      }
    }
    return found;
  }

  function nearestEnemy(wx, wy, within) {
    let found = null;
    let bd = within;
    for (const e of world.ents) {
      if (!e.alive || e.team === S.ALLY) continue;
      const d = Math.hypot(e.x - wx, e.y - wy) - (e.kind === 'turret' ? e.r : 0);
      if (d < bd) {
        bd = d;
        found = e;
      }
    }
    return found;
  }

  function act(sx, sy, attackMove, touch) {
    const [wx, wy] = toWorld(sx, sy);
    const t = attackMove ? nearestEnemy(wx, wy, 450) : pick(sx, sy, touch ? 22 : 8);
    if (t) {
      playerCmd({ type: 'attack', id: t.id });
      fx.push({ type: 'ring', id: t.id, color: '#ff6a5f', t0: clock, dur: 0.35 });
    } else {
      playerCmd({ type: 'move', x: wx, y: wy });
      fx.push({ type: 'ring', x: wx, y: wy, color: '#8affb8', t0: clock, dur: 0.4 });
    }
  }

  // ---------- input ----------
  function hookInput() {
    view.addEventListener('contextmenu', (e) => e.preventDefault());
    view.addEventListener('pointerdown', (e) => {
      view.focus({ preventScroll: true });
      const r = view.getBoundingClientRect();
      const sx = e.clientX - r.left;
      const sy = e.clientY - r.top;
      mouse.x = sx;
      mouse.y = sy;
      if (e.button === 1) {
        e.preventDefault();
        drag = { x: e.clientX, camX: cam.x };
        cam.locked = false;
        view.setPointerCapture(e.pointerId);
        return;
      }
      if (e.button !== 0 && e.button !== 2) return;
      e.preventDefault();
      if (!started) return;
      if (paused) {
        toast('Paused. Press P to resume.');
        return;
      }
      act(sx, sy, aArmed && e.button === 0, e.pointerType !== 'mouse');
      aArmed = false;
    });
    view.addEventListener('pointermove', (e) => {
      const r = view.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.in = true;
      if (drag) {
        cam.x = drag.camX - (e.clientX - drag.x) / K;
        return;
      }
      hover = e.pointerType === 'mouse' ? pick(mouse.x, mouse.y, 8) : null;
      view.style.cursor = aArmed || hover ? 'crosshair' : 'default';
    });
    view.addEventListener('pointerup', () => {
      drag = null;
    });
    view.addEventListener('pointerleave', () => {
      mouse.in = false;
      hover = null;
    });
    view.addEventListener(
      'wheel',
      (e) => {
        if (document.activeElement !== view) return; // let the page scroll until the lane has focus
        e.preventDefault();
        cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * 0.0015), 0.6, 1.8);
      },
      { passive: false },
    );

    const mapPan = (e) => {
      const r = map.getBoundingClientRect();
      const pad = 16;
      cam.x = clamp(((e.clientX - r.left - pad) / (r.width - pad * 2)) * world.L, 0, world.L);
      cam.locked = false;
    };
    map.addEventListener('pointerdown', (e) => {
      mapDrag = true;
      map.setPointerCapture(e.pointerId);
      mapPan(e);
    });
    map.addEventListener('pointermove', (e) => {
      if (mapDrag) mapPan(e);
    });
    map.addEventListener('pointerup', () => {
      mapDrag = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tgt = e.target;
      const k = e.key;
      const tag = tgt && tgt.tagName;
      // Let form controls keep the keys they use; game keys work everywhere else.
      if (tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (tag === 'INPUT') {
        if (tgt.type !== 'checkbox' && tgt.type !== 'range') return;
        if (k === ' ' || k === 'Enter' || (tgt.type === 'range' && k.startsWith('Arrow'))) return;
      }
      const onButton = tgt && tgt.closest && tgt.closest('button');
      if (k === 'p' || k === 'P' || k === 'Escape') {
        e.preventDefault();
        setPaused(!paused);
      } else if (k === ' ') {
        if (onButton) return;
        e.preventDefault();
        spaceHeld = true;
      } else if (k === 'y' || k === 'Y') {
        cam.locked = !cam.locked;
        toast(cam.locked ? 'Camera locked to your champion' : 'Camera free');
      } else if (k === 's' || k === 'S') {
        if (started && !paused) playerCmd({ type: 'idle' });
      } else if (k === 'a' || k === 'A') {
        aArmed = true;
        view.style.cursor = 'crosshair';
      } else if (k === 'q' || k === 'Q') {
        if (!started || paused) return;
        if (!cfg.ability) return toast('The sweep is off in Champion settings.');
        const p = S.player(world);
        const [wx, wy] = mouse.in ? toWorld(mouse.x, mouse.y) : p ? [p.x + 300, p.y] : [0, 0];
        if (p && !S.castAbility(world, p, wx, wy) && p.qcd > 0) toast(`Sweep ready in ${p.qcd.toFixed(1)} s`);
      } else if (k === '[') {
        setSpeed(SPEEDS[Math.max(0, SPEEDS.indexOf(speed) - 1)]);
        toast(`Speed ${speed}×`);
      } else if (k === ']') {
        setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(speed) + 1)]);
        toast(`Speed ${speed}×`);
      } else if (k === '.') {
        stepOnce();
      } else if (k === 'R' && e.shiftKey) {
        restart(false);
      } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        if (onButton) return;
        e.preventDefault();
        keys[k] = true;
      } else if (k === '=' || k === '+') {
        cam.zoom = clamp(cam.zoom * 1.15, 0.6, 1.8);
      } else if (k === '-') {
        cam.zoom = clamp(cam.zoom / 1.15, 0.6, 1.8);
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === ' ') spaceHeld = false;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') keys[e.key] = false;
    });
    window.addEventListener('blur', () => {
      spaceHeld = false;
      keys.ArrowLeft = keys.ArrowRight = false;
    });

    $('goBtn').addEventListener('click', begin);
    $('pauseBtn').addEventListener('click', () => setPaused(!paused));
    $('stepBtn').addEventListener('click', stepOnce);
    $('restartBtn').addEventListener('click', () => restart(false));

    // Panel controls (event delegation). Mouse clicks hand focus back to the lane
    // so the game keys keep working; keyboard users keep their focus.
    document.querySelector('.app').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      // A mouse click hands focus back to the lane so Space and the game keys keep
      // working; keyboard users (detail 0) keep their place in the panel.
      if (e.detail > 0 && b !== $('goBtn')) setTimeout(() => view.focus({ preventScroll: true }), 0);
      const ds = b.dataset;
      if (ds.speed) setSpeed(Number(ds.speed));
      else if (ds.drill) setDrill(ds.drill);
      else if (ds.step) {
        const [t, k, d] = ds.step.split(':');
        cfg.comp[t][k] = clamp(cfg.comp[t][k] + Number(d), 0, 9);
        pushCfg();
        syncPanel();
      } else if (ds.add) {
        const [t, k] = ds.add.split(':');
        S.addMinions(world, Number(t), k, 1);
        fcDirty = true;
      } else if (ds.preset) {
        const c = S.CHAMPS[ds.preset];
        cfg.champ = { preset: ds.preset, ad: c.ad, as: c.as, range: c.range, windupPct: c.windupPct, proj: c.proj, ms: c.ms };
        pushCfg();
        syncPanel();
      } else if (b.id === 'clearBtn') {
        S.clearMinions(world);
        fcDirty = true;
      } else if (b.id === 'resetStats') {
        world.stats = { cs: 0, gold: 0, missed: 0, missedTurret: 0, late: 0, early: 0, attacks: 0, deaths: 0, since: world.t };
        best.freeze = 0;
        freeze = { on: false, t: 0 };
        writePrefs();
      }
    });

    const onToggle = (id, fn) => $(id).addEventListener('change', (e) => {
      fn(e.target);
      writePrefs();
      if (e.target.tagName === 'SELECT') e.target.blur();
    });
    onToggle('laneSel', (el) => {
      cfg.lane = el.value;
      pushCfg();
      restart(true);
      syncPanel();
    });
    for (const t of [0, 1]) {
      onToggle(`cannon_${t}`, (el) => {
        cfg.comp[t].cannon = Number(el.value);
        pushCfg();
      });
    }
    onToggle('wavesTog', (el) => {
      cfg.waves = el.checked;
      pushCfg();
    });
    onToggle('intervalSel', (el) => {
      cfg.waveInterval = Number(el.value);
      pushCfg();
    });
    onToggle('abilityTog', (el) => {
      cfg.ability = el.checked;
      pushCfg();
    });
    onToggle('hurtTog', (el) => {
      cfg.champInvuln = !el.checked;
      pushCfg();
    });
    onToggle('turretTog', (el) => {
      cfg.turretInvuln = !el.checked;
      pushCfg();
    });
    onToggle('dZones', (el) => (display.zones = el.checked));
    onToggle('dMarker', (el) => (display.marker = el.checked));
    onToggle('dTimer', (el) => (display.timer = el.checked));
    onToggle('dForecast', (el) => {
      display.forecast = el.checked;
      fcDirty = true;
    });
    onToggle('dRanges', (el) => (display.ranges = el.value));
    onToggle('dNumbers', (el) => (display.numbers = el.value));
    for (const s of SLIDERS) {
      $('r_' + s.k).addEventListener('input', (e) => {
        cfg.champ[s.k] = Number(e.target.value);
        pushCfg();
        syncPanel();
      });
    }

    const ro = new ResizeObserver(resize);
    ro.observe(view);
    ro.observe(map);
  }

  // ---------- boot ----------
  function start(data) {
    data = data || {};
    const prefs = readPrefs();
    cfg = mergeCfg(data.cfg || prefs.cfg);
    scenario = S.SCENARIOS[data.scenario || prefs.scenario] ? data.scenario || prefs.scenario : 'lane';
    display = { ...DISPLAY, ...(prefs.display || {}), ...(data.display || {}) };
    best = { freeze: 0, ...(prefs.best || {}), ...(data.best || {}) };
    speed = SPEEDS.includes(data.speed || prefs.speed) ? data.speed || prefs.speed : 1;
    if (data.world && Array.isArray(data.world.ents)) {
      world = data.world;
      world.events = [];
      started = true;
      paused = true;
      $('intro').hidden = true;
      const p = S.player(world);
      cam.x = p ? p.x : world.L / 2;
      buildDeco();
    } else {
      newWorld();
    }
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      $('introHow').textContent = 'Tap a minion to attack it and tap the ground to move. Land the killing blow on enemy minions to earn their gold.';
    }
    buildPanel();
    syncPanel();
    hookInput();
    resize();
    // Read-only handle for automated checks of the page.
    window.laneTrainer = {
      get world() {
        return world;
      },
      get state() {
        return { started, paused, speed, cam: { ...cam }, verdict: verdict && verdict.key };
      },
      toScreen: (x, y) => toScreen(x, y),
    };
    if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
      window.claude.hot.snapshot(() => ({ cfg, scenario, display, best, speed, world: started ? copy(world) : null }));
    }
    requestAnimationFrame(frame);
  }

  if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(start);
  else start((window.claude && window.claude.hot && window.claude.hot.data) || {});
})();
