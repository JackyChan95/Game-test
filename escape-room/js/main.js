/*
 * Smaller on the Inside: the page.
 *
 * Owns the DOM: draws the state with Art, sends every click to Engine.act, plays
 * the effects, and runs the title and ending zooms. Animations are keyed by start
 * time, so the whole picture can be redrawn on any change and moving parts carry
 * on where they were (each gets a negative animation-delay).
 */
(function () {
  'use strict';
  const E = window.Engine, A = window.Art, S = window.Sound;
  const KEY = 'smaller-on-the-inside/v1', MUTE_KEY = 'smaller-on-the-inside/muted';
  const ZR = 1600 / A.GLASS.w;                       // each room is ZR times its model
  const CX = A.GLASS.x / (1 - 1 / ZR), CY = A.GLASS.y / (1 - 1 / ZR); // the zoom's still point
  const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const $ = (id) => document.getElementById(id);
  const el = {
    app: $('app'), main: $('window'), viewport: $('viewport'), pan: $('pan'), stage: $('stage'), room: $('room'),
    ov: $('ov'), ovBox: $('ov-box'), ovTitle: $('ov-title'), ovBody: $('ov-body'), mv: $('mv'), scene: $('scene'), house: $('house'),
    msg: $('msg'), inv: $('inv'), tip: $('tip'), cursor: $('cursor'), hint: $('b-hint'), sound: $('b-sound'), menuBtn: $('b-menu'),
    menu: $('menu'), title: $('title'), droste: $('droste'), titleCard: $('title-card'), end: $('end'), endStats: $('end-stats'),
    dlg: $('dlg'), dlgTitle: $('dlg-title'), dlgBody: $('dlg-body'), dlgBtns: $('dlg-btns'), panL: $('pan-l'), panR: $('pan-r'),
  };

  let state = E.newState();
  let mode = 'title';          // title | play | ending
  let view = null;             // the open close-up, if any
  let held = null;             // the inventory item in hand
  let anims = {};              // animation name -> start time (ms)
  let lastMsg = '';
  let angle = 0;               // the turntable, in degrees, accumulated
  let pxRoom = 1, modelU = 0.25, panMode = false;
  let bookPage = 0, suppressClick = false, zoomer = null, saveTick = 0;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage may be off */ }

  // ------------------------------------------------------------ helpers
  function anim(name, dur) {
    const t = anims[name];
    if (t == null) return null;
    const e = performance.now() - t;
    if (e > dur) { delete anims[name]; return null; }
    return e;
  }
  const svg = (w, h, inner, cls) => '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>';
  const itemName = (id) => (E.ITEMS[id] ? E.ITEMS[id].name : id);

  // Move focus only right after a click or key press: a sandboxed frame refuses focus otherwise, and logs it.
  function focusSoft(node) {
    const ua = navigator.userActivation;
    if (node && (!ua || ua.isActive)) node.focus({ preventScroll: true });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* fine without it */ }
  }
  function loadSaved() {
    try { return valid(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return null; }
  }
  function valid(s) {
    if (!s || s.v !== 1 || !Array.isArray(s.inv) || !Array.isArray(s.dials) || !Array.isArray(s.doormat)) return null;
    return Object.assign(E.newState(), s);
  }

  // ------------------------------------------------------------- layout
  function layout() {
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    document.body.classList.toggle('side', vw > vh * 1.3 && vh < 600);
    const box = el.main.getBoundingClientRect();
    const cs = getComputedStyle(el.main);
    const W = Math.max(200, box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const H = Math.max(160, box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom));
    let sw = Math.min(W, H * 1.6), sh = sw / 1.6;
    const wasPan = panMode;
    panMode = false;
    if (W < 640 && H > W * 0.78) {             // a phone held upright: a taller room that pans
      sh = Math.min(H, 560, Math.max(W * 1.2, 330));
      sw = sh * 1.6;
      panMode = sw > W + 2;
    }
    el.viewport.style.width = Math.round(Math.min(sw, W)) + 'px';
    el.viewport.style.height = Math.round(sh) + 'px';
    el.stage.style.width = Math.round(sw) + 'px';
    el.stage.style.height = Math.round(sh) + 'px';
    document.body.classList.toggle('panning', panMode);
    if (panMode && !wasPan) el.pan.scrollLeft = (sw - W) / 2;
    const vpW = Math.min(sw, W);
    el.viewport.style.setProperty('--cuw', Math.round(Math.max(200, Math.min(vpW - 20, (sh - 64) * 1000 / 700))) + 'px');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const npx = (sw / 1600) * dpr;
    if (Math.abs(npx - pxRoom) > 0.01) { pxRoom = npx; if (mode === 'play') renderRoom(); }
    layoutModel(vpW, sh);
    updatePan();
    fitMsg();
  }

  function updatePan() {
    if (!panMode) return;
    if (mode === 'ending') { el.panL.hidden = el.panR.hidden = true; return; }
    const max = el.pan.scrollWidth - el.pan.clientWidth;
    el.panL.hidden = el.pan.scrollLeft < 8;
    el.panR.hidden = el.pan.scrollLeft > max - 8;
  }

  // ------------------------------------------------------------- render
  function render() {
    const key = focusKey();
    renderRoom();
    if (view === 'model') renderModel();
    else if (view) renderView();
    renderInv();
    S.setFire(mode === 'play' && !state.fireOut);
    refocus(key);
  }

  // Hotspots are SVG shapes. Each gets a name and a place in the tab order, so the game can be
  // played from the keyboard (Enter or Space uses one); only one shape per hotspot is a tab stop.
  function arm(root, seen) {
    seen = seen || new Set();
    root.querySelectorAll('.hs[data-h],.hs[data-dial]').forEach((n) => {
      const d = n.dataset;
      const id = d.h || (n.tagName === 'circle' ? '' : 'dial' + d.dial + d.d);
      if (!id || seen.has(id) || id === 'm.turntable') return;
      seen.add(id);
      n.setAttribute('tabindex', '0');
      n.setAttribute('role', 'button');
      n.setAttribute('aria-label', d.h ? E.NAMES[d.h] || d.h : 'Turn the ' + E.SYMBOLS[d.dial] + ' dial ' + (d.d > 0 ? 'up' : 'down'));
    });
  }
  // A re-render replaces the shapes; the one with the same name gets the focus back.
  function focusKey() {
    const f = document.activeElement;
    if (!f || !f.dataset || !el.viewport.contains(f)) return null;
    if (f.dataset.h) return '[data-h="' + f.dataset.h + '"]';
    if (f.dataset.dial != null) return '[data-dial="' + f.dataset.dial + '"][data-d="' + f.dataset.d + '"]';
    return null;
  }
  // Only for someone playing from the keyboard: a mouse player gets no focus ring.
  let keyboardNav = false;
  document.addEventListener('keydown', (e) => { if (/^(Tab|Enter| |Escape|Arrow)/.test(e.key)) keyboardNav = true; }, true);
  document.addEventListener('pointerdown', () => { keyboardNav = false; }, true);
  function refocus(key) {
    const a = document.activeElement;
    if (!keyboardNav || !key || (a && a !== document.body)) return;
    const n = el.viewport.querySelector(key + '[tabindex]');
    if (n) focusSoft(n);
  }

  function renderRoom() {
    if (mode === 'ending') return;
    el.room.innerHTML = A.room({ s: state, px: pxRoom, interactive: mode === 'play', depth: 0, anim });
    if (mode === 'play') arm(el.room);
  }

  function renderInv() {
    let h = '';
    const n = Math.max(8, state.inv.length);
    for (let i = 0; i < n; i++) {
      const id = state.inv[i];
      if (!id) { h += '<span class="slot empty" aria-hidden="true"></span>'; continue; }
      const on = held === id;
      h += '<button class="slot' + (on ? ' sel' : '') + (E.ITEMS[id].tiny ? ' tiny' : '') + '" data-item="' + id + '" aria-pressed="' + on + '" aria-label="' + itemName(id) + '">' + svg(100, 100, A.icon(id)) + '</button>';
    }
    el.inv.innerHTML = h;
  }

  function say(text, kind) {
    if (!text) return;
    lastMsg = text;
    const tx = document.createElement('span');
    tx.className = 'tx';
    tx.textContent = text;
    el.msg.replaceChildren(tx);
    el.msg.className = 'tag' + (kind ? ' ' + kind : '');
    fitMsg();
    void el.msg.offsetWidth;
    el.msg.classList.add('fresh');
  }

  // The tag keeps its height so the room never jumps; a long message gets smaller type instead.
  function fitMsg() {
    const tx = el.msg.firstElementChild;
    if (!tx) return;
    el.msg.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el.msg).fontSize);
    const min = size - 3;
    while (tx.scrollHeight > tx.clientHeight + 1 && size > min) {
      size -= 1;
      el.msg.style.fontSize = size + 'px';
    }
  }

  // ------------------------------------------------------- the close-ups
  const PAGES = [
    '<h3>The Book of Likeness</h3><p class="c">being the Laws of Sympathetic Miniature,<br>as observed by</p><p class="c big">H. Thimble</p>',
    '<h3>The Laws</h3><ol><li>What is done to the likeness is done to the thing.</li><li>What is taken from the likeness is taken from the thing.</li><li>What is given to the likeness is given to the thing.</li></ol>',
    '<h3>On Scale</h3><p>A drop in the likeness is a deluge in the thing. Work carefully with liquids.</p><p>A likeness may be reached where its thing may not.</p>',
    '<h3>On Apprentices</h3><p>No. 1 — Pins. Clever boy; very nearly got out. Much happier now. Prefers fish.</p><p class="blot">No. 2 —</p>',
    '<p class="c last">Every box has a bigger box.</p><p class="c last">Every key has a smaller key.</p>',
  ];
  const VIEWS = {
    window: { title: 'Through the window', svg: () => A.windowView(state, { anim }) },
    clock: { title: 'The clock', svg: () => A.clockClose(state) },
    sampler: { title: 'The sampler', svg: () => A.samplerClose(state) },
    wardrobe: { title: 'The wardrobe lock', svg: () => A.wardrobeClose(state) },
    toychest: { title: 'The toy chest', svg: () => A.toyClose(state) },
    note: {
      title: 'Hester’s note',
      html: () => '<div class="paper note"><p>My dear Applicant,</p><p>Your first task is a simple one: let yourself out.</p>' +
        '<p>The house is yours to rearrange. Only mind the First Law — it is on the wall.</p><p class="sig">Back by teatime,<br>H. Thimble</p>' +
        '<p class="ps">P.S. Do not wake Mr. Pins. He bites.</p></div>',
    },
    book: {
      title: 'The Book of Likeness',
      html: () => '<div class="paper book"><div class="page">' + PAGES[bookPage] + '</div><div class="turn">' +
        '<button class="pg" data-page="-1"' + (bookPage === 0 ? ' disabled' : '') + ' aria-label="Previous page">‹</button>' +
        '<span>' + (bookPage + 1) + ' / ' + PAGES.length + '</span>' +
        '<button class="pg" data-page="1"' + (bookPage === PAGES.length - 1 ? ' disabled' : '') + ' aria-label="Next page">›</button></div></div>',
    },
  };

  let backTo = null;
  function openView(name) {
    hideTip();
    if (!view) backTo = focusKey();
    el.pan.inert = true;
    if (name === 'model') {
      el.ov.hidden = true;
      el.mv.hidden = false;
      view = 'model';
      renderModel();
      focusSoft(el.mv);
    } else {
      if (!VIEWS[name]) return;
      el.mv.hidden = true;
      if (name === 'book' && view !== 'book') bookPage = 0;
      view = name;
      el.ov.hidden = false;
      el.ov.dataset.kind = VIEWS[name].svg ? 'pic' : 'paper';
      renderView();
      focusSoft(el.ovBox);
    }
    S.play('open');
  }

  function closeView() {
    if (!view) return;
    view = null;
    el.ov.hidden = true;
    el.mv.hidden = true;
    el.pan.inert = false;
    hideTip();
    const a = document.activeElement;
    if (keyboardNav && (!a || a === document.body || el.viewport.contains(a))) { if (a && a !== document.body) a.blur(); refocus(backTo); }
  }

  function renderView() {
    const v = VIEWS[view];
    el.ovTitle.textContent = v.title;
    el.ovBody.innerHTML = v.svg ? svg(1000, 700, v.svg(), 'cu') : v.html();
    arm(el.ovBody);
  }

  // ------------------------------------------------ the model, in 3D
  // Model units: the body is 1720 x 1120 x 1020 with its centre at the origin.
  const SL = Math.hypot(260, 160), TILT = (Math.atan2(160, 260) * 180) / Math.PI;
  const slopeY = -560 - SL / 2;
  const MF = [
    ['tt', 'turntable', 2400, 2400, (u) => 'translate3d(0,' + 644 * u + 'px,0) rotateX(90deg)'],
    ['pt', null, 1880, 1180, (u) => 'translate3d(0,' + 560 * u + 'px,0) rotateX(90deg)'],
    ['front', 'front', 1720, 1120, (u) => 'translateZ(' + 510 * u + 'px)'],
    ['back', 'back', 1720, 1120, (u) => 'rotateY(180deg) translateZ(' + 510 * u + 'px)'],
    ['right', 'right', 1020, 1120, (u) => 'rotateY(90deg) translateZ(' + 860 * u + 'px)'],
    ['left', 'left', 1020, 1120, (u) => 'rotateY(-90deg) translateZ(' + 860 * u + 'px)'],
    ['sf', 'slopeFB', 1720, SL, (u) => 'translate3d(0,' + slopeY * u + 'px,' + 510 * u + 'px) rotateX(' + TILT + 'deg)', 1],
    ['sb', 'slopeFB', 1720, SL, (u) => 'rotateY(180deg) translate3d(0,' + slopeY * u + 'px,' + 510 * u + 'px) rotateX(' + TILT + 'deg)', 1],
    ['sr', 'slopeLR', 1020, SL, (u) => 'rotateY(90deg) translate3d(0,' + slopeY * u + 'px,' + 860 * u + 'px) rotateX(' + TILT + 'deg)', 1],
    ['sl', 'slopeLR', 1020, SL, (u) => 'rotateY(-90deg) translate3d(0,' + slopeY * u + 'px,' + 860 * u + 'px) rotateX(' + TILT + 'deg)', 1],
    ['top', 'roofTop', 1400, 700, (u) => 'translate3d(0,' + -820 * u + 'px,0) rotateX(90deg)'],
    ['ce', 'chimE', 200, 1520, (u) => 'translate3d(' + 905 * u + 'px,' + -200 * u + 'px,' + -210 * u + 'px) rotateY(90deg) translateZ(' + 45 * u + 'px)'],
    ['cn', 'chimS', 90, 1520, (u) => 'translate3d(' + 905 * u + 'px,' + -200 * u + 'px,' + -110 * u + 'px)'],
    ['cs', 'chimS', 90, 1520, (u) => 'translate3d(' + 905 * u + 'px,' + -200 * u + 'px,' + -310 * u + 'px) rotateY(180deg)'],
    ['ct', 'chimTop', 90, 200, (u) => 'translate3d(' + 905 * u + 'px,' + -960 * u + 'px,' + -210 * u + 'px) rotateX(90deg)'],
    ['k1', 'smoke', 200, 400, (u) => 'translate3d(' + 905 * u + 'px,' + -1170 * u + 'px,' + -210 * u + 'px)', 0, 1],
    ['k2', 'smoke', 200, 400, (u) => 'translate3d(' + 905 * u + 'px,' + -1170 * u + 'px,' + -210 * u + 'px) rotateY(90deg)', 0, 1],
    ['pf', 'plinthFront', 1880, 80, (u) => 'translate3d(0,' + 600 * u + 'px,' + 590 * u + 'px)'],
    ['pb', 'plinthFB', 1880, 80, (u) => 'translate3d(0,' + 600 * u + 'px,0) rotateY(180deg) translateZ(' + 590 * u + 'px)'],
    ['pr', 'plinthLR', 1180, 80, (u) => 'translate3d(0,' + 600 * u + 'px,0) rotateY(90deg) translateZ(' + 940 * u + 'px)'],
    ['pl', 'plinthLR', 1180, 80, (u) => 'translate3d(0,' + 600 * u + 'px,0) rotateY(-90deg) translateZ(' + 940 * u + 'px)'],
  ];
  const faceEls = {}, faceSvg = {};

  function buildModel() {
    el.house.innerHTML = MF.map(([id, , , , , , both]) => '<div class="mf mf-' + id + (both ? ' both' : '') + '" data-f="' + id + '"></div>').join('');
    MF.forEach(([id]) => { faceEls[id] = el.house.querySelector('[data-f="' + id + '"]'); });
  }

  function layoutModel(w, h) {
    const u = Math.max(0.08, Math.min((w - 8) / 1960, (h - 16) / 2250));
    modelU = u;
    MF.forEach(([id, , fw, fh, tf, bottom]) => {
      const s = faceEls[id].style;
      s.width = fw * u + 'px'; s.height = fh * u + 'px';
      s.left = (-fw * u) / 2 + 'px'; s.top = (-fh * u) / 2 + 'px';
      s.transformOrigin = bottom ? '50% 100%' : '50% 50%';
      s.transform = tf(u);
      if (bottom) s.clipPath = 'polygon(0 100%,100% 100%,calc(100% - ' + 160 * u + 'px) 0,' + 160 * u + 'px 0)';
    });
    el.scene.style.perspective = 4600 * u + 'px';
    el.scene.style.perspectiveOrigin = '50% calc(50% - ' + 110 * u + 'px)';
    el.house.style.top = 'calc(50% - ' + 110 * u + 'px)';
    if (view === 'model') renderModel();
  }

  function renderModel() {
    const f = A.faces3D(state, modelU * Math.min(2, window.devicePixelRatio || 1), anim);
    MF.forEach(([id, key]) => {
      if (!key) return;
      const html = f[key] || '';
      if (faceSvg[id] !== html) { faceSvg[id] = html; faceEls[id].innerHTML = html; }
    });
    el.house.style.transform = 'rotateX(-20deg) rotateY(' + angle + 'deg)';
    const side = E.FACING[((state.orientation % 4) + 4) % 4], seen = new Set();
    MF.forEach(([id]) => faceEls[id].querySelectorAll('[tabindex]').forEach((n) => n.removeAttribute('tabindex')));
    [side, 'p' + side[0], 'top', 'ct'].forEach((id) => faceEls[id] && arm(faceEls[id], seen));
  }

  // ------------------------------------------------------------ actions
  const BIG = ['shutters', 'drop', 'catleap', 'slide', 'flood', 'padfall'];
  const LATE_SOUNDS = ['thud', 'splat', 'clink', 'scrape', 'flood', 'clang', 'light'];

  function dispatch(a) {
    if (mode !== 'play') return;
    const prev = state;
    const r = E.act(state, a);
    state = r.state;
    const fx = r.fx || [];
    const go = [];
    if (!prev.shutters && state.shutters) go.push('shutters', 'light');
    if (state.doormat.length > prev.doormat.length) go.push('drop');
    if (prev.cat !== 'doormat' && state.cat === 'doormat') go.push('catleap');
    if (!prev.wardrobeSlid && state.wardrobeSlid) go.push('slide');
    if (!prev.porthole && state.porthole) go.push('porthole');
    if (!prev.wardrobeOpen && state.wardrobeOpen) go.push('wopen');
    if (!prev.fireOut && state.fireOut) go.push('flood', 'fog');
    if (!prev.padlockOpen && state.padlockOpen) go.push('padfall');
    if (!prev.escaped && state.escaped) go.push('door');
    if (fx.includes('eye')) go.push('eye');

    // Something happened in the room behind you: step back from the model to watch.
    let delay = 0;
    if (view === 'model' && go.some((n) => BIG.includes(n))) {
      delay = 700;
      setTimeout(() => { if (view === 'model') closeView(); }, 450);
    }
    if (r.close) closeView();
    const now = performance.now();
    go.forEach((n) => { anims[n] = now + (n === 'eye' ? 250 : delay); });
    if (a.type === 'rotate') { angle += a.dir > 0 ? -90 : 90; shake(); }
    fx.forEach((n) => {
      if (delay && LATE_SOUNDS.includes(n)) setTimeout(() => S.play(n), delay - 250);
      else S.play(n);
    });
    if (r.open) openView(r.open);
    if (r.msg) say(r.msg, r.hint ? 'hint' : '');
    save();
    render();
    if (!prev.escaped && state.escaped) beginEnding();
  }

  // The held item follows a mouse pointer; on a touch screen there is no pointer to follow.
  let mouseAt = null;
  function placeCursor() {
    el.cursor.hidden = !held || !mouseAt;
    if (!el.cursor.hidden) el.cursor.style.transform = 'translate(' + (mouseAt[0] + 12) + 'px,' + (mouseAt[1] + 12) + 'px)';
  }
  function setHeld(id) {
    held = id;
    renderInv();
    if (id) el.cursor.innerHTML = svg(100, 100, A.icon(id));
    placeCursor();
    document.body.classList.toggle('holding', !!id);
  }

  function useItemSlot(id) {
    if (!held) {
      setHeld(id);
      S.play('select');
      say(itemName(id) + '. Click something to use it there, or click it again to look at it closely.', 'quiet');
    } else if (held === id) {
      setHeld(null);
      dispatch({ type: 'inspect', item: id });
    } else {
      const a = held;
      setHeld(null);
      dispatch({ type: 'combine', a, b: id });
    }
  }

  function shake() {
    if (reduced.matches) return;
    el.viewport.classList.remove('shake');
    void el.viewport.offsetWidth;
    el.viewport.classList.add('shake');
  }

  // ------------------------------------------------------------- input
  el.viewport.addEventListener('click', (e) => {
    if (mode !== 'play') return;
    if (suppressClick) { suppressClick = false; return; }
    const t = e.target;
    if (t.closest('#ov-x, #mv-x')) { closeView(); return; }
    const pg = t.closest('[data-page]');
    if (pg) { bookPage = Math.max(0, Math.min(PAGES.length - 1, bookPage + +pg.dataset.page)); S.play('page'); renderView(); return; }
    const rot = t.closest('[data-rot]');
    if (rot) { dispatch({ type: 'rotate', dir: +rot.dataset.rot }); return; }
    if (t.closest('.pan')) return;
    const dial = t.closest('[data-dial]');
    if (dial) { dispatch({ type: 'dial', index: +dial.dataset.dial, delta: +dial.dataset.d }); return; }
    const hs = t.closest('[data-h]');
    if (hs) {
      const item = held;
      setHeld(null);
      dispatch({ type: 'click', target: hs.dataset.h, item: item || undefined });
      return;
    }
    if (t === el.ov) { closeView(); return; }
    if (held) setHeld(null);
  });

  el.inv.addEventListener('click', (e) => {
    const b = e.target.closest('[data-item]');
    if (b && mode === 'play') useItemSlot(b.dataset.item);
  });

  // Turn the model by dragging it sideways.
  let drag = null;
  el.mv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; });
  el.mv.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 400);
      dispatch({ type: 'rotate', dir: dx < 0 ? 1 : -1 });
    }
  });

  function label(node) {
    if (node.dataset.h) {
      const n = E.NAMES[node.dataset.h] || '';
      return held ? n + ' · use ' + itemName(held) : n;
    }
    if (node.dataset.item) {
      const id = node.dataset.item;
      if (!held) return itemName(id);
      return held === id ? 'Look at ' + itemName(id) : itemName(held) + ' + ' + itemName(id);
    }
    if (node.dataset.dial) return 'Turn the dial ' + (node.dataset.d > 0 ? 'up' : 'down');
    if (node.dataset.rot) return node.dataset.rot > 0 ? 'Turn the model left' : 'Turn the model right';
    return '';
  }

  function hideTip() { el.tip.hidden = true; }
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') { mouseAt = null; placeCursor(); }
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouseAt = [e.clientX, e.clientY];
    placeCursor();
    const node = mode === 'play' && e.target.closest ? e.target.closest('[data-h],[data-item],[data-dial],[data-rot]') : null;
    const text = node ? label(node) : '';
    if (!text) { hideTip(); return; }
    el.tip.textContent = text;
    el.tip.hidden = false;
    const w = el.tip.offsetWidth, x = Math.min(e.clientX + 16, innerWidth - w - 8), y = e.clientY - 38 < 6 ? e.clientY + 26 : e.clientY - 38;
    el.tip.style.transform = 'translate(' + Math.max(6, x) + 'px,' + y + 'px)';
  });
  document.addEventListener('pointerleave', hideTip);

  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if ((e.key === 'Enter' || e.key === ' ') && mode === 'play' && e.target instanceof SVGElement && e.target.matches('[data-h],[data-dial]')) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      return;
    }
    if (e.key === 'Escape') {
      if (!el.dlg.hidden) closeDialog();
      else if (!el.menu.hidden) toggleMenu(false);
      else if (view) closeView();
      else if (held) setHeld(null);
      return;
    }
    if (mode !== 'play' || !el.dlg.hidden) return;
    if (view === 'model' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      dispatch({ type: 'rotate', dir: e.key === 'ArrowLeft' ? 1 : -1 });
    } else if (view === 'book' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      bookPage = Math.max(0, Math.min(PAGES.length - 1, bookPage + (e.key === 'ArrowLeft' ? -1 : 1)));
      renderView();
    } else if (e.key === 'h' || e.key === 'H') hint();
    else if (e.key === 'm' || e.key === 'M') toggleSound();
  });

  function hint() {
    if (mode !== 'play') return;
    S.play('hint');
    dispatch({ type: 'hint' });
  }
  el.hint.addEventListener('click', hint);

  function toggleSound() {
    muted = !muted;
    S.init();
    S.setMuted(muted);
    el.sound.setAttribute('aria-pressed', String(!muted));
    el.sound.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* fine */ }
  }
  el.sound.addEventListener('click', toggleSound);

  el.panL.addEventListener('click', () => el.pan.scrollBy({ left: -el.pan.clientWidth * 0.6, behavior: 'smooth' }));
  el.panR.addEventListener('click', () => el.pan.scrollBy({ left: el.pan.clientWidth * 0.6, behavior: 'smooth' }));
  el.pan.addEventListener('scroll', updatePan, { passive: true });

  // ---------------------------------------------------- menu and dialogs
  function toggleMenu(open) {
    const o = open == null ? el.menu.hidden : open;
    el.menu.hidden = !o;
    el.menuBtn.setAttribute('aria-expanded', String(o));
  }
  el.menuBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMenu(); });
  document.addEventListener('click', (e) => { if (!el.menu.hidden && !e.target.closest('#menu')) toggleMenu(false); });
  el.menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    toggleMenu(false);
    if (b.dataset.m === 'help') showHelp();
    if (b.dataset.m === 'restart') {
      dialog('Start over?', '<p>The workshop goes back to how you found it, and your progress is forgotten.</p>', [
        ['Start over', () => { closeDialog(); restart(); }, 'primary'], ['Keep playing', closeDialog],
      ]);
    }
  });

  function showHelp() {
    dialog('How to play', '<ul class="help">' +
      '<li>Click anything to look at it. Some things open up for a closer look.</li>' +
      '<li>Click an item in your tray to hold it, then click where to use it. Click a held item again to examine it, or click a second item to put the two together.</li>' +
      '<li>Turn the model on the workbench with the arrows beside it, or by dragging it sideways.</li>' +
      '<li>Stuck? The hint button nudges you, a little more each time.</li>' +
      '</ul><p class="small">Your progress is saved in this browser.</p>', [['Back to the workshop', closeDialog, 'primary']]);
  }

  let dlgActions = [];
  function dialog(title, body, buttons) {
    el.dlgTitle.textContent = title;
    el.dlgBody.innerHTML = body;
    dlgActions = buttons.map((b) => b[1]);
    el.dlgBtns.innerHTML = buttons.map((b, i) => '<button class="btn' + (b[2] ? ' ' + b[2] : '') + '" data-b="' + i + '">' + b[0] + '</button>').join('');
    el.dlg.hidden = false;
    el.app.inert = true;
    const first = el.dlgBtns.querySelector('button');
    focusSoft(first);
  }
  function closeDialog() {
    el.dlg.hidden = true;
    el.app.inert = mode !== 'play';
    if (mode === 'play') focusSoft(el.menuBtn);
  }
  el.dlgBtns.addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]');
    if (b && dlgActions[+b.dataset.b]) dlgActions[+b.dataset.b]();
  });
  el.dlg.addEventListener('click', (e) => { if (e.target === el.dlg) closeDialog(); });

  // ------------------------------------------------- the infinite zoom
  function setZoom(svgEl, z) {
    svgEl.setAttribute('viewBox', (CX - CX / z).toFixed(3) + ' ' + (CY - CY / z).toFixed(3) + ' ' + (1600 / z).toFixed(3) + ' ' + (1000 / z).toFixed(3));
  }
  // dir 1 falls into the model forever; dir -1 backs out of the room forever, easing in from two levels deep.
  function startZoom(svgEl, dir, period) {
    const t0 = performance.now();
    let raf = 0, live = true;
    const frame = (now) => {
      if (!live) return;
      const tau = (now - t0) / period;
      let p;
      if (dir > 0) p = tau % 1;
      else {
        const f = tau < 1 ? (tau * tau) / 2 : tau - 0.5;
        p = 2 - f;
        if (p < 1) p = ((p % 1) + 1) % 1;
      }
      setZoom(svgEl, Math.pow(ZR, p));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return { stop() { live = false; cancelAnimationFrame(raf); } };
  }
  function stopZoom() { if (zoomer) { zoomer.stop(); zoomer = null; } }

  // -------------------------------------------------------- title screen
  const FIRST = 'Hester’s workshop. Something about it is not quite right. There’s a note on the workbench.';

  function showTitle() {
    mode = 'title';
    el.app.inert = true;
    const saved = loadSaved();
    el.title.hidden = false;
    el.title.classList.remove('gone');
    const big = document.documentElement.clientWidth / 1600;
    el.droste.innerHTML = A.room({ s: E.newState(), px: Math.max(0.5, big), interactive: false, depth: 0, boost: ZR * ZR });
    stopZoom();
    if (reduced.matches) setZoom(el.droste, 2.2);
    else zoomer = startZoom(el.droste, 1, 9000);
    const cont = saved && !saved.escaped;
    el.titleCard.innerHTML = '<h1 class="big-sign">Smaller on the Inside</h1>' +
      '<p class="lede">A puzzle box of a workshop, inside a model of itself, inside a model of that.</p>' +
      '<div class="row">' + (cont ? '<button class="btn primary" data-t="continue">Continue</button><button class="btn" data-t="new">Begin again</button>' : '<button class="btn primary" data-t="new">Begin</button>') + '</div>' +
      '<p class="small">Best with sound. Your progress is saved in this browser.</p>';
    focusSoft(el.titleCard.querySelector('button'));
    el.titleCard.onclick = (e) => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      S.init(); S.setMuted(muted);
      if (b.dataset.t === 'continue') startGame(saved, null);
      else if (b.dataset.t === 'new') showIntro();
      else if (b.dataset.t === 'wake') startGame(E.newState(), FIRST);
    };
  }

  function showIntro() {
    S.play('open');
    el.titleCard.innerHTML = '<div class="intro">' +
      '<p>The advertisement was very small. <span class="ad">APPRENTICE WANTED. Small hands. Big imagination. Apply within — H. Thimble, Miniaturist.</span></p>' +
      '<p>Miss Thimble had a sharp nose, sharper eyes and a pot of tea that smelled of almonds. You remember the second cup. You remember the room getting rather large.</p>' +
      '<p>You wake on the rug of her workshop. The door is shut. The fire is lit. And on the workbench sits a perfect model of the very room you are standing in.</p>' +
      '</div><div class="row"><button class="btn primary" data-t="wake">Wake up</button></div>';
    focusSoft(el.titleCard.querySelector('button'));
  }

  function startGame(s, msg) {
    state = s;
    angle = -90 * state.orientation;
    held = null; view = null; anims = {};
    el.ov.hidden = true; el.mv.hidden = true; el.end.hidden = true;
    el.app.inert = false;
    el.pan.inert = false;
    mode = 'play';
    stopZoom();
    el.title.classList.add('gone');
    setTimeout(() => { if (mode !== 'title') { el.title.hidden = true; el.droste.innerHTML = ''; } }, 900);
    setHeld(null);
    layout();
    render();
    if (el.house.style.transition === '') {
      el.house.style.transition = 'none';
      renderModel();
      void el.house.offsetWidth;
      el.house.style.transition = '';
    }
    say(msg || lastMsg || 'Back in Hester’s workshop.');
    save();
  }

  function restart() {
    try { localStorage.removeItem(KEY); } catch (e) { /* fine */ }
    stopZoom();
    el.end.hidden = true;
    el.room.setAttribute('viewBox', '0 0 1600 1000');
    lastMsg = '';
    startGame(E.newState(), FIRST);
  }

  // ----------------------------------------------------------- the end
  function beginEnding() {
    S.play('escape');
    setHeld(null);
    closeView();
    setTimeout(() => {
      mode = 'ending';
      S.setFire(false);
      hideTip();
      updatePan();
      if (panMode) el.pan.scrollTo({ left: (el.pan.scrollWidth - el.pan.clientWidth) / 2, behavior: 'smooth' });
      const s = Object.assign(E.clone(state), { orientation: 0 });
      el.room.innerHTML = A.room({ s, px: pxRoom, interactive: false, depth: 0, boost: ZR * ZR });
      if (reduced.matches) setZoom(el.room, 1);
      else { setZoom(el.room, ZR * ZR); zoomer = startZoom(el.room, -1, 7000); }
      setTimeout(showEnd, reduced.matches ? 400 : 5200);
    }, 1800);
  }

  function showEnd() {
    const mins = Math.max(1, Math.round(state.time / 60));
    el.endStats.textContent = mins + (mins === 1 ? ' minute' : ' minutes') + ' · ' + state.moves + ' moves · ' +
      (state.hintsUsed ? state.hintsUsed + (state.hintsUsed === 1 ? ' hint' : ' hints') : 'no hints');
    el.end.hidden = false;
    el.app.inert = true;
    focusSoft(el.end.querySelector('button'));
  }
  el.end.addEventListener('click', (e) => { if (e.target.closest('[data-e="again"]')) restart(); });

  // --------------------------------------------------------------- boot
  function boot(data) {
    $('defs').innerHTML = A.defs();
    $('anim-css').textContent = A.css();
    buildModel();
    el.sound.setAttribute('aria-pressed', String(!muted));
    el.sound.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(document.documentElement);
    ro.observe(el.main);
    setInterval(() => {
      if (mode !== 'play' || document.hidden) return;
      state.time += 1;
      if (++saveTick % 10 === 0) save();
    }, 1000);
    // Only a game in progress is saved: the title screen must never overwrite a saved game.
    document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') save(); });
    const s = data && valid(data.s);
    if (s && data.mode === 'play' && !s.escaped) startGame(s, data.msg);
    else showTitle();
  }

  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ s: state, mode, msg: lastMsg }));
  if (hot && hot.ready) hot.ready(boot);
  else boot((hot && hot.data) || {});
}());
