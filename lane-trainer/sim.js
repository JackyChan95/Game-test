/*
 * Lane trainer simulation: minion waves, turrets and champions on one lane.
 * Pure logic with no DOM, so the page (window.LaneSim) and Node tests share it.
 *
 * Units follow League of Legends conventions: distances in game units,
 * time in seconds. Stats are approximate early-game values.
 * The lane runs along x: your side (team 0) spawns at x≈0 and walks right,
 * the enemy (team 1) spawns at x≈L and walks left. y is across the lane.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LaneSim = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ALLY = 0;
  const ENEMY = 1;

  // Minion stats. turretPct: share of max health one outer-turret shot removes.
  const MINION = {
    melee: { hp: 477, ad: 12, as: 1.25, range: 110, windup: 0.25, proj: 0, r: 48, gold: 21, turretPct: 0.45 },
    caster: { hp: 296, ad: 23, as: 0.667, range: 550, windup: 0.3, proj: 650, r: 48, gold: 14, turretPct: 0.7 },
    siege: { hp: 912, ad: 40, as: 1.0, range: 300, windup: 0.3, proj: 1200, r: 65, gold: 60, turretPct: 0.14 },
  };
  const MINION_MS = 325;
  const ACQ = 650; // a minion notices enemies this close (centre to centre)
  const LEASH = 900; // and drops a target that gets farther than this
  const TURRET = { hp: 5000, range: 750, as: 0.833, windup: 0.15, proj: 1200, r: 88, champDmg: 170 };
  const XP_RANGE = 1400; // an enemy minion dying this close to you, not by your hand, is a missed CS
  const CORPSE_TIME = 1.5;
  const RESPAWN = 6;

  const LANES = {
    side: { name: 'Side lane', L: 20000, turret: [6700, 13300] },
    mid: { name: 'Mid lane', L: 12000, turret: [4100, 7900] },
  };
  const LANE_HALF = 360; // minions keep within ±this of the lane's centre line
  const FIELD_HALF = 820; // champions may walk this far out
  const SPAWN_INSET = 150;

  // The freeze spot: just outside turret range, about one wave deep.
  const FREEZE_GAP = 40;
  const FREEZE_DEPTH = 900;

  const ABILITY = { range: 600, radius: 260, castTime: 0.25, cd: 6, base: 70, ratio: 1.0 };

  const CHAMPS = {
    marksman: { name: 'Ranged marksman', ad: 60, as: 0.658, range: 550, windupPct: 0.18, proj: 2000, ms: 330, hp: 640, armor: 26 },
    mage: { name: 'Ranged mage', ad: 53, as: 0.625, range: 525, windupPct: 0.2, proj: 1600, ms: 335, hp: 600, armor: 20 },
    fighter: { name: 'Melee fighter', ad: 64, as: 0.65, range: 125, windupPct: 0.26, proj: 0, ms: 345, hp: 680, armor: 33 },
  };

  function defaultConfig() {
    const c = CHAMPS.marksman;
    return {
      lane: 'side',
      waves: true,
      waveInterval: 30,
      // cannon: a cannon minion joins every Nth wave (0 = never).
      comp: [
        { melee: 3, caster: 3, cannon: 3 },
        { melee: 3, caster: 3, cannon: 3 },
      ],
      champ: { preset: 'marksman', ad: c.ad, as: c.as, range: c.range, windupPct: c.windupPct, proj: c.proj, ms: c.ms },
      champInvuln: false,
      turretInvuln: true,
      ability: true,
    };
  }

  // ---------- small helpers ----------

  const hyp = (x, y) => Math.sqrt(x * x + y * y); // much faster than Math.hypot
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const laneOf = (w) => LANES[w.lane] || LANES.side;
  const turretX = (w, team) => laneOf(w).turret[team];
  const spawnX = (w, team) => (team === ALLY ? SPAWN_INSET : w.L - SPAWN_INSET);
  const dirOf = (team) => (team === ALLY ? 1 : -1);

  // id → entity index. Non-enumerable, so structuredClone and JSON skip it.
  function ix(w) {
    let m = w._ix;
    if (!m) {
      m = new Map();
      for (const e of w.ents) m.set(e.id, e);
      Object.defineProperty(w, '_ix', { value: m, writable: true, configurable: true, enumerable: false });
    }
    return m;
  }
  const get = (w, id) => (id ? ix(w).get(id) : undefined);
  function addEnt(w, e) {
    w.ents.push(e);
    ix(w).set(e.id, e);
    return e;
  }
  const player = (w) => w.ents.find((e) => e.kind === 'champ' && e.isPlayer);
  const srcInfo = (u) => ({ id: u.id, kind: u.kind, type: u.type, team: u.team, player: !!u.isPlayer });

  // ---------- world and entities ----------

  function createWorld(cfg) {
    cfg = cfg ? JSON.parse(JSON.stringify(cfg)) : defaultConfig();
    const lane = LANES[cfg.lane] || LANES.side;
    const w = {
      lane: LANES[cfg.lane] ? cfg.lane : 'side',
      L: lane.L,
      t: 0,
      cfg,
      ents: [],
      projs: [],
      nextId: 1,
      waveNo: 0,
      nextWaveAt: cfg.waveInterval,
      events: [],
      stats: newStats(),
      scenario: null,
    };
    makeTurret(w, ALLY, lane.turret[ALLY]);
    makeTurret(w, ENEMY, lane.turret[ENEMY]);
    makeChamp(w, ALLY, lane.turret[ALLY] + 400, 220, true);
    return w;
  }

  function newStats() {
    return { cs: 0, gold: 0, missed: 0, missedTurret: 0, late: 0, early: 0, attacks: 0, deaths: 0, since: 0 };
  }

  function makeMinion(w, team, type, x, y) {
    const s = MINION[type];
    return addEnt(w, {
      id: w.nextId++, kind: 'minion', type, team, x, y, slotY: y,
      r: s.r, hp: s.hp, maxHp: s.hp, ad: s.ad, as: s.as, range: s.range,
      windup: s.windup, proj: s.proj, ms: MINION_MS, gold: s.gold,
      alive: true, deadAt: 0, killer: null, playerHit: false,
      target: 0, reeval: 0, cd: 0, wind: 0, windTarget: 0, atkStart: -99,
      lastAtkT: -99, lastAtkTarget: 0, face: team === ALLY ? 0 : Math.PI, moving: false,
    });
  }

  function makeTurret(w, team, x) {
    return addEnt(w, {
      id: w.nextId++, kind: 'turret', type: 'turret', team, x, y: 0,
      r: TURRET.r, hp: TURRET.hp, maxHp: TURRET.hp, range: TURRET.range, as: TURRET.as,
      windup: TURRET.windup, proj: TURRET.proj, alive: true, deadAt: 0, killer: null,
      target: 0, cd: 0, wind: 0, windTarget: 0, atkStart: -99, lastAtkT: -99, lastAtkTarget: 0, face: 0,
    });
  }

  function makeChamp(w, team, x, y, isPlayer) {
    const c = addEnt(w, {
      id: w.nextId++, kind: 'champ', type: 'champ', team, isPlayer: !!isPlayer, x, y, r: 65,
      hp: 1, maxHp: 1, armor: 26, ad: 60, as: 0.66, range: 550, windup: 0.27, proj: 2000, ms: 330,
      alive: true, deadAt: 0, killer: null, respawnIn: 0,
      cmd: { type: 'idle' }, cd: 0, wind: 0, windTarget: 0, atkStart: -99, lastAtkT: -99, lastAtkTarget: 0,
      face: 0, moving: false, qcd: 0, qcast: 0, qx: 0, qy: 0,
    });
    applyChampStats(w, c);
    c.hp = c.maxHp;
    return c;
  }

  // Copy the champion settings from the config onto the champion.
  function applyChampStats(w, c) {
    const s = w.cfg.champ;
    const base = CHAMPS[s.preset] || CHAMPS.marksman;
    const frac = c.maxHp > 1 ? c.hp / c.maxHp : 1;
    c.ad = s.ad;
    c.as = s.as;
    c.range = s.range;
    c.windup = s.windupPct / s.as;
    c.proj = s.range <= 200 ? 0 : s.proj;
    c.ms = s.ms;
    c.maxHp = base.hp;
    c.armor = base.armor;
    c.hp = Math.max(1, frac * c.maxHp);
  }

  // Place a group of minions in walking formation: melee in front, then the
  // cannon, then casters. frontX is where the front row stands.
  function placeGroup(w, team, comp, frontX) {
    const dir = dirOf(team);
    let back = 0;
    const row = (type, n, spacing) => {
      if (n <= 0) return;
      const rows = Math.ceil(n / 3);
      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / 3);
        const inRow = Math.min(3, n - r * 3);
        const col = i % 3;
        const y = (col - (inRow - 1) / 2) * 115;
        makeMinion(w, team, type, frontX - dir * (back + r * spacing), y);
      }
      back += rows * spacing + 60;
    };
    row('melee', comp.melee || 0, 110);
    row('siege', comp.siege || 0, 140);
    row('caster', comp.caster || 0, 110);
  }

  function spawnWave(w) {
    w.waveNo++;
    for (const team of [ALLY, ENEMY]) {
      const c = w.cfg.comp[team];
      const siege = c.cannon > 0 && w.waveNo % c.cannon === 0 ? 1 : 0;
      placeGroup(w, team, { melee: c.melee, caster: c.caster, siege }, spawnX(w, team));
    }
    w.events.push({ e: 'wave', n: w.waveNo });
  }

  // Add minions to a side right now: just behind its front group, or at its spawn.
  function addMinions(w, team, type, n) {
    const dir = dirOf(team);
    const mine = w.ents.filter((e) => e.kind === 'minion' && e.alive && e.team === team);
    let x = spawnX(w, team);
    if (mine.length) {
      const front = team === ALLY ? Math.max(...mine.map((m) => m.x)) : Math.min(...mine.map((m) => m.x));
      const group = mine.filter((m) => Math.abs(m.x - front) < 900);
      const rear = team === ALLY ? Math.min(...group.map((m) => m.x)) : Math.max(...group.map((m) => m.x));
      x = rear - dir * 130;
    }
    x = clamp(x, SPAWN_INSET, w.L - SPAWN_INSET);
    for (let i = 0; i < n; i++) {
      const y = ((i % 3) - 1) * 115 + (Math.floor(i / 3) % 2 ? 57 : 0);
      makeMinion(w, team, type, x - dir * Math.floor(i / 3) * 110, y);
    }
  }

  function clearMinions(w) {
    w.ents = w.ents.filter((e) => e.kind !== 'minion');
    w.projs = w.projs.filter((p) => p.src.kind !== 'minion');
    w._ix = null;
  }

  // ---------- combat ----------

  function inRange(a, t) {
    const d = dist(a, t);
    return a.kind === 'turret' ? d <= a.range + t.r : d <= a.range + a.r + t.r;
  }

  // Whom is u attacking right now? (Winding up, or attacked within about one attack.)
  function attacking(w, u) {
    if (u.wind > 0) return get(w, u.windTarget);
    if (w.t - u.lastAtkT < Math.max(1.2, 1 / (u.as || 1)) + 0.3) return get(w, u.lastAtkTarget);
    return null;
  }

  // Target priority (lower is more urgent), as minions and turrets choose:
  // 1 champion attacking an allied champion, 2 minion attacking an allied champion,
  // 3 any other minion, 4 turret attacking an allied minion,
  // 5 champion attacking an allied minion, 7 any champion, 8 a turret.
  // Ties go to the closest. (The game also ranks a minion attacking an ally above
  // an idle one; folding them into one tier keeps wave fights front line to front
  // line, which is how they look in play.)
  function prio(w, obs, c) {
    const v = attacking(w, c);
    const vs = v && v.alive && v.team === obs.team ? v.kind : null;
    if (c.kind === 'champ') return vs === 'champ' ? 1 : vs === 'minion' ? 5 : 7;
    if (c.kind === 'minion') return vs === 'champ' ? 2 : 3;
    if (c.kind === 'turret') return vs === 'minion' ? 4 : 8;
    return 9;
  }

  // Minions stick to their target. A call for help about a champion fight (1–2)
  // pulls them off anything; a turret or champion target (4, 5, 7, 8) is dropped
  // for anything more urgent. One minion is never dropped for another.
  function switches(cur, next) {
    return next < cur && (next <= 2 || cur >= 4);
  }

  function bestTarget(w, m) {
    let best = null;
    let bp = 99;
    let bd = Infinity;
    for (const e of w.ents) {
      if (!e.alive || e.team === m.team) continue;
      const d = dist(m, e);
      if (d > ACQ + (e.kind === 'turret' ? e.r : 0)) continue;
      const p = prio(w, m, e);
      if (p < bp || (p === bp && d < bd)) {
        best = e;
        bp = p;
        bd = d;
      }
    }
    return best ? { e: best, prio: bp } : null;
  }

  function hitDamage(u, t) {
    if (u.kind === 'turret') {
      if (t.kind === 'minion') return MINION[t.type].turretPct * t.maxHp;
      if (t.kind === 'champ') return TURRET.champDmg;
      return 0;
    }
    return u.ad;
  }

  function damage(w, src, t, amount) {
    if (!t.alive) return false;
    let d = amount;
    if (t.kind === 'champ') d = w.cfg.champInvuln && t.isPlayer ? 0 : (d * 100) / (100 + t.armor);
    if (t.kind === 'turret' && w.cfg.turretInvuln) d = 0;
    if (src.player) t.playerHit = true;
    t.hp -= d;
    t.hurtAt = w.t;
    if (t.hp <= 1e-6) {
      t.hp = 0;
      die(w, t, src);
      return true;
    }
    return false;
  }

  function die(w, t, src) {
    t.alive = false;
    t.deadAt = w.t;
    t.killer = src;
    t.wind = 0;
    if (t.kind === 'minion') {
      const ev = { e: 'die', id: t.id, team: t.team, type: t.type, x: t.x, y: t.y, by: src.kind, byTeam: src.team, player: src.player };
      if (t.team === ENEMY) {
        const p = player(w);
        if (src.player) {
          w.stats.cs++;
          w.stats.gold += t.gold;
          ev.cs = true;
          ev.gold = t.gold;
        } else if (p && p.alive && dist(p, t) <= XP_RANGE) {
          w.stats.missed++;
          if (src.kind === 'turret') w.stats.missedTurret++;
          if (t.playerHit) w.stats.early++;
          ev.missed = true;
          ev.early = t.playerHit;
        }
      }
      w.events.push(ev);
    } else if (t.kind === 'champ') {
      t.respawnIn = RESPAWN;
      t.cmd = { type: 'idle' };
      t.qcast = 0;
      if (t.isPlayer) w.stats.deaths++;
      w.events.push({ e: 'champDeath', id: t.id, x: t.x, y: t.y });
    } else if (t.kind === 'turret') {
      w.events.push({ e: 'turretDown', team: t.team, x: t.x, y: t.y });
    }
  }

  function late(w, t) {
    w.stats.late++;
    w.events.push({ e: 'late', x: t.x, y: t.y });
  }

  // Fire the attack whose windup just finished.
  function release(w, u, t) {
    u.lastAtkT = w.t;
    u.lastAtkTarget = t.id;
    const src = srcInfo(u);
    const dmg = hitDamage(u, t);
    if (u.isPlayer) w.stats.attacks++;
    if (u.proj > 0) {
      w.projs.push({
        id: w.nextId++, x: u.x, y: u.y, sx: u.x, sy: u.y, tgt: t.id, speed: u.proj, dmg, src,
        style: u.kind === 'turret' ? 'turret' : u.kind === 'champ' ? 'champ' : u.type,
      });
    } else {
      damage(w, src, t, dmg);
    }
    w.events.push({ e: 'attack', id: u.id, tgt: t.id, melee: !(u.proj > 0) });
  }

  // One unit's attack timing. Returns true while it is rooted by an attack windup.
  function attackStep(w, u, tgt, dt) {
    if (u.wind > 0) {
      const t = get(w, u.windTarget);
      if (!t || !t.alive) {
        if (u.isPlayer && t && t.killer && !t.killer.player) late(w, t);
        u.wind = 0;
        u.windTarget = 0;
        u.cd = 0; // a cancelled windup refunds the attack
        return false;
      }
      u.face = Math.atan2(t.y - u.y, t.x - u.x);
      u.wind -= dt;
      if (u.wind <= 0) {
        u.wind = 0;
        release(w, u, t);
      }
      return true;
    }
    if (tgt && tgt.alive && u.cd <= 0 && inRange(u, tgt)) {
      u.windTarget = tgt.id;
      u.wind = u.windup;
      u.cd = 1 / u.as;
      u.atkStart = w.t;
      u.face = Math.atan2(tgt.y - u.y, tgt.x - u.x);
      if (u.wind <= 0) {
        release(w, u, tgt);
        return false;
      }
      return true;
    }
    return false;
  }

  // Move toward (x, y); returns true on arrival.
  function moveTo(w, u, x, y, dt, yLim) {
    const dx = x - u.x;
    const dy = y - u.y;
    const d = hyp(dx, dy);
    const s = u.ms * dt;
    u.moving = true;
    if (d > 1e-3) u.face = Math.atan2(dy, dx);
    if (d <= s) {
      u.x = x;
      u.y = y;
    } else {
      u.x += (dx / d) * s;
      u.y += (dy / d) * s;
    }
    u.x = clamp(u.x, 0, w.L);
    u.y = clamp(u.y, -yLim, yLim);
    return d <= s;
  }

  // ---------- unit updates ----------

  function updateMinion(w, m, dt) {
    m.cd = Math.max(0, m.cd - dt);
    m.moving = false;
    let t = get(w, m.target);
    if (t && (!t.alive || dist(m, t) > LEASH)) {
      t = null;
      m.target = 0;
    }
    m.reeval -= dt;
    if (m.reeval <= 0) {
      m.reeval = t ? 0.25 : 0.1;
      const best = bestTarget(w, m);
      if (best && (!t || switches(prio(w, m, t), best.prio))) {
        t = best.e;
        m.target = t.id;
      }
    }
    if (attackStep(w, m, t, dt)) return;
    if (t) {
      if (!inRange(m, t)) moveTo(w, m, t.x, t.y, dt, LANE_HALF + 150);
      return;
    }
    // Nothing to fight: walk down the lane, drifting back to the formation line.
    const dir = dirOf(m.team);
    moveTo(w, m, m.x + dir * 600, m.slotY, dt, LANE_HALF);
    if ((dir > 0 && m.x >= w.L - SPAWN_INSET) || (dir < 0 && m.x <= SPAWN_INSET)) {
      m.alive = false;
      m.deadAt = w.t;
      m.despawned = true;
    }
  }

  function turretAggroChamp(w, tu) {
    for (const e of w.ents) {
      if (!e.alive || e.kind !== 'champ' || e.team === tu.team || !inRange(tu, e)) continue;
      const v = attacking(w, e);
      if (v && v.alive && v.kind === 'champ' && v.team === tu.team) return e;
    }
    return null;
  }

  function bestTurretTarget(w, tu) {
    let best = null;
    let bp = 99;
    let bd = Infinity;
    for (const e of w.ents) {
      if (!e.alive || e.team === tu.team || e.kind === 'turret' || !inRange(tu, e)) continue;
      const p = prio(w, tu, e);
      const d = dist(tu, e);
      if (p < bp || (p === bp && d < bd)) {
        best = e;
        bp = p;
        bd = d;
      }
    }
    return best;
  }

  function updateTurret(w, tu, dt) {
    if (!tu.alive) return;
    tu.cd = Math.max(0, tu.cd - dt);
    let t = get(w, tu.target);
    if (t && (!t.alive || !inRange(tu, t))) t = null;
    const hot = turretAggroChamp(w, tu); // fighting a champion under its turret draws the turret
    if (hot) t = hot;
    if (!t) t = bestTurretTarget(w, tu);
    tu.target = t ? t.id : 0;
    attackStep(w, tu, t, dt);
  }

  function updateChamp(w, c, dt) {
    if (!c.alive) {
      c.respawnIn -= dt;
      if (c.respawnIn <= 0) {
        c.alive = true;
        c.hp = c.maxHp;
        c.x = turretX(w, c.team) - dirOf(c.team) * 600;
        c.y = 0;
        c.cmd = { type: 'idle' };
        c.cd = 0;
        c.wind = 0;
        c.qcd = 0;
        w.events.push({ e: 'respawn', id: c.id });
      }
      return;
    }
    c.cd = Math.max(0, c.cd - dt);
    c.qcd = Math.max(0, c.qcd - dt);
    c.hp = Math.min(c.maxHp, c.hp + 2.5 * dt);
    c.moving = false;
    if (c.qcast > 0) {
      c.qcast -= dt;
      if (c.qcast <= 0) {
        c.qcast = 0;
        abilityHit(w, c);
      }
      return;
    }
    const cmd = c.cmd;
    if (cmd.type === 'attack') {
      const t = get(w, cmd.id);
      if (!t || !t.alive) {
        attackStep(w, c, null, dt);
        if (c.wind <= 0) c.cmd = { type: 'idle' };
        return;
      }
      if (attackStep(w, c, t, dt)) return;
      if (!inRange(c, t)) moveTo(w, c, t.x, t.y, dt, FIELD_HALF);
      return;
    }
    attackStep(w, c, null, dt);
    if (cmd.type === 'move' && moveTo(w, c, cmd.x, cmd.y, dt, FIELD_HALF)) c.cmd = { type: 'idle' };
  }

  // Player orders. A new order cancels an attack windup in progress (and refunds it),
  // except re-ordering an attack on the same target.
  function command(w, c, cmd) {
    if (!c || !c.alive) return;
    const same = cmd.type === 'attack' && c.wind > 0 && c.windTarget === cmd.id;
    if (c.wind > 0 && !same) {
      c.wind = 0;
      c.windTarget = 0;
      c.cd = 0;
    }
    if (cmd.type === 'move') cmd = { type: 'move', x: clamp(cmd.x, 0, w.L), y: clamp(cmd.y, -FIELD_HALF, FIELD_HALF) };
    c.cmd = cmd;
  }

  // Area ability at a point (clamped to its range). Returns true if it was cast.
  function castAbility(w, c, x, y) {
    if (!w.cfg.ability || !c || !c.alive || c.qcd > 0 || c.qcast > 0) return false;
    const d = hyp(x - c.x, y - c.y);
    if (d > ABILITY.range) {
      x = c.x + ((x - c.x) / d) * ABILITY.range;
      y = c.y + ((y - c.y) / d) * ABILITY.range;
    }
    if (c.wind > 0) {
      c.wind = 0;
      c.windTarget = 0;
      c.cd = 0;
    }
    c.qcast = ABILITY.castTime;
    c.qcd = ABILITY.cd;
    c.qx = x;
    c.qy = y;
    c.face = Math.atan2(y - c.y, x - c.x);
    w.events.push({ e: 'cast', x, y });
    return true;
  }

  function abilityHit(w, c) {
    const dmg = ABILITY.base + ABILITY.ratio * c.ad;
    const src = srcInfo(c);
    let first = 0;
    for (const e of w.ents) {
      if (!e.alive || e.team === c.team || e.kind !== 'minion') continue;
      if (hyp(e.x - c.qx, e.y - c.qy) > ABILITY.radius + e.r) continue;
      if (!first) first = e.id;
      damage(w, src, e, dmg);
    }
    if (first) {
      c.lastAtkT = w.t;
      c.lastAtkTarget = first;
    }
    w.events.push({ e: 'blast', x: c.qx, y: c.qy, r: ABILITY.radius });
  }

  function updateProjs(w, dt) {
    const keep = [];
    for (const p of w.projs) {
      const t = get(w, p.tgt);
      if (!t || !t.alive) {
        if (p.src.player && t && t.killer && !t.killer.player) late(w, t);
        continue;
      }
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      const d = hyp(dx, dy);
      const s = p.speed * dt;
      if (d - t.r * 0.5 <= s) {
        damage(w, p.src, t, p.dmg);
        continue;
      }
      p.x += (dx / d) * s;
      p.y += (dy / d) * s;
      keep.push(p);
    }
    w.projs = keep;
  }

  // Minions push apart instead of stacking; units mid-attack give way less.
  const scratch = [];
  function separate(w) {
    const ms = scratch;
    ms.length = 0;
    for (const e of w.ents) if (e.alive && e.kind === 'minion') ms.push(e);
    for (let i = 0; i < ms.length; i++) {
      const a = ms[i];
      for (let j = i + 1; j < ms.length; j++) {
        const b = ms[j];
        const min = (a.r + b.r) * 0.92;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (dx >= min || dx <= -min || dy >= min || dy <= -min) continue;
        const d = hyp(dx, dy);
        if (d >= min) continue;
        let nx = 0;
        let ny = 1;
        if (d > 1e-3) {
          nx = dx / d;
          ny = dy / d;
        } else if (a.id > b.id) ny = -1;
        const wa = a.wind > 0 ? 0.3 : 1;
        const wb = b.wind > 0 ? 0.3 : 1;
        const push = min - d;
        a.x -= (nx * push * wa) / (wa + wb);
        a.y -= (ny * push * wa) / (wa + wb);
        b.x += (nx * push * wb) / (wa + wb);
        b.y += (ny * push * wb) / (wa + wb);
      }
    }
    for (const tu of w.ents) {
      if (tu.kind !== 'turret' || !tu.alive) continue;
      for (const m of ms) {
        const d = dist(tu, m);
        const min = tu.r + m.r;
        if (d >= min) continue;
        const nx = d > 1e-3 ? (m.x - tu.x) / d : 0;
        const ny = d > 1e-3 ? (m.y - tu.y) / d : 1;
        m.x = tu.x + nx * min;
        m.y = tu.y + ny * min;
      }
    }
    for (const m of ms) m.y = clamp(m.y, -LANE_HALF - 150, LANE_HALF + 150);
  }

  function step(w, dt) {
    w.t += dt;
    while (w.t >= w.nextWaveAt) {
      if (w.cfg.waves) spawnWave(w);
      else w.waveNo++;
      w.nextWaveAt += Math.max(5, w.cfg.waveInterval);
    }
    // Alternate the update order each tick so neither side always strikes first.
    w.tick = (w.tick || 0) + 1;
    const ents = w.ents;
    const n = ents.length;
    const fwd = w.tick % 2 === 1;
    for (let k = 0; k < n; k++) {
      const e = ents[fwd ? k : n - 1 - k];
      if (e.kind === 'turret') updateTurret(w, e, dt);
    }
    for (let k = 0; k < n; k++) {
      const e = ents[fwd ? k : n - 1 - k];
      if (e.kind === 'minion' && e.alive) updateMinion(w, e, dt);
    }
    for (let k = 0; k < n; k++) {
      const e = ents[fwd ? k : n - 1 - k];
      if (e.kind === 'champ') updateChamp(w, e, dt);
    }
    updateProjs(w, dt);
    separate(w);
    if (w.t >= (w.sweepAt || 0)) {
      w.sweepAt = w.t + 0.5;
      if (ents.some((e) => e.kind === 'minion' && !e.alive && w.t - e.deadAt > CORPSE_TIME)) {
        w.ents = ents.filter((e) => e.kind !== 'minion' || e.alive || w.t - e.deadAt <= CORPSE_TIME);
        w._ix = null;
      }
    }
  }

  function cloneWorld(w, withoutChamps) {
    const c = structuredClone(w);
    c.events = [];
    if (withoutChamps) c.ents = c.ents.filter((e) => e.kind !== 'champ');
    return c;
  }

  // ---------- reading the wave ----------

  const freezeZones = (w) => {
    const edge = TURRET.range + MINION.melee.r + FREEZE_GAP;
    const a = turretX(w, ALLY);
    const e = turretX(w, ENEMY);
    return { ally: [a + edge, a + edge + FREEZE_DEPTH], enemy: [e - edge - FREEZE_DEPTH, e - edge] };
  };

  function groups(list, gap) {
    const out = [];
    let cur = null;
    for (const m of list) {
      if (!cur || m.x - cur.x1 > gap) {
        cur = { x0: m.x, x1: m.x, ms: [] };
        out.push(cur);
      }
      cur.x1 = m.x;
      cur.ms.push(m);
    }
    return out;
  }

  function tally(g) {
    const c = { melee: 0, caster: 0, siege: 0, total: 0, hp: 0, dps: 0, x0: g ? g.x0 : 0, x1: g ? g.x1 : 0 };
    if (!g) return c;
    for (const m of g.ms) {
      c[m.type]++;
      c.total++;
      c.hp += m.hp;
      c.dps += m.ad * m.as;
    }
    return c;
  }

  // Snapshot of the wave: front groups of each side, contact point, counts.
  function analyze(w) {
    const mins = w.ents.filter((e) => e.kind === 'minion' && e.alive).sort((a, b) => a.x - b.x);
    const A = mins.filter((m) => m.team === ALLY);
    const E = mins.filter((m) => m.team === ENEMY);
    const ag = groups(A, 900);
    const eg = groups(E, 900);
    const af = ag.length ? ag[ag.length - 1] : null;
    const ef = eg.length ? eg[0] : null;
    const allyFront = af ? af.x1 : null;
    const enemyFront = ef ? ef.x0 : null;
    const engaged = !!(af && ef && enemyFront - allyFront < 1300);
    const ally = tally(af);
    const enemy = tally(ef);
    const at = w.ents.find((e) => e.kind === 'turret' && e.team === ALLY);
    const et = w.ents.find((e) => e.kind === 'turret' && e.team === ENEMY);
    const inAllyTurret = at.alive ? E.filter((m) => dist(at, m) <= at.range + m.r).length : 0;
    const inEnemyTurret = et.alive ? A.filter((m) => dist(et, m) <= et.range + m.r).length : 0;
    let waveX = null;
    if (engaged) waveX = (allyFront + enemyFront) / 2;
    else if (inEnemyTurret) waveX = allyFront;
    else if (inAllyTurret) waveX = enemyFront;
    const pa = ally.hp * ally.dps;
    const pe = enemy.hp * enemy.dps;
    return {
      engaged, waveX, allyFront, enemyFront, ally, enemy,
      allyGroups: ag.map(tally), enemyGroups: eg.map(tally),
      inAllyTurret, inEnemyTurret,
      adv: enemy.total - ally.total,
      // Fighting strength ratio, enemy over yours (health × damage per second).
      ratio: pa > 0 ? pe / pa : pe > 0 ? Infinity : 1,
    };
  }

  // Run the lane forward without champions ("if you only last hit": last hits
  // take minions that were dying anyway), sampling the wave once a second.
  // A generator, so the page can spread the work over several frames:
  // each next() runs up to `chunk` ticks; the final value is the result.
  function* forecastSteps(w, horizon, dt, chunk) {
    horizon = horizon || 30;
    dt = dt || 1 / 20;
    chunk = chunk || Infinity;
    const f = cloneWorld(w, true);
    const out = { samples: [], allyTurretKills: 0, enemyTurretKills: 0, horizon, from: w.t };
    let nextSample = 0;
    const steps = Math.round(horizon / dt);
    for (let i = 0; i <= steps; i++) {
      const t = i * dt;
      if (t >= nextSample - 1e-9) {
        const a = analyze(f);
        out.samples.push({ t, waveX: a.waveX, engaged: a.engaged, allyFront: a.allyFront, enemyFront: a.enemyFront, inAllyTurret: a.inAllyTurret, inEnemyTurret: a.inEnemyTurret });
        nextSample += 1;
      }
      if (i === steps) break;
      step(f, dt);
      for (const ev of f.events) {
        if (ev.e !== 'die' || ev.by !== 'turret') continue;
        if (ev.team === ENEMY) out.allyTurretKills++;
        else out.enemyTurretKills++;
      }
      f.events.length = 0;
      if ((i + 1) % chunk === 0) yield null;
    }
    const first = (fn) => {
      const x = out.samples.find(fn);
      return x ? x.t : null;
    };
    out.crashAllyAt = first((x) => x.inAllyTurret >= 2);
    out.crashEnemyAt = first((x) => x.inEnemyTurret >= 2);
    const m = out.samples.find((x) => x.engaged);
    out.meetAt = m ? m.t : null;
    out.meetX = m ? m.waveX : null;
    const known = out.samples.filter((x) => x.waveX !== null);
    out.endX = known.length ? known[known.length - 1].waveX : null;
    return out;
  }

  function forecast(w, horizon, dt) {
    const it = forecastSteps(w, horizon, dt);
    let r = it.next();
    while (!r.done) r = it.next();
    return r.value;
  }

  // Freeze band: the enemy wave should be stronger than yours, but not by so
  // much that it runs over your wave. 1.2–2.8 is about one to four extra casters.
  const FREEZE_BAND = [1.2, 2.8];

  // One verdict for the wave indicator, from where the wave is and who is winning.
  // key: freeze | freezable | toobig | pushAlly | crashAlly | pushEnemy | slowpush | crashEnemy | theirspot | even | apart | none
  function classify(w, a) {
    const z = freezeZones(w);
    const aT = turretX(w, ALLY);
    const eT = turretX(w, ENEMY);
    const rel = (x) => (x - aT) / (eT - aT); // 0 at your turret, 1 at theirs
    const near = (x, zz, pad) => x !== null && x >= zz[0] - pad && x <= zz[1] + pad;
    const r = a.ratio;
    const v = (key, label, detail) => ({ key, label, detail, ratio: r, pos: a.waveX === null ? null : rel(a.waveX) });

    if (!a.ally.total && !a.enemy.total) return v('none', 'No minions', 'Waiting for the next wave.');
    if (a.inAllyTurret >= 2 || (a.inAllyTurret >= 1 && !a.engaged))
      return v('crashAlly', 'Crashing into your turret', 'Last hit under the turret. Once it clears this wave, the next waves meet farther out: it bounces back.');
    if (a.inEnemyTurret >= 2 || (a.inEnemyTurret >= 1 && !a.engaged))
      return v('crashEnemy', 'Crashing into their turret', 'Their turret will clear your wave, and the next waves will meet closer to you: it bounces back.');
    if (!a.engaged) {
      if (!a.ally.total) return v('apart', 'Enemy wave only', 'Your next wave is not out yet, so theirs walks toward your turret.');
      if (!a.enemy.total) return v('apart', 'Your wave only', 'Their next wave is not out yet, so yours walks toward their turret.');
      return v('apart', 'Waves apart', 'The waves have not met yet.');
    }

    const p = rel(a.waveX);
    if (r >= FREEZE_BAND[0]) {
      if (p <= 0.5) {
        if (r > FREEZE_BAND[1])
          return v('toobig', 'Too big to freeze', 'The enemy wave is far stronger and will run into your turret. Kill a few enemy minions (casters first) to keep it outside.');
        if (near(a.waveX, z.ally, 250))
          return v('freeze', 'Freezing', 'The enemy wave is a little stronger and meets yours just outside your turret. Only last hit to keep it here.');
        return v('freezable', 'Freezable', 'The enemy wave is a little stronger, so the wave is coming to you. Only last hit and it will settle at your freeze spot.');
      }
      return v('pushAlly', 'Pushing to you', 'The enemy wave is stronger and moving toward your turret. Once it reaches your side you can freeze it.');
    }
    if (r <= 1 / FREEZE_BAND[0]) {
      if (p >= 0.5 && r >= 1 / FREEZE_BAND[1] && near(a.waveX, z.enemy, 250))
        return v('theirspot', 'At their freeze spot', 'Your wave is a little stronger and stuck just outside their turret, where the enemy can freeze it. Push it in to break it.');
      if (r >= 1 / FREEZE_BAND[1])
        return v('slowpush', 'Slow push', 'Your wave is a little stronger. If you only last hit it stacks up as it moves toward their turret.');
      return v('pushEnemy', 'Fast push', 'Your wave is much stronger and will reach their turret soon.');
    }
    return v('even', 'Even', 'The waves are trading evenly. Kill enemy casters to start a push, or let them build to set up a freeze.');
  }

  // ---------- scenarios ----------

  // Each scenario places its opening waves; later waves follow the config.
  // front: [allyFrontX, enemyFrontX] measured from your turret (a) or theirs (e).
  const SCENARIOS = {
    lane: {
      name: 'Free lane',
      goal: 'Even waves meet in the middle. Last hit every enemy minion and watch how the wave moves.',
      setup(w, a, e, mid) {
        placeGroup(w, ALLY, { melee: 3, caster: 3 }, mid - 1100);
        placeGroup(w, ENEMY, { melee: 3, caster: 3 }, mid + 1100);
        return { champ: [mid - 1500, 230], nextWave: 4, waveNo: 1 };
      },
    },
    turret: {
      name: 'Under your turret',
      goal: 'The enemy wave crashes into your turret. Melee: two turret shots, then your hit. Caster: hit, turret shot, hit. Cannon: the turret does most of it.',
      setup(w, a) {
        placeGroup(w, ENEMY, { melee: 3, caster: 3, siege: 1 }, a + 1000);
        return { champ: [a - 120, 200], nextWave: 6, waveNo: 3 };
      },
    },
    freeze: {
      name: 'Hold a freeze',
      goal: 'The enemy wave is two casters bigger and meets yours just outside your turret. Keep it there: only last hit, and if it starts walking into turret range, kill a caster or stand in front to tank it.',
      setup(w, a) {
        const z = freezeZones(w).ally;
        const c = (z[0] + z[1]) / 2;
        placeGroup(w, ALLY, { melee: 3, caster: 3 }, c - 120);
        placeGroup(w, ENEMY, { melee: 3, caster: 5 }, c + 120);
        return { champ: [a + 450, -230], nextWave: 4, waveNo: 4 };
      },
    },
    slowpush: {
      name: 'Slow push',
      goal: 'Kill the enemy casters first so your wave wins the trade, then only last hit while it stacks over two waves. Crash the big wave into their turret.',
      setup(w, a, e, mid) {
        placeGroup(w, ALLY, { melee: 3, caster: 3 }, mid - 900);
        placeGroup(w, ENEMY, { melee: 3, caster: 3 }, mid + 900);
        return { champ: [mid - 1250, 230], nextWave: 4, waveNo: 1 };
      },
    },
    crash: {
      name: 'Crash and bounce',
      goal: 'Your big wave is heading for their turret. Help it crash; then watch the turret clear it and the wave bounce back to your side.',
      setup(w, a, e) {
        placeGroup(w, ALLY, { melee: 6, caster: 6, siege: 1 }, e - 2300);
        placeGroup(w, ENEMY, { melee: 1, caster: 2 }, e - 1300);
        return { champ: [e - 3000, 230], nextWave: 12, waveNo: 3 };
      },
    },
    enemyfreeze: {
      name: 'Break their freeze',
      goal: 'The wave is stuck in front of their turret, far from yours. Kill enemy minions fast so your wave crashes into their turret and resets.',
      setup(w, a, e) {
        const z = freezeZones(w).enemy;
        const c = (z[0] + z[1]) / 2;
        placeGroup(w, ALLY, { melee: 3, caster: 6 }, c - 120);
        placeGroup(w, ENEMY, { melee: 3, caster: 3 }, c + 120);
        return { champ: [c - 900, 230], nextWave: 4, waveNo: 4 };
      },
    },
  };

  // Build a fresh world for a scenario.
  function newGame(cfg, scenarioId) {
    const w = createWorld(cfg);
    const sc = SCENARIOS[scenarioId] || SCENARIOS.lane;
    const a = turretX(w, ALLY);
    const e = turretX(w, ENEMY);
    const r = sc.setup(w, a, e, (a + e) / 2);
    const p = player(w);
    p.x = r.champ[0];
    p.y = r.champ[1];
    w.waveNo = r.waveNo;
    w.nextWaveAt = r.nextWave;
    w.scenario = SCENARIOS[scenarioId] ? scenarioId : 'lane';
    return w;
  }

  return {
    ALLY, ENEMY, MINION, TURRET, LANES, CHAMPS, ABILITY, SCENARIOS, XP_RANGE, ACQ, LANE_HALF, FIELD_HALF,
    defaultConfig, createWorld, newGame, step, command, castAbility, addMinions, clearMinions,
    applyChampStats, cloneWorld, analyze, forecast, forecastSteps, classify, freezeZones, inRange, prio,
    get, player, turretX, spawnX, laneOf, dist, FREEZE_BAND,
  };
});
