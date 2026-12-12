'use strict';
/* Hollow Acre: every sprite is pixel art drawn in code on first use, then cached. */

const Art = (() => {
  const cache = {};
  const urls = {};

  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function hex(r, g, b) {
    const f = (v) => clamp(Math.round(v), 0, 255);
    return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  }
  /** f > 0 lightens toward white, f < 0 darkens toward black. */
  function shade(h, f) {
    const [r, g, b] = rgb(h); const t = f < 0 ? 0 : 255; const k = Math.abs(f);
    return hex(r + (t - r) * k, g + (t - g) * k, b + (t - b) * k);
  }
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }

  /** Pixel painter around a 2D context. */
  function P(c) {
    const x = c.getContext('2d');
    const o = {
      c, x,
      r(px, py, w, h, col) { x.fillStyle = col; x.fillRect(px, py, w, h); return o; },
      p(px, py, col) { x.fillStyle = col; x.fillRect(px, py, 1, 1); return o; },
      e(cx, cy, rx, ry, col) {
        x.fillStyle = col;
        const y0 = Math.ceil(cy - ry - 0.5), y1 = Math.floor(cy + ry - 0.5);
        for (let yy = y0; yy <= y1; yy++) {
          const dy = (yy + 0.5 - cy) / ry;
          if (dy * dy > 1) continue;
          const hw = rx * Math.sqrt(1 - dy * dy);
          const a = Math.round(cx - hw), b = Math.round(cx + hw);
          if (b > a) x.fillRect(a, yy, b - a, 1);
        }
        return o;
      },
      l(x0, y0, x1, y1, col, th) {
        x.fillStyle = col;
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const w = th || 1;
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx + dy;
        for (;;) {
          x.fillRect(x0, y0, w, w);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * err;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
        return o;
      },
      /** A shaded round form lit from the top left. */
      blob(cx, cy, rx, ry, base, dark, light) {
        o.e(cx + 0.4, cy + 0.8, rx, ry, dark);
        o.e(cx - 0.3, cy - 0.3, Math.max(1, rx - 0.6), Math.max(1, ry - 0.8), base);
        if (light) o.e(cx - rx * 0.32, cy - ry * 0.38, Math.max(1, rx * 0.4), Math.max(0.8, ry * 0.34), light);
        return o;
      },
      cut(cx, cy, rx, ry) { // erase an ellipse
        x.save(); x.globalCompositeOperation = 'destination-out'; o.e(cx, cy, rx, ry, '#000'); x.restore(); return o;
      },
    };
    return o;
  }

  // Pixels are read back through one shared scratch canvas, so the sprite canvases stay fast to draw.
  let scratch = null, sx = null;
  /** Adds a 1px outline in a darkened tone of the neighbouring colour. */
  function outline(c) {
    const w = c.width, h = c.height;
    if (!scratch || scratch.width < w || scratch.height < h) {
      scratch = cv(Math.max(w, 128), Math.max(h, 128));
      sx = scratch.getContext('2d', { willReadFrequently: true });
    }
    sx.clearRect(0, 0, w, h);
    sx.drawImage(c, 0, 0);
    const x = c.getContext('2d');
    const img = sx.getImageData(0, 0, w, h); const d = img.data; const out = new Uint8ClampedArray(d);
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        const i = (yy * w + xx) * 4;
        if (d[i + 3] > 0) continue;
        let j = -1;
        if (xx > 0 && d[i - 1] > 127) j = i - 4;
        else if (xx < w - 1 && d[i + 7] > 127) j = i + 4;
        else if (yy > 0 && d[i - w * 4 + 3] > 127) j = i - w * 4;
        else if (yy < h - 1 && d[i + w * 4 + 3] > 127) j = i + w * 4;
        if (j < 0) continue;
        out[i] = d[j] * 0.28 + 24; out[i + 1] = d[j + 1] * 0.24 + 15; out[i + 2] = d[j + 2] * 0.26 + 20; out[i + 3] = 255;
      }
    }
    img.data.set(out); x.putImageData(img, 0, 0);
    return c;
  }

  function flip(c) {
    const n = cv(c.width, c.height); const x = n.getContext('2d');
    x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0);
    return n;
  }

  function make(key, w, h, draw, ol) {
    let c = cache[key];
    if (c) return c;
    c = cv(w, h);
    draw(P(c));
    if (ol !== false) outline(c);
    cache[key] = c;
    return c;
  }

  // ------------------------------------------------------------------ palettes
  const GRASS = [
    { base: '#6cbb4c', dark: '#58a33f', light: '#8ad266', tuft: '#4a8f36', fl: ['#ffd1e6', '#fff3a3', '#ffffff'] },
    { base: '#5aa944', dark: '#4a9038', light: '#76c45a', tuft: '#3d7d30', fl: ['#ffe36b', '#ff8a5c', '#ffffff'] },
    { base: '#ad9e49', dark: '#94863b', light: '#c6b85f', tuft: '#7b6d30', fl: ['#e2793a', '#c94a2a'] },
    { base: '#e8eef3', dark: '#cfdae4', light: '#ffffff', tuft: '#9fb4c4', fl: [] },
  ];
  const LEAVES = [
    { base: '#5fae4a', dark: '#3f8a37', light: '#86cc62', extra: ['#ffc4dc', '#ffffff'] },
    { base: '#3f9a3e', dark: '#2c7531', light: '#5fbb52', extra: [] },
    { base: '#e08a2e', dark: '#b55c1f', light: '#f5b04a', extra: ['#c8402a', '#f2d04a'] },
    null,
  ];
  const METAL = [['#948b84', '#6a625c', '#bcb3aa'], ['#d7864a', '#a2562a', '#f4b47e'], ['#d2d8de', '#8f9aa6', '#ffffff'], ['#f2c14e', '#b88218', '#fff0a8']];
  const WOOD = ['#9a6a3a', '#6e4626', '#c08a52'];

  // ------------------------------------------------------------------ ground (drawn straight into a cache)
  function grass(p, ox, oy, tx, ty, si) {
    const g = GRASS[si];
    const patch = hash2(tx >> 2, ty >> 2, 77);
    p.r(ox, oy, 16, 16, patch < 0.33 ? mix(g.base, g.dark, 0.35) : patch > 0.8 ? mix(g.base, g.light, 0.25) : g.base);
    for (let k = 0; k < 9; k++) {
      const px = (hash2(tx, ty, k * 2 + 1) * 16) | 0, py = (hash2(tx, ty, k * 2 + 2) * 16) | 0;
      p.p(ox + px, oy + py, k % 3 ? g.dark : g.light);
    }
    for (let k = 0; k < 2; k++) {
      if (hash2(tx, ty, 40 + k) < 0.55) {
        const px = 2 + ((hash2(tx, ty, 50 + k) * 11) | 0), py = 3 + ((hash2(tx, ty, 60 + k) * 11) | 0);
        p.p(ox + px, oy + py, g.tuft); p.p(ox + px + 2, oy + py, g.tuft); p.p(ox + px + 1, oy + py - 1, g.tuft);
      }
    }
    if (si === 3 && hash2(tx, ty, 95) < 0.18) {
      const px = 3 + ((hash2(tx, ty, 96) * 10) | 0), py = 3 + ((hash2(tx, ty, 97) * 10) | 0);
      p.p(ox + px, oy + py, '#7f9a72'); p.p(ox + px + 1, oy + py - 1, '#7f9a72');
    }
    if (g.fl.length && hash2(tx, ty, 90) < 0.07) {
      const px = 3 + ((hash2(tx, ty, 91) * 10) | 0), py = 3 + ((hash2(tx, ty, 92) * 10) | 0);
      const c = g.fl[(hash2(tx, ty, 93) * g.fl.length) | 0];
      p.p(ox + px, oy + py - 1, c); p.p(ox + px - 1, oy + py, c); p.p(ox + px + 1, oy + py, c); p.p(ox + px, oy + py + 1, c);
      p.p(ox + px, oy + py, '#ffd84a');
    }
  }

  /** n: is the neighbour [up, left, right, down] also path? */
  function dirt(p, ox, oy, tx, ty, si, n) {
    const w = si === 3;
    const base = w ? '#d2cac0' : '#c09b69', dk = w ? '#b8aea4' : '#a7824f', lt = w ? '#ebe5de' : '#d6b483';
    p.r(ox, oy, 16, 16, base);
    for (let k = 0; k < 10; k++) {
      const px = (hash2(tx, ty, k * 3 + 5) * 16) | 0, py = (hash2(tx, ty, k * 3 + 6) * 16) | 0;
      p.p(ox + px, oy + py, k & 1 ? dk : lt);
    }
    if (hash2(tx, ty, 7) < 0.5) {
      const px = 3 + ((hash2(tx, ty, 8) * 9) | 0), py = 3 + ((hash2(tx, ty, 9) * 9) | 0);
      p.r(ox + px, oy + py, 2, 1, lt); p.r(ox + px, oy + py + 1, 2, 1, dk);
    }
    // ragged grass edge where the path meets grass
    const g = GRASS[si];
    for (let k = 0; k < 16; k++) {
      const j = hash2(tx * 16 + k, ty, 31) < 0.5 ? 1 : 2;
      if (!n[0]) p.r(ox + k, oy, 1, j, g.base);
      if (!n[3]) p.r(ox + k, oy + 16 - j, 1, j, g.base);
      if (!n[1]) p.r(ox, oy + k, j, 1, g.base);
      if (!n[2]) p.r(ox + 16 - j, oy + k, j, 1, g.base);
    }
  }

  function soil(p, ox, oy, wet, n, tx, ty) {
    const base = wet ? '#5e3b25' : '#8e5d39', dk = wet ? '#472a1a' : '#744928', lt = wet ? '#71503a' : '#a3714a';
    p.r(ox, oy, 16, 16, base);
    for (const fy of [3, 8, 13]) p.r(ox + 1, oy + fy, 14, 1, dk);
    for (const fy of [4, 9, 14]) for (let k = 0; k < 3; k++) p.p(ox + 2 + ((hash2(tx, ty, fy * 3 + k) * 12) | 0), oy + fy, lt);
    if (!n[0]) p.r(ox, oy, 16, 1, dk);
    if (!n[3]) p.r(ox, oy + 15, 16, 1, lt);
    if (!n[1]) p.r(ox, oy, 1, 16, dk);
    if (!n[2]) p.r(ox + 15, oy, 1, 16, dk);
    if (wet) for (let k = 0; k < 4; k++) p.p(ox + 2 + ((hash2(tx, ty, 70 + k) * 12) | 0), oy + 2 + ((hash2(tx, ty, 80 + k) * 12) | 0), '#86664f');
  }

  function mulchMark(p, ox, oy, tx, ty) {
    for (let k = 0; k < 7; k++) {
      p.p(ox + 2 + ((hash2(tx, ty, 120 + k) * 12) | 0), oy + 2 + ((hash2(tx, ty, 130 + k) * 12) | 0), k & 1 ? '#c9a46a' : '#3f2a1a');
    }
  }

  /** n: is the neighbour [up, left, right, down] also water? */
  function water(p, ox, oy, tx, ty, n, frozen) {
    if (frozen) {
      p.r(ox, oy, 16, 16, '#cfe6f3');
      if (hash2(tx, ty, 3) < 0.5) p.l(ox + 3, oy + 4, ox + 9, oy + 9, '#a8cbe0');
      p.p(ox + 11, oy + 3, '#ffffff'); p.p(ox + 12, oy + 3, '#ffffff');
    } else {
      p.r(ox, oy, 16, 16, '#3d84c6');
      if (n[0] && n[1] && n[2] && n[3]) p.r(ox + 2, oy + 2, 12, 12, '#3676b6');
    }
    const bank = '#6b8f3c';
    if (!n[0]) { p.r(ox, oy, 16, 2, '#2c5f96'); p.r(ox, oy, 16, 1, bank); }
    if (!n[3]) { p.r(ox, oy + 14, 16, 2, '#c9a76e'); p.r(ox, oy + 13, 16, 1, frozen ? '#ffffff' : '#a9daf2'); }
    if (!n[1]) { p.r(ox, oy, 2, 16, '#c9a76e'); p.r(ox + 2, oy, 1, 16, frozen ? '#ffffff' : '#a9daf2'); }
    if (!n[2]) { p.r(ox + 14, oy, 2, 16, '#c9a76e'); p.r(ox + 13, oy, 1, 16, frozen ? '#ffffff' : '#a9daf2'); }
  }

  function caveFloor(p, ox, oy, tx, ty, th) {
    p.r(ox, oy, 16, 16, hash2(tx >> 1, ty >> 1, 5) < 0.4 ? th.floor2 : th.floor);
    for (let k = 0; k < 7; k++) {
      const px = (hash2(tx, ty, k * 2 + 11) * 16) | 0, py = (hash2(tx, ty, k * 2 + 12) * 16) | 0;
      p.p(ox + px, oy + py, k & 1 ? th.dot : th.floor2);
    }
    if (hash2(tx, ty, 19) < 0.3) {
      const px = 2 + ((hash2(tx, ty, 20) * 11) | 0), py = 2 + ((hash2(tx, ty, 21) * 11) | 0);
      p.r(ox + px, oy + py, 2, 1, th.dot); p.r(ox + px, oy + py + 1, 2, 1, th.wall);
    }
  }

  /** n: is the neighbour [up, left, right, down] floor? */
  function caveWall(p, ox, oy, tx, ty, th, n) {
    p.r(ox, oy, 16, 16, th.wall);
    for (let k = 0; k < 5; k++) {
      const px = (hash2(tx, ty, k + 33) * 16) | 0, py = (hash2(tx, ty, k + 43) * 16) | 0;
      p.p(ox + px, oy + py, shade(th.wall, 0.1));
    }
    if (n[3]) {
      p.r(ox, oy + 8, 16, 8, th.face);
      p.r(ox, oy + 7, 16, 1, th.rim);
      for (let k = 0; k < 4; k++) {
        const px = (hash2(tx, ty, k + 53) * 15) | 0;
        p.r(ox + px, oy + 9 + ((hash2(tx, ty, k + 63) * 4) | 0), 1, 3, shade(th.face, -0.25));
      }
      p.r(ox, oy + 15, 16, 1, shade(th.face, -0.35));
    }
    if (n[0]) p.r(ox, oy, 16, 1, th.rim);
    if (n[1]) p.r(ox, oy, 1, n[3] ? 8 : 16, th.rim);
    if (n[2]) p.r(ox + 15, oy, 1, n[3] ? 8 : 16, th.rim);
  }

  // ------------------------------------------------------------------ trees and debris
  function tree(kind, si) {
    return make('tree:' + kind + ':' + si, 32, 40, (p) => {
      if (kind === 1) { // pine
        p.r(14, 29, 4, 9, '#6e4626'); p.r(16, 29, 2, 9, '#553419');
        const base = '#2f7a4a', dk = '#1f5a38', lt = '#4a9a5e';
        const tiers = [[2, 10, 6], [9, 18, 9], [17, 30, 12]];
        for (const [y0, y1, maxW] of tiers) {
          for (let y = y0; y <= y1; y++) {
            const hw = Math.round(1 + (maxW - 1) * (y - y0) / (y1 - y0));
            p.r(16 - hw, y, hw * 2, 1, base);
            p.r(16, y, hw, 1, dk);
            p.p(16 - hw, y, lt);
            if (si === 3 && (y - y0) % 3 === 0) p.r(16 - hw, y, Math.max(1, hw), 1, '#f2f6fa');
          }
        }
        if (si === 3) { p.r(15, 2, 2, 2, '#ffffff'); }
        return;
      }
      // oak
      const trunk = '#7a5030', tD = '#5a3820', tL = '#9a6a40';
      p.r(13, 24, 6, 13, trunk); p.r(17, 24, 2, 13, tD); p.r(13, 24, 1, 13, tL);
      p.r(11, 35, 3, 2, trunk); p.r(18, 35, 3, 2, tD);
      if (si === 3) { // bare winter branches with snow
        p.r(14, 8, 3, 18, trunk); p.r(16, 8, 1, 18, tD);
        const br = [[15, 18, 7, 10], [16, 16, 25, 8], [15, 12, 10, 4], [16, 12, 22, 3], [9, 11, 5, 7], [24, 9, 28, 6], [15, 8, 15, 2]];
        for (const [a, b, c, d] of br) { p.l(a, b, c, d, trunk, 2); p.l(a, b - 1, c, d - 1, '#f2f6fa'); }
        p.r(13, 22, 6, 1, '#f2f6fa');
        return;
      }
      const L = LEAVES[si];
      const blobs = [[16, 16, 13, 9], [8, 19, 7, 6], [24, 19, 7, 6], [16, 8, 9, 7], [10, 11, 6, 5], [22, 11, 6, 5]];
      for (const [cx, cy, rx, ry] of blobs) p.e(cx + 0.5, cy + 1.2, rx, ry, L.dark);
      for (const [cx, cy, rx, ry] of blobs) p.e(cx - 0.3, cy - 0.4, rx - 0.8, ry - 1.1, L.base);
      p.e(11, 8, 4, 3, L.light); p.e(7, 15, 3, 2.5, L.light); p.e(17, 5, 3, 2, L.light);
      // Speckle only inside the canopy (worked out from the blob shapes, not read back from the canvas).
      const inside = (x, y) => blobs.some(([cx, cy, rx, ry]) => {
        const dx = (x + 0.5 - cx + 0.3) / (rx - 0.8), dy = (y + 0.5 - cy + 0.4) / (ry - 1.1);
        return dx * dx + dy * dy <= 1;
      });
      for (let k = 0; k < 26; k++) {
        const x = 4 + ((hash2(k, si, 1) * 24) | 0), y = 3 + ((hash2(k, si, 2) * 21) | 0);
        const col = k % 3 === 0 ? L.light : L.dark;
        if (inside(x, y)) p.p(x, y, col);
      }
      if (L.extra.length) {
        for (let k = 0; k < 12; k++) {
          const x = 5 + ((hash2(k, si, 3) * 22) | 0), y = 4 + ((hash2(k, si, 4) * 18) | 0);
          if (inside(x, y)) p.p(x, y, L.extra[k % L.extra.length]);
        }
      }
    });
  }

  function rock(kind, tone) {
    return make('rock:' + kind + ':' + tone, 16, 16, (p) => {
      const base = tone, dk = shade(tone, -0.3), lt = shade(tone, 0.28);
      if (kind === 'boulder') {
        p.blob(8, 8.5, 7.2, 6.4, base, dk, lt);
        p.l(5, 7, 8, 10, dk); p.l(8, 10, 10, 9, dk); p.p(11, 5, lt);
        return;
      }
      p.blob(8, 10, 6.2, 4.8, base, dk, lt);
      p.p(10, 11, dk); p.p(11, 10, dk);
      const ore = { copper: ['#e07b3a', '#ffb070'], iron: ['#c9c2b6', '#f6f2ea'], gold: ['#f2c14e', '#fff0a0'] }[kind];
      if (ore) {
        for (const [x, y] of [[5, 9], [9, 8], [8, 12], [11, 11]]) { p.r(x, y, 2, 1, ore[0]); p.p(x, y - 1, ore[1]); }
      }
      if (kind === 'gem') {
        for (const [x, y, h] of [[5, 5, 4], [8, 3, 6], [11, 6, 3]]) {
          p.r(x, y, 2, h, '#bff3ff'); p.r(x + 1, y, 1, h, '#5ab8d0'); p.p(x, y, '#ffffff');
        }
      }
      if (kind === 'mimic') { p.p(6, 9, '#ff5a46'); }
    });
  }

  function meteor() {
    return make('meteor', 16, 16, (p) => {
      p.blob(8, 9, 7, 5.6, '#4a3e4a', '#2c242e', '#6a5c6a');
      p.l(4, 8, 8, 11, '#ff7a3a'); p.l(8, 11, 12, 7, '#ff9a4a'); p.p(9, 6, '#ffd0a0');
    });
  }

  function weed(si, v) {
    return make('weed:' + si + ':' + v, 16, 16, (p) => {
      const cols = [['#4f9e3a', '#7fcb5a'], ['#3f8f34', '#6abb4e'], ['#9a8a3a', '#c8b04e'], ['#9aa49a', '#d8e0e6']][si];
      const blades = v ? [[8, 14, 4, 5], [8, 14, 8, 3], [8, 14, 12, 6], [8, 14, 6, 8], [8, 14, 11, 9]] : [[8, 14, 5, 6], [8, 14, 9, 4], [8, 14, 12, 8], [8, 14, 7, 9]];
      blades.forEach(([a, b, c, d], i) => p.l(a, b, c, d, cols[i & 1]));
      if (si < 2 && v) { p.p(8, 3, '#ffffff'); p.p(8, 2, '#ffe36b'); }
    });
  }

  function twig() {
    return make('twig', 16, 16, (p) => {
      p.l(3, 12, 13, 8, '#7a5030', 2); p.l(8, 10, 10, 6, '#7a5030'); p.l(3, 13, 13, 9, '#553419');
      p.e(11, 5, 1.6, 1.2, '#5fae4a');
    });
  }

  function stump() {
    return make('stump', 16, 16, (p) => {
      p.r(3, 8, 10, 6, '#6a4428'); p.r(10, 8, 3, 6, '#4f3019');
      p.e(8, 8, 5.2, 3.2, '#c49a62'); p.e(8, 8, 3.4, 2, '#a87c4c'); p.e(8, 8, 1.6, 1, '#c49a62');
      p.r(2, 13, 2, 1, '#6a4428'); p.r(12, 13, 2, 1, '#4f3019');
    });
  }

  // ------------------------------------------------------------------ crops
  function cropSprite(id, stage, dead) {
    return make('crop:' + id + ':' + stage + (dead ? ':d' : ''), 16, 24, (p) => {
      const c = CROPS[id];
      if (dead) {
        p.l(6, 20, 5, 13, '#8a6a40'); p.l(9, 20, 11, 14, '#7a5a34'); p.l(8, 20, 8, 11, '#9a7a4a');
        p.l(8, 11, 11, 13, '#a08050'); p.l(5, 13, 3, 16, '#a08050');
        return;
      }
      const L = c.l, Ld = shade(c.l, -0.3), Ll = shade(c.l, 0.22);
      const F = c.c, Fd = c.d, Fl = shade(c.c, 0.4);
      if (stage === 0) {
        p.p(6, 19, '#e0c890'); p.p(9, 18, '#e0c890'); p.p(8, 20, '#c8ac72'); p.p(11, 20, '#e0c890');
        return;
      }
      if (stage === 1) {
        if (c.shape === 'mushroom') { p.e(6, 19, 1.5, 1, F); p.e(10, 19, 1.5, 1, F); return; }
        p.r(8, 16, 1, 4, Ld); p.e(6.5, 15.5, 1.6, 1.1, L); p.e(10, 15, 1.6, 1.1, Ll);
        return;
      }
      const s = stage;
      switch (c.shape) {
        case 'root': {
          const up = s === 4 ? 2 : 0;
          if (s === 2) { p.e(6, 16, 1.8, 2.6, L); p.e(10, 16, 1.8, 2.6, Ld); p.e(8, 14, 1.4, 3, Ll); break; }
          p.e(5, 14 - up, 2.4, 4.4, Ld); p.e(11, 14 - up, 2.4, 4.4, Ld); p.e(8, 12 - up, 2.2, 5, L);
          p.e(6.5, 12 - up, 1.4, 3, Ll); p.e(9.6, 13 - up, 1.4, 3, L);
          if (s === 4) { p.e(8.3, 18.6, 4, 2.9, Fd); p.e(7.8, 18.2, 3.4, 2.4, F); p.p(6, 17, Fl); p.p(7, 17, Fl); }
          break;
        }
        case 'stalk': {
          if (s === 2) { p.r(7, 12, 1, 8, L); p.r(9, 13, 1, 7, Ll); break; }
          p.r(5, 9, 1, 11, Ld); p.r(8, 6, 1, 14, L); p.r(10, 8, 1, 12, L); p.r(7, 10, 1, 10, Ll); p.r(11, 11, 1, 9, Ld);
          p.p(4, 8, Ld); p.p(12, 10, Ld);
          if (s === 4) { p.r(6, 15, 6, 5, F); p.r(10, 15, 2, 5, Fd); p.p(7, 15, Fl); }
          break;
        }
        case 'vine': {
          p.r(8, s === 2 ? 9 : 4, 1, s === 2 ? 11 : 16, '#9a6a3a');
          p.e(6, 16, 2.2, 1.6, L); p.e(10.5, 13, 2.2, 1.6, Ld);
          if (s >= 3) { p.e(6, 10, 2.4, 1.8, L); p.e(10.5, 8, 2.4, 1.8, Ll); p.e(5.6, 13, 2, 1.5, Ld); p.e(10.6, 17, 2, 1.5, L); p.p(9, 4, L); p.p(10, 5, L); }
          if (s === 4) {
            if (c.icon === 'grapes') {
              for (const [x, y] of [[5, 12], [7, 12], [6, 14], [10, 10], [12, 10], [11, 12]]) { p.e(x, y, 1.3, 1.3, F); p.p(x - 1, y - 1, Fl); }
              p.p(6, 15, Fd); p.p(11, 13, Fd);
            } else {
              p.r(4, 11, 2, 5, F); p.p(5, 15, Fd); p.p(4, 11, Fl);
              p.r(11, 9, 2, 5, F); p.p(12, 13, Fd); p.p(11, 9, Fl);
              p.r(5, 16, 2, 3, F); p.p(6, 18, Fd);
            }
          }
          break;
        }
        case 'bush': {
          p.r(8, 16, 1, 4, Ld);
          if (s === 2) { p.blob(8, 16, 4, 3.4, L, Ld, Ll); break; }
          p.blob(8, 13.5, 6, 5.4, L, Ld, Ll);
          p.p(5, 15, Ld); p.p(11, 12, Ld); p.p(9, 16, Ld);
          if (s === 4) {
            if (c.icon === 'pepper') {
              for (const [x, y] of [[5, 11], [10, 10], [8, 14], [11, 15]]) { p.r(x, y, 2, 3, F); p.p(x + 1, y + 2, Fd); p.p(x, y, Fl); p.p(x, y - 1, Ld); }
            } else {
              for (const [x, y] of [[5, 11], [10.5, 10.5], [8, 14.5], [11, 15]]) { p.e(x, y, 1.7, 1.7, F); p.p(Math.round(x) - 1, Math.round(y) - 1, Fl); p.p(Math.round(x), Math.round(y) + 1, Fd); }
            }
          }
          break;
        }
        case 'tall': {
          if (s === 2) { p.r(8, 10, 1, 10, L); p.l(8, 15, 4, 12, L); p.l(8, 13, 12, 10, Ll); break; }
          p.r(7, 3, 2, 17, L); p.r(8, 3, 1, 17, Ld);
          p.l(7, 15, 3, 10, L); p.l(9, 13, 13, 8, Ll); p.l(7, 9, 4, 5, Ll); p.l(9, 7, 12, 3, L);
          if (s === 4) {
            p.e(11, 12, 1.8, 3.4, F); p.p(10, 10, Fl); p.p(12, 14, Fd); p.l(10, 15, 9, 16, L); p.l(12, 15, 13, 17, L);
            p.p(8, 2, '#e8c860'); p.p(7, 1, '#e8c860'); p.p(9, 1, '#e8c860');
          }
          break;
        }
        case 'melon': {
          if (s === 2) { p.e(6, 17, 2.6, 2, L); p.e(10.5, 16, 2.6, 2, Ld); p.p(8, 15, L); break; }
          p.e(4, 16, 3, 2.4, Ld); p.e(12, 16, 3, 2.4, Ld); p.e(8, 14, 3.4, 2.8, L); p.e(8, 18.5, 3, 1.8, L); p.e(7, 13, 1.5, 1, Ll);
          if (s === 4) {
            p.e(8.4, 17.6, 5.6, 4, Fd); p.e(8, 17, 5, 3.4, F);
            if (c.icon === 'pumpkin') { p.r(6, 15, 1, 5, Fd); p.r(10, 15, 1, 5, Fd); p.r(8, 13, 1, 2, '#6a4a2a'); }
            else { p.l(5, 16, 6, 19, Fd); p.l(8, 14, 8, 20, Fd); p.l(11, 15, 10, 19, Fd); p.p(8, 13, '#6a4a2a'); }
            p.p(5, 15, Fl); p.p(6, 14, Fl);
          }
          break;
        }
        case 'grain': {
          const col = s === 4 ? F : L, colD = s === 4 ? Fd : Ld;
          const top = s === 2 ? 14 : 8;
          for (const [x, dy] of [[4, 2], [6, 0], [8, 1], [10, 0], [12, 2]]) { p.r(x, top + dy, 1, 20 - top - dy, x % 4 ? col : colD); }
          if (s === 4) for (const [x, dy] of [[4, 2], [6, 0], [8, 1], [10, 0], [12, 2]]) { p.e(x + 0.5, top + dy - 1, 1, 2.2, Fd); p.p(x, top + dy - 2, Fl); }
          break;
        }
        case 'flower': {
          const top = s === 2 ? 12 : 8;
          p.r(8, top, 1, 20 - top, Ld);
          p.e(6.4, 16, 1.8, 1.1, L); p.e(10, 14.5, 1.8, 1.1, Ll);
          if (s === 3) { p.e(8.5, 7, 1.6, 2.2, Ld); p.p(8, 6, L); }
          if (s === 4) {
            for (const [x, y] of [[8.5, 3.8], [5.4, 6.4], [11.6, 6.4], [6.4, 9.6], [10.6, 9.6]]) p.e(x, y, 2, 1.9, F);
            p.p(11, 7, Fd); p.p(10, 10, Fd); p.p(6, 10, Fd);
            p.e(8.5, 7, 1.6, 1.6, Fl); p.p(8, 6, '#ffffff');
          }
          break;
        }
        case 'leafy': {
          if (s === 2) { p.blob(8, 17, 3.6, 2.6, L, Ld, Ll); break; }
          const col = s === 4 ? F : L, colD = s === 4 ? Fd : Ld, colL = s === 4 ? Fl : Ll;
          p.blob(8, 15, s === 4 ? 6.4 : 5.4, s === 4 ? 5 : 4, col, colD, colL);
          p.l(8, 18, 8, 12, colD); p.l(8, 15, 5, 12, colD); p.l(8, 15, 11, 12, colD);
          if (s === 4) { p.p(5, 12, '#ffffff'); p.p(11, 14, '#ffffff'); }
          break;
        }
        case 'mushroom': {
          const caps = s === 2 ? [[6, 17, 1.8]] : s === 3 ? [[5, 17, 2], [10, 16, 2.2]] : [[5, 16, 2.6], [10.5, 14, 3], [8, 18, 2]];
          for (const [x, y, r] of caps) {
            p.r(Math.round(x) - 1, y, 2, 20 - y, L);
            p.e(x, y, r, r * 0.65, F); p.p(Math.round(x - r / 2), y - 1, Fl);
            if (s === 4) p.p(Math.round(x + r / 3), y, '#eafffa');
          }
          break;
        }
      }
    });
  }

  // ------------------------------------------------------------------ items
  function itemColors(it) {
    if (it.crop) { const c = CROPS[it.crop]; return { F: c.c, Fd: c.d, Fl: shade(c.c, 0.4), L: c.l, Ld: shade(c.l, -0.3), Ll: shade(c.l, 0.22) }; }
    const c = it.c || '#cccccc', d = it.d || shade(c, -0.35);
    return { F: c, Fd: d, Fl: shade(c, 0.4), L: '#4f9e45', Ld: '#3a7a33', Ll: '#7cc45e' };
  }

  function produce(p, type, k) {
    const { F, Fd, Fl, L, Ld, Ll } = k;
    switch (type) {
      case 'bulb':
        p.e(6, 4, 1.5, 2.4, L); p.e(10, 4, 1.5, 2.4, Ld); p.e(8, 3.4, 1.2, 2.6, Ll);
        p.blob(8, 10, 4.4, 4.2, F, Fd, Fl); p.p(8, 15, Fd); p.p(9, 14, Fd);
        break;
      case 'yam':
        p.e(5, 4, 1.4, 2.2, L); p.e(4, 6, 1.2, 1.8, Ld);
        p.e(10.5, 10.5, 3.6, 3, Fd); p.e(6.5, 7.5, 3.4, 2.8, Fd); p.e(10, 10, 3.2, 2.6, F); p.e(6.2, 7.2, 3, 2.4, F); p.e(5.6, 6.4, 1.4, 1, Fl);
        p.p(13, 13, Fd);
        break;
      case 'leek':
        p.l(4, 13, 9, 7, F, 3); p.l(5, 14, 10, 8, Fd); p.l(9, 6, 13, 2, L, 2); p.l(8, 6, 9, 1, Ld, 2); p.l(10, 7, 14, 5, Ll);
        p.p(3, 14, '#d8cfb0'); p.p(4, 15, '#d8cfb0');
        break;
      case 'pod':
        p.l(3, 11, 11, 5, F, 3); p.l(4, 13, 12, 7, Fd); p.p(5, 10, Fl); p.p(8, 8, Fl); p.p(11, 6, Fl); p.p(13, 4, L); p.p(14, 3, L);
        break;
      case 'bloom':
        p.r(8, 9, 1, 6, Ld); p.e(6, 13, 1.6, 1, L);
        for (const [x, y] of [[8.5, 3.6], [5.2, 6.2], [11.8, 6.2], [6.3, 9.6], [10.7, 9.6]]) p.e(x, y, 2.2, 2, F);
        p.p(11, 7, Fd); p.p(10, 10, Fd); p.p(6, 10, Fd);
        p.e(8.5, 7, 1.7, 1.7, Fl); p.p(8, 6, '#ffffff');
        break;
      case 'pepper':
        p.blob(8, 9.5, 3.4, 5, F, Fd, Fl); p.r(7, 3, 3, 2, L); p.p(8, 2, Ld); p.p(9, 2, Ld);
        break;
      case 'cob':
        p.e(8, 9, 3.4, 5.6, Fd); p.e(7.6, 8.6, 2.8, 5, F);
        for (let y = 5; y < 13; y += 2) { p.p(7, y, Fl); p.p(9, y + 1, Fd); }
        p.l(4, 15, 7, 10, L, 2); p.l(12, 15, 9, 10, Ld, 2);
        break;
      case 'round':
        p.blob(8, 9.5, 5, 4.6, F, Fd, Fl); p.p(7, 5, L); p.p(9, 5, L); p.p(8, 4, Ld); p.p(6, 6, L); p.p(10, 6, L);
        break;
      case 'melon':
        p.blob(8, 9, 6, 5.4, F, Fd, Fl); p.l(5, 6, 4, 11, Fd); p.l(8, 4, 8, 14, Fd); p.l(11, 5, 12, 11, Fd); p.r(8, 3, 1, 1, '#6a4a2a');
        p.p(6, 6, Fl);
        break;
      case 'pumpkin':
        p.blob(8, 10, 6.6, 4.6, F, Fd, Fl); p.r(5, 7, 1, 6, Fd); p.r(10, 7, 1, 6, Fd); p.r(7, 4, 2, 3, '#6a4a2a'); p.p(9, 4, L);
        break;
      case 'wheat':
        for (const [x0, x1] of [[5, 3], [8, 8], [11, 13]]) { p.l(8, 14, x1, 5, Ld); p.e(x1 + 0.5, 4, 1.2, 2.4, F); p.p(x1, 3, Fl); p.p(x1 + 1, 5, Fd); }
        p.r(6, 11, 5, 1, '#9a6a3a');
        break;
      case 'grapes':
        p.e(9, 3, 2.4, 1.5, L); p.p(8, 4, Ld);
        for (const [x, y] of [[6, 6], [9, 6], [12, 6], [7.5, 9], [10.5, 9], [9, 12]]) { p.e(x, y, 1.7, 1.7, F); p.p(Math.round(x) - 1, y - 1, Fl); p.p(Math.round(x), y + 1, Fd); }
        break;
      case 'kale':
        p.blob(6, 9, 3.6, 4.4, F, Fd, Fl); p.blob(10.5, 8, 3.4, 4.4, F, Fd, Fl); p.blob(8, 11, 3.4, 3.4, F, Fd, Fl);
        p.l(8, 14, 8, 8, Fd); p.r(7, 13, 3, 2, '#d8e8d0');
        break;
      case 'cap':
        p.r(6, 8, 4, 6, k.L === '#4f9e45' ? '#e8dcc8' : L); p.r(9, 8, 1, 6, '#c0b098');
        p.blob(8, 7, 5.6, 3.6, F, Fd, Fl); p.p(6, 6, '#ffffff'); p.p(10, 7, '#ffffff');
        break;
    }
  }

  function gem(p, F, Fd) {
    const rows = [[6, 4], [5, 6], [4, 8], [3, 10], [4, 8], [5, 6], [6, 4], [7, 2]];
    rows.forEach(([x, w], i) => { p.r(x, 4 + i, w, 1, F); p.r(x + w / 2, 4 + i, w / 2, 1, Fd); });
    p.r(4, 6, 4, 1, shade(F, 0.45)); p.p(5, 5, '#ffffff'); p.p(6, 4, '#ffffff');
  }

  function tool(p, id, t) {
    const [M, Md, Ml] = METAL[t];
    switch (id) {
      case 'hoe':
        p.l(3, 14, 11, 4, WOOD[0], 2); p.l(4, 14, 12, 5, WOOD[1]);
        p.r(9, 2, 5, 2, M); p.r(12, 4, 2, 3, Md); p.p(9, 2, Ml);
        break;
      case 'can':
        p.r(3, 7, 8, 7, M); p.r(9, 7, 2, 7, Md); p.r(3, 6, 8, 1, Ml); p.r(3, 13, 8, 1, Md);
        p.l(11, 10, 14, 6, M, 2); p.p(14, 5, Ml);
        p.r(4, 3, 5, 1, Md); p.p(3, 4, Md); p.p(9, 4, Md); p.p(3, 5, Md); p.p(9, 5, Md);
        break;
      case 'axe':
        p.l(3, 14, 10, 4, WOOD[0], 2); p.l(4, 14, 11, 5, WOOD[1]);
        p.r(8, 2, 5, 6, M); p.r(12, 2, 2, 6, Ml); p.r(8, 2, 1, 6, Md); p.p(13, 1, Ml); p.p(13, 8, Md);
        break;
      case 'pick':
        p.l(4, 14, 9, 4, WOOD[0], 2); p.l(5, 14, 10, 5, WOOD[1]);
        p.l(2, 6, 7, 3, M, 2); p.l(7, 3, 12, 3, M, 2); p.l(12, 3, 14, 7, M, 2); p.p(2, 7, Md); p.p(14, 8, Md); p.p(7, 3, Ml);
        break;
      case 'sickle':
        p.l(3, 14, 6, 10, WOOD[0], 2);
        p.e(9, 7, 5.2, 5, M); p.cut(8, 8.6, 4.2, 4.2); p.p(13, 6, Ml); p.p(12, 3, Ml); p.p(5, 10, Md); p.p(6, 11, Md);
        break;
    }
  }

  function icon(id, tier) {
    const it = ITEMS[id];
    const key = 'i:' + id + ':' + (tier || 0);
    return make(key, 16, 16, (p) => {
      if (!it) { p.e(8, 8, 4, 4, '#ff00ff'); return; }
      const k = itemColors(it);
      if (it.kind === 'tool') { tool(p, id, tier || 0); return; }
      if (it.kind === 'seed') {
        p.r(6, 3, 4, 3, '#b8935a'); p.r(5, 5, 6, 1, '#6e4a2a');
        p.blob(8, 10.4, 5.2, 4.6, '#d2ad74', '#a07a48', '#ead2a4');
        p.blob(8, 11, 2.4, 2.2, k.F, k.Fd, k.Fl); p.p(9, 8, k.L);
        return;
      }
      if (it.kind === 'crop') { produce(p, CROPS[id].icon, k); return; }
      switch (id) {
        case 'garlic': p.blob(8, 10, 4.4, 4, '#f2eee2', '#c8c0aa', '#ffffff'); p.l(8, 7, 8, 13, '#d8d0bc'); p.l(7, 6, 5, 2, '#5aa843'); p.l(9, 6, 11, 2, '#4a9038'); break;
        case 'daffodil': case 'sunlily': produce(p, 'bloom', Object.assign({}, k, { Fl: '#fff6c0' })); break;
        case 'sweetberry':
          p.e(8, 4, 2.4, 1.4, '#4f9e45');
          for (const [x, y] of [[6, 8], [10, 8], [8, 11], [5, 11.5], [11, 11.5]]) { p.e(x, y, 1.8, 1.8, k.F); p.p(Math.round(x) - 1, Math.round(y) - 1, k.Fl); }
          break;
        case 'puffcap': case 'glowcap':
          p.r(6, 8, 4, 6, '#e8dcc8'); p.r(9, 8, 1, 6, '#c0b098'); p.blob(8, 7, 5.6, 3.6, k.F, k.Fd, k.Fl); p.p(6, 6, '#ffffff'); p.p(10, 7, '#ffffff');
          break;
        case 'hazelnut': p.blob(8, 10, 4.4, 4.4, '#b07a42', '#7a4e26', '#d4a06a'); p.e(8, 6, 4.4, 2, '#6a4a2a'); p.p(8, 3, '#6a4a2a'); break;
        case 'holly':
          p.e(5.5, 7, 3.4, 2, '#2f7a3a'); p.e(10.5, 6, 3.4, 2, '#3f8f45'); p.p(4, 6, '#5aae5a');
          for (const [x, y] of [[7, 10], [9.6, 10.4], [8.2, 12.4]]) { p.e(x, y, 1.6, 1.6, '#e02a3a'); p.p(Math.round(x) - 1, Math.round(y) - 1, '#ff8a8a'); }
          break;
        case 'rimefruit': p.blob(8, 9.5, 4.8, 4.6, '#bfe8f5', '#6fa8c8', '#ffffff'); p.r(8, 3, 1, 2, '#6a4a2a'); p.e(10, 4, 1.6, 1, '#5aa8a0'); break;
        case 'wood':
          p.r(3, 7, 10, 6, '#8a5a32'); p.r(3, 7, 10, 1, '#a87448'); p.r(3, 12, 10, 1, '#5e3a1e');
          p.e(13, 10, 2.2, 3.2, '#c8a070'); p.p(13, 10, '#8a6040'); p.p(6, 9, '#5e3a1e'); p.p(9, 11, '#5e3a1e');
          break;
        case 'stone': p.blob(8, 10, 5.4, 4.4, '#9a968e', '#6e6a64', '#c4c0b8'); p.p(10, 11, '#6e6a64'); break;
        case 'fiber':
          p.l(5, 14, 8, 3, '#5aa843'); p.l(8, 14, 11, 3, '#4a9038'); p.l(10, 14, 6, 4, '#7cc45e'); p.l(7, 14, 4, 5, '#4a9038');
          p.r(5, 10, 6, 1, '#c9a46a');
          break;
        case 'copper_ore': case 'iron_ore': case 'gold_ore': {
          const oc = { copper_ore: ['#e07b3a', '#ffb070'], iron_ore: ['#cfc8bc', '#ffffff'], gold_ore: ['#f2c14e', '#fff0a0'] }[id];
          p.blob(8, 10, 5.6, 4.6, '#7a7670', '#55514c', '#9e9a94');
          for (const [x, y] of [[5, 8], [9, 7], [8, 11], [11, 10]]) { p.r(x, y, 2, 2, oc[0]); p.p(x, y, oc[1]); }
          break;
        }
        case 'pearl': p.e(8, 9, 6, 6, 'rgba(143,245,224,0.25)'); p.blob(8, 9, 4.4, 4.4, k.F, k.Fd, '#ffffff'); break;
        case 'moss_gel': p.blob(8, 10, 5.2, 4.2, '#7fcf5a', '#4f9a3a', '#c4f2a4'); p.p(6, 8, '#ffffff'); break;
        case 'bat_wing':
          p.l(2, 6, 13, 4, '#5a4a6a', 2); p.r(3, 7, 10, 3, '#3e3050'); p.l(4, 10, 6, 12, '#3e3050'); p.l(8, 10, 9, 13, '#3e3050'); p.l(12, 9, 13, 12, '#3e3050');
          break;
        case 'chitin': p.blob(8, 9, 5.4, 4.6, '#8a5a30', '#5a3820', '#b07a48'); p.l(8, 5, 8, 13, '#5a3820'); break;
        case 'wisp_ash':
          p.e(8, 12, 5.4, 2.6, '#8aa8a4'); p.e(8, 10.6, 3.6, 2, '#a8c4c0'); p.p(6, 8, '#8ff5e0'); p.p(10, 7, '#8ff5e0'); p.p(8, 6, '#ffffff');
          break;
        case 'old_coin': p.blob(8, 9, 5, 5, '#d8a83a', '#a07418', '#ffe08a'); p.e(8, 9, 2.6, 2.6, '#b8862a'); p.r(7, 8, 2, 2, '#f2c14e'); break;
        case 'trinket':
          p.l(4, 2, 8, 7, '#c8c0b0'); p.l(12, 2, 8, 7, '#c8c0b0');
          p.blob(8, 10, 3.4, 4, '#3ea8c8', '#1f6a8a', '#bff0ff'); p.p(8, 6, '#f2c14e');
          break;
        case 'scarecrow':
          p.r(7, 6, 2, 9, '#7a5030'); p.r(3, 8, 10, 2, '#7a5030');
          p.r(5, 9, 6, 4, '#4f7fb0'); p.e(8, 5, 2.4, 2.4, '#e8c878'); p.r(4, 3, 8, 1, '#6a4a2a'); p.r(6, 1, 4, 2, '#6a4a2a');
          break;
        case 'sprinkler': case 'sprinkler2': case 'sprinkler3': {
          const [M, Md, Ml] = METAL[it.lv];
          p.e(8, 11.5, 5.4, 3, Md); p.e(8, 11, 4.6, 2.4, M); p.p(5, 10, Ml);
          p.r(7, 5, 2, 6, Md); p.r(7, 5, 1, 6, M); p.r(6, 4, 4, 1, Ml);
          p.p(4, 3, '#9fd8ff'); p.p(12, 3, '#9fd8ff'); p.p(3, 6, '#9fd8ff'); p.p(13, 6, '#9fd8ff');
          break;
        }
        case 'mulch':
          p.blob(8, 10, 5.4, 4.6, '#a07a4a', '#6e5030', '#c8a070'); p.r(6, 4, 4, 2, '#8a6438'); p.r(5, 5, 6, 1, '#4f3a22');
          for (const [x, y] of [[6, 10], [9, 9], [8, 12], [10, 11]]) p.p(x, y, '#3f2a1a');
          break;
        case 'bomb':
          p.blob(8, 10, 4.8, 4.8, '#3a3a44', '#202028', '#7a7a8a'); p.r(7, 4, 3, 2, '#5a5a66');
          p.l(9, 4, 12, 2, '#c9a46a'); p.p(13, 1, '#ffd84a'); p.p(12, 1, '#ff8a3a'); p.p(14, 2, '#ff8a3a');
          break;
        case 'salve':
          p.r(4, 6, 8, 8, '#e8e0d8'); p.r(4, 9, 8, 5, '#d8484a'); p.r(10, 6, 2, 8, '#c8bfb6'); p.r(4, 4, 8, 2, '#8a5a32'); p.p(5, 7, '#ffffff');
          break;
        case 'tonic':
          p.r(7, 1, 2, 2, '#b8864e'); p.r(7, 3, 2, 3, '#a8d8c0');
          p.blob(8, 10, 4.6, 4.6, '#5fcf6a', '#2f8a3f', '#b8f5b8'); p.p(6, 8, '#ffffff');
          break;
        default:
          if (it.kind === 'gem') gem(p, k.F, k.Fd);
          else p.blob(8, 9, 4, 4, '#aaa', '#777', '#ddd');
      }
    });
  }

  function iconURL(id, tier) {
    const key = id + ':' + (tier || 0);
    if (!urls[key]) urls[key] = icon(id, tier).toDataURL();
    return urls[key];
  }

  function spriteURL(c, key) {
    if (!urls[key]) urls[key] = c.toDataURL();
    return urls[key];
  }

  // ------------------------------------------------------------------ people
  function looks(look) {
    return {
      skin: look.skin, skinD: shade(look.skin, -0.16), blush: mix(look.skin, '#ff7a7a', 0.28),
      hair: look.hair, hairD: shade(look.hair, -0.28), hairL: shade(look.hair, 0.25),
      shirt: look.shirt, shirtD: shade(look.shirt, -0.28), shirtL: shade(look.shirt, 0.2),
      pants: look.pants, pantsD: shade(look.pants, -0.3), shoe: '#3a2a20', style: look.style | 0,
    };
  }

  function humanFront(p, L, f, back) {
    const lift = [f === 1 ? -1 : 0, f === 2 ? -1 : 0];
    p.r(5, 17, 3, 4 + lift[0], L.pants); p.r(5, 21 + lift[0], 3, 2, L.shoe);
    p.r(8, 17, 3, 4 + lift[1], L.pants); p.r(8, 21 + lift[1], 3, 2, L.shoe);
    p.r(7, 17, 1, 3, L.pantsD); p.r(10, 17, 1, 4 + lift[1], L.pantsD);
    p.r(4, 11, 8, 6, L.shirt); p.r(11, 11, 1, 6, L.shirtD); p.r(4, 16, 8, 1, L.shirtD); p.r(5, 11, 2, 1, L.shirtL);
    const a = f === 1 ? [1, -1] : f === 2 ? [-1, 1] : [0, 0];
    p.r(3, 12 + a[0], 1, 4, L.shirtD); p.p(3, 16 + a[0], L.skin);
    p.r(12, 12 + a[1], 1, 4, L.shirtD); p.p(12, 16 + a[1], L.skinD);
    if (back) {
      p.r(5, 2, 6, 1, L.hair); p.r(4, 3, 8, 7, L.hair); p.r(5, 10, 6, 1, L.skinD);
      p.r(11, 3, 1, 7, L.hairD); p.r(4, 9, 8, 1, L.hairD); p.p(6, 3, L.hairL); p.p(7, 3, L.hairL); p.p(5, 4, L.hairL);
      if (L.style === 1) { p.r(4, 9, 8, 4, L.hair); p.r(4, 12, 8, 1, L.hairD); }
      if (L.style === 2) { p.r(7, 1, 2, 2, L.hair); p.p(7, 1, L.hairL); }
      return;
    }
    p.r(4, 6, 8, 5, L.skin); p.r(5, 10, 6, 1, L.skinD);
    p.r(5, 2, 6, 1, L.hair); p.r(4, 3, 8, 3, L.hair); p.r(4, 6, 1, 2, L.hair); p.r(11, 6, 1, 2, L.hair);
    p.p(5, 6, L.hair); p.p(10, 6, L.hair); p.p(6, 3, L.hairL); p.p(7, 3, L.hairL); p.r(4, 5, 8, 1, L.hairD);
    p.p(5, 6, L.hairD); p.p(10, 6, L.hairD);
    p.r(6, 7, 1, 2, '#2a1a14'); p.r(9, 7, 1, 2, '#2a1a14');
    p.p(5, 9, L.blush); p.p(10, 9, L.blush);
    if (L.style === 1) { p.r(3, 6, 2, 6, L.hair); p.r(11, 6, 2, 6, L.hair); p.r(12, 6, 1, 6, L.hairD); }
    if (L.style === 2) { p.r(7, 1, 2, 2, L.hair); p.p(7, 1, L.hairL); }
  }

  function humanSide(p, L, f) {
    const legs = f === 1 ? [[5, 0], [9, 0]] : f === 2 ? [[7, 0], [7, -1]] : [[6, 0], [8, 0]];
    p.r(legs[0][0], 17, 3, 4, L.pantsD); p.r(legs[0][0], 21, 3, 2, L.shoe);
    p.r(legs[1][0], 17, 3, 4 + legs[1][1], L.pants); p.r(legs[1][0], 21 + legs[1][1], 4, 2, L.shoe);
    p.r(5, 11, 6, 6, L.shirt); p.r(5, 11, 1, 6, L.shirtD); p.r(5, 16, 6, 1, L.shirtD); p.r(9, 11, 2, 1, L.shirtL);
    p.r(6, 2, 5, 1, L.hair); p.r(5, 3, 7, 3, L.hair); p.r(5, 6, 2, 4, L.hair); p.r(5, 6, 1, 4, L.hairD);
    p.r(7, 6, 5, 4, L.skin); p.r(7, 10, 4, 1, L.skinD); p.p(12, 8, L.skin);
    p.p(10, 6, L.hair); p.p(11, 6, L.hair); p.p(7, 3, L.hairL); p.p(8, 3, L.hairL);
    p.r(10, 7, 1, 2, '#2a1a14'); p.p(7, 8, L.skinD); p.p(10, 9, L.blush);
    if (L.style === 1) { p.r(4, 6, 3, 7, L.hair); p.r(4, 6, 1, 7, L.hairD); }
    if (L.style === 2) { p.r(6, 1, 2, 2, L.hair); p.p(6, 1, L.hairL); }
    const ax = f === 1 ? 9 : f === 2 ? 6 : 7;
    p.r(ax, 12, 2, 4, L.shirtD); p.r(ax, 16, 2, 1, L.skin);
  }

  /** Walk frames for a person: [dir][frame], dir 0 down, 1 left, 2 right, 3 up. */
  function human(look) {
    const key = 'h:' + look.skin + look.hair + look.shirt + look.pants + look.style;
    if (cache[key]) return cache[key];
    const L = looks(look);
    const frames = [[], [], [], []];
    for (let f = 0; f < 3; f++) {
      frames[0][f] = make(key + ':d' + f, 16, 24, (p) => humanFront(p, L, f, false));
      frames[3][f] = make(key + ':u' + f, 16, 24, (p) => humanFront(p, L, f, true));
      frames[2][f] = make(key + ':r' + f, 16, 24, (p) => humanSide(p, L, f));
      frames[1][f] = flip(frames[2][f]);
    }
    cache[key] = frames;
    return frames;
  }

  function peddler(f) {
    return make('peddler:' + f, 16, 24, (p) => {
      const b = f ? 1 : 0;
      p.r(2, 4 + b, 12, 12, '#8a5a32'); p.r(2, 4 + b, 12, 2, '#a87448'); p.r(11, 4 + b, 3, 12, '#6a4428');
      p.r(4, 10 + b, 8, 11 - b, '#3f6e5e'); p.r(10, 10 + b, 2, 11 - b, '#2d5045'); p.r(4, 20, 8, 1, '#2d5045');
      p.r(4, 3 + b, 8, 8, '#3f6e5e'); p.r(5, 2 + b, 6, 1, '#3f6e5e'); p.r(10, 3 + b, 2, 8, '#2d5045');
      p.r(5, 6 + b, 6, 4, '#e8bf96'); p.r(5, 9 + b, 6, 4, '#ece6da'); p.r(6, 13 + b, 4, 1, '#ece6da');
      p.p(6, 7 + b, '#2a1a14'); p.p(9, 7 + b, '#2a1a14'); p.r(7, 8 + b, 2, 1, '#d09a78');
      p.r(5, 21, 2, 2, '#3a2a20'); p.r(9, 21, 2, 2, '#3a2a20');
    });
  }

  // ------------------------------------------------------------------ monsters
  function monster(type, f, th) {
    const tone = th ? th.rock : '#8e8a84';
    return make('m:' + type + ':' + f + ':' + (type === 'mimic' ? tone : ''), 16, 16, (p) => {
      switch (type) {
        case 'mossling': {
          const sq = f === 1;
          p.blob(8, sq ? 11.5 : 10.5, sq ? 7 : 6, sq ? 3.8 : 4.8, '#5fb04a', '#3f8436', '#8fd46a');
          const ey = sq ? 11 : 10;
          p.r(5, ey, 2, 2, '#ffffff'); p.r(9, ey, 2, 2, '#ffffff'); p.p(6, ey + 1, '#1a2a14'); p.p(10, ey + 1, '#1a2a14');
          p.l(8, sq ? 8 : 6, 9, sq ? 6 : 4, '#3f8436'); p.e(10.5, sq ? 5.6 : 3.6, 1.6, 1, '#8fd46a');
          p.p(4, sq ? 9 : 8, '#3f8436'); p.p(12, sq ? 10 : 9, '#3f8436');
          break;
        }
        case 'gloombat': {
          const up = f === 0;
          if (up) { p.l(5, 8, 1, 3, '#3a2c48', 2); p.l(11, 8, 14, 3, '#3a2c48', 2); p.r(2, 4, 4, 4, '#3a2c48'); p.r(11, 4, 4, 4, '#3a2c48'); }
          else { p.l(5, 8, 1, 12, '#3a2c48', 2); p.l(11, 8, 14, 12, '#3a2c48', 2); p.r(2, 9, 4, 3, '#3a2c48'); p.r(11, 9, 4, 3, '#3a2c48'); }
          p.blob(8, 8.5, 3.4, 3.4, '#4a3a5a', '#2e2440', '#6a5a80');
          p.p(6, 5, '#4a3a5a'); p.p(10, 5, '#4a3a5a');
          p.p(7, 8, '#ffd84a'); p.p(9, 8, '#ffd84a'); p.p(8, 10, '#e8e0f0');
          break;
        }
        case 'crawler': {
          const k = f === 1 ? 1 : 0;
          for (const y of [6, 9, 12]) { p.r(2, y + k, 2, 1, '#3a2414'); p.r(12, y + 1 - k, 2, 1, '#3a2414'); }
          p.blob(8, 9, 5.4, 5, '#7a5030', '#4f3019', '#a87448');
          p.l(8, 4, 8, 13, '#4f3019'); p.e(8, 14, 2.4, 1.6, '#3a2414');
          p.l(6, 14, 4, 15 + k, '#6a4428'); p.l(10, 14, 12, 15 + k, '#6a4428');
          p.p(7, 13, '#ff8a3a'); p.p(9, 13, '#ff8a3a');
          break;
        }
        case 'mimic': {
          p.blob(8, 9.6, 6.6, 5.4, tone, shade(tone, -0.3), shade(tone, 0.28));
          p.r(5, 8, 2, 2, '#ff5a46'); p.r(9, 8, 2, 2, '#ff5a46'); p.p(5, 8, '#ffd0c0'); p.p(9, 8, '#ffd0c0');
          if (f === 1) { p.r(4, 11, 8, 3, '#1a0a0a'); p.p(5, 11, '#f2eee0'); p.p(7, 11, '#f2eee0'); p.p(9, 11, '#f2eee0'); p.p(6, 13, '#f2eee0'); p.p(10, 13, '#f2eee0'); }
          else { p.r(4, 12, 8, 1, '#1a0a0a'); p.p(6, 12, '#f2eee0'); p.p(9, 12, '#f2eee0'); }
          break;
        }
        case 'wisp': {
          const k = f === 1 ? 1 : 0;
          p.e(8, 10, 5, 4.6, '#6fe0c8'); p.e(8, 10.4, 3.8, 3.4, '#bff8ec');
          p.l(5, 7, 5 - k, 3, '#6fe0c8', 2); p.l(8, 6, 8 + k, 1, '#6fe0c8', 2); p.l(11, 7, 11 + k, 4, '#6fe0c8', 2);
          p.r(6, 9, 1, 2, '#1a3a3a'); p.r(10, 9, 1, 2, '#1a3a3a');
          break;
        }
      }
    });
  }

  // ------------------------------------------------------------------ placed things
  function scarecrow() {
    return make('scarecrow', 16, 24, (p) => {
      p.r(7, 9, 2, 14, '#7a5030'); p.r(8, 9, 1, 14, '#5a3820');
      p.r(2, 11, 12, 2, '#7a5030');
      p.r(4, 10, 8, 7, '#4f7fb0'); p.r(10, 10, 2, 7, '#3a6090'); p.r(6, 12, 2, 2, '#c84a3a');
      p.r(1, 12, 2, 2, '#e8c878'); p.r(13, 12, 2, 2, '#e8c878'); p.r(5, 17, 6, 2, '#e8c878');
      p.e(8, 6.5, 3, 3, '#e8c878'); p.p(7, 6, '#2a1a14'); p.p(9, 6, '#2a1a14'); p.r(7, 8, 3, 1, '#a07a4a');
      p.r(3, 3, 10, 1, '#6a4a2a'); p.r(5, 0, 6, 3, '#6a4a2a'); p.r(5, 2, 6, 1, '#c84a3a');
    });
  }

  function sprinkler(lv) {
    return make('sprk:' + lv, 16, 16, (p) => {
      const [M, Md, Ml] = METAL[lv];
      p.e(8, 11.5, 5.4, 3.2, Md); p.e(8, 11, 4.6, 2.5, M); p.p(5, 10, Ml);
      p.r(7, 6, 2, 5, Md); p.r(7, 6, 1, 5, M); p.r(6, 5, 4, 1, Ml);
      if (lv >= 2) { p.p(4, 11, '#5ab8d0'); p.p(12, 11, '#5ab8d0'); }
      if (lv >= 3) { p.p(8, 13, '#8ff5e0'); }
    });
  }

  function glint(f) {
    return make('glint:' + f, 16, 16, (p) => {
      p.e(8, 11, 4.4, 2.2, 'rgba(70,45,25,0.55)');
      const s = f ? [[6, 8], [11, 10]] : [[9, 7], [5, 11]];
      for (const [x, y] of s) { p.p(x, y, '#ffffff'); p.p(x - 1, y, '#fff3a0'); p.p(x + 1, y, '#fff3a0'); p.p(x, y - 1, '#fff3a0'); p.p(x, y + 1, '#fff3a0'); }
    }, false);
  }

  function bombSprite(f) {
    return make('bombspr:' + f, 16, 16, (p) => {
      p.blob(8, 10, 4.8, 4.8, '#3a3a44', '#202028', '#7a7a8a'); p.r(7, 4, 3, 2, '#5a5a66');
      p.l(9, 4, 12, 2, '#c9a46a'); p.p(13, 1, f ? '#ffffff' : '#ffd84a'); p.p(12, 1, '#ff8a3a'); p.p(14, 2, '#ff8a3a');
    });
  }

  // ------------------------------------------------------------------ the Hollow's objects
  function rope() {
    return make('rope', 16, 16, (p) => {
      p.e(8, 13, 5, 2, 'rgba(255,230,170,0.35)');
      p.r(8, 0, 1, 11, '#c9a46a'); p.r(7, 0, 1, 11, '#a07a48'); p.e(8, 12, 2, 1.4, '#c9a46a'); p.p(8, 4, '#e8c890'); p.p(7, 8, '#e8c890');
    });
  }

  function ladder() {
    return make('ladder', 16, 16, (p) => {
      p.e(8, 9, 6.4, 5, '#120a08'); p.e(8, 8.5, 5.4, 4, '#050303');
      p.r(5, 4, 1, 10, '#9a6a3a'); p.r(10, 4, 1, 10, '#9a6a3a');
      for (let y = 5; y < 14; y += 3) p.r(5, y, 6, 1, '#c08a52');
    });
  }

  function chest(open) {
    return make('chest:' + (open ? 1 : 0), 16, 16, (p) => {
      p.r(2, 7, 12, 7, '#9a6a3a'); p.r(2, 13, 12, 1, '#6e4626'); p.r(12, 7, 2, 7, '#7a5030');
      if (open) { p.r(2, 3, 12, 4, '#6e4626'); p.r(3, 6, 10, 2, '#2a1a10'); p.p(6, 6, '#f2c14e'); p.p(9, 6, '#ffe08a'); }
      else { p.r(2, 4, 12, 4, '#b07a48'); p.r(2, 4, 12, 1, '#c89a62'); }
      p.r(2, 7, 12, 1, '#f2c14e'); p.r(7, 8, 2, 3, '#f2c14e'); p.p(7, 9, '#8a5a1a');
    });
  }

  function waystone(lit) {
    return make('way:' + (lit ? 1 : 0), 16, 24, (p) => {
      p.e(8, 21, 6, 2, '#2a2430');
      p.r(4, 5, 8, 16, '#6a6478'); p.r(10, 5, 2, 16, '#4a4458'); p.r(5, 3, 6, 2, '#6a6478'); p.r(4, 5, 1, 16, '#8a849a');
      const g = lit ? '#8ff5e0' : '#4a5a60';
      p.r(7, 8, 2, 1, g); p.r(6, 10, 1, 3, g); p.r(9, 10, 1, 3, g); p.r(7, 14, 2, 1, g); p.p(8, 12, g);
    });
  }

  // ------------------------------------------------------------------ farm buildings
  function house(si, lit) {
    return make('house:' + si + ':' + (lit ? 1 : 0), 80, 80, (p) => {
      // walls
      p.r(4, 36, 72, 44, '#b37c4b');
      for (let y = 40; y < 74; y += 5) p.r(4, y, 72, 1, '#946036');
      p.r(4, 36, 2, 44, '#c99464'); p.r(74, 36, 2, 44, '#8a5a32');
      p.r(4, 73, 72, 7, '#7a7068'); for (let x = 6; x < 76; x += 7) p.r(x, 73, 1, 7, '#5f5650'); p.r(4, 73, 72, 1, '#9a9088');
      // roof
      for (let y = 6; y <= 40; y++) {
        const inset = Math.max(0, Math.round(16 - (y - 6) * 0.48));
        const col = ((y - 6) % 4 < 2) ? '#9c4440' : '#843634';
        p.r(inset, y, 80 - inset * 2, 1, col);
      }
      p.r(16, 6, 48, 2, '#b4524c');
      for (let y = 10; y <= 38; y += 4) for (let x = (y % 8 ? 8 : 4); x < 76; x += 8) p.r(x, y, 1, 2, '#6e2a28');
      p.r(0, 39, 80, 2, '#5e2422');
      if (si === 3) { for (let y = 6; y <= 20; y++) { const inset = Math.max(0, Math.round(16 - (y - 6) * 0.48)); p.r(inset + 1, y, 78 - inset * 2, 1, y % 3 ? '#f4f8fb' : '#dfe8ef'); } p.r(0, 38, 80, 1, '#f4f8fb'); }
      // chimney
      p.r(56, 0, 9, 16, '#7a5a50'); p.r(56, 0, 9, 2, '#9a7a70'); p.r(62, 2, 3, 14, '#5e443c');
      // door
      p.r(33, 52, 14, 28, '#3a2416'); p.r(35, 54, 10, 26, '#5e3c22'); p.r(39, 54, 1, 26, '#4a2e1a'); p.p(43, 67, '#f2c14e'); p.r(32, 50, 16, 2, '#6e4626');
      // windows
      for (const wx of [11, 55]) {
        p.r(wx, 47, 15, 14, '#5e3c22');
        p.r(wx + 2, 49, 11, 10, lit ? '#ffd27a' : '#8ab8d8');
        if (lit) { p.r(wx + 2, 49, 11, 3, '#ffe6a8'); } else { p.r(wx + 2, 49, 4, 2, '#d0ecff'); }
        p.r(wx + 7, 49, 1, 10, '#5e3c22'); p.r(wx + 2, 53, 11, 1, '#5e3c22');
        p.r(wx, 61, 15, 3, '#7a5030');
        if (si < 3) for (let k = 0; k < 6; k++) p.p(wx + 1 + k * 2, 60, ['#e2455c', '#ffd84a', '#ffffff'][k % 3]);
      }
    }, false);
  }

  function bin() {
    return make('bin', 32, 24, (p) => {
      p.r(2, 9, 28, 14, '#9a6a3a'); for (let x = 2; x < 30; x += 7) p.r(x, 9, 1, 14, '#7a4e28');
      p.r(2, 22, 28, 1, '#5e3a1e'); p.r(26, 9, 4, 14, '#7a4e28');
      p.r(1, 4, 30, 6, '#b07a48'); p.r(1, 4, 30, 1, '#c89a62'); p.r(1, 9, 30, 1, '#6e4626');
      p.r(1, 4, 3, 6, '#8f9aa6'); p.r(28, 4, 3, 6, '#8f9aa6'); p.r(2, 19, 3, 4, '#8f9aa6'); p.r(27, 19, 3, 4, '#8f9aa6');
      p.e(16, 15.5, 3.4, 3.4, '#f2c14e'); p.e(16, 15.5, 2, 2, '#c8902a'); p.p(15, 14, '#fff0a0');
    });
  }

  function shrine(glow) {
    return make('shrine:' + (glow ? 1 : 0), 32, 40, (p) => {
      p.r(2, 28, 28, 11, '#5f5a66'); p.r(2, 28, 28, 2, '#827c8c'); p.r(26, 28, 4, 11, '#48434f');
      p.r(5, 6, 22, 24, '#6f6a78'); p.r(5, 6, 2, 24, '#8a8496'); p.r(24, 6, 3, 24, '#524d5a');
      p.e(16, 7, 11, 5, '#6f6a78'); p.e(15, 5.6, 8, 2, '#8a8496');
      p.e(16, 17, 6, 8, '#0b0910'); p.r(10, 17, 12, 9, '#0b0910');
      const g = glow ? '#8ff5e0' : '#3f8f84';
      p.e(16, 17, 2, 2, g); p.p(15, 16, '#ffffff');
      for (const y of [9, 13, 21]) { p.p(7, y, g); p.p(7, y + 1, g); p.p(25, y, g); p.p(25, y + 1, g); }
      p.r(11, 31, 10, 3, '#3a3440'); p.r(12, 30, 8, 1, '#4a4450'); p.p(13, 30, '#f2c14e'); p.p(15, 30, '#ffe08a'); p.p(18, 30, '#f2c14e');
    });
  }

  function stall(f) {
    return make('stall:' + f, 48, 40, (p) => {
      p.r(3, 8, 3, 31, '#7a5030'); p.r(42, 8, 3, 31, '#5e3a1e');
      const pd = peddler(f);
      p.x.drawImage(pd, 16, 6);
      for (let x = 0; x < 48; x += 8) { p.r(x, 2, 4, 10, '#e8e0c8'); p.r(x + 4, 2, 4, 10, '#2f8f8a'); }
      for (let x = 0; x < 48; x += 4) p.r(x, 12, 2, 1, x % 8 ? '#2f8f8a' : '#e8e0c8');
      p.r(0, 1, 48, 1, '#1f6a66');
      p.r(2, 24, 44, 15, '#9a6a3a'); p.r(2, 24, 44, 3, '#c08a52'); p.r(2, 38, 44, 1, '#5e3a1e');
      for (let x = 2; x < 46; x += 11) p.r(x, 27, 1, 12, '#7a4e28');
      const crates = [['#e2455c', 6], ['#f4d248', 15], ['#8fd862', 27], ['#eb8a2a', 36]];
      for (const [c, x] of crates) { p.r(x, 19, 7, 5, '#7a5030'); p.e(x + 3.5, 19, 3, 2, c); p.p(x + 2, 18, '#ffffff'); }
    });
  }

  function well(si) {
    return make('well:' + si, 16, 32, (p) => {
      p.r(1, 18, 14, 13, '#8a8680'); for (let y = 20; y < 31; y += 4) p.r(1, y, 14, 1, '#6a6660'); p.r(12, 18, 3, 13, '#6a6660');
      p.e(8, 18, 7, 3, '#9a968e'); p.e(8, 18, 5, 2, si === 3 ? '#cfe6f3' : '#2c5f96');
      p.r(2, 5, 2, 14, '#7a5030'); p.r(12, 5, 2, 14, '#5e3a1e'); p.r(2, 9, 12, 1, '#6e4626');
      p.r(0, 2, 16, 4, '#9c4440'); p.r(0, 2, 16, 1, '#b4524c'); p.r(0, 5, 16, 1, '#6e2a28');
      if (si === 3) p.r(0, 1, 16, 2, '#f4f8fb');
      p.r(7, 10, 1, 4, '#c9a46a'); p.r(6, 14, 3, 3, '#8a5a32');
    });
  }

  function cave(si) {
    return make('cave:' + si, 48, 48, (p) => {
      const R = '#7d6e5e', Rd = '#5a4c3e', Rl = '#9e8e7c';
      p.blob(24, 30, 23, 17, R, Rd, Rl);
      p.blob(10, 20, 10, 10, R, Rd, Rl); p.blob(37, 21, 10, 10, R, Rd, Rl); p.blob(24, 13, 13, 11, R, Rd, Rl);
      const top = si === 3 ? '#f2f6fa' : GRASS[si].base;
      p.e(24, 4, 11, 3, top); p.e(11, 12, 6, 2, top); p.e(37, 13, 6, 2, top);
      p.e(24, 40, 9, 10, '#120c0a'); p.r(15, 40, 18, 8, '#120c0a'); p.e(24, 41, 7, 8, '#050302');
      p.r(14, 30, 3, 18, '#6e4626'); p.r(31, 30, 3, 18, '#553419'); p.r(13, 29, 22, 3, '#8a5a32'); p.r(13, 29, 22, 1, '#a87448');
      p.p(24, 30, '#f2c14e');
    });
  }

  function heirloom() {
    return make('heirloom', 16, 16, (p) => {
      p.blob(8, 9.5, 4.2, 5.2, '#e8b440', '#a87418', '#fff0a8'); p.l(8, 4, 10, 1, '#5aa843'); p.e(11, 2, 1.6, 1, '#7cc45e');
    });
  }

  function coin() {
    return make('coin', 16, 16, (p) => {
      p.blob(8, 8.5, 5, 5, '#f2c14e', '#b88218', '#fff0a8'); p.r(7, 6, 2, 5, '#c8902a');
    });
  }

  return {
    shade, mix, GRASS,
    tree, rock, meteor, weed, twig, stump, cropSprite, icon, iconURL, spriteURL, human, peddler, monster,
    scarecrow, sprinkler, glint, bombSprite, rope, ladder, chest, waystone,
    house, bin, shrine, stall, well, cave, heirloom, coin,
    ground: { grass, dirt, soil, mulchMark, water, caveFloor, caveWall },
  };
})();
