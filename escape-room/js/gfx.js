// Palettes, the painter API and the sprite registry.
//
// Every sprite is drawn with palette *shades* (0 = lightest ... 3 = darkest),
// plus two special inks: 'G' (glow, only meaningful in the dark) and 'I'
// (secret ink, only visible in palettes that define one). Sprites are cached
// per palette and lighting mode, so swapping palettes or killing the lights
// recolours the whole world for free.
(function () {
  const ER = (window.ER = window.ER || {});

  ER.PALETTES = {
    GREEN:  { c: ['#e0f0c0', '#8cb860', '#346850', '#0c1c1c'], glow: '#f4ff9a' },
    POCKET: { c: ['#f0f0e8', '#aeb0a4', '#5c5e58', '#181818'], glow: '#ffffff' },
    SEPIA:  { c: ['#f8e8c8', '#d0a060', '#7c4c2c', '#2c1810'], glow: '#fff4b0' },
    VIOLET: { c: ['#e8dcff', '#a08ad8', '#4c3890', '#140a2c'], glow: '#ffffff', ink: '#f0157c' },
  };
  ER.PALETTE_ORDER = ['GREEN', 'POCKET', 'SEPIA', 'VIOLET'];
  // In the dark every shade sinks; only glow paint stays bright.
  const DARK = [2, 3, 3, 3];
  const DIM = [1, 2, 3, 3];

  const defs = {};
  const cache = {};

  const gfx = {
    pal: 'GREEN',
    mode: 'light', // light | dim | dark
    setPalette(key) { if (ER.PALETTES[key]) { gfx.pal = key; } },
    palette() { return ER.PALETTES[gfx.pal]; },
    hasInk() { return !!ER.PALETTES[gfx.pal].ink; },
    // Resolve a shade (0-3, 'G', 'I') to a CSS colour in the current mode.
    color(s, mode) {
      const P = ER.PALETTES[gfx.pal];
      mode = mode || gfx.mode;
      if (s === 'G') return P.glow;
      if (s === 'I') return P.ink || P.c[1];
      if (mode === 'dark') s = DARK[s];
      else if (mode === 'dim') s = DIM[s];
      return P.c[s];
    },
    // Colour lookup that ignores the lighting (UI is always lit).
    ui(s) { return gfx.color(s, 'light'); },

    // Register a sprite. draw(p) receives a painter; w/h in pixels.
    define(name, w, h, draw) { defs[name] = { w, h, draw }; },
    // Register a sprite from string art: '.' transparent, '0'-'3' shades,
    // 'G' glow, 'I' ink.
    art(name, rows) {
      const h = rows.length, w = rows[0].length;
      for (const r of rows) if (r.length !== w) console.warn('Sprite row width mismatch in', name, r);
      defs[name] = { w, h, draw: (p) => p.art(rows) };
    },
    exists(name) { return !!defs[name]; },
    size(name) { const d = defs[name]; return d ? [d.w, d.h] : [16, 16]; },
    get(name, mode) {
      mode = mode || gfx.mode;
      const key = name + '|' + gfx.pal + '|' + mode;
      let cv = cache[key];
      if (cv) return cv;
      const d = defs[name];
      if (!d) { console.warn('Missing sprite', name); return gfx.get('missing', mode); }
      cv = document.createElement('canvas');
      cv.width = d.w; cv.height = d.h;
      const g = cv.getContext('2d');
      d.draw(gfx.painter(g, mode));
      cache[key] = cv;
      return cv;
    },
    // Draw sprite at x,y (pixels). flip mirrors horizontally.
    blit(g, name, x, y, flip, mode) {
      const cv = gfx.get(name, mode);
      if (flip) {
        g.save(); g.translate(Math.round(x) + cv.width, Math.round(y)); g.scale(-1, 1);
        g.drawImage(cv, 0, 0); g.restore();
      } else g.drawImage(cv, Math.round(x), Math.round(y));
    },
    painter(g, mode) {
      const c = (s) => gfx.color(s, mode);
      const p = {
        g, c,
        rect(x, y, w, h, s) { g.fillStyle = c(s); g.fillRect(x, y, w, h); },
        px(x, y, s) { g.fillStyle = c(s); g.fillRect(x, y, 1, 1); },
        hline(x, y, w, s) { p.rect(x, y, w, 1, s); },
        vline(x, y, h, s) { p.rect(x, y, 1, h, s); },
        // Filled box with a 1px outline.
        box(x, y, w, h, fill, line) {
          p.rect(x, y, w, h, line); if (w > 2 && h > 2) p.rect(x + 1, y + 1, w - 2, h - 2, fill);
        },
        // Rounded-corner box (corners left transparent).
        rbox(x, y, w, h, fill, line) {
          p.rect(x + 1, y, w - 2, h, line); p.rect(x, y + 1, w, h - 2, line);
          p.rect(x + 1, y + 1, w - 2, h - 2, fill);
        },
        dither(x, y, w, h, s, phase) {
          g.fillStyle = c(s);
          for (let j = 0; j < h; j++) for (let i = (j + (phase || 0)) & 1; i < w; i += 2) g.fillRect(x + i, y + j, 1, 1);
        },
        art(rows, ox, oy) {
          ox = ox || 0; oy = oy || 0;
          for (let j = 0; j < rows.length; j++) {
            const r = rows[j];
            for (let i = 0; i < r.length; i++) {
              const ch = r[i];
              if (ch === '.' || ch === ' ') continue;
              const s = ch === 'G' || ch === 'I' ? ch : +ch;
              g.fillStyle = c(s); g.fillRect(ox + i, oy + j, 1, 1);
            }
          }
        },
        text(str, x, y, s, opts) { ER.font.draw(g, str, x, y, c(s), opts); },
        circle(cx, cy, r, s) {
          g.fillStyle = c(s);
          for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1);
        },
        ring(cx, cy, r, s) {
          g.fillStyle = c(s);
          for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            const d = x * x + y * y;
            if (d <= r * r + r * 0.6 && d >= (r - 1) * (r - 1) + (r - 1) * 0.6) g.fillRect(cx + x, cy + y, 1, 1);
          }
        },
        line(x0, y0, x1, y1, s) {
          g.fillStyle = c(s);
          const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
          for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
        },
      };
      return p;
    },
    clearCache() { for (const k in cache) delete cache[k]; },
  };
  ER.gfx = gfx;

  // Always-lit UI helpers drawn straight to the screen.
  ER.ui = {
    // Classic double-ruled dialog frame.
    frame(g, x, y, w, h) {
      const c = gfx.ui;
      g.fillStyle = c(3); g.fillRect(x, y, w, h);
      g.fillStyle = c(0); g.fillRect(x + 1, y + 1, w - 2, h - 2);
      g.fillStyle = c(3); g.fillRect(x + 2, y + 2, w - 4, h - 4);
      g.fillStyle = c(0); g.fillRect(x + 3, y + 3, w - 6, h - 6);
      g.fillStyle = c(1);
      g.fillRect(x + 3, y + 3, w - 6, 1);
    },
    text(g, str, x, y, s, opts) { ER.font.draw(g, str, x, y, gfx.ui(s == null ? 3 : s), opts); },
    center(g, str, y, s, scale) {
      scale = scale || 1;
      ER.font.draw(g, str, Math.round((ER.W - str.length * 6 * scale) / 2), y, gfx.ui(s == null ? 3 : s), { scale });
    },
  };
})();
