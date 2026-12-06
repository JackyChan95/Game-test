// Keyboard + on-screen buttons, mapped to a handheld's buttons:
// up/down/left/right, A (confirm/interact), B (back/run), START (menu).
(function () {
  const ER = (window.ER = window.ER || {});
  const KEYS = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    KeyZ: 'A', Space: 'A', KeyJ: 'A',
    KeyX: 'B', KeyK: 'B', Backspace: 'B', Escape: 'B',
    Enter: 'START', KeyM: 'START', Tab: 'START',
  };
  const held = {}, down = {}, age = {};
  const inp = {
    typed: [], // raw characters typed this frame (for name entry)
    held: (b) => !!held[b],
    pressed: (b) => !!down[b],
    // True on press, then repeatedly while held (menus, dials).
    repeat(b) { if (down[b]) return true; const a = age[b] || 0; return held[b] && a > 18 && a % 5 === 0; },
    any() { return down.A || down.B || down.START; },
    press(b) { if (!held[b]) { down[b] = true; age[b] = 0; } held[b] = true; ER.audio.unlock(); },
    release(b) { held[b] = false; },
    endFrame() { for (const k in down) down[k] = false; for (const k in held) if (held[k]) age[k] = (age[k] || 0) + 1; inp.typed.length = 0; },
    dirHeld() {
      // Most recently pressed direction wins.
      let best = null, bestAge = 1e9;
      for (const d of ['up', 'down', 'left', 'right']) if (held[d] && (age[d] || 0) < bestAge) { best = d; bestAge = age[d] || 0; }
      return best;
    },
    dirAge(d) { return age[d] || 0; },
    clear() { for (const k in held) held[k] = false; for (const k in down) down[k] = false; },
  };

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const b = KEYS[e.code];
    if (e.key && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter')) inp.typed.push(e.key);
    if (b) { e.preventDefault(); if (!e.repeat) inp.press(b); }
  });
  window.addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) inp.release(b); });
  window.addEventListener('blur', () => inp.clear());

  // Taps/clicks on the game screen, in 160x144 screen coordinates.
  inp.taps = [];
  function bindScreen(canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      ER.audio.unlock();
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * canvas.width;
      const y = ((e.clientY - r.top) / r.height) * canvas.height;
      inp.taps.push([Math.floor(x), Math.floor(y)]);
      inp.press('TOUCH');
    });
    // TOUCH is held while a finger or mouse button is down (telegraph keys).
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(ev, () => inp.release('TOUCH'));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // A one-frame virtual button press (used by taps).
  inp.pulse = (b) => { down[b] = true; };
  inp.bindScreen = bindScreen;
  ER.input = inp;
})();
