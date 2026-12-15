// Run with: node --test lane-trainer/test
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sim.js');

const DT = 1 / 60;

// A world with no waves and only the given minions, plus the player (kept out of
// the way unless a test moves them).
function bare(opts = {}) {
  const cfg = S.defaultConfig();
  cfg.waves = false;
  Object.assign(cfg, opts.cfg || {});
  const w = S.createWorld(cfg);
  const p = S.player(w);
  p.x = 100;
  p.y = 800;
  return { w, p };
}

function minion(w, team, type, x, y = 0) {
  S.addMinions(w, team, type, 1);
  const m = w.ents.filter((e) => e.kind === 'minion').pop();
  m.x = x;
  m.y = y;
  m.slotY = y;
  return m;
}

function run(w, secs, until) {
  for (let i = 0; i < secs / DT; i++) {
    S.step(w, DT);
    if (until && until()) return true;
  }
  return false;
}

// Count turret shots that land on m until it dies.
function turretShotsToKill(type) {
  const { w } = bare();
  const aT = S.turretX(w, S.ALLY);
  const m = minion(w, S.ENEMY, type, aT + 400);
  m.ms = 0; // stand still inside range
  let hits = 0;
  let last = m.hp;
  run(w, 30, () => {
    if (m.hp < last) {
      hits++;
      last = m.hp;
    }
    return !m.alive;
  });
  return { hits, m };
}

test('outer turret: melee takes 3 shots, caster 2, cannon 8', () => {
  assert.equal(turretShotsToKill('melee').hits, 3);
  assert.equal(turretShotsToKill('caster').hits, 2);
  assert.equal(turretShotsToKill('siege').hits, 8);
});

test('under-turret rules of thumb hold with 60 attack damage', () => {
  const mel = S.MINION.melee.hp;
  const cas = S.MINION.caster.hp;
  const shot = (type, hp) => hp - S.MINION[type].turretPct * S.MINION[type].hp;
  // Melee: two turret shots, then one hit.
  assert.ok(shot('melee', shot('melee', mel)) <= 60);
  // Caster: one shot leaves too much for a hit ...
  assert.ok(shot('caster', cas) > 60);
  // ... so hit first, let the turret shoot, then hit again.
  assert.ok(shot('caster', cas - 60) <= 60);
});

test('a last hit gives CS and gold', () => {
  const { w, p } = bare();
  const m = minion(w, S.ENEMY, 'caster', 10000);
  m.ms = 0;
  m.hp = 40;
  p.x = 9500;
  p.y = 0;
  S.command(w, p, { type: 'attack', id: m.id });
  run(w, 2, () => !m.alive);
  assert.equal(m.alive, false);
  assert.equal(w.stats.cs, 1);
  assert.equal(w.stats.gold, S.MINION.caster.gold);
  assert.equal(w.stats.missed, 0);
});

test('a hit that lands after something else killed the minion is late and missed', () => {
  const { w, p } = bare();
  const m = minion(w, S.ENEMY, 'caster', 10000);
  m.ms = 0;
  m.hp = 40;
  p.x = 9450;
  p.y = 0;
  S.command(w, p, { type: 'attack', id: m.id });
  // Wait until the player's arrow is in the air, then kill the minion another way.
  run(w, 2, () => w.projs.some((q) => q.src.player));
  assert.ok(w.projs.some((q) => q.src.player), 'arrow should be in flight');
  m.hp = 0;
  m.alive = false;
  m.deadAt = w.t;
  m.killer = { kind: 'minion', team: S.ALLY, player: false };
  run(w, 1);
  assert.equal(w.stats.late, 1);
  assert.equal(w.stats.cs, 0);
});

test('damaging a minion that something else then kills counts as early and missed', () => {
  const { w, p } = bare();
  const target = minion(w, S.ENEMY, 'caster', 10000);
  target.ms = 0;
  p.x = 9500;
  p.y = 0;
  S.command(w, p, { type: 'attack', id: target.id });
  run(w, 3, () => target.hp < S.MINION.caster.hp);
  S.command(w, p, { type: 'move', x: 9400, y: 0 });
  // An allied caster finishes it.
  const ally = minion(w, S.ALLY, 'caster', 9600, 200);
  ally.ms = 0;
  run(w, 30, () => !target.alive);
  assert.equal(target.alive, false);
  assert.equal(w.stats.cs, 0);
  assert.equal(w.stats.missed, 1);
  assert.equal(w.stats.early, 1);
});

test('moving during the windup cancels the attack and refunds it', () => {
  const { w, p } = bare();
  const m = minion(w, S.ENEMY, 'melee', 10000);
  m.ms = 0;
  p.x = 9500;
  p.y = 0;
  S.command(w, p, { type: 'attack', id: m.id });
  run(w, 1, () => p.wind > 0);
  assert.ok(p.wind > 0);
  S.command(w, p, { type: 'move', x: 9300, y: 0 });
  assert.equal(p.wind, 0);
  assert.equal(p.cd, 0);
  run(w, 0.5);
  assert.equal(m.hp, m.maxHp);
  assert.equal(w.stats.attacks, 0);
});

test('hitting an idle enemy minion draws its aggro', () => {
  const { w, p } = bare();
  const m = minion(w, S.ENEMY, 'melee', 10000);
  p.x = 9500;
  p.y = 0;
  S.command(w, p, { type: 'attack', id: m.id });
  run(w, 2, () => m.target === p.id);
  assert.equal(m.target, p.id);
});

test('minions fighting minions ignore a champion last hitting', () => {
  const { w, p } = bare();
  const a = minion(w, S.ALLY, 'melee', 9900);
  const e = minion(w, S.ENEMY, 'melee', 10100);
  const e2 = minion(w, S.ENEMY, 'caster', 10500);
  run(w, 2);
  assert.equal(e.target, a.id);
  p.x = 9700;
  p.y = 300;
  S.command(w, p, { type: 'attack', id: e2.id });
  run(w, 3);
  assert.equal(e.target, a.id);
});

test('even waves meet in the middle', () => {
  const w = S.newGame(S.defaultConfig(), 'lane');
  const mid = (S.turretX(w, S.ALLY) + S.turretX(w, S.ENEMY)) / 2;
  run(w, 10);
  const a = S.analyze(w);
  assert.ok(a.engaged);
  assert.ok(Math.abs(a.waveX - mid) < 300, `wave at ${a.waveX}, middle ${mid}`);
});

test('the simulation is deterministic, and a clone replays it exactly', () => {
  const w = S.newGame(S.defaultConfig(), 'freeze');
  run(w, 5);
  const c = S.cloneWorld(w);
  run(w, 20);
  run(c, 20);
  const strip = (x) => JSON.stringify({ ents: x.ents, projs: x.projs, stats: x.stats, t: x.t });
  assert.equal(strip(c), strip(w));
});

test('scenarios start in the wave state they teach', () => {
  const verdict = (id, secs = 3) => {
    const w = S.newGame(S.defaultConfig(), id);
    run(w, secs);
    return S.classify(w, S.analyze(w)).key;
  };
  assert.equal(verdict('lane'), 'even');
  assert.equal(verdict('turret'), 'crashAlly');
  assert.equal(verdict('freeze'), 'freeze');
  assert.equal(verdict('crash'), 'pushEnemy');
  assert.equal(verdict('enemyfreeze'), 'theirspot');
});

test('an enemy wave much stronger than yours on your side is too big to freeze', () => {
  const w = S.newGame(S.defaultConfig(), 'freeze');
  S.addMinions(w, S.ENEMY, 'caster', 4);
  const a = S.analyze(w);
  assert.ok(a.ratio > S.FREEZE_BAND[1]);
  assert.equal(S.classify(w, a).key, 'toobig');
});

test('the forecast sees the turret scenario crash and the crash scenario reach their turret', () => {
  const t = S.forecast(S.newGame(S.defaultConfig(), 'turret'), 20);
  assert.ok(t.crashAllyAt !== null && t.crashAllyAt <= 3);
  assert.ok(t.allyTurretKills >= 3);
  const c = S.forecast(S.newGame(S.defaultConfig(), 'crash'), 30);
  assert.ok(c.crashEnemyAt !== null && c.crashEnemyAt < 20);
});

test('the forecast leaves the live world untouched', () => {
  const w = S.newGame(S.defaultConfig(), 'lane');
  run(w, 4);
  const before = JSON.stringify(w);
  S.forecast(w, 30);
  assert.equal(JSON.stringify(w), before);
});

test('the area ability hurts enemy minions in its circle and counts kills as CS', () => {
  const { w, p } = bare();
  const near = minion(w, S.ENEMY, 'caster', 10000);
  const far = minion(w, S.ENEMY, 'caster', 11000);
  near.ms = far.ms = 0;
  near.hp = 50;
  p.x = 9600;
  p.y = 0;
  assert.ok(S.castAbility(w, p, 10000, 0));
  run(w, 0.5);
  assert.equal(near.alive, false);
  assert.equal(far.hp, far.maxHp);
  assert.equal(w.stats.cs, 1);
  assert.equal(S.castAbility(w, p, 10000, 0), false, 'on cooldown');
});

test('waves spawn on schedule with a cannon every third wave', () => {
  const cfg = S.defaultConfig();
  const w = S.createWorld(cfg);
  w.nextWaveAt = 1;
  run(w, 1 + 30 * 2 + 0.5);
  assert.equal(w.waveNo, 3);
  const sieges = w.ents.filter((e) => e.kind === 'minion' && e.type === 'siege');
  assert.equal(sieges.length, 2);
});
