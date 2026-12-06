// UI layer stack and the built-in widgets: dialog, choice, paper closeups,
// dial locks, clock face, phone keypad and name entry. Every widget is a
// Layer: open it with ER.ui.open(layer) and await the value it resolves with.
(function () {
  const ER = (window.ER = window.ER || {});
  const { font, gfx, audio } = ER;
  const W = (ER.W = 160), H = (ER.H = 144);
  const ui = ER.ui;
  const C = (s) => gfx.ui(s);
  const txt = (g, s, x, y, shade, o) => font.draw(g, s, x, y, C(shade == null ? 3 : shade), o);

  ui.stack = [];
  ui.top = () => ui.stack[ui.stack.length - 1];
  ui.open = (layer) => { ui.stack.push(layer); return layer.promise; };
  ui.update = (inp) => { const t = ui.top(); if (t) { t.t++; t.update(inp); } };
  ui.draw = (g) => { for (const l of ui.stack) l.draw(g); };
  ui.closeAll = () => { while (ui.stack.length) ui.top().done(undefined); };

  class Layer {
    constructor() { this.t = 0; this.promise = new Promise((r) => (this._res = r)); }
    done(v) { const i = ui.stack.indexOf(this); if (i >= 0) ui.stack.splice(i, 1); this._res(v); }
    update() {}
    draw() {}
  }
  ui.Layer = Layer;

  // ------------------------------------------------------------------ Dialog
  const SPEED = { SLOW: 0.5, MID: 1, FAST: 2.5, INSTANT: 999 };
  class Dialog extends Layer {
    // keepOpen: resolve when the last page is fully shown (for questions).
    constructor(text, opts) {
      super();
      opts = opts || {};
      this.lines = font.wrap(text, 24);
      this.pages = [];
      for (let i = 0; i < this.lines.length; i += 3) this.pages.push(this.lines.slice(i, i + 3));
      this.page = 0; this.shown = 0; this.keepOpen = opts.keepOpen;
      this.speed = SPEED[ER.save.data.options.text] || 1;
    }
    get pageLen() { return this.pages[this.page].join('').length; }
    update(inp) {
      const len = this.pageLen;
      if (this.shown < len) {
        const before = Math.floor(this.shown);
        this.shown = Math.min(len, this.shown + this.speed);
        if (Math.floor(this.shown) !== before && before % 3 === 0) audio.tone('A6', 0.012, { vol: 0.015 });
        if (inp.pressed('A') || inp.pressed('B')) this.shown = len;
        return;
      }
      const last = this.page === this.pages.length - 1;
      if (last && this.keepOpen) { this.done(true); return; }
      if (inp.pressed('A') || inp.pressed('B')) {
        audio.sfx('blip');
        if (last) this.done(true);
        else { this.page++; this.shown = 0; }
      }
    }
    draw(g) {
      ui.frame(g, 0, 96, W, 48);
      let left = Math.floor(this.shown);
      this.pages[this.page].forEach((ln, i) => {
        const s = ln.slice(0, Math.max(0, left)); left -= ln.length;
        txt(g, s, 8, 104 + i * 12);
      });
      if (this.shown >= this.pageLen && !this.keepOpen && (this.t >> 4) % 2 === 0) txt(g, '▼', 146, 133);
    }
  }
  ui.Dialog = Dialog;
  ui.say = (text, opts) => ui.open(new Dialog(text, opts));

  // A dialog that stays visible underneath another layer (used by questions).
  class StaticText extends Layer {
    constructor(text) { super(); this.d = new Dialog(text); this.d.shown = 999; this.d.page = this.d.pages.length - 1; }
    draw(g) { this.d.keepOpen = true; this.d.draw(g); }
  }

  // ------------------------------------------------------------------ Choice
  class Choice extends Layer {
    constructor(options, opts) {
      super();
      opts = opts || {};
      this.options = options; this.i = opts.start || 0; this.cancel = opts.cancel == null ? -1 : opts.cancel;
      const wMax = Math.max(...options.map((o) => String(o).length));
      this.w = opts.w || wMax * 6 + 22;
      this.h = options.length * 12 + 10;
      this.x = opts.x == null ? W - this.w : opts.x;
      this.y = opts.y == null ? 96 - this.h : opts.y;
      this.title = opts.title;
      this.footer = opts.footer; // fn(i) -> text drawn in a box below
    }
    update(inp) {
      const n = this.options.length;
      if (inp.repeat('down')) { this.i = (this.i + 1) % n; audio.sfx('move'); }
      if (inp.repeat('up')) { this.i = (this.i + n - 1) % n; audio.sfx('move'); }
      if (inp.pressed('A')) { audio.sfx('blip'); this.done(this.i); }
      else if (inp.pressed('B') || inp.pressed('START')) { audio.sfx('cancel'); this.done(this.cancel); }
    }
    draw(g) {
      ui.frame(g, this.x, this.y, this.w, this.h);
      this.options.forEach((o, i) => {
        txt(g, String(o), this.x + 14, this.y + 6 + i * 12);
        if (i === this.i) txt(g, '▶', this.x + 6, this.y + 6 + i * 12);
      });
      if (this.footer) { const f = this.footer(this.i); if (f) { ui.frame(g, 0, 96, W, 48); font.wrap(f, 24).slice(0, 3).forEach((l, k) => txt(g, l, 8, 104 + k * 12)); } }
    }
  }
  ui.Choice = Choice;
  ui.choose = (options, opts) => ui.open(new Choice(options, opts));
  // Ask a question in the dialog box and pick an answer. Returns the index.
  ui.ask = async (text, options, opts) => {
    await ui.say(text, { keepOpen: true });
    const st = new StaticText(text); ui.stack.push(st);
    const i = await ui.choose(options, Object.assign({ cancel: options.length - 1 }, opts));
    st.done();
    return i;
  };

  // ------------------------------------------------------------------ Paper
  // A full-screen closeup. Either `lines` of text (optionally mirrored) or a
  // custom draw(g, x, y, w, h, t). Any button closes it.
  class Paper extends Layer {
    constructor(o) { super(); this.o = o; }
    update(inp) { if (this.t > 6 && (inp.pressed('A') || inp.pressed('B'))) { audio.sfx('blip'); this.done(true); } }
    draw(g) {
      const o = this.o, x = 8, y = 8, w = 144, h = 128;
      if (o.style === 'dark') { g.fillStyle = C(3); g.fillRect(x, y, w, h); }
      else ui.frame(g, x, y, w, h);
      if (o.draw) o.draw(g, x, y, w, h, this.t);
      if (o.title) txt(g, o.title, x + Math.round((w - o.title.length * 6) / 2), y + 8, o.style === 'dark' ? 0 : 3);
      if (o.lines) {
        const top = y + (o.title ? 24 : 12);
        o.lines.forEach((ln, i) => {
          const lx = o.center ? x + Math.round((w - ln.length * 6) / 2) : x + 10;
          txt(g, ln, lx, top + i * (o.spacing || 11), o.shade == null ? 3 : o.shade, { mirror: o.mirror });
        });
      }
    }
  }
  ui.Paper = Paper;

  // ------------------------------------------------------------------ Dial lock
  // wheels: array of symbol arrays. Resolves with the joined string, or null.
  class DialLock extends Layer {
    constructor(o) {
      super();
      this.o = o;
      this.wheels = o.wheels;
      this.v = (o.initial || this.wheels.map(() => 0)).slice();
      this.i = 0;
      this.anim = this.wheels.map(() => 0);
    }
    value() { return this.v.map((k, i) => this.wheels[i][k]).join(''); }
    update(inp) {
      const n = this.wheels.length;
      if (inp.repeat('left')) { this.i = (this.i + n - 1) % n; audio.sfx('move'); }
      if (inp.repeat('right')) { this.i = (this.i + 1) % n; audio.sfx('move'); }
      const m = this.wheels[this.i].length;
      if (inp.repeat('up')) { this.v[this.i] = (this.v[this.i] + 1) % m; this.anim[this.i] = -4; audio.sfx('click'); }
      if (inp.repeat('down')) { this.v[this.i] = (this.v[this.i] + m - 1) % m; this.anim[this.i] = 4; audio.sfx('click'); }
      for (let k = 0; k < n; k++) this.anim[k] -= Math.sign(this.anim[k]);
      if (inp.pressed('A')) this.done(this.value());
      else if (inp.pressed('B')) { audio.sfx('cancel'); this.done(null); }
    }
    draw(g) {
      const n = this.wheels.length, bw = 18, gap = 6;
      const total = n * bw + (n - 1) * gap;
      const fx = 16, fy = 20, fw = 128, fh = 96;
      ui.frame(g, fx, fy, fw, fh);
      const title = this.o.title || 'LOCK';
      txt(g, title, fx + Math.round((fw - title.length * 6) / 2), fy + 8);
      const x0 = Math.round((W - total) / 2), y0 = fy + 36;
      g.fillStyle = C(2); g.fillRect(x0 - 5, y0 - 4, total + 10, 30);
      g.fillStyle = C(3); g.fillRect(x0 - 4, y0 - 3, total + 8, 28);
      for (let k = 0; k < n; k++) {
        const x = x0 + k * (bw + gap);
        g.fillStyle = C(k === this.i ? 0 : 1); g.fillRect(x, y0, bw, 22);
        g.fillStyle = C(2); g.fillRect(x, y0, bw, 2); g.fillRect(x, y0 + 20, bw, 2);
        const sym = String(this.wheels[k][this.v[k]]);
        g.save(); g.beginPath(); g.rect(x, y0 + 2, bw, 18); g.clip();
        if (this.o.drawSymbol) this.o.drawSymbol(g, sym, x + bw / 2, y0 + 11 + this.anim[k]);
        else txt(g, sym, x + Math.round((bw - sym.length * 6) / 2) + 1, y0 + 7 + this.anim[k], 3);
        g.restore();
        const sh = k === this.i ? ((this.t >> 4) % 2 ? 2 : 3) : 1;
        txt(g, '\u25b2', x + 6, y0 - 12, sh); txt(g, '\u25bc', x + 6, y0 + 27, sh);
      }
      ui.button(g, 'OPEN', 34, fy + fh - 18); ui.button(g, 'BACK', 92, fy + fh - 18);
    }
  }
  ui.DialLock = DialLock;

  // ------------------------------------------------------------------ Clock
  // An hour-only clock face. Resolves with 1-12 or null.
  class ClockFace extends Layer {
    constructor(o) { super(); this.o = o || {}; this.h = this.o.initial || 12; }
    update(inp) {
      if (inp.repeat('right') || inp.repeat('up')) { this.h = (this.h % 12) + 1; audio.sfx('click'); }
      if (inp.repeat('left') || inp.repeat('down')) { this.h = ((this.h + 10) % 12) + 1; audio.sfx('click'); }
      if (inp.pressed('A')) this.done(this.h);
      else if (inp.pressed('B')) { audio.sfx('cancel'); this.done(null); }
    }
    draw(g) {
      ui.frame(g, 16, 4, 128, 136);
      const p = gfx.painter(g, 'light');
      const cx = 80, cy = 66;
      p.circle(cx, cy, 46, 3); p.circle(cx, cy, 44, 1); p.circle(cx, cy, 41, 0);
      for (let k = 1; k <= 12; k++) {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        const s = String(k), r = 33;
        txt(g, s, Math.round(cx + Math.cos(a) * r - s.length * 3) + 1, Math.round(cy + Math.sin(a) * r - 3));
      }
      const a = (this.h / 12) * Math.PI * 2 - Math.PI / 2;
      for (let d = -1; d <= 1; d++) p.line(cx + d * Math.round(Math.sin(a)), cy - d * Math.round(Math.cos(a)), Math.round(cx + Math.cos(a) * 24), Math.round(cy + Math.sin(a) * 24), 3);
      p.circle(cx, cy, 3, 3); p.px(cx, cy, 1);
      ui.button(g, 'SET', 34, 118); ui.button(g, 'BACK', 92, 118);
    }
  }
  ui.ClockFace = ClockFace;

  // ------------------------------------------------------------------ Keypad
  // A telephone / door keypad. Resolves with the entered digits or null.
  const LETTERS = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: '+' };
  const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const DTMF_R = { 1: 697, 2: 697, 3: 697, 4: 770, 5: 770, 6: 770, 7: 852, 8: 852, 9: 852, '*': 941, 0: 941, '#': 941 };
  const DTMF_C = { 1: 1209, 4: 1209, 7: 1209, '*': 1209, 2: 1336, 5: 1336, 8: 1336, 0: 1336, 3: 1477, 6: 1477, 9: 1477, '#': 1477 };
  class Keypad extends Layer {
    constructor(o) { super(); this.o = o || {}; this.i = 4; this.v = ''; this.max = this.o.max || 10; this.flash = -1; }
    press(k) {
      this.flash = KEYPAD.indexOf(k); this.ft = 8;
      audio.tone(DTMF_R[k], 0.12, { type: 'sine', vol: 0.06 }); audio.tone(DTMF_C[k], 0.12, { type: 'sine', vol: 0.06 });
      if (k === '*') this.v = '';
      else if (k === '#') { if (this.v) this.done(this.v); }
      else if (this.v.length < this.max) this.v += k;
    }
    update(inp) {
      if (inp.repeat('left')) { this.i = this.i % 3 === 0 ? this.i + 2 : this.i - 1; audio.sfx('move'); }
      if (inp.repeat('right')) { this.i = this.i % 3 === 2 ? this.i - 2 : this.i + 1; audio.sfx('move'); }
      if (inp.repeat('up')) { this.i = (this.i + 9) % 12; audio.sfx('move'); }
      if (inp.repeat('down')) { this.i = (this.i + 3) % 12; audio.sfx('move'); }
      for (const ch of inp.typed) {
        if (/^[0-9*#]$/.test(ch)) this.press(ch);
        else if (ch === 'Enter' && this.v) this.done(this.v);
      }
      if (this.ft > 0) this.ft--;
      if (inp.pressed('A')) this.press(KEYPAD[this.i]);
      else if (inp.pressed('B')) { if (this.v && !this.o.noBackspace) { this.v = this.v.slice(0, -1); audio.sfx('cancel'); } else { audio.sfx('cancel'); this.done(null); } }
    }
    draw(g) {
      ui.frame(g, 12, 2, 136, 140);
      const t = this.o.title || 'KEYPAD';
      txt(g, t, Math.round((W - t.length * 6) / 2), 9);
      g.fillStyle = C(3); g.fillRect(24, 20, 112, 16);
      g.fillStyle = C(2); g.fillRect(25, 21, 110, 14);
      const shown = this.v + ((this.t >> 4) % 2 ? '_' : ' ');
      txt(g, shown, 130 - shown.length * 6, 25, 0);
      for (let k = 0; k < 12; k++) {
        const cx = 17 + (k % 3) * 43, cy = 40 + Math.floor(k / 3) * 21;
        const sel = k === this.i, lit = k === this.flash && this.ft > 0;
        g.fillStyle = C(3); g.fillRect(cx, cy, 40, 19);
        g.fillStyle = C(lit ? 2 : sel ? 0 : 1); g.fillRect(cx + 1, cy + 1, 38, 17);
        const key = KEYPAD[k];
        txt(g, key, cx + 4, cy + 6, lit ? 0 : 3);
        const L = LETTERS[key];
        if (L && this.o.letters !== false) txt(g, L, cx + 37 - L.length * 6, cy + 6, lit ? 0 : 2);
      }
      txt(g, this.o.footer || '*:CLEAR  #:' + (this.o.submit || 'CALL'), 18, 128, 2);
      ui.button(g, 'BACK', 110, 125);
    }
  }
  ui.Keypad = Keypad;

  // ------------------------------------------------------------------ Name entry
  const NROWS = ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ-', 'abcdefghi', 'jklmnopqr', 'stuvwxyz.'];
  class NameEntry extends Layer {
    constructor(o) { super(); this.o = o || {}; this.v = this.o.initial || ''; this.r = 0; this.c = 0; this.max = this.o.max || 7; }
    finish() { const v = this.v.trim(); if (!v) { if (this.o.cancelable) { audio.sfx('cancel'); this.done(null); } else audio.sfx('error'); return; } audio.sfx('select'); this.done(v); }
    update(inp) {
      // Typing on a keyboard: keys count only as letters this frame, not as
      // the buttons they're also mapped to (M = menu, Z = A, WASD = moving...).
      if (inp.typed.length) {
        for (const ch of inp.typed) {
          if (ch === 'Enter') { this.finish(); return; }
          if (ch === 'Backspace') { if (this.v) { this.v = this.v.slice(0, -1); audio.sfx('cancel'); } continue; }
          if (/^[A-Za-z0-9.\- ]$/.test(ch)) { if (this.v.length < this.max) { this.v += ch; audio.sfx('blip'); } else audio.sfx('error'); }
        }
        return;
      }
      const rows = NROWS.length + 1;
      if (inp.repeat('down')) { this.r = (this.r + 1) % rows; audio.sfx('move'); }
      if (inp.repeat('up')) { this.r = (this.r + rows - 1) % rows; audio.sfx('move'); }
      const cols = this.r === NROWS.length ? 2 : 9;
      if (this.c >= cols) this.c = cols - 1;
      if (inp.repeat('right')) { this.c = (this.c + 1) % cols; audio.sfx('move'); }
      if (inp.repeat('left')) { this.c = (this.c + cols - 1) % cols; audio.sfx('move'); }
      if (inp.pressed('START')) { this.finish(); return; }
      if (inp.pressed('B') && this.v) { this.v = this.v.slice(0, -1); audio.sfx('cancel'); }
      if (inp.pressed('A')) {
        if (this.r === NROWS.length) { if (this.c === 0) { this.v = this.v.slice(0, -1); audio.sfx('cancel'); } else this.finish(); }
        else if (this.v.length < this.max) { this.v += NROWS[this.r][this.c]; audio.sfx('blip'); }
        else audio.sfx('error');
      }
    }
    draw(g) {
      g.fillStyle = C(0); g.fillRect(0, 0, W, H);
      ui.frame(g, 0, 0, W, H);
      txt(g, this.o.title || 'YOUR NAME?', 12, 10);
      for (let k = 0; k < this.max; k++) {
        const ch = this.v[k] || '';
        txt(g, ch, 56 + k * 8, 24);
        g.fillStyle = C(k === this.v.length && (this.t >> 4) % 2 ? 1 : 3); g.fillRect(56 + k * 8, 33, 6, 1);
      }
      NROWS.forEach((row, r) => {
        for (let c = 0; c < 9; c++) {
          const x = 22 + c * 13, y = 44 + r * 12;
          txt(g, row[c], x, y);
          if (r === this.r && c === this.c) txt(g, '▶', x - 7, y);
        }
      });
      const y = 44 + NROWS.length * 12 + 4;
      txt(g, 'DEL', 34, y); txt(g, 'END', 100, y);
      if (this.r === NROWS.length) txt(g, '▶', this.c === 0 ? 27 : 93, y);
      txt(g, 'tap letters, or type', 20, 132, 2);
    }
  }
  ui.NameEntry = NameEntry;

  // ------------------------------------------------------------------ Toast
  ui.toasts = [];
  ui.toast = (text) => ui.toasts.push({ text, t: 120 });
  ui.drawToasts = (g) => {
    const t = ui.toasts[0];
    if (!t) return;
    const w = t.text.length * 6 + 12;
    ui.frame(g, (W - w) >> 1, 2, w, 16);
    txt(g, t.text, ((W - w) >> 1) + 6, 6);
    if (--t.t <= 0) ui.toasts.shift();
  };

  // ------------------------------------------------------------------ Taps
  // Small framed button used by widgets so touch players can see what to tap.
  ui.button = (g, label, x, y) => {
    const w = label.length * 6 + 8;
    g.fillStyle = C(2); g.fillRect(x, y, w, 13);
    g.fillStyle = C(0); g.fillRect(x + 1, y + 1, w - 2, 11);
    txt(g, label, x + 4, y + 3, 3);
  };
  const inR = (x, y, rx, ry, rw, rh) => x >= rx && x < rx + rw && y >= ry && y < ry + rh;
  ui.inR = inR;

  Dialog.prototype.click = function (x, y, inp) { inp.pulse('A'); };
  Paper.prototype.click = function (x, y, inp) { inp.pulse('A'); };
  Choice.prototype.click = function (x, y, inp) {
    if (this.footer && y >= 96) return;
    if (!inR(x, y, this.x, this.y, this.w, this.h)) { inp.pulse('B'); return; }
    const i = Math.floor((y - this.y - 3) / 12);
    if (i >= 0 && i < this.options.length) { this.i = i; inp.pulse('A'); }
  };
  DialLock.prototype.click = function (x, y, inp) {
    const n = this.wheels.length, bw = 18, gap = 6, total = n * bw + (n - 1) * gap;
    const x0 = Math.round((W - total) / 2), y0 = 56;
    if (y >= 96) { inp.pulse(x < 80 ? 'A' : 'B'); return; }
    for (let k = 0; k < n; k++) {
      const wx = x0 + k * (bw + gap);
      if (x >= wx - 3 && x < wx + bw + 3 && y >= y0 - 16 && y < y0 + 38) {
        this.i = k;
        const m = this.wheels[k].length;
        if (y < y0 + 11) { this.v[k] = (this.v[k] + 1) % m; this.anim[k] = -4; }
        else { this.v[k] = (this.v[k] + m - 1) % m; this.anim[k] = 4; }
        audio.sfx('click');
        return;
      }
    }
  };
  ClockFace.prototype.click = function (x, y, inp) {
    if (y >= 114) { inp.pulse(x < 80 ? 'A' : 'B'); return; }
    const dx = x - 80, dy = y - 66, d = Math.hypot(dx, dy);
    if (d < 8 || d > 48) return;
    let h = Math.round(((Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI * 2)) * 12);
    h = ((h % 12) + 12) % 12 || 12;
    this.h = h; audio.sfx('click');
  };
  Keypad.prototype.click = function (x, y) {
    if (y >= 122 && x >= 106) { audio.sfx('cancel'); this.done(null); return; }
    for (let k = 0; k < 12; k++) {
      const cx = 17 + (k % 3) * 43, cy = 40 + Math.floor(k / 3) * 21;
      if (inR(x, y, cx, cy, 40, 19)) { this.i = k; this.press(KEYPAD[k]); return; }
    }
  };
  NameEntry.prototype.click = function (x, y, inp) {
    const ey = 44 + NROWS.length * 12 + 4;
    if (y >= ey - 3 && y < ey + 11) { this.r = NROWS.length; this.c = x < 80 ? 0 : 1; inp.pulse('A'); return; }
    const r = Math.floor((y - 42) / 12), c = Math.floor((x - 18) / 13);
    if (r >= 0 && r < NROWS.length && c >= 0 && c < 9) { this.r = r; this.c = c; inp.pulse('A'); }
  };
})();
