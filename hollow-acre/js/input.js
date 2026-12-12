'use strict';
/* Hollow Acre: keyboard, mouse and touch. The loop reads one small snapshot per frame. */

const Input = (() => {
  const keys = new Set();
  let usePressed = false, interactPressed = false;
  let mouseHeld = false, keyHeld = false, touchHeld = false;
  let lastUse = 0;
  let aimTimer = 0;
  const joy = { id: null, x: 0, y: 0, active: false, el: null, knob: null, r: 44 };
  let touchMode = false;
  let canvas = null;
  let blocked = () => false; // set by the UI: true while a menu is open

  const MOVE = {
    KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
    KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
  };
  const USE = new Set(['Space', 'KeyJ', 'KeyC']);
  const ACT = new Set(['KeyE', 'KeyK', 'KeyX']);

  function init(cv, isBlocked) {
    canvas = cv;
    blocked = isBlocked;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', (e) => {
      keys.delete(e.code);
      if (USE.has(e.code)) keyHeld = false;
    });
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });

    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      setTouchMode(false);
      RT.aim = S && !S.demo ? Render.screenToTile(e.clientX, e.clientY) : null;
    });
    cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') RT.aim = null; });
    cv.addEventListener('pointerdown', (e) => {
      if (blocked()) return;
      emit('gesture');
      if (e.pointerType === 'mouse') {
        RT.aim = Render.screenToTile(e.clientX, e.clientY);
        if (e.button === 0) { usePressed = true; mouseHeld = true; }
        else if (e.button === 2) interactPressed = true;
        e.preventDefault();
        return;
      }
      // A tap on a tile next to the player acts on that tile.
      setTouchMode(true);
      const t = Render.screenToTile(e.clientX, e.clientY);
      const pt = ptile();
      const d = Math.max(Math.abs(t.x - pt.x), Math.abs(t.y - pt.y));
      if (d <= 1) {
        RT.aim = t; aimTimer = 1.2;
        if (d === 0) interactPressed = true; else usePressed = true;
      }
    });
    window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) mouseHeld = false; });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('wheel', (e) => {
      if (blocked()) return;
      e.preventDefault();
      emit('cmd', 'hotStep', e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    setupTouch();
    if (window.matchMedia && matchMedia('(pointer: coarse)').matches) setTouchMode(true);
    window.addEventListener('touchstart', () => setTouchMode(true), { passive: true });
  }

  function setTouchMode(on) {
    if (touchMode === on) return;
    touchMode = on;
    document.body.classList.toggle('touch', on);
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    emit('gesture');
    const c = e.code;
    if (blocked()) {
      if (c === 'Escape') { e.preventDefault(); emit('cmd', 'close'); }
      else if ((c === 'Tab' || c === 'KeyI' || c === 'KeyB') && UI.modalName() === 'bag') { e.preventDefault(); emit('cmd', 'close'); }
      return;
    }
    if (!S || S.demo) return;
    if (MOVE[c]) { keys.add(c); e.preventDefault(); return; }
    if (USE.has(c)) { e.preventDefault(); if (!e.repeat) { usePressed = true; keyHeld = true; RT.aim = null; } return; }
    if (ACT.has(c)) { e.preventDefault(); if (!e.repeat) { interactPressed = true; RT.aim = null; } return; }
    if (e.repeat) return;
    if (c === 'Tab' || c === 'KeyI' || c === 'KeyB') { e.preventDefault(); emit('cmd', 'bag'); return; }
    if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); emit('cmd', 'pause'); return; }
    if (c === 'KeyF') { emit('cmd', 'eat'); return; }
    if (c === 'KeyM') { emit('cmd', 'mute'); return; }
    if (c === 'KeyQ') { emit('cmd', 'hotStep', -1); return; }
    if (c === 'KeyR') { emit('cmd', 'hotStep', 1); return; }
    const m = /^Digit(\d)$/.exec(c);
    if (m) { const n = +m[1]; emit('cmd', 'hot', n === 0 ? 9 : n - 1); }
  }

  // ------------------------------------------------------------ touch controls
  function setupTouch() {
    const pad = document.getElementById('joy');
    if (!pad) return;
    joy.el = pad; joy.knob = pad.querySelector('.knob');
    const zone = document.getElementById('joyZone');
    const start = (e) => {
      if (blocked() || joy.id != null) return;
      emit('gesture');
      e.preventDefault();
      joy.id = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      const zr = zone.getBoundingClientRect();
      // The stick appears where the thumb lands.
      const cx = clamp(e.clientX - zr.left, joy.r, zr.width - joy.r), cy = clamp(e.clientY - zr.top, joy.r, zr.height - joy.r);
      pad.style.left = cx + 'px'; pad.style.top = cy + 'px';
      pad.classList.add('on');
      joy.cx = zr.left + cx; joy.cy = zr.top + cy;
      move(e);
    };
    const move = (e) => {
      if (e.pointerId !== joy.id) return;
      let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
      const len = Math.hypot(dx, dy);
      const max = joy.r;
      if (len > max) { dx *= max / len; dy *= max / len; }
      joy.knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const n = Math.min(1, len / max);
      if (n < 0.18) { joy.x = joy.y = 0; joy.active = false; return; }
      const speed = n < 0.6 ? 0.6 : 1; // a light push walks slowly, a full push walks at full speed
      const l = Math.hypot(dx, dy);
      joy.x = (dx / l) * speed; joy.y = (dy / l) * speed;
      joy.active = true;
      RT.aim = null;
    };
    const end = (e) => {
      if (e.pointerId !== joy.id) return;
      joy.id = null; joy.active = false; joy.x = joy.y = 0;
      joy.knob.style.transform = '';
      pad.classList.remove('on');
    };
    zone.addEventListener('pointerdown', start);
    zone.addEventListener('pointermove', move);
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);

    const btn = (id, down, up) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.addEventListener('pointerdown', (e) => { if (blocked()) return; emit('gesture'); e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); down(); });
      const off = () => { b.classList.remove('down'); if (up) up(); };
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    };
    btn('tUse', () => { usePressed = true; touchHeld = true; }, () => { touchHeld = false; });
    btn('tAct', () => { interactPressed = true; });
  }

  /** Repeat the action while held, for tools and seeds only. */
  function repeatable() {
    const it = selItem();
    if (!it) return false;
    const k = ITEMS[it.id].kind;
    return k === 'tool' || k === 'seed';
  }

  function read(dt) {
    let mx = 0, my = 0;
    for (const k of keys) { const v = MOVE[k]; if (v) { mx += v[0]; my += v[1]; } }
    mx = clamp(mx, -1, 1); my = clamp(my, -1, 1);
    if (joy.active) { mx = joy.x; my = joy.y; }
    if (aimTimer > 0) { aimTimer -= dt; if (aimTimer <= 0 && touchMode) RT.aim = null; }
    const now = performance.now();
    let use = usePressed;
    if (!use && (mouseHeld || keyHeld || touchHeld) && !S.p.act && now - lastUse > 140 && repeatable()) use = true;
    if (use) lastUse = now;
    const out = { mx, my, use, interact: interactPressed };
    usePressed = interactPressed = false;
    return out;
  }

  function clear() {
    keys.clear();
    usePressed = interactPressed = false;
    mouseHeld = keyHeld = touchHeld = false;
    if (joy.el) { joy.id = null; joy.active = false; joy.x = joy.y = 0; if (joy.knob) joy.knob.style.transform = ''; joy.el.classList.remove('on'); }
  }

  return { init, read, clear, get touch() { return touchMode; } };
})();
