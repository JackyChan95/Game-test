'use strict';
/* Hollow Acre: shared helpers. No DOM access. */

const TILE = 16;
// Facing directions: 0 down, 1 left, 2 right, 3 up.
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

/** Seeded RNG (mulberry32) for world generation. */
function makeRng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
    /** pairs: [[value, weight], ...] */
    weighted(pairs) {
      let total = 0;
      for (const p of pairs) total += p[1];
      let x = next() * total;
      for (const p of pairs) { x -= p[1]; if (x < 0) return p[0]; }
      return pairs[pairs.length - 1][0];
    },
  };
  return r;
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Deterministic hash of integer coordinates to [0, 1). */
function hash2(x, y, salt) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((salt | 0) + 1, 1103515245);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Minutes since midnight (may run past 24:00) to "6:40am". */
function fmtTime(min) {
  const m = Math.floor(min / 10) * 10;
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const ap = h < 12 ? 'am' : 'pm';
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return hh + ':' + String(mm).padStart(2, '0') + ap;
}

function fmtGold(n) { return Math.floor(n).toLocaleString('en-US') + 'g'; }

/** Tiny event bus: the rules emit, the presentation (render, ui, audio) listens. */
const Bus = {
  h: {},
  on(type, fn) { (this.h[type] = this.h[type] || []).push(fn); },
  emit(type, a, b) { const l = this.h[type]; if (l) for (const fn of l) fn(a, b); },
};
const emit = (type, a, b) => Bus.emit(type, a, b);

/** localStorage that never throws (the page may run where storage is blocked). */
const Store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
};
