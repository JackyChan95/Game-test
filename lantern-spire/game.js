// Lantern Spire: a hard but fair platformer. No build step; plain canvas.
'use strict';
(() => {
  // ------------------------------------------------------------------
  // Tuning. Every number here was picked so the player can read and react.
  // ------------------------------------------------------------------
  const T = 16, VW = 480, VH = 270;
  const RUN = 135, ACC = 1500, DEC = 2000, AIR = 1100;
  const GRAV = 1150, JUMP = 365, JUMP_CUT = 110, MAX_FALL = 380;
  const WALL_SLIDE = 75, WJ_X = 165, WJ_Y = 335, WJ_LOCK = 0.13;
  const DASH = 330, DASH_T = 0.145, DASH_CD = 0.3;
  const COYOTE = 0.09, BUFFER = 0.12;
  const PARRY_T = 0.16, PARRY_CD = 0.42;
  const HEAL_T = 0.85, MAX_FLASKS = 2, MAX_HP = 3;
  const SAFE_FALL = 12 * T; // a drop longer than this sends you back to your last foothold
  const STEP = 1 / 120;

  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  cv.width = VW; cv.height = VH;
  ctx.imageSmoothingEnabled = false;
  const FONT = '"Silkscreen", "Courier New", monospace';

  const COL = {
    ink: '#07080f', stone: '#262b40', stoneHi: '#454d70', stoneLo: '#181b2a', moss: '#5d7a5a',
    bone: '#e6dcc6', ash: '#d8d0bf', ember: '#ffb547', emberDeep: '#e2702a', gold: '#f2c94e',
    red: '#e5463d', redDeep: '#8f1f22', parry: '#9fe6ff', text: '#efe7d6', dim: '#8d8aa0',
  };

  // ------------------------------------------------------------------
  // Save data (per browser; the game works without it)
  // ------------------------------------------------------------------
  const SAVE_KEY = 'lanternSpire.v1';
  let save = { unlocked: 0, best: null };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) { /* storage blocked */ }
  function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  // ------------------------------------------------------------------
  // Input: keyboard, gamepad, touch
  // ------------------------------------------------------------------
  const BIND = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'KeyZ'], attack: ['KeyX', 'KeyJ'], dash: ['KeyC', 'KeyK', 'ShiftLeft', 'ShiftRight'],
    parry: ['KeyV', 'KeyL'], heal: ['KeyF', 'KeyQ'], pause: ['Escape', 'KeyP'], confirm: ['Enter'], mute: ['KeyM'],
  };
  const ACTIONS = Object.keys(BIND);
  const keyHeld = {}, touchHeld = {}, padHeld = {};
  const held = {}, pressed = {};
  let prevHeld = {};
  let device = 'keyboard';
  const codeToAction = {};
  for (const a of ACTIONS) for (const c of BIND[a]) codeToAction[c] = a;

  addEventListener('keydown', (e) => {
    const a = codeToAction[e.code];
    if (!a) return;
    e.preventDefault();
    keyHeld[a] = true; device = 'keyboard';
    audioUnlock();
  });
  addEventListener('keyup', (e) => { const a = codeToAction[e.code]; if (a) keyHeld[a] = false; });
  addEventListener('blur', () => { for (const a of ACTIONS) { keyHeld[a] = false; touchHeld[a] = false; } });

  function pollPad() {
    for (const a of ACTIONS) padHeld[a] = false;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const map = {
        left: ax < -0.4 || b(14), right: ax > 0.4 || b(15), up: ay < -0.5 || b(12), down: ay > 0.5 || b(13),
        jump: b(0), attack: b(2), dash: b(5) || b(7), parry: b(4) || b(6), heal: b(3), pause: b(9), confirm: b(0),
      };
      for (const a in map) if (map[a]) { padHeld[a] = true; device = 'gamepad'; }
    }
  }

  function readInput() {
    pollPad();
    for (const a of ACTIONS) {
      held[a] = !!(keyHeld[a] || touchHeld[a] || padHeld[a]);
      pressed[a] = held[a] && !prevHeld[a];
    }
    prevHeld = Object.assign({}, held);
  }

  const LABEL = {
    keyboard: { move: 'Arrow keys', left: 'Left', right: 'Right', jump: 'Space', attack: 'X', dash: 'C', parry: 'V', heal: 'F', down: 'Down' },
    gamepad: { move: 'Stick', left: 'Left', right: 'Right', jump: 'A', attack: 'X', dash: 'RB', parry: 'LB', heal: 'Y', down: 'Down' },
    touch: { move: 'the arrows', left: 'Left', right: 'Right', jump: 'JUMP', attack: 'HIT', dash: 'DASH', parry: 'GUARD', heal: 'MEND', down: 'Down' },
  };
  function fmtHint(s) {
    const L = LABEL[device];
    return s.replace('{left} {right}', L.move).replace(/\{(\w+)\}/g, (_, k) => L[k] || k);
  }

  // Touch buttons
  const touchRoot = document.getElementById('touch');
  function setupTouch() {
    if (!touchRoot) return;
    touchRoot.querySelectorAll('[data-a]').forEach((el) => {
      const a = el.dataset.a;
      const down = (e) => { e.preventDefault(); touchHeld[a] = true; device = 'touch'; el.classList.add('on'); audioUnlock(); };
      const up = (e) => { e.preventDefault(); touchHeld[a] = false; el.classList.remove('on'); };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    });
    const show = () => { document.body.classList.add('touching'); device = 'touch'; };
    if (matchMedia('(pointer: coarse)').matches) show();
    addEventListener('touchstart', show, { passive: true, once: true });
  }
  setupTouch();

  // ------------------------------------------------------------------
  // Sound: tiny synth, nothing to download
  // ------------------------------------------------------------------
  let ac = null, master = null, muted = false, drone = null;
  try { muted = localStorage.getItem(SAVE_KEY + '.muted') === '1'; } catch (e) { /* ignore */ }
  function audioUnlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
    startDrone();
  }
  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = muted ? 0 : 0.5;
    try { localStorage.setItem(SAVE_KEY + '.muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
  }
  let noiseBuf = null;
  function noise(dur, vol, freq) {
    if (!ac) return;
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
    const g = ac.createGain(); const t = ac.currentTime;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur);
  }
  function tone(type, f0, f1, dur, vol, delay) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    const t = ac.currentTime + (delay || 0);
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  const SFX = {
    jump: () => tone('square', 220, 440, 0.09, 0.06),
    dash: () => noise(0.15, 0.18, 2500),
    slash: () => noise(0.07, 0.12, 4000),
    hit: () => { tone('square', 300, 90, 0.1, 0.1); noise(0.08, 0.15, 1500); },
    hurt: () => { tone('sawtooth', 200, 60, 0.3, 0.16); noise(0.2, 0.2, 800); },
    parry: () => { tone('triangle', 1400, 1300, 0.35, 0.18); tone('sine', 2100, 2000, 0.25, 0.1); },
    whiff: () => tone('sine', 700, 500, 0.06, 0.04),
    shrine: () => { [392, 494, 587, 784].forEach((f, i) => tone('triangle', f, f, 0.5, 0.08, i * 0.09)); },
    heal: () => { tone('sine', 520, 1040, 0.3, 0.1); },
    die: () => { tone('sawtooth', 160, 40, 0.7, 0.18); noise(0.5, 0.2, 500); },
    fall: () => tone('sine', 500, 120, 0.3, 0.1),
    tell: () => tone('square', 880, 880, 0.05, 0.05),
    crumble: () => noise(0.2, 0.1, 600),
    slam: () => { noise(0.4, 0.35, 300); tone('sine', 90, 40, 0.4, 0.25); },
    bell: () => { [196, 392, 588].forEach((f) => tone('sine', f, f * 0.99, 1.6, 0.09)); },
    shoot: () => tone('triangle', 600, 300, 0.12, 0.06),
    exit: () => { [523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.4, 0.08, i * 0.12)); },
  };
  function sfx(n) { if (ac && !muted) SFX[n](); }
  function startDrone() {
    if (!ac || drone) return;
    const g = ac.createGain(); g.gain.value = 0.035;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const o1 = ac.createOscillator(), o2 = ac.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'sawtooth';
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o1.start(); o2.start();
    drone = { o1, o2 };
    setDrone(level);
  }
  function setDrone(i) {
    if (!drone) return;
    const root = [55, 49, 58.27, 41.2][i] || 55;
    drone.o1.frequency.setTargetAtTime(root, ac.currentTime, 0.5);
    drone.o2.frequency.setTargetAtTime(root * 1.498, ac.currentTime, 0.5);
  }

  // ------------------------------------------------------------------
  // World
  // ------------------------------------------------------------------
  let level = 0, L = null, grid = [], W = 0, H = 0;
  let spawns = [], shrines = [], hints = [], exitPos = null, startPos = null;
  let tileCanvas = null, bgLayers = [];
  let enemies = [], shots = [], parts = [], plats = [], crushers = [], chains = [], waves = [], markers = [];
  let crumbles = {};
  let boss = null, gateClosed = false;
  let checkpoint = null; // {x, y}
  let cam = { x: 0, y: 0 };
  let shake = 0, stopT = 0, flashT = 0;
  let mode = 'title'; // title | play | paused | victory
  let fade = 0, fadeTo = null; // fadeTo: function to run when the screen is black
  let banner = { text: '', sub: '', t: 0 };
  let toast = { text: '', t: 0 };
  let run = { deaths: 0, time: 0, parries: 0 };
  let titleSel = 0, pauseSel = 0;
  let time = 0, winT = 0;

  const isSolidCh = (c) => c === '#' ;
  function cell(tx, ty) {
    if (tx < 0 || tx >= W) return '#';
    if (ty < 0 || ty >= H) return ' ';
    return grid[ty][tx];
  }
  function solidAt(tx, ty) {
    const c = cell(tx, ty);
    if (c === '#') return true;
    if (c === 'C') { const k = crumbles[tx + ',' + ty]; return !k || k.state !== 'gone'; }
    if (c === 'D') return gateClosed;
    return false;
  }
  function rectSolid(x, y, w, h) {
    const x0 = Math.floor(x / T), x1 = Math.floor((x + w - 0.001) / T);
    const y0 = Math.floor(y / T), y1 = Math.floor((y + h - 0.001) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidAt(tx, ty)) return true;
    return false;
  }
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function loadLevel(i) {
    level = i; L = LEVELS[i];
    H = L.rows.length; W = Math.max(...L.rows.map((r) => r.length));
    grid = L.rows.map((r) => r.padEnd(W, ' ').split(''));
    spawns = []; shrines = []; hints = []; exitPos = null; startPos = null;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = grid[y][x];
      if ('#^v=C|D '.includes(c)) continue;
      grid[y][x] = ' ';
      if (c === 'P') startPos = { x: x * T + 4, y: (y + 1) * T - 13 };
      else if (c === 'S') shrines.push({ x: x * T, y: y * T, tx: x, ty: y });
      else if (c === 'E') exitPos = { x: x * T, y: y * T - T, w: T, h: 2 * T };
      else if (c >= '1' && c <= '9') hints.push({ x: x * T, y: y * T, text: L.hints[c] || '' });
      else spawns.push({ c, x, y });
    }
    buildTiles();
    buildBackground();
    setDrone(i);
  }

  function resetEntities() {
    enemies = []; shots = []; plats = []; crushers = []; chains = []; waves = []; markers = []; crumbles = {};
    boss = null; gateClosed = false;
    for (const s of spawns) {
      const px = s.x * T, py = s.y * T;
      switch (s.c) {
        case 'c': enemies.push({ type: 'crawler', x: px + 2, y: py + 6, w: 12, h: 10, vx: -32, vy: 0, hp: 2, flash: 0, stun: 0 }); break;
        case 'a': enemies.push({ type: 'spitter', x: px + 2, y: py + 2, w: 12, h: 14, hp: 2, flash: 0, t: 1.2, state: 'wait', face: -1, stun: 0 }); break;
        case 'b': enemies.push({ type: 'wisp', x: px + 3, y: py + 3, w: 10, h: 10, hx: px + 3, hy: py + 3, hp: 1, flash: 0, t: 0, state: 'idle', vx: 0, vy: 0, stun: 0, ph: Math.random() * 6 }); break;
        case 'o': chains.push({ cx: px + 8, cy: py + 8, n: 4, a: 0, spd: 1.5 }); break;
        case 'O': chains.push({ cx: px + 8, cy: py + 8, n: 5, a: Math.PI, spd: -1.25 }); break;
        case 'T': crushers.push({ x: px, y: py, w: 2 * T, h: 2 * T, hy: py, state: 'idle', t: 0, vy: 0 }); break;
        case 'M': plats.push({ x: px, y: py, w: 3 * T, h: 6, vx: 42, vy: 0, dx: 0, dy: 0 }); break;
        case 'm': plats.push({ x: px, y: py, w: 3 * T, h: 6, vx: -42, vy: 0, dx: 0, dy: 0 }); break;
        case 'N': plats.push({ x: px, y: py, w: 3 * T, h: 6, vx: 0, vy: -38, dx: 0, dy: 0 }); break;
        case 'B': boss = makeBoss(px, py); break;
      }
    }
  }

  // ------------------------------------------------------------------
  // Player
  // ------------------------------------------------------------------
  let p = null;
  function makePlayer(x, y) {
    return {
      x, y, w: 8, h: 13, vx: 0, vy: 0, face: 1, ground: false, plat: null, coyote: 0, jumpBuf: 0, jumping: false,
      dashT: 0, dashCD: 0, canDash: true, dx: 0, dy: 0, inv: 0, hp: MAX_HP, flasks: MAX_FLASKS, embers: 0,
      atkT: 0, atkCD: 0, atkDir: 'side', swing: 0, parryT: 0, parryCD: 0, healT: 0, wall: 0, wallLock: 0,
      dropT: 0, safe: { x, y }, safeT: 0, peakY: y, dead: false, deadT: 0, trail: [], run: 0,
    };
  }

  function respawn() {
    resetEntities();
    const c = checkpoint || startPos;
    p = makePlayer(c.x, c.y);
    p.inv = 0.6;
    snapCamera();
  }

  function hurt(srcX, amount) {
    if (p.dead || p.inv > 0 || p.dashT > 0) return false;
    p.hp -= amount || 1;
    p.healT = 0;
    sfx('hurt');
    shake = 6; stopT = 0.09; flashT = 0.12;
    burst(p.x + p.w / 2, p.y + p.h / 2, 14, COL.red, 120);
    if (p.hp <= 0) { die(); return true; }
    p.inv = 1.0;
    const dir = (p.x + p.w / 2) < srcX ? -1 : 1;
    p.vx = dir * 170; p.vy = -210; p.wallLock = 0.15; p.dashT = 0;
    return true;
  }

  function die() {
    p.dead = true; p.deadT = 1.15; p.hp = 0;
    run.deaths++;
    sfx('die');
    shake = 8;
    burst(p.x + 4, p.y + 6, 40, COL.ember, 160);
    burst(p.x + 4, p.y + 6, 20, COL.ash, 90);
  }

  // Spikes and long falls cost one flame and put you back on the last solid ground you stood on.
  function fallOut(kind) {
    if (p.dead) return;
    p.hp -= 1;
    p.healT = 0;
    if (p.hp <= 0) { if (kind === 'spike') burst(p.x + 4, p.y + 6, 10, COL.red, 100); die(); return; }
    sfx(kind === 'spike' ? 'hurt' : 'fall');
    shake = 4;
    burst(p.x + 4, p.y + 6, 12, kind === 'spike' ? COL.red : COL.ash, 100);
    const s = p.safe;
    startFade(() => {
      p.x = s.x; p.y = s.y; p.vx = 0; p.vy = 0; p.dashT = 0; p.peakY = s.y; p.inv = 0.8; p.canDash = true;
      snapCamera();
    }, 2.6);
  }

  function startFade(fn, speed) { fadeTo = fn; fadeSpeed = speed || 3; fadeDir = 1; }
  let fadeSpeed = 3, fadeDir = 0;

  function updatePlayer(dt) {
    if (p.dead) {
      p.deadT -= dt;
      if (p.deadT <= 0 && fadeDir === 0) startFade(respawn, 3.5);
      return;
    }
    const inX = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const inY = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    p.inv = Math.max(0, p.inv - dt);
    p.dashCD -= dt; p.atkCD -= dt; p.parryCD -= dt; p.atkT -= dt; p.parryT -= dt; p.dropT -= dt;
    p.coyote -= dt; p.jumpBuf -= dt;
    if (pressed.jump) p.jumpBuf = BUFFER;

    // Mend: hold still on the ground
    if (held.heal && p.ground && p.flasks > 0 && p.hp < MAX_HP && !inX && p.dashT <= 0) {
      p.healT += dt;
      p.vx = 0;
      if (Math.random() < 0.4) parts.push(spark(p.x + Math.random() * 8, p.y + 12, (Math.random() - 0.5) * 20, -40 - Math.random() * 40, COL.ember, 0.6));
      if (p.healT >= HEAL_T) { p.hp++; p.flasks--; p.healT = 0; sfx('heal'); burst(p.x + 4, p.y + 6, 16, COL.ember, 70); }
    } else p.healT = 0;
    const healing = p.healT > 0;

    // Dash
    if (pressed.dash && p.canDash && p.dashCD <= 0 && !healing) {
      let dx = inX, dy = inY;
      if (!dx && !dy) dx = p.face;
      if (p.ground && dy > 0) dy = 0;
      const n = Math.hypot(dx, dy);
      p.dx = dx / n; p.dy = dy / n;
      p.dashT = DASH_T; p.dashCD = DASH_CD; p.canDash = false; p.jumping = false;
      if (dx) p.face = Math.sign(dx);
      sfx('dash');
      shake = Math.max(shake, 1.5);
    }

    // Attack
    if (pressed.attack && p.atkCD <= 0 && !healing) {
      p.atkT = 0.16; p.atkCD = 0.3; p.swing++;
      p.atkDir = held.up ? 'up' : (held.down && !p.ground ? 'down' : 'side');
      sfx('slash');
    }
    // Deflect
    if (pressed.parry && p.parryCD <= 0 && !healing) {
      p.parryT = PARRY_T; p.parryCD = PARRY_CD;
      sfx('whiff');
    }

    // Wall contact
    p.wall = 0;
    if (!p.ground) {
      if (rectSolid(p.x - 2, p.y + 2, 2, p.h - 4)) p.wall = -1;
      else if (rectSolid(p.x + p.w, p.y + 2, 2, p.h - 4)) p.wall = 1;
    }

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.dx * DASH; p.vy = p.dy * DASH;
      if (Math.random() < 0.6) p.trail.push({ x: p.x, y: p.y, t: 0.18, f: p.face });
      if (p.dashT <= 0) { p.vx *= 0.55; if (p.vy < 0) p.vy *= 0.45; }
    } else {
      if (p.wallLock > 0) p.wallLock -= dt;
      else if (!healing) {
        const target = inX * RUN;
        const a = p.ground ? (inX ? ACC : DEC) : AIR;
        p.vx = approach(p.vx, target, a * dt);
      }
      if (inX && p.wallLock <= 0) p.face = inX;
      p.vy += GRAV * dt;
      const sliding = !p.ground && p.wall && inX === p.wall && p.vy > 0;
      if (sliding) {
        p.vy = Math.min(p.vy, WALL_SLIDE);
        p.peakY = p.y;
        p.canDash = true;
        if (Math.random() < 0.3) parts.push(spark(p.x + (p.wall > 0 ? p.w : 0), p.y + 10, 0, -10, COL.dim, 0.3));
      }
      p.vy = Math.min(p.vy, MAX_FALL);

      if (p.jumpBuf > 0 && !healing) {
        const onOneWay = p.ground && standingOnOneWay();
        if (p.ground && held.down && onOneWay) {
          p.dropT = 0.22; p.jumpBuf = 0; p.ground = false; p.y += 1;
        } else if (p.ground || p.coyote > 0) {
          p.vy = -JUMP; p.jumpBuf = 0; p.coyote = 0; p.jumping = true; p.ground = false; sfx('jump');
          if (p.plat) p.vy += Math.min(0, p.plat.vy);
        } else if (p.wall) {
          p.vy = -WJ_Y; p.vx = -p.wall * WJ_X; p.wallLock = WJ_LOCK; p.face = -p.wall; p.jumpBuf = 0; p.jumping = true;
          sfx('jump');
          for (let i = 0; i < 5; i++) parts.push(spark(p.x + (p.wall > 0 ? p.w : 0), p.y + 8, -p.wall * 40 * Math.random(), -30 * Math.random(), COL.ash, 0.3));
        }
      }
      if (p.jumping && !held.jump && p.vy < -JUMP_CUT) p.vy = -JUMP_CUT;
      if (p.vy >= 0) p.jumping = false;
    }

    // Ride moving ledges
    if (p.plat && p.ground) { moveX(p.plat.dx); p.y += p.plat.dy; }

    moveX(p.vx * dt);
    moveY(p.vy * dt);

    if (p.ground) {
      p.coyote = COYOTE; p.peakY = p.y;
      if (p.dashT <= 0) p.canDash = true;
      // remember safe footing
      p.safeT += dt;
      if (p.safeT > 0.12 && isSafeFooting()) p.safe = { x: p.x, y: p.y };
    } else {
      p.safeT = 0;
      p.peakY = Math.min(p.peakY, p.y);
      if (p.y - p.peakY > SAFE_FALL && !L.boss) { fallOut('fall'); return; }
    }
    if (p.y > H * T + 40) { fallOut('fall'); return; }

    if (p.ground && Math.abs(p.vx) > 20) p.run += dt * 12; else p.run = 0;

    for (const tr of p.trail) tr.t -= dt;
    p.trail = p.trail.filter((t) => t.t > 0);

    // Spikes
    if (touchingSpikes(p.x + 1, p.y + 1, p.w - 2, p.h - 1) && p.dashT <= 0 && !p.dead) {
      fallOut('spike');
      return;
    }

    // Lanterns
    for (const s of shrines) {
      if (Math.abs(p.x + 4 - (s.x + 8)) < 12 && Math.abs(p.y + 6 - (s.y + 8)) < 16) {
        const isNew = !checkpoint || checkpoint.sx !== s.x || checkpoint.sy !== s.y || checkpoint.level !== level;
        if (isNew || p.hp < MAX_HP || p.flasks < MAX_FLASKS) {
          checkpoint = { x: s.x + 4, y: s.y + T - 13, sx: s.x, sy: s.y, level };
          p.hp = MAX_HP; p.flasks = MAX_FLASKS;
          if (isNew) { sfx('shrine'); showToast('LANTERN LIT'); burst(s.x + 8, s.y + 4, 24, COL.ember, 80); }
        }
      }
    }

    // Exit
    if (exitPos && overlap(p, exitPos) && fadeDir === 0) {
      sfx('exit');
      startFade(() => enterLevel(level + 1), 2);
    }

    // Boss gate
    if (L.boss && boss && boss.state === 'wait' && p.x > 11 * T) {
      gateClosed = true; boss.state = 'intro'; boss.t = 2.0; sfx('bell'); shake = 5;
      banner = { text: 'THE BELL WARDEN', sub: 'keeper of the last toll', t: 3 };
    }
  }

  function approach(v, t, a) { return v < t ? Math.min(v + a, t) : Math.max(v - a, t); }

  function moveX(dx) {
    if (!dx) return;
    p.x += dx;
    if (rectSolid(p.x, p.y, p.w, p.h)) {
      if (dx > 0) p.x = Math.floor((p.x + p.w) / T) * T - p.w - 0.01;
      else p.x = Math.floor(p.x / T) * T + T + 0.01;
      if (rectSolid(p.x, p.y, p.w, p.h)) p.x -= dx; // safety
      p.vx = 0;
    }
  }

  function moveY(dy) {
    const prevBottom = p.y + p.h;
    p.y += dy;
    const wasGround = p.ground;
    p.ground = false; p.plat = null;
    if (rectSolid(p.x, p.y, p.w, p.h)) {
      if (dy > 0) {
        p.y = Math.floor((p.y + p.h) / T) * T - p.h - 0.01;
        land(wasGround);
        checkCrumble();
      } else {
        p.y = Math.floor(p.y / T) * T + T + 0.01;
        if (p.vy < 0) p.vy = 0;
        p.jumping = false;
      }
      if (dy > 0) p.vy = 0;
      return;
    }
    if (dy >= 0 && p.dropT <= 0) {
      // one-way ledges
      const bottom = p.y + p.h;
      const ty = Math.floor(bottom / T);
      if (Math.floor(prevBottom / T) < ty || prevBottom <= ty * T + 0.01) {
        const x0 = Math.floor(p.x / T), x1 = Math.floor((p.x + p.w - 0.01) / T);
        for (let tx = x0; tx <= x1; tx++) {
          if (cell(tx, ty) === '=' && prevBottom <= ty * T + 0.5 && bottom >= ty * T) {
            p.y = ty * T - p.h - 0.01; p.vy = 0; land(wasGround); return;
          }
        }
      }
      for (const pl of plats) {
        const top = pl.y, prevTop = pl.y - pl.dy;
        if (p.x + p.w > pl.x && p.x < pl.x + pl.w && prevBottom <= prevTop + 1.5 && p.y + p.h >= top) {
          p.y = top - p.h - 0.01; p.vy = 0; p.plat = pl; land(wasGround); return;
        }
      }
    }
  }

  function land(wasGround) {
    if (!wasGround && p.vy > 200) for (let i = 0; i < 4; i++) parts.push(spark(p.x + 4, p.y + p.h, (Math.random() - 0.5) * 60, -Math.random() * 20, COL.dim, 0.3));
    p.ground = true;
  }

  function standingOnOneWay() {
    const ty = Math.floor((p.y + p.h + 1) / T);
    const x0 = Math.floor(p.x / T), x1 = Math.floor((p.x + p.w - 0.01) / T);
    if (p.plat) return false;
    let any = false;
    for (let tx = x0; tx <= x1; tx++) { if (solidAt(tx, ty)) return false; if (cell(tx, ty) === '=') any = true; }
    return any;
  }

  function checkCrumble() {
    const ty = Math.floor((p.y + p.h + 1) / T);
    for (const tx of [Math.floor(p.x / T), Math.floor((p.x + p.w) / T)]) {
      if (cell(tx, ty) === 'C') {
        const k = tx + ',' + ty;
        if (!crumbles[k]) { crumbles[k] = { state: 'shake', t: 0.42 }; sfx('crumble'); }
      }
    }
  }

  function isSafeFooting() {
    if (p.plat) return false;
    const ty = Math.floor((p.y + p.h + 1) / T);
    const fy = Math.floor((p.y + p.h - 1) / T);
    for (const tx of [Math.floor(p.x / T), Math.floor((p.x + p.w) / T)]) {
      const c = cell(tx, ty);
      if (c !== '#' && c !== '=') return false;
    }
    for (let tx = Math.floor(p.x / T) - 1; tx <= Math.floor((p.x + p.w) / T) + 1; tx++) {
      const c = cell(tx, fy);
      if ('^v'.includes(c)) return false;
    }
    for (const e of enemies) if (Math.abs(e.x - p.x) < 40 && Math.abs(e.y - p.y) < 30) return false;
    return true;
  }

  function touchingSpikes(x, y, w, h) {
    const x0 = Math.floor(x / T), x1 = Math.floor((x + w) / T);
    const y0 = Math.floor(y / T), y1 = Math.floor((y + h) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = cell(tx, ty);
      let r = null;
      if (c === '^') r = { x: tx * T + 2, y: ty * T + 9, w: 12, h: 7 };
      else if (c === 'v') r = { x: tx * T + 2, y: ty * T, w: 12, h: 7 };
      if (r && overlap({ x, y, w, h }, r)) return true;
    }
    return false;
  }

  function attackBox() {
    const d = p.atkDir;
    if (d === 'up') return { x: p.x - 6, y: p.y - 18, w: p.w + 12, h: 20 };
    if (d === 'down') return { x: p.x - 6, y: p.y + p.h - 2, w: p.w + 12, h: 18 };
    return p.face > 0 ? { x: p.x + p.w - 2, y: p.y - 3, w: 22, h: p.h + 4 } : { x: p.x - 20, y: p.y - 3, w: 22, h: p.h + 4 };
  }

  function pogo() {
    p.vy = -300; p.jumping = false; p.canDash = true; p.atkT = 0;
  }

  function onParrySuccess(x, y) {
    run.parries++;
    sfx('parry');
    stopT = 0.13; flashT = 0.08; shake = 3;
    p.canDash = true; p.parryT = 0; p.parryCD = 0.1; p.inv = Math.max(p.inv, 0.25);
    p.embers++;
    if (p.embers >= 3) { p.embers = 0; if (p.flasks < MAX_FLASKS) { p.flasks++; showToast('FLASK RESTORED'); } }
    burst(x, y, 18, COL.parry, 150);
    burst(x, y, 8, '#ffffff', 90);
  }

  const parrying = () => p && !p.dead && p.parryT > 0;
  function parryBox() { return { x: p.x - 7, y: p.y - 6, w: p.w + 14, h: p.h + 12 }; }

  // ------------------------------------------------------------------
  // Enemies and hazards
  // ------------------------------------------------------------------
  function updateEnemies(dt) {
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    const atk = p.atkT > 0 && !p.dead ? attackBox() : null;
    for (const e of enemies) {
      e.flash -= dt; e.stun -= dt;
      const ecx = e.x + e.w / 2, ecy = e.y + e.h / 2;
      if (e.type === 'crawler') {
        if (e.stun <= 0) {
          e.vy = Math.min(e.vy + GRAV * dt, MAX_FALL);
          const nx = e.x + e.vx * dt;
          const front = e.vx > 0 ? nx + e.w : nx;
          const ftx = Math.floor(front / T), fty = Math.floor((e.y + e.h + 2) / T), my = Math.floor((e.y + e.h - 2) / T);
          const blocked = solidAt(ftx, my) || '^v'.includes(cell(ftx, my)) || !(solidAt(ftx, fty) || cell(ftx, fty) === '=');
          if (blocked) e.vx = -e.vx; else e.x = nx;
          e.y += e.vy * dt;
          if (rectSolid(e.x, e.y, e.w, e.h) || cell(Math.floor(ecx / T), Math.floor((e.y + e.h) / T)) === '=') {
            e.y = Math.floor((e.y + e.h) / T) * T - e.h; e.vy = 0;
          }
        } else { e.x += e.kx * dt; e.kx *= 0.9; if (rectSolid(e.x, e.y, e.w, e.h)) { e.x -= e.kx * dt; e.kx = 0; } }
      } else if (e.type === 'spitter') {
        e.face = pcx < ecx ? -1 : 1;
        const inRange = Math.abs(pcx - ecx) < 15 * T && Math.abs(pcy - ecy) < 8 * T && !p.dead;
        e.t -= dt;
        if (e.state === 'wait' && e.t <= 0 && inRange && e.stun <= 0) { e.state = 'tell'; e.t = 0.62; sfx('tell'); }
        else if (e.state === 'tell' && e.t <= 0) {
          const a = Math.atan2(pcy - ecy, pcx - ecx);
          shots.push({ x: ecx, y: ecy - 2, vx: Math.cos(a) * 115, vy: Math.sin(a) * 115, r: 4, gold: true, mine: false, src: e, life: 6 });
          sfx('shoot');
          e.state = 'wait'; e.t = 1.9;
        }
      } else if (e.type === 'wisp') {
        e.t -= dt; e.ph += dt * 3;
        const d = Math.hypot(pcx - ecx, pcy - ecy);
        if (e.stun > 0) { e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= 0.92; e.vy *= 0.92; }
        else if (e.state === 'idle') {
          e.x += (e.hx - e.x) * dt * 2; e.y += (e.hy + Math.sin(e.ph) * 6 - e.y) * dt * 2;
          if (d < 9 * T && !p.dead) { e.state = 'flare'; e.t = 0.55; sfx('tell'); }
        } else if (e.state === 'flare') {
          if (e.t <= 0) { const a = Math.atan2(pcy - ecy, pcx - ecx); e.vx = Math.cos(a) * 190; e.vy = Math.sin(a) * 190; e.state = 'dart'; e.t = 0.6; }
        } else if (e.state === 'dart') {
          e.x += e.vx * dt; e.y += e.vy * dt;
          if (e.t <= 0) { e.state = 'drift'; e.t = 1.1; }
        } else if (e.state === 'drift') {
          e.x += (e.hx - e.x) * dt * 1.2; e.y += (e.hy - e.y) * dt * 1.2;
          if (e.t <= 0) e.state = 'idle';
        }
      }

      // Player strikes
      if (atk && overlap(atk, e) && e.hitBy !== p.swing) {
        e.hitBy = p.swing;
        damageEnemy(e, 1, pcx);
        if (p.atkDir === 'down') pogo();
        else if (p.atkDir === 'side') p.vx -= p.face * 60;
      }
      // Contact
      if (!p.dead && e.hp > 0 && overlap(p, e) && e.stun <= 0) {
        if (parrying() && (e.type === 'crawler' || e.type === 'wisp')) {
          onParrySuccess(pcx, pcy);
          e.stun = 1.2; e.kx = (ecx < pcx ? -1 : 1) * 120; e.vx = e.vx || -32;
          if (e.type === 'wisp') { e.vx = (ecx < pcx ? -1 : 1) * 150; e.vy = -40; e.state = 'drift'; }
        } else hurt(ecx);
      }
    }
    enemies = enemies.filter((e) => e.hp > 0);

    // Crushers
    for (const c of crushers) {
      c.t -= dt;
      const under = pcx > c.x - 6 && pcx < c.x + c.w + 6 && p.y > c.y && p.y - c.y < 11 * T && !p.dead;
      if (c.state === 'idle' && under) { c.state = 'shake'; c.t = 0.38; sfx('tell'); }
      else if (c.state === 'shake' && c.t <= 0) { c.state = 'fall'; c.vy = 120; }
      else if (c.state === 'fall') {
        c.vy = Math.min(c.vy + 1800 * dt, 560);
        c.y += c.vy * dt;
        if (rectSolid(c.x + 1, c.y, c.w - 2, c.h)) {
          c.y = Math.floor((c.y + c.h) / T) * T - c.h; c.state = 'rest'; c.t = 0.8; sfx('slam'); shake = Math.max(shake, 4);
          for (let i = 0; i < 10; i++) parts.push(spark(c.x + Math.random() * c.w, c.y + c.h, (Math.random() - 0.5) * 80, -Math.random() * 40, COL.dim, 0.5));
        }
        if (!p.dead && overlap(p, { x: c.x + 2, y: c.y, w: c.w - 4, h: c.h })) hurt(c.x + c.w / 2);
      } else if (c.state === 'rest' && c.t <= 0) c.state = 'rise';
      else if (c.state === 'rise') { c.y -= 55 * dt; if (c.y <= c.hy) { c.y = c.hy; c.state = 'idle'; c.t = 0.4; } }
    }
    // Fire chains
    for (const ch of chains) {
      ch.a += ch.spd * dt;
      if (p.dead || p.dashT > 0) continue;
      for (let k = 0; k <= ch.n; k++) {
        const bx = ch.cx + Math.cos(ch.a) * k * T, by = ch.cy + Math.sin(ch.a) * k * T;
        if (circleRect(bx, by, 4.5, p)) { hurt(bx); break; }
      }
    }
    // Moving ledges
    for (const pl of plats) {
      const ox = pl.x, oy = pl.y;
      pl.x += pl.vx * dt; pl.y += pl.vy * dt;
      if (platBlocked(pl)) { pl.x = ox; pl.y = oy; pl.vx = -pl.vx; pl.vy = -pl.vy; }
      pl.dx = pl.x - ox; pl.dy = pl.y - oy;
    }
    // Crumbling stone
    for (const k in crumbles) {
      const c = crumbles[k];
      c.t -= dt;
      if (c.state === 'shake' && c.t <= 0) {
        c.state = 'gone'; c.t = 2.6;
        const [tx, ty] = k.split(',').map(Number);
        for (let i = 0; i < 6; i++) parts.push(spark(tx * T + Math.random() * T, ty * T + Math.random() * T, (Math.random() - 0.5) * 30, 20 + Math.random() * 40, COL.stoneHi, 0.6, 300));
      } else if (c.state === 'gone' && c.t <= 0) {
        const [tx, ty] = k.split(',').map(Number);
        if (!overlap(p, { x: tx * T, y: ty * T, w: T, h: T })) delete crumbles[k];
        else c.t = 0.2;
      }
    }
  }

  function platBlocked(pl) {
    const x0 = Math.floor(pl.x / T), x1 = Math.floor((pl.x + pl.w - 0.01) / T);
    const y0 = Math.floor(pl.y / T), y1 = Math.floor((pl.y + pl.h - 0.01) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = cell(tx, ty);
      if (c === '#' || c === '|') return true;
    }
    return false;
  }

  function circleRect(cx, cy, r, b) {
    const nx = Math.max(b.x, Math.min(cx, b.x + b.w)), ny = Math.max(b.y, Math.min(cy, b.y + b.h));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  function damageEnemy(e, n, fromX) {
    e.hp -= n; e.flash = 0.12;
    sfx('hit'); stopT = Math.max(stopT, 0.045);
    const dir = e.x + e.w / 2 < fromX ? -1 : 1;
    if (e.type === 'crawler') { e.stun = 0.25; e.kx = dir * 110; }
    if (e.type === 'wisp') { e.vx = dir * 120; e.vy = -30; e.stun = 0.3; }
    if (e.type === 'spitter') { e.state = 'wait'; e.t = Math.max(e.t, 0.8); }
    burst(e.x + e.w / 2, e.y + e.h / 2, 8, COL.red, 90);
    if (e.hp <= 0) { burst(e.x + e.w / 2, e.y + e.h / 2, 20, COL.redDeep, 120); shake = Math.max(shake, 2); }
  }

  function updateShots(dt) {
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    const atk = p.atkT > 0 && !p.dead ? attackBox() : null;
    for (const s of shots) {
      s.life -= dt;
      if (s.home && s.src && (s.src.hp > 0)) {
        const tx = s.src.x + s.src.w / 2, ty = s.src.y + s.src.h / 2;
        const a = Math.atan2(ty - s.y, tx - s.x), sp = Math.hypot(s.vx, s.vy);
        const cur = Math.atan2(s.vy, s.vx);
        let da = a - cur; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const na = cur + Math.max(-4 * dt, Math.min(4 * dt, da));
        s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp;
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.grav) s.vy += s.grav * dt;
      if (Math.random() < 0.5) parts.push(spark(s.x, s.y, 0, 0, s.mine ? '#fff3c4' : (s.gold ? COL.gold : COL.red), 0.25));
      if (solidAt(Math.floor(s.x / T), Math.floor(s.y / T)) && !s.ghost) { s.life = 0; burst(s.x, s.y, 5, s.gold ? COL.gold : COL.red, 50); continue; }
      if (s.mine) {
        for (const e of enemies) if (circleRect(s.x, s.y, s.r + 2, e)) { damageEnemy(e, 2, s.x); s.life = 0; break; }
        if (boss && boss.hp > 0 && circleRect(s.x, s.y, s.r + 2, boss) && boss.state !== 'wait') { damageBoss(3); s.life = 0; burst(s.x, s.y, 16, COL.gold, 120); }
        continue;
      }
      if (p.dead) continue;
      // deflect
      if (parrying() && s.gold && circleRect(s.x, s.y, s.r, parryBox())) {
        onParrySuccess(s.x, s.y);
        reflect(s);
        continue;
      }
      // a slash also knocks gold orbs back, but without the parry reward
      if (atk && s.gold && circleRect(s.x, s.y, s.r, atk)) { reflect(s); sfx('hit'); continue; }
      if (circleRect(s.x, s.y, s.r - 1, { x: p.x + 1, y: p.y + 1, w: p.w - 2, h: p.h - 2 })) {
        if (hurt(s.x)) s.life = 0;
      }
    }
    shots = shots.filter((s) => s.life > 0 && s.x > -50 && s.x < W * T + 50 && s.y > -80 && s.y < H * T + 50);

    for (const w of waves) {
      w.x += w.vx * dt; w.life -= dt;
      const r = { x: w.x - 5, y: w.y - w.h, w: 10, h: w.h };
      if (rectSolid(w.x + Math.sign(w.vx) * 6, w.y - 4, 1, 2)) w.life = 0;
      if (!p.dead && overlap(p, r)) hurt(w.x);
      if (Math.random() < 0.7) parts.push(spark(w.x, w.y - Math.random() * w.h, -w.vx * 0.1, -30, COL.red, 0.3));
    }
    waves = waves.filter((w) => w.life > 0);

    for (const m of markers) {
      m.t -= dt;
      if (m.t <= 0 && !m.done) {
        m.done = true;
        shots.push({ x: m.x, y: 2 * T + 4, vx: 0, vy: 175, r: m.gold ? 5 : 4, gold: m.gold, mine: false, src: boss, life: 4, ghost: false });
      }
    }
    markers = markers.filter((m) => !m.done);
  }

  function reflect(s) {
    s.mine = true; s.gold = true;
    const tgt = s.src && s.src.hp > 0 ? s.src : null;
    const sp = Math.max(240, Math.hypot(s.vx, s.vy) * 1.6);
    if (tgt) {
      const a = Math.atan2(tgt.y + tgt.h / 2 - s.y, tgt.x + tgt.w / 2 - s.x);
      s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; s.home = true;
    } else { s.vx = -s.vx * 1.6; s.vy = -s.vy * 1.6; }
    s.life = 4;
  }

  // ------------------------------------------------------------------
  // The Bell Warden
  // ------------------------------------------------------------------
  const FLOOR_Y = 14 * T;
  const ARENA_L = 9 * T, ARENA_R = 36 * T;
  function makeBoss(px, py) {
    return { x: px, y: FLOOR_Y - 42, w: 34, h: 42, vx: 0, vy: 0, hp: 36, maxHp: 36, state: 'wait', t: 0, face: -1,
      phase: 1, flash: 0, last: '', streak: 0, combo: false, volley: [], debrisT: 2, hitBy: -1, glow: null };
  }

  function damageBoss(n) {
    const b = boss;
    if (!b || b.hp <= 0 || b.state === 'roar' || b.state === 'intro' || b.state === 'dying') return;
    b.hp -= n; b.flash = 0.1;
    sfx('hit'); stopT = Math.max(stopT, 0.05);
    burst(b.x + b.w / 2, b.y + b.h / 2, 10, COL.gold, 100);
    if (b.hp <= 0) {
      b.hp = 0; b.state = 'dying'; b.t = 3; b.vx = 0; shots = []; waves = []; markers = [];
      sfx('bell'); shake = 10; stopT = 0.3; flashT = 0.3;
    }
  }

  function bossSet(state, t) { boss.state = state; boss.t = t; }

  function chooseAttack() {
    const b = boss;
    const pool = ['lunge', 'slam', 'toll'];
    if (b.phase >= 2) pool.push('volley');
    let pick;
    do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pick === b.last && Math.random() < 0.8);
    b.last = pick;
    const fast = b.phase === 3 ? 0.75 : b.phase === 2 ? 0.88 : 1;
    if (pick === 'lunge') { bossSet('lungeWind', 0.62 * fast); sfx('tell'); }
    else if (pick === 'slam') { bossSet('leapWind', 0.4 * fast); }
    else if (pick === 'toll') { bossSet('tollWind', 0.8); sfx('bell'); }
    else if (pick === 'volley') {
      const n = b.phase === 3 ? 5 : 3;
      b.volley = [];
      for (let i = 0; i < n; i++) b.volley.push(i % 2 === 1 || (n === 3 && i === 1));
      if (Math.random() < 0.5) b.volley = b.volley.map((g, i) => (i === 0 ? false : g));
      bossSet('volley', 0.45);
    }
  }

  function updateBoss(dt) {
    const b = boss;
    if (!b) return;
    b.flash -= dt; b.t -= dt;
    const pcx = p.x + p.w / 2;
    const bcx = b.x + b.w / 2;
    const ph = b.hp > 24 ? 1 : b.hp > 12 ? 2 : 3;
    if (b.state !== 'dying' && b.state !== 'wait' && ph > b.phase) {
      b.phase = ph; bossSet('roar', 1.1); b.vx = 0; b.vy = 0; b.y = FLOOR_Y - b.h;
      sfx('bell'); shake = 8; waves = []; markers = [];
      banner = { text: ph === 2 ? 'THE BELL CRACKS' : 'THE LAST TOLL', sub: '', t: 1.6 };
      if (!p.dead && Math.abs(pcx - bcx) < 80) { p.vx = Math.sign(pcx - bcx || 1) * 220; p.vy = -180; p.wallLock = 0.2; }
    }
    const fast = b.phase === 3 ? 0.75 : b.phase === 2 ? 0.88 : 1;
    let harmful = false;

    switch (b.state) {
      case 'wait': return;
      case 'intro': if (b.t <= 0) bossSet('idle', 0.8); break;
      case 'roar': if (b.t <= 0) bossSet('idle', 0.5); break;
      case 'idle': {
        b.face = pcx < bcx ? -1 : 1;
        if (Math.abs(pcx - bcx) > 60) b.x += b.face * 28 * dt;
        if (b.phase === 3) {
          b.debrisT -= dt;
          if (b.debrisT <= 0) { b.debrisT = 1.5; markers.push({ x: clamp(pcx, ARENA_L + 8, ARENA_R - 8), t: 0.75, gold: false }); }
        }
        if (b.t <= 0 && !p.dead) chooseAttack();
        break;
      }
      case 'lungeWind':
        if (b.t <= 0) { bossSet('lunge', 3); b.vx = b.face * (b.phase === 1 ? 330 : 390); sfx('dash'); }
        break;
      case 'lunge': {
        harmful = true;
        b.x += b.vx * dt;
        if (Math.random() < 0.8) parts.push(spark(b.x + (b.vx > 0 ? 0 : b.w), b.y + b.h - 4 - Math.random() * 30, -b.vx * 0.2, -10, COL.dim, 0.4));
        if (b.x < ARENA_L || b.x + b.w > ARENA_R) {
          b.x = clamp(b.x, ARENA_L, ARENA_R - b.w); b.vx = 0;
          sfx('slam'); shake = 7;
          if (b.phase >= 2 && !b.combo) { b.combo = true; b.face = -b.face; bossSet('lungeWind', 0.45 * fast); sfx('tell'); }
          else { b.combo = false; bossSet('stunned', 1.15); }
        }
        break;
      }
      case 'stunned': if (b.t <= 0) bossSet('idle', 0.7 * fast); break;
      case 'leapWind':
        if (b.t <= 0) {
          const tx = clamp(pcx - b.w / 2, ARENA_L, ARENA_R - b.w);
          b.vy = -520; b.vx = (tx - b.x) / 0.9; bossSet('leap', 2); sfx('jump');
        }
        break;
      case 'leap':
        b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 1150 * dt;
        b.x = clamp(b.x, ARENA_L, ARENA_R - b.w);
        if (b.vy >= 0) { bossSet('hang', 0.38 * (b.phase === 3 ? 0.85 : 1)); b.vx = 0; b.vy = 0; }
        break;
      case 'hang':
        if (b.t <= 0) { bossSet('slam', 2); b.vy = 650; }
        break;
      case 'slam':
        harmful = true;
        b.y += b.vy * dt;
        if (b.y + b.h >= FLOOR_Y) {
          b.y = FLOOR_Y - b.h; sfx('slam'); shake = 9;
          const sp = b.phase === 1 ? 165 : 195;
          waves.push({ x: b.x + b.w / 2, y: FLOOR_Y, vx: -sp, h: 14, life: 4 }, { x: b.x + b.w / 2, y: FLOOR_Y, vx: sp, h: 14, life: 4 });
          if (b.phase === 3) b.pendingWave = 0.45;
          for (let i = 0; i < 16; i++) parts.push(spark(b.x + Math.random() * b.w, FLOOR_Y, (Math.random() - 0.5) * 160, -Math.random() * 80, COL.dim, 0.6, 300));
          if (b.phase === 3 && Math.random() < 0.5) { b.face = pcx < bcx ? -1 : 1; bossSet('lungeWind', 0.75); sfx('tell'); }
          else bossSet('recover', 0.85 * fast);
        }
        break;
      case 'recover': if (b.t <= 0) bossSet('idle', 0.6 * fast); break;
      case 'tollWind':
        if (b.t <= 0) {
          const n = b.phase === 1 ? 6 : 8;
          const span = ARENA_R - ARENA_L - 32;
          const goldAt = Math.floor(Math.random() * n);
          const cols = [];
          for (let i = 0; i < n; i++) cols.push(ARENA_L + 16 + span * (i + 0.5) / n);
          // shuffle the order they fall in
          for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
          cols.forEach((x, i) => markers.push({ x: x + (Math.random() - 0.5) * 10, t: 0.7 + i * 0.22 * fast, gold: i === goldAt || (b.phase >= 2 && i === (goldAt + 3) % n) }));
          bossSet('toll', 0.7 + n * 0.22 * fast + 0.4);
        }
        break;
      case 'toll': if (b.t <= 0) bossSet('recover', 0.5); break;
      case 'volley': {
        b.face = pcx < bcx ? -1 : 1;
        b.glow = b.volley.length ? (b.volley[0] ? COL.gold : COL.red) : null;
        if (b.t <= 0) {
          if (!b.volley.length) { b.glow = null; bossSet('recover', 0.6 * fast); break; }
          const g = b.volley.shift();
          const sx = b.x + b.w / 2, sy = b.y + 12;
          const a = Math.atan2(p.y + p.h / 2 - sy, pcx - sx);
          shots.push({ x: sx, y: sy, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, r: g ? 5 : 4, gold: g, mine: false, src: b, life: 5, ghost: true });
          sfx('shoot');
          b.t = 0.5 * (b.phase === 3 ? 0.8 : 1);
        }
        break;
      }
      case 'dying':
        if (Math.random() < 0.5) burst(b.x + Math.random() * b.w, b.y + Math.random() * b.h, 4, Math.random() < 0.5 ? COL.gold : COL.ember, 80);
        if (b.t <= 0) {
          burst(b.x + b.w / 2, b.y + b.h / 2, 80, COL.gold, 220);
          boss = null; gateClosed = false;
          winT = 1.4;
        }
        return;
    }
    if (b.pendingWave !== undefined && b.pendingWave !== null) {
      b.pendingWave -= dt;
      if (b.pendingWave <= 0) {
        b.pendingWave = null;
        waves.push({ x: b.x + b.w / 2, y: FLOOR_Y, vx: -150, h: 14, life: 4 }, { x: b.x + b.w / 2, y: FLOOR_Y, vx: 150, h: 14, life: 4 });
      }
    }
    b.x = clamp(b.x, ARENA_L, ARENA_R - b.w);

    // Player hits
    if (p.atkT > 0 && !p.dead && b.hitBy !== p.swing && overlap(attackBox(), b) && b.state !== 'intro') {
      b.hitBy = p.swing;
      damageBoss(1);
      if (p.atkDir === 'down') pogo();
    }
    if (!p.dead && harmful && overlap({ x: p.x, y: p.y, w: p.w, h: p.h }, { x: b.x + 3, y: b.y + 4, w: b.w - 6, h: b.h - 4 })) {
      if (b.state === 'lunge' && parrying()) {
        onParrySuccess(pcx, p.y + 6);
        b.vx = 0; b.combo = false; bossSet('stunned', 1.7); damageBoss(2);
        p.vx = -b.face * 150; p.vy = -150;
      } else hurt(bcx);
    }
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------------
  // Particles & effects
  // ------------------------------------------------------------------
  function spark(x, y, vx, vy, color, life, grav) { return { x, y, vx, vy, color, life, max: life, grav: grav || 0 }; }
  function burst(x, y, n, color, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.random() * sp;
      parts.push(spark(x, y, Math.cos(a) * s, Math.sin(a) * s, color, 0.3 + Math.random() * 0.4, 200));
    }
  }
  function updateParts(dt) {
    for (const q of parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.grav * dt; q.vx *= 0.98; }
    parts = parts.filter((q) => q.life > 0);
    if (parts.length > 900) parts.splice(0, parts.length - 900);
  }
  function showToast(t) { toast = { text: t, t: 1.8 }; }

  // ------------------------------------------------------------------
  // Flow
  // ------------------------------------------------------------------
  function enterLevel(i) {
    if (i >= LEVELS.length) { winGame(); return; }
    loadLevel(i);
    checkpoint = { x: startPos.x, y: startPos.y, sx: -1, sy: -1, level: i };
    respawn();
    if (i > save.unlocked) { save.unlocked = i; writeSave(); }
    banner = { text: LEVELS[i].name.toUpperCase(), sub: ['I', 'II', 'III', 'IV'][i] || '', t: 3 };
    mode = 'play';
  }

  function newRun(i) {
    run = { deaths: 0, time: 0, parries: 0, from: i }; winT = 0;
    enterLevel(i);
  }

  function winGame() {
    if (mode === 'victory') return;
    mode = 'victory';
    if (run.from === 0) {
      const b = save.best;
      if (!b || run.time < b.time) save.best = { time: run.time, deaths: run.deaths };
    }
    save.cleared = true;
    writeSave();
    sfx('shrine');
  }

  function snapCamera() {
    const t = camTarget(); cam.x = t.x; cam.y = t.y;
  }
  function camTarget() {
    let tx = p.x + p.w / 2 - VW / 2 + p.face * 24;
    let ty = p.y + p.h / 2 - VH / 2 - 10;
    const mw = W * T, mh = H * T;
    tx = mw <= VW ? (mw - VW) / 2 : clamp(tx, 0, mw - VW);
    ty = mh <= VH ? (mh - VH) / 2 : clamp(ty, 0, mh - VH);
    if (L.boss && gateClosed) tx = (ARENA_L + ARENA_R) / 2 - VW / 2; // whole arena in view during the fight
    return { x: tx, y: ty };
  }

  function update(dt) {
    readInput();
    if (pressed.mute) setMuted(!muted);

    if (fadeDir !== 0) {
      fade += fadeDir * fadeSpeed * dt;
      if (fadeDir > 0 && fade >= 1) { fade = 1; const f = fadeTo; fadeTo = null; if (f) f(); fadeDir = -1; }
      else if (fadeDir < 0 && fade <= 0) { fade = 0; fadeDir = 0; }
    }

    if (mode === 'title') return updateTitle();
    if (mode === 'victory') { if (pressed.confirm || pressed.jump) { mode = 'title'; titleSel = 0; } return; }
    if (mode === 'paused') return updatePause();

    if (pressed.pause) { mode = 'paused'; pauseSel = 0; return; }
    time += dt;
    run.time += dt;
    banner.t -= dt; toast.t -= dt;
    flashT -= dt;
    shake = Math.max(0, shake - dt * 30);
    if (stopT > 0) { stopT -= dt; return; }
    if (fadeDir > 0 && fade > 0.2) return; // freeze while the screen is going dark

    updatePlayer(dt);
    updateEnemies(dt);
    updateShots(dt);
    if (L.boss) updateBoss(dt);
    updateParts(dt);
    if (winT > 0) { winT -= dt; if (winT <= 0) winGame(); }
    // camera
    const t = camTarget();
    cam.x += (t.x - cam.x) * Math.min(1, dt * 7);
    cam.y += (t.y - cam.y) * Math.min(1, dt * 6);
  }

  // Menus
  function titleItems() {
    const items = [];
    items.push({ label: save.unlocked > 0 ? 'Begin anew' : 'Begin', act: () => newRun(0) });
    for (let i = 1; i <= save.unlocked; i++) items.push({ label: 'Return: ' + LEVELS[i].name, act: () => newRun(i) });
    items.push({ label: muted ? 'Sound: off' : 'Sound: on', act: () => setMuted(!muted) });
    return items;
  }
  function updateTitle() {
    const items = titleItems();
    if (pressed.down) titleSel = (titleSel + 1) % items.length;
    if (pressed.up) titleSel = (titleSel + items.length - 1) % items.length;
    if (pressed.confirm || pressed.jump) items[titleSel].act();
  }
  function pauseItems() {
    return [
      { label: 'Resume', act: () => { mode = 'play'; } },
      { label: 'Return to lantern', act: () => { mode = 'play'; if (!p.dead) { p.hp = 0; die(); run.deaths--; } } },
      { label: muted ? 'Sound: off' : 'Sound: on', act: () => setMuted(!muted) },
      { label: 'Quit to title', act: () => { mode = 'title'; titleSel = 0; } },
    ];
  }
  function updatePause() {
    const items = pauseItems();
    if (pressed.pause) { mode = 'play'; return; }
    if (pressed.down) pauseSel = (pauseSel + 1) % items.length;
    if (pressed.up) pauseSel = (pauseSel + items.length - 1) % items.length;
    if (pressed.confirm || pressed.jump) items[pauseSel].act();
  }
  let menuRects = [];
  cv.addEventListener('pointerdown', (e) => {
    audioUnlock();
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
    if (mode === 'victory') { mode = 'title'; titleSel = 0; return; }
    for (const m of menuRects) if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) { m.act(); return; }
  });

  // ------------------------------------------------------------------
  // Drawing
  // ------------------------------------------------------------------
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function buildTiles() {
    tileCanvas = document.createElement('canvas');
    tileCanvas.width = W * T; tileCanvas.height = H * T;
    const g = tileCanvas.getContext('2d');
    const r = rng(level * 977 + 13);
    const solid = (x, y) => cell(x, y) === '#';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = grid[y][x], px = x * T, py = y * T;
      if (c === '#') {
        const v = r();
        g.fillStyle = v < 0.3 ? '#232839' : v < 0.7 ? COL.stone : '#2a3046';
        g.fillRect(px, py, T, T);
        // mortar
        g.fillStyle = COL.stoneLo;
        const off = (y % 2) * 8;
        g.fillRect(px, py + 7, T, 1);
        g.fillRect(px + ((off + 3) % 16), py, 1, 7);
        g.fillRect(px + ((off + 11) % 16), py + 8, 1, 8);
        if (!solid(x, y - 1)) {
          g.fillStyle = COL.stoneHi; g.fillRect(px, py, T, 2);
          g.fillStyle = COL.moss; if (r() < 0.5) g.fillRect(px + Math.floor(r() * 10), py, 3 + Math.floor(r() * 4), 1);
          if (r() < 0.25) { g.fillRect(px + Math.floor(r() * 14), py + 2, 1, 2 + Math.floor(r() * 3)); }
        }
        if (!solid(x - 1, y)) { g.fillStyle = '#353c58'; g.fillRect(px, py, 1, T); }
        if (!solid(x + 1, y)) { g.fillStyle = COL.stoneLo; g.fillRect(px + T - 1, py, 1, T); }
        if (!solid(x, y + 1)) { g.fillStyle = '#12141f'; g.fillRect(px, py + T - 2, T, 2); }
      } else if (c === '^' || c === 'v') {
        const up = c === '^';
        for (let k = 0; k < 3; k++) {
          const bx = px + 1 + k * 5;
          g.fillStyle = COL.bone;
          g.beginPath();
          if (up) { g.moveTo(bx, py + T); g.lineTo(bx + 2.5, py + 7); g.lineTo(bx + 5, py + T); }
          else { g.moveTo(bx, py); g.lineTo(bx + 2.5, py + 9); g.lineTo(bx + 5, py); }
          g.fill();
          g.fillStyle = '#9a8f7a';
          g.fillRect(bx + 3, up ? py + 11 : py + 1, 1, 4);
        }
        g.fillStyle = COL.redDeep;
        g.fillRect(px, up ? py + T - 1 : py, T, 1);
      } else if (c === '=') {
        g.fillStyle = '#6b4f3a'; g.fillRect(px, py, T, 4);
        g.fillStyle = '#8c6a4c'; g.fillRect(px, py, T, 1);
        g.fillStyle = '#3e2c20'; g.fillRect(px + 7, py + 1, 1, 3); g.fillRect(px, py + 4, T, 1);
        if (cell(x - 1, y) !== '=') { g.fillStyle = '#3e2c20'; g.fillRect(px + 2, py + 4, 2, 5); }
        if (cell(x + 1, y) !== '=') { g.fillStyle = '#3e2c20'; g.fillRect(px + 12, py + 4, 2, 5); }
      }
    }
  }

  const THEMES = [
    { top: '#161a33', bot: '#3b2c48', far: '#1d2140', near: '#141730', moon: true },
    { top: '#0b1a22', bot: '#18323a', far: '#10252c', near: '#0b1b21', moon: false },
    { top: '#140f24', bot: '#2c1e3f', far: '#1e1631', near: '#150f25', moon: false },
    { top: '#1c0f10', bot: '#3d2018', far: '#2a1613', near: '#1d0f0e', moon: false },
  ];
  function buildBackground() {
    const r = rng(level * 31 + 7);
    bgLayers = [0.2, 0.45].map((par, li) => {
      const items = [];
      let x = -40;
      while (x < VW + W * T * par + 80) {
        const w = 18 + r() * 40, h = 40 + r() * (li ? 90 : 150);
        items.push({ x, w, h, spire: r() < 0.5, win: r() < 0.6 });
        x += w + r() * (li ? 30 : 12);
      }
      return { par, items, li };
    });
  }

  function drawBackground() {
    const th = THEMES[level] || THEMES[0];
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, th.top); g.addColorStop(1, th.bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    if (th.moon) {
      ctx.fillStyle = '#e9dfc4'; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(380 - cam.x * 0.05, 60, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.top; ctx.beginPath(); ctx.arc(373 - cam.x * 0.05, 55, 16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const layer of bgLayers) {
      ctx.fillStyle = layer.li ? th.near : th.far;
      const ox = -cam.x * layer.par;
      const oy = VH - (H * T - cam.y - VH) * layer.par * 0.3;
      for (const it of layer.items) {
        const x = Math.round(it.x + ox);
        if (x > VW || x + it.w < 0) continue;
        const top = Math.round(oy - it.h);
        ctx.fillRect(x, top, Math.round(it.w), VH * 3);
        if (it.spire) {
          ctx.beginPath(); ctx.moveTo(x - 2, top); ctx.lineTo(x + it.w / 2, top - it.w * 0.9); ctx.lineTo(x + it.w + 2, top); ctx.fill();
        }
        if (it.win && layer.li) {
          ctx.fillStyle = 'rgba(255,181,71,0.18)';
          ctx.fillRect(x + Math.round(it.w / 2) - 1, top + 12, 3, 5);
          ctx.fillStyle = layer.li ? th.near : th.far;
        }
      }
    }
  }

  function drawWorld() {
    const ox = Math.round(cam.x + (Math.random() - 0.5) * shake), oy = Math.round(cam.y + (Math.random() - 0.5) * shake);
    ctx.save();
    ctx.translate(-ox, -oy);
    // outside the map (narrow levels)
    if (W * T < VW) {
      ctx.fillStyle = COL.ink;
      ctx.fillRect(ox - 10, oy - 10, -ox + 10, VH + 20);
      ctx.fillRect(W * T, oy - 10, VW, VH + 20);
    }
    ctx.drawImage(tileCanvas, 0, 0);

    // crumbling stone
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (grid[y][x] !== 'C') continue;
      const k = crumbles[x + ',' + y];
      if (k && k.state === 'gone') { ctx.fillStyle = 'rgba(120,120,150,0.12)'; ctx.fillRect(x * T + 2, y * T + 2, T - 4, T - 4); continue; }
      const j = k && k.state === 'shake' ? (Math.random() - 0.5) * 2 : 0;
      ctx.fillStyle = '#3a3550'; ctx.fillRect(x * T + j, y * T, T, T);
      ctx.fillStyle = '#58517a'; ctx.fillRect(x * T + j, y * T, T, 2);
      ctx.fillStyle = COL.stoneLo;
      ctx.fillRect(x * T + 4 + j, y * T + 3, 1, 6); ctx.fillRect(x * T + 5 + j, y * T + 8, 4, 1); ctx.fillRect(x * T + 10 + j, y * T + 9, 1, 5);
    }
    // gate
    if (L.boss) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 'D') {
        if (gateClosed) {
          ctx.fillStyle = '#4b3b2b'; ctx.fillRect(x * T + 2, y * T, 12, T);
          ctx.fillStyle = '#7d6446'; ctx.fillRect(x * T + 4, y * T, 2, T); ctx.fillRect(x * T + 10, y * T, 2, T);
        } else { ctx.fillStyle = '#2d241a'; ctx.fillRect(x * T + 3, y * T, 10, 3); }
      }
    }
    // hint stones
    for (const h of hints) {
      const near = Math.abs(p.x - h.x) < 40 && Math.abs(p.y - h.y) < 30;
      ctx.fillStyle = '#4a4560'; ctx.fillRect(h.x + 3, h.y + 4, 10, 12);
      ctx.fillStyle = '#5f5a7c'; ctx.fillRect(h.x + 3, h.y + 4, 10, 2);
      ctx.fillStyle = near ? COL.ember : '#7f7aa0';
      ctx.fillRect(h.x + 6, h.y + 8, 4, 1); ctx.fillRect(h.x + 6, h.y + 10, 3, 1); ctx.fillRect(h.x + 6, h.y + 12, 4, 1);
    }
    // lanterns
    for (const s of shrines) {
      const lit = checkpoint && checkpoint.sx === s.x && checkpoint.sy === s.y && checkpoint.level === level;
      ctx.fillStyle = '#3d3a52'; ctx.fillRect(s.x + 5, s.y + 8, 6, 8);
      ctx.fillStyle = '#56526f'; ctx.fillRect(s.x + 3, s.y + 14, 10, 2);
      ctx.fillStyle = '#2a2638'; ctx.fillRect(s.x + 4, s.y, 8, 8);
      if (lit) {
        const fl = Math.sin(time * 12) > 0 ? 1 : 0;
        ctx.fillStyle = COL.emberDeep; ctx.fillRect(s.x + 6, s.y + 2, 4, 5);
        ctx.fillStyle = COL.ember; ctx.fillRect(s.x + 7, s.y + 2 + fl, 2, 3);
      } else { ctx.fillStyle = '#56526f'; ctx.fillRect(s.x + 6, s.y + 3, 4, 4); }
    }
    // exit
    if (exitPos) {
      const e = exitPos;
      ctx.fillStyle = '#0d0b14'; ctx.fillRect(e.x - 2, e.y + 2, e.w + 4, e.h - 2);
      ctx.fillStyle = '#5a5272'; ctx.fillRect(e.x - 4, e.y, 3, e.h); ctx.fillRect(e.x + e.w + 1, e.y, 3, e.h); ctx.fillRect(e.x - 4, e.y - 2, e.w + 8, 3);
      ctx.fillStyle = `rgba(255,181,71,${0.25 + 0.15 * Math.sin(time * 3)})`; ctx.fillRect(e.x, e.y + 4, e.w, e.h - 4);
    }
    // moving ledges
    for (const pl of plats) {
      ctx.fillStyle = '#7a6a8f'; ctx.fillRect(Math.round(pl.x), Math.round(pl.y), pl.w, pl.h);
      ctx.fillStyle = '#a597b8'; ctx.fillRect(Math.round(pl.x), Math.round(pl.y), pl.w, 1);
      ctx.fillStyle = '#3d3450'; ctx.fillRect(Math.round(pl.x) + 4, Math.round(pl.y) + pl.h, pl.w - 8, 2);
    }
    // crushers
    for (const c of crushers) {
      const j = c.state === 'shake' ? (Math.random() - 0.5) * 3 : 0;
      ctx.fillStyle = '#2b2d3a';
      ctx.fillRect(c.x + 14, c.hy - 40, 4, c.y - c.hy + 40);
      ctx.fillStyle = '#4b4e63'; ctx.fillRect(c.x + j, c.y, c.w, c.h);
      ctx.fillStyle = '#6d7190'; ctx.fillRect(c.x + j, c.y, c.w, 2);
      ctx.fillStyle = c.state === 'shake' || c.state === 'fall' ? COL.red : '#22232e';
      ctx.fillRect(c.x + 8 + j, c.y + 10, 5, 4); ctx.fillRect(c.x + 19 + j, c.y + 10, 5, 4);
      ctx.fillStyle = COL.bone;
      for (let k = 0; k < 4; k++) { ctx.fillRect(c.x + 2 + k * 8 + j, c.y + c.h - 3, 4, 3); }
    }
    // enemies
    for (const e of enemies) drawEnemy(e);
    if (boss) drawBoss();
    // fire chains
    for (const ch of chains) {
      ctx.fillStyle = '#3a3040'; ctx.fillRect(ch.cx - 4, ch.cy - 4, 8, 8);
      for (let k = 0; k <= ch.n; k++) {
        const bx = ch.cx + Math.cos(ch.a) * k * T, by = ch.cy + Math.sin(ch.a) * k * T;
        ctx.fillStyle = COL.redDeep; ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COL.ember; ctx.fillRect(bx - 1, by - 1, 2, 2);
      }
    }
    // tolls: falling-orb markers
    for (const m of markers) {
      const a = 0.25 + 0.35 * (Math.sin(time * 25) > 0 ? 1 : 0);
      ctx.fillStyle = m.gold ? `rgba(242,201,78,${a})` : `rgba(229,70,61,${a})`;
      ctx.fillRect(m.x - 1, 2 * T, 2, FLOOR_Y - 2 * T);
      ctx.fillRect(m.x - 6, FLOOR_Y - 2, 12, 2);
    }
    // shockwaves
    for (const w of waves) {
      ctx.fillStyle = COL.red;
      ctx.beginPath(); ctx.moveTo(w.x - 6, w.y); ctx.lineTo(w.x, w.y - w.h); ctx.lineTo(w.x + 6, w.y); ctx.fill();
      ctx.fillStyle = COL.ember; ctx.fillRect(w.x - 1, w.y - w.h + 4, 2, w.h - 4);
    }
    // shots
    for (const s of shots) drawShot(s);
    // player
    drawPlayer();
    // particles
    for (const q of parts) {
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color; ctx.fillRect(Math.round(q.x), Math.round(q.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    return { ox, oy };
  }

  function drawShot(s) {
    const x = Math.round(s.x), y = Math.round(s.y);
    if (s.mine) {
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, s.r + 1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COL.gold; ctx.beginPath(); ctx.arc(x, y, s.r - 1, 0, Math.PI * 2); ctx.fill();
    } else if (s.gold) {
      // gold = a ringed diamond (shape differs from red, not just colour)
      ctx.strokeStyle = COL.gold; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, s.r + 2.5 + Math.sin(time * 14), 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = COL.gold;
      ctx.beginPath(); ctx.moveTo(x, y - s.r); ctx.lineTo(x + s.r, y); ctx.lineTo(x, y + s.r); ctx.lineTo(x - s.r, y); ctx.fill();
      ctx.fillStyle = '#fff6d6'; ctx.fillRect(x - 1, y - 1, 2, 2);
    } else {
      // red = spiked ball
      ctx.fillStyle = COL.redDeep;
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + time * 6; ctx.fillRect(x + Math.cos(a) * (s.r + 1) - 1, y + Math.sin(a) * (s.r + 1) - 1, 2, 2); }
      ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a0c0c'; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  function drawEnemy(e) {
    const x = Math.round(e.x), y = Math.round(e.y);
    const fl = e.flash > 0;
    if (e.type === 'crawler') {
      ctx.fillStyle = fl ? '#fff' : '#7a2630'; ctx.fillRect(x, y + 2, e.w, e.h - 2);
      ctx.fillStyle = fl ? '#fff' : '#a33a3f'; ctx.fillRect(x + 1, y, e.w - 2, 4);
      ctx.fillStyle = COL.bone;
      const fx = e.vx > 0 ? x + e.w - 4 : x + 1;
      ctx.fillRect(fx, y + 3, 3, 2);
      ctx.fillStyle = '#2a0c10';
      const leg = Math.floor(time * 10) % 2;
      for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + k * 4, y + e.h - (leg ^ (k % 2)) , 2, 1 + (leg ^ (k % 2)));
      if (e.stun > 0.3) { ctx.fillStyle = COL.parry; ctx.fillRect(x + 2, y - 4, 2, 2); ctx.fillRect(x + 8, y - 5, 2, 2); }
    } else if (e.type === 'spitter') {
      const tell = e.state === 'tell';
      ctx.fillStyle = fl ? '#fff' : '#5b2a3a'; ctx.fillRect(x, y + 4, e.w, e.h - 4);
      ctx.fillStyle = fl ? '#fff' : '#7d3a4e'; ctx.fillRect(x + 2, y, e.w - 4, 6);
      const mx = e.face > 0 ? x + e.w - 3 : x;
      ctx.fillStyle = tell ? (Math.sin(time * 40) > 0 ? '#fff6d6' : COL.gold) : '#2a0c14';
      ctx.fillRect(mx, y + 5, 3, 4);
      if (tell) {
        const k = 1 - e.t / 0.62;
        ctx.strokeStyle = COL.gold; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.arc(mx + 1.5, y + 7, 10 - k * 8, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = COL.bone; ctx.fillRect(x + 3, y + 2, 2, 2); ctx.fillRect(x + 7, y + 2, 2, 2);
    } else if (e.type === 'wisp') {
      const flare = e.state === 'flare';
      const r = flare ? 6 + (1 - e.t / 0.55) * 3 : 5;
      ctx.fillStyle = flare ? 'rgba(255,255,255,0.35)' : 'rgba(229,70,61,0.25)';
      ctx.beginPath(); ctx.arc(x + 5, y + 5, r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fl ? '#fff' : (flare && Math.sin(time * 40) > 0 ? '#ffd0c8' : COL.red);
      ctx.beginPath(); ctx.arc(x + 5, y + 5, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a0c0c'; ctx.fillRect(x + 3, y + 4, 1, 2); ctx.fillRect(x + 6, y + 4, 1, 2);
    }
  }

  function drawBoss() {
    const b = boss;
    const x = Math.round(b.x), y = Math.round(b.y);
    const fl = b.flash > 0;
    const crouch = b.state === 'lungeWind' || b.state === 'leapWind' ? 4 : 0;
    const shakeX = (b.state === 'lungeWind' || b.state === 'tollWind' || b.state === 'roar') ? Math.round((Math.random() - 0.5) * 2) : 0;
    const bx = x + shakeX, by = y + crouch;
    // shadow marker while hanging in the air
    if (b.state === 'hang' || b.state === 'slam' || b.state === 'leap') {
      ctx.fillStyle = `rgba(229,70,61,${0.3 + 0.3 * (Math.sin(time * 30) > 0 ? 1 : 0)})`;
      ctx.fillRect(x - 4, FLOOR_Y - 3, b.w + 8, 3);
    }
    // cloak
    ctx.fillStyle = fl ? '#fff' : '#3a2e2a';
    ctx.fillRect(bx + 2, by + 14, b.w - 4, b.h - 14 - crouch);
    ctx.fillStyle = fl ? '#fff' : '#4d3d36';
    ctx.fillRect(bx, by + 18, 5, b.h - 20 - crouch); ctx.fillRect(bx + b.w - 5, by + 18, 5, b.h - 20 - crouch);
    // bell head
    ctx.fillStyle = fl ? '#fff' : '#9c7a3c';
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 18); ctx.quadraticCurveTo(bx + 6, by, bx + b.w / 2, by); ctx.quadraticCurveTo(bx + b.w - 6, by, bx + b.w - 6, by + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fl ? '#fff' : '#c79d4f'; ctx.fillRect(bx + 4, by + 16, b.w - 8, 3);
    if (b.phase >= 2) { ctx.fillStyle = '#2a1a10'; ctx.fillRect(bx + 12, by + 3, 1, 6); ctx.fillRect(bx + 13, by + 8, 3, 1); ctx.fillRect(bx + 15, by + 9, 1, 5); }
    // eye slit
    const angry = b.state === 'lungeWind' || b.state === 'leapWind' || b.state === 'hang';
    ctx.fillStyle = angry ? (Math.sin(time * 40) > 0 ? '#ffffff' : COL.red) : (b.state === 'stunned' ? '#555' : COL.red);
    ctx.fillRect(bx + b.w / 2 - 6 + b.face * 2, by + 9, 12, 2);
    // clapper / glow during volley and toll
    const glow = b.state === 'volley' ? b.glow : b.state === 'tollWind' ? COL.gold : null;
    if (glow) {
      ctx.fillStyle = glow; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(time * 30);
      ctx.beginPath(); ctx.arc(bx + b.w / 2, by + 12, 13, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(bx + b.w / 2 - 2, by + 19, 4, 4);
    if (b.state === 'stunned' || b.state === 'recover') {
      for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.1; ctx.fillStyle = COL.parry; ctx.fillRect(bx + b.w / 2 + Math.cos(a) * 14, by - 6 + Math.sin(a) * 3, 2, 2); }
    }
  }

  function drawPlayer() {
    for (const tr of p.trail) {
      ctx.globalAlpha = tr.t / 0.18 * 0.5;
      ctx.fillStyle = COL.parry; ctx.fillRect(Math.round(tr.x), Math.round(tr.y) + 1, p.w, p.h - 1);
    }
    ctx.globalAlpha = 1;
    if (p.dead) return;
    if (p.inv > 0 && Math.floor(p.inv * 20) % 2 === 0 && p.dashT <= 0) return;
    const x = Math.round(p.x), y = Math.round(p.y), f = p.face;
    const bob = p.ground && p.run ? (Math.floor(p.run) % 2) : 0;
    // cloak
    ctx.fillStyle = p.dashT > 0 ? '#ffffff' : COL.ash;
    ctx.fillRect(x, y + 4 + bob, p.w, p.h - 4 - bob);
    ctx.fillRect(x + 1, y + bob, p.w - 2, 5);
    // cloak tail
    ctx.fillStyle = '#b3aa98';
    ctx.fillRect(f > 0 ? x - 1 : x + p.w - 1, y + 7 + bob, 2, 5 - bob);
    // hood opening
    ctx.fillStyle = COL.ink;
    ctx.fillRect(f > 0 ? x + 4 : x + 1, y + 2 + bob, 3, 3);
    ctx.fillStyle = COL.ember; ctx.fillRect(f > 0 ? x + 5 : x + 2, y + 3 + bob, 1, 1);
    // feet
    ctx.fillStyle = '#3a3448';
    ctx.fillRect(x + 1, y + p.h - 1, 2, 1); ctx.fillRect(x + 5, y + p.h - 1, 2, 1);
    // lantern
    const lx = f > 0 ? x + p.w : x - 3, ly = y + 7 + bob;
    ctx.fillStyle = '#5a4630'; ctx.fillRect(lx, ly, 3, 4);
    ctx.fillStyle = COL.ember; ctx.fillRect(lx + 1, ly + 1, 1, 2);

    // slash
    if (p.atkT > 0) {
      const b = attackBox();
      const k = p.atkT / 0.16;
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.5 + k * 0.5; ctx.lineWidth = 2;
      ctx.beginPath();
      if (p.atkDir === 'side') { const cx = f > 0 ? b.x : b.x + b.w; ctx.arc(cx, b.y + b.h / 2, 16, f > 0 ? -1.1 : Math.PI - 1.1 + 0.2, f > 0 ? 1.1 : Math.PI + 1.1); }
      else if (p.atkDir === 'up') ctx.arc(b.x + b.w / 2, b.y + b.h, 14, Math.PI + 0.3, -0.3);
      else ctx.arc(b.x + b.w / 2, b.y, 14, 0.3, Math.PI - 0.3);
      ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1;
    }
    // deflect ring
    if (p.parryT > 0) {
      ctx.strokeStyle = COL.parry; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(x + p.w / 2, y + p.h / 2, 11 + (1 - p.parryT / PARRY_T) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // mend charge
    if (p.healT > 0) {
      ctx.fillStyle = COL.ember;
      ctx.fillRect(x - 2, y - 5, Math.round((p.w + 4) * p.healT / HEAL_T), 2);
    }
  }

  // Darkness with light around the lantern, lit shrines and fire
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = VW; lightCanvas.height = VH;
  const lc = lightCanvas.getContext('2d');
  function drawLight(ox, oy) {
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, VW, VH);
    lc.fillStyle = 'rgba(4,5,12,0.62)';
    lc.fillRect(0, 0, VW, VH);
    lc.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, s) => {
      const g = lc.createRadialGradient(x - ox, y - oy, 0, x - ox, y - oy, r);
      g.addColorStop(0, `rgba(0,0,0,${s})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g; lc.fillRect(x - ox - r, y - oy - r, r * 2, r * 2);
    };
    if (p && !p.dead) hole(p.x + 4, p.y + 6, 130 + Math.sin(time * 9) * 2, 1);
    for (const s of shrines) hole(s.x + 8, s.y + 4, 60, 0.8);
    if (exitPos) hole(exitPos.x + 8, exitPos.y + 16, 50, 0.7);
    for (const ch of chains) hole(ch.cx, ch.cy, ch.n * T + 20, 0.6);
    for (const s of shots) hole(s.x, s.y, 26, 0.8);
    for (const e of enemies) hole(e.x + e.w / 2, e.y + e.h / 2, 30, 0.55);
    for (const h of hints) hole(h.x + 8, h.y + 8, 24, 0.4);
    if (boss) hole(boss.x + boss.w / 2, boss.y + boss.h / 2, 90, 0.7);
    for (const w of waves) hole(w.x, w.y - 6, 26, 0.7);
    for (const m of markers) hole(m.x, FLOOR_Y - 20, 30, 0.6);
    ctx.drawImage(lightCanvas, 0, 0);
  }

  // Text
  function text(s, x, y, o) {
    o = o || {};
    ctx.font = `${o.size || 8}px ${FONT}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = 'top';
    if (o.shadow !== false) { ctx.fillStyle = COL.ink; ctx.fillText(s, x + 1, y + 1); }
    ctx.fillStyle = o.color || COL.text;
    ctx.fillText(s, x, y);
  }
  function wrap(s, maxW, size) {
    ctx.font = `${size || 8}px ${FONT}`;
    const words = s.split(' '); const lines = []; let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function fmtTime(t) {
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function drawHUD() {
    // flames
    for (let i = 0; i < MAX_HP; i++) {
      const x = 10 + i * 13, y = 9;
      const on = i < p.hp;
      ctx.fillStyle = '#2a2638'; ctx.fillRect(x, y + 2, 9, 10);
      if (on) {
        ctx.fillStyle = COL.emberDeep; ctx.fillRect(x + 2, y + 4, 5, 7);
        ctx.fillStyle = COL.ember; ctx.fillRect(x + 3, y + 5 + (Math.sin(time * 10 + i) > 0 ? 1 : 0), 3, 4);
      } else { ctx.fillStyle = '#4a4560'; ctx.fillRect(x + 3, y + 8, 3, 2); }
      ctx.fillStyle = '#5c5675'; ctx.fillRect(x + 3, y, 3, 2);
    }
    // flasks
    for (let i = 0; i < MAX_FLASKS; i++) {
      const x = 52 + i * 9, y = 11;
      ctx.fillStyle = '#5c5675'; ctx.fillRect(x + 2, y, 3, 2);
      ctx.fillStyle = i < p.flasks ? COL.ember : '#2a2638'; ctx.fillRect(x, y + 2, 7, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y + 3, 1, 3);
    }
    // embers (3 parries = one flask)
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < p.embers ? COL.parry : '#2a2638';
      ctx.fillRect(73 + i * 5, 17, 3, 3);
    }
    if (!p.canDash && p.dashT <= 0) { ctx.fillStyle = '#4a4560'; } else ctx.fillStyle = COL.parry;
    ctx.fillRect(73, 11, 13, 2);
    text(`Deaths ${run.deaths}`, VW - 10, 8, { align: 'right', color: COL.dim });
    text(fmtTime(run.time), VW - 10, 18, { align: 'right', color: COL.dim });

    // hint
    for (const h of hints) {
      if (Math.abs(p.x - h.x) < 48 && Math.abs(p.y - h.y) < 40 && h.text) {
        const lines = wrap(fmtHint(h.text), 300);
        const bh = lines.length * 11 + 10;
        const by = 34;
        ctx.fillStyle = 'rgba(10,9,18,0.86)'; ctx.fillRect(VW / 2 - 160, by, 320, bh);
        ctx.fillStyle = COL.ember; ctx.fillRect(VW / 2 - 160, by, 320, 1);
        lines.forEach((l, i) => text(l, VW / 2, by + 6 + i * 11, { align: 'center' }));
      }
    }
    // boss bar
    if (boss && boss.state !== 'wait') {
      const bw = 280, x = (VW - bw) / 2, y = VH - 22;
      text('THE BELL WARDEN', VW / 2, y - 11, { align: 'center', color: COL.bone });
      ctx.fillStyle = '#1a1622'; ctx.fillRect(x - 1, y - 1, bw + 2, 7);
      ctx.fillStyle = COL.redDeep; ctx.fillRect(x, y, bw, 5);
      ctx.fillStyle = boss.flash > 0 ? '#fff' : COL.red; ctx.fillRect(x, y, Math.round(bw * boss.hp / boss.maxHp), 5);
      ctx.fillStyle = '#1a1622';
      ctx.fillRect(x + Math.round(bw * 24 / 36), y, 1, 5); ctx.fillRect(x + Math.round(bw * 12 / 36), y, 1, 5);
    }
    if (banner.t > 0) {
      const a = Math.min(1, banner.t, (3.2 - banner.t) * 2);
      ctx.globalAlpha = Math.max(0, a);
      if (banner.sub) text(banner.sub, VW / 2, 74, { align: 'center', color: COL.ember });
      text(banner.text, VW / 2, 86, { align: 'center', size: 16, color: COL.text });
      ctx.globalAlpha = 1;
    }
    if (toast.t > 0) {
      ctx.globalAlpha = Math.min(1, toast.t * 2);
      text(toast.text, VW / 2, 40, { align: 'center', color: COL.ember });
      ctx.globalAlpha = 1;
    }
    if (p.dead) {
      const k = Math.min(1, (1.15 - p.deadT) * 2);
      ctx.globalAlpha = k;
      text('THE LANTERN GUTTERS', VW / 2, 120, { align: 'center', size: 16, color: COL.ember });
      ctx.globalAlpha = 1;
    }
  }

  function drawMenu(items, sel, y0) {
    menuRects = [];
    items.forEach((it, i) => {
      const y = y0 + i * 16;
      const on = i === sel;
      ctx.font = `8px ${FONT}`;
      const w = ctx.measureText(it.label).width + 24;
      menuRects.push({ x: VW / 2 - w / 2, y: y - 3, w, h: 14, act: it.act });
      if (on) { ctx.fillStyle = 'rgba(255,181,71,0.12)'; ctx.fillRect(VW / 2 - w / 2, y - 3, w, 14); }
      text((on ? '> ' : '') + it.label + (on ? ' <' : ''), VW / 2, y, { align: 'center', color: on ? COL.ember : COL.dim });
    });
  }

  function drawTitle() {
    level = 0;
    cam.x = time * 12; cam.y = 0;
    if (!bgLayers.length) buildBackground();
    drawBackground();
    ctx.fillStyle = 'rgba(4,5,12,0.45)'; ctx.fillRect(0, 0, VW, VH);
    // the spire
    ctx.fillStyle = '#0c0d18';
    ctx.fillRect(VW / 2 - 14, 40, 28, VH);
    ctx.beginPath(); ctx.moveTo(VW / 2 - 18, 42); ctx.lineTo(VW / 2, 6); ctx.lineTo(VW / 2 + 18, 42); ctx.fill();
    ctx.fillStyle = Math.sin(time * 5) > -0.6 ? COL.ember : COL.emberDeep; ctx.fillRect(VW / 2 - 1, 30, 3, 4);
    text('LANTERN SPIRE', VW / 2, 56, { align: 'center', size: 24, color: COL.text });
    text('Hard, never unfair.', VW / 2, 86, { align: 'center', color: COL.ember });
    drawMenu(titleItems(), titleSel, 112);
    const L0 = LABEL[device];
    const lines = device === 'touch'
      ? ['Tap a choice to begin.']
      : [`Move ${L0.move}   Jump ${L0.jump}   Strike ${L0.attack}   Dash ${L0.dash}`,
         `Deflect ${L0.parry}   Mend ${L0.heal}   Pause ${device === 'gamepad' ? 'Start' : 'Esc'}   Sound M`];
    lines.forEach((l, i) => text(l, VW / 2, 206 + i * 12, { align: 'center', color: COL.dim }));
    if (save.best) text(`Best clear ${fmtTime(save.best.time)} with ${save.best.deaths} deaths`, VW / 2, 246, { align: 'center', color: COL.dim });
  }

  function drawPause() {
    ctx.fillStyle = 'rgba(6,6,12,0.75)'; ctx.fillRect(0, 0, VW, VH);
    text('PAUSED', VW / 2, 70, { align: 'center', size: 16 });
    text(L.name, VW / 2, 92, { align: 'center', color: COL.dim });
    drawMenu(pauseItems(), pauseSel, 120);
  }

  function drawVictory() {
    level = 3;
    drawBackground();
    ctx.fillStyle = 'rgba(4,5,12,0.6)'; ctx.fillRect(0, 0, VW, VH);
    text('THE BELL IS SILENT', VW / 2, 60, { align: 'center', size: 16, color: COL.gold });
    text('You carried the lantern to the top of the Spire.', VW / 2, 90, { align: 'center' });
    const rows = [['Time', fmtTime(run.time)], ['Deaths', String(run.deaths)], ['Deflects', String(run.parries)]];
    rows.forEach(([k, v], i) => {
      text(k, VW / 2 - 60, 120 + i * 14, { color: COL.dim });
      text(v, VW / 2 + 60, 120 + i * 14, { align: 'right' });
    });
    if (run.from === 0 && save.best) text(`Best clear ${fmtTime(save.best.time)}`, VW / 2, 172, { align: 'center', color: COL.ember });
    text(device === 'touch' ? 'Tap to return' : 'Press Jump to return', VW / 2, 210, { align: 'center', color: COL.dim });
    menuRects = [];
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (mode === 'title') { drawTitle(); }
    else if (mode === 'victory') { drawVictory(); }
    else {
      drawBackground();
      const { ox, oy } = drawWorld();
      drawLight(ox, oy);
      if (flashT > 0) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, VW, VH); }
      drawHUD();
      if (mode === 'paused') drawPause(); else menuRects = [];
    }
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, VW, VH); }
  }

  // ------------------------------------------------------------------
  // Loop
  // ------------------------------------------------------------------
  let last = performance.now(), acc = 0, manual = false;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (manual) acc = 0;
    while (acc >= STEP) { update(STEP); acc -= STEP; }
    render();
    requestAnimationFrame(frame);
  }

  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.load) document.fonts.load(`8px ${FONT}`).then(start, start); else start();

  // Test hooks (used by the automated smoke test; harmless in play)
  window.__spire = {
    get state() { return { mode, level, p, boss, enemies, run, checkpoint, plats }; },
    enter: (i) => newRun(i),
    teleport: (tx, ty) => { p.x = tx * T + 4; p.y = (ty + 1) * T - 13; p.vx = p.vy = 0; p.peakY = p.y; snapCamera(); },
    hold: (a, v) => { keyHeld[a] = v; },
    // run the simulation by hand: step(frames, ['right','jump'])
    manual: (v) => { manual = v; },
    step: (n, acts) => { for (const a of ACTIONS) keyHeld[a] = (acts || []).includes(a); for (let i = 0; i < n; i++) update(STEP); },
  };
})();
