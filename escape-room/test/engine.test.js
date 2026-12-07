// Run with: node --test escape-room/test/*.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');

const click = (target, item) => ({ type: 'click', target, item });
const has = (s, id) => s.inv.includes(id);

function run(s, actions) {
  const log = [];
  for (const a of actions) {
    const r = E.act(s, a);
    log.push(r);
    s = r.state;
  }
  return { s, log };
}

// The intended route, written out by hand.
const WALKTHROUGH = [
  click('note'),
  click('pincushion'),
  click('model'),
  { type: 'rotate', dir: 1 }, { type: 'rotate', dir: 1 }, // back of the model faces you
  click('m.shutters'),
  click('m.book'),
  click('m.mailslot', 'tinyBook'),
  click('doormat'),
  { type: 'inspect', item: 'book' },
  click('toychest'),
  click('tc.fish'),
  click('m.mailslot', 'tinyFish'),
  click('basket'),
  { type: 'rotate', dir: 1 }, // left side
  click('m.porthole'),
  click('m.porthole', 'needle'),
  click('gap'),
  { type: 'rotate', dir: 1 }, // front again
  click('window'),
  ...[3, 8, 1, 6].flatMap((n, i) => Array.from({ length: n }, () => ({ type: 'dial', index: i, delta: 1 }))),
  click('wardrobe'),
  click('teacup', 'thimble'),
  click('m.chimney', 'teaThimble'),
  { type: 'combine', a: 'magnet', b: 'thread' },
  click('fireplace', 'ironKey'),
  click('m.chimney', 'fishingLine'),
  click('m.padlock', 'tinyKey'),
  click('shopdoor'),
];

test('the walkthrough escapes', () => {
  const { s, log } = run(E.newState(), WALKTHROUGH);
  assert.equal(s.escaped, true);
  log.forEach((r, i) => {
    const a = WALKTHROUGH[i];
    // Turning a dial only ticks; the last turn, which opens the wardrobe, speaks.
    if (a.type !== 'dial' || r.state.wardrobeOpen) assert.ok(r.msg.length > 0, 'step ' + i + ' says something');
  });
  assert.equal(log.find((r) => r.state.wardrobeOpen).close, true, 'solving the dials closes the close-up');
});

test('the room changes when the model does', () => {
  let { s } = run(E.newState(), [click('m.shutters')]);
  assert.equal(s.shutters, false, 'the shutters are on the back, not the front');
  ({ s } = run(s, [{ type: 'rotate', dir: -1 }, { type: 'rotate', dir: -1 }, click('m.shutters')]));
  assert.equal(s.orientation, 2);
  assert.equal(s.shutters, true);
});

test('the fire must be out before the key can go on the grate', () => {
  let s = E.newState();
  s.inv.push('ironKey', 'teaThimble');
  let r = E.act(s, click('fireplace', 'ironKey'));
  assert.equal(r.state.grate, null);
  assert.ok(has(r.state, 'ironKey'));
  r = E.act(r.state, click('m.chimney', 'teaThimble'));
  assert.equal(r.state.fireOut, true);
  assert.ok(has(r.state, 'thimble'), 'the thimble comes back empty');
  assert.deepEqual(r.fx, ['pour', 'flood', 'fog']);
  r = E.act(r.state, click('fireplace', 'ironKey'));
  assert.equal(r.state.grate, 'ironKey');
});

test('fishing finds nothing until the key is in the fireplace', () => {
  let s = E.newState();
  s.fireOut = true;
  s.inv.push('fishingLine');
  let r = E.act(s, click('m.chimney', 'fishingLine'));
  assert.ok(!has(r.state, 'tinyKey'));
  s = r.state; s.grate = 'ironKey';
  r = E.act(s, click('m.chimney', 'fishingLine'));
  assert.ok(has(r.state, 'tinyKey'));
  assert.equal(r.state.grate, null);
});

test('a tiny key posted through the slot grows back into the iron key', () => {
  const s = E.newState();
  s.orientation = 2;
  s.inv.push('tinyKey');
  const r = E.act(s, click('m.mailslot', 'tinyKey'));
  assert.deepEqual(r.state.doormat, ['ironKey']);
  const r2 = E.act(r.state, click('doormat'));
  assert.ok(has(r2.state, 'ironKey'));
});

test('the full-size key does not open the tiny padlock, nor the giant one', () => {
  const s = E.newState();
  s.inv.push('ironKey');
  assert.equal(E.act(s, click('m.padlock', 'ironKey')).state.padlockOpen, false);
  assert.equal(E.act(s, click('padlock', 'ironKey')).state.padlockOpen, false);
  assert.equal(E.act(s, click('shopdoor')).state.escaped, false);
});

test('items you do not hold are ignored', () => {
  const s = E.newState();
  const r = E.act(s, click('m.chimney', 'teaThimble'));
  assert.equal(r.state.fireOut, false);
});

test('every hotspot answers, with and without every item', () => {
  const s = E.newState();
  s.inv = Object.keys(E.ITEMS);
  for (const t of Object.keys(E.NAMES)) {
    for (const item of [null, ...s.inv]) {
      for (const o of [0, 1, 2, 3]) {
        const st = E.clone(s); st.orientation = o;
        const r = E.act(st, click(t, item));
        assert.ok(typeof r.msg === 'string' && r.msg.length > 0, `${t} with ${item} at ${o}`);
      }
    }
  }
});

test('hints always have something to say and escalate', () => {
  let s = E.newState();
  const first = E.act(s, { type: 'hint' });
  assert.match(first.msg, /note/);
  assert.equal(first.state.hintsUsed, 1);
  s = run(s, [click('note')]).s;
  const h1 = E.act(s, { type: 'hint' });
  const h2 = E.act(h1.state, { type: 'hint' });
  const h3 = E.act(h2.state, { type: 'hint' });
  const h4 = E.act(h3.state, { type: 'hint' });
  assert.notEqual(h1.msg, h2.msg);
  assert.notEqual(h2.msg, h3.msg);
  assert.equal(h3.msg, h4.msg, 'the last hint repeats');
  assert.equal(h4.state.hintsUsed, 3, 'a repeated hint is not counted twice');
  // Walking the whole game, a goal is always on offer.
  let st = E.newState();
  for (const a of WALKTHROUGH) {
    if (!st.escaped) assert.ok(E.currentGoal(st), 'a goal exists before escaping');
    st = E.act(st, a).state;
  }
  assert.equal(E.currentGoal(st), null);
});

// ----------------------------------------------------------------------
// No soft-locks: from any state a player can reach, the game can still be
// won. We wander randomly, then hand over to an adaptive solver.

function nextAction(s) {
  const side = (o, target, item) => (s.orientation !== o ? { type: 'rotate', dir: 1 } : click(target, item));
  if (s.noteOnBench) return click('note');
  if (s.needleInCushion) return click('pincushion');
  if (!s.shutters) return side(2, 'm.shutters');
  if (s.roofBook) return click('m.book');
  if (has(s, 'tinyBook')) return side(2, 'm.mailslot', 'tinyBook');
  if (s.doormat.length) return click('doormat');
  if (has(s, 'book') && !s.bookRead) return { type: 'inspect', item: 'book' };
  if (s.cat === 'basket') return s.fishInChest ? click('tc.fish') : side(2, 'm.mailslot', 'tinyFish');
  if (s.thimbleInBasket) return click('basket');
  if (!s.porthole) return side(3, 'm.porthole');
  if (!s.wardrobeSlid) return side(3, 'm.porthole', 'needle');
  if (s.magnetOnFloor) return click('gap');
  if (!s.wardrobeOpen) {
    const i = s.dials.findIndex((d, j) => d !== E.CODE[j]);
    return { type: 'dial', index: i, delta: 1 };
  }
  if (s.keyInCoat) return click('wardrobe');
  if (!s.fireOut) return has(s, 'thimble') ? click('teacup', 'thimble') : click('m.chimney', 'teaThimble');
  if (has(s, 'magnet') && has(s, 'thread')) return { type: 'combine', a: 'magnet', b: 'thread' };
  if (!s.padlockOpen) {
    if (has(s, 'tinyKey')) return side(0, 'm.padlock', 'tinyKey');
    if (has(s, 'ironKey')) return click('fireplace', 'ironKey');
    if (s.grate === 'ironKey') return click('m.chimney', 'fishingLine');
  }
  return click('shopdoor');
}

function solve(s) {
  for (let i = 0; i < 400 && !s.escaped; i++) s = E.act(s, nextAction(s)).state;
  return s;
}

function randomAction(s, rnd) {
  const targets = Object.keys(E.NAMES);
  const roll = rnd();
  if (roll < 0.08) return { type: 'rotate', dir: rnd() < 0.5 ? -1 : 1 };
  if (roll < 0.14) return { type: 'dial', index: Math.floor(rnd() * 4), delta: rnd() < 0.5 ? -1 : 1 };
  if (roll < 0.2 && s.inv.length > 1) {
    return { type: 'combine', a: s.inv[Math.floor(rnd() * s.inv.length)], b: s.inv[Math.floor(rnd() * s.inv.length)] };
  }
  if (roll < 0.25 && s.inv.length) return { type: 'inspect', item: s.inv[Math.floor(rnd() * s.inv.length)] };
  // Half the time, take the solver's step so walks reach late-game states.
  if (roll < 0.6) return nextAction(s);
  const item = rnd() < 0.5 && s.inv.length ? s.inv[Math.floor(rnd() * s.inv.length)] : undefined;
  return click(targets[Math.floor(rnd() * targets.length)], item);
}

function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('no soft-locks across 3000 random playthroughs', () => {
  const rnd = mulberry(1887);
  let escapedDuringWalk = 0;
  for (let n = 0; n < 3000; n++) {
    let s = E.newState();
    const steps = Math.floor(rnd() * 140);
    for (let i = 0; i < steps && !s.escaped; i++) {
      const r = E.act(s, randomAction(s, rnd));
      assert.ok(typeof r.msg === 'string');
      s = r.state;
    }
    if (s.escaped) { escapedDuringWalk++; continue; }
    const end = solve(s);
    assert.equal(end.escaped, true, 'stuck in state ' + JSON.stringify(s));
  }
  assert.ok(escapedDuringWalk > 0, 'some random walks reach the end by themselves');
});
