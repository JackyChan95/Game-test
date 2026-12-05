// Boot, the main loop and the out-of-room scenes: title, naming, stage list, results.
(function () {
  const ER = window.ER;
  const { gfx, audio, ui, font, input } = ER;
  const W = ER.W, H = ER.H;
  const canvas = document.getElementById('screen');
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;

  ER.save.load();
  const opt = ER.save.data.options;
  gfx.setPalette(opt.palette);
  audio.sfxOn = opt.sfx; audio.musicOn = opt.music;

  ER.applyTheme = () => {
    const c = gfx.palette().c, r = document.documentElement.style;
    c.forEach((v, i) => r.setProperty('--lcd' + i, v));
  };
  ER.applyTheme();

  let scene = null;
  // Rooms draw their own UI; other scenes get it drawn on top here.
  const drawScene = () => { scene.draw(); if (!scene.game) { ui.draw(g); ui.drawToasts(g); } };
  const setScene = (s) => { ui.closeAll(); scene = s; };
  ER.scene = () => scene;
  const txt = (s, x, y, sh, o) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh), o);
  const ctr = (s, y, sh, scale) => ui.center(g, s, y, sh, scale);

  // A light-weight script runner for scenes outside a room.
  let sceneBusy = 0;
  const runScene = (fn) => { sceneBusy++; Promise.resolve().then(fn).catch((e) => console.error(e)).finally(() => sceneBusy--); };

  // ------------------------------------------------------------ Title
  function titleScene() {
    let t = 0;
    audio.music('title');
    return {
      update(inp) {
        t++;
        if (ui.stack.length) { ui.update(inp); return; }
        if (sceneBusy) return;
        if (inp.pressed('A') || inp.pressed('START')) {
          audio.sfx('select');
          if (!ER.save.data.name) runScene(nameIntro);
          else runScene(welcomeBack);
        }
      },
      click(x, y, inp) { inp.pulse('A'); },
      draw() {
        g.fillStyle = gfx.ui(0); g.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) gfx.blit(g, 'floor_check', x, y, false, 'light');
        g.fillStyle = gfx.ui(0); g.globalAlpha = 0.75; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        // Logo plate
        ui.frame(g, 10, 14, 140, 52);
        ctr('LOCKED', 22, 3, 2); ctr('IN', 42, 2, 2);
        gfx.blit(g, 'padlock_big', 116, 24, false, 'light');
        gfx.blit(g, 'key_big', 18, 30, false, 'light');
        ctr('a night at Wren Manor', 74, 2);
        const step = Math.floor(t / 16) % 4;
        gfx.blit(g, `player_down_${step % 2}`, 72, 90, step === 3, 'light');
        gfx.blit(g, 'door', 52, 88, false, 'light');
        gfx.blit(g, 'crate', 92, 90, false, 'light');
        if ((t >> 5) % 2 === 0) ctr('PRESS START', 116, 3);
        ctr('no codes on sticky notes', 132, 2);
      },
    };
  }
  async function nameIntro() {
    await ui.say('Great-Aunt Wren has invited you to Wren Manor for her birthday. She is an inventor, an astronomer, a musician, a gardener... and a terrible prankster.');
    await ui.say('She signed the invitation "to my favorite relative". What did she call you?');
    const n = await ui.open(new ui.NameEntry({ title: 'YOUR NAME?' }));
    ER.save.data.name = n; ER.save.write();
    await ui.say(`${n}! Pack a toothbrush. And maybe a flashlight.`);
    await setupOptions();
    setScene(stageSelect());
  }
  async function setupOptions() {
    await ui.say('One more thing: set the game up how you like it. You can change these any time from MENU > OPTIONS.');
    await ER.optionsMenu();
  }
  // Returning players see their name and the options every launch too.
  async function welcomeBack() {
    for (;;) {
      const n = ER.save.data.name;
      const i = await ui.choose(['PLAY', 'NAME: ' + n.toUpperCase(), 'OPTIONS'], { x: 24, y: 80, w: 112, cancel: -1, title: 'WELCOME BACK' });
      if (i === 1) {
        const v = await ui.open(new ui.NameEntry({ title: 'YOUR NAME?', initial: n, cancelable: true }));
        if (v) { ER.save.data.name = v; ER.save.write(); }
      } else if (i === 2) await ER.optionsMenu();
      else if (i === 0) { setScene(stageSelect()); return; }
      else return;
    }
  }

  // ------------------------------------------------------------ Stage select
  function stageSelect() {
    let i = 0, t = 0;
    const done = () => ER.save.data.done;
    const unlocked = (k) => k === 0 || !!done()[ER.stages[k - 1].id] || !!done()[ER.stages[k].id];
    // Start the cursor on the first unfinished room.
    i = Math.max(0, ER.stages.findIndex((s) => !done()[s.id])); if (!unlocked(i)) i = 0;
    audio.music('title');
    const rows = () => ER.stages.length + 1;
    return {
      update(inp) {
        t++;
        if (ui.stack.length) { ui.update(inp); return; }
        if (sceneBusy) return;
        if (inp.repeat('down')) { i = (i + 1) % rows(); audio.sfx('move'); }
        if (inp.repeat('up')) { i = (i + rows() - 1) % rows(); audio.sfx('move'); }
        if (inp.pressed('START')) { runScene(() => ER.optionsMenu()); return; }
        if (inp.pressed('A')) {
          if (i === ER.stages.length) { audio.sfx('select'); runScene(() => ER.optionsMenu()); return; }
          if (!unlocked(i)) { audio.sfx('error'); return; }
          audio.sfx('select');
          ER.startStage(ER.stages[i]);
        }
        if (inp.pressed('B')) { setScene(titleScene()); }
      },
      click(x, y, inp) {
        if (y >= 96) return;
        const k = Math.floor((y - 21) / 14);
        const optRow = Math.floor((y - (24 + ER.stages.length * 14 + 1)) / 14) === 0;
        const row = k >= 0 && k < ER.stages.length ? k : optRow ? ER.stages.length : -1;
        if (row < 0) return;
        if (row === i) inp.pulse('A'); else { i = row; audio.sfx('move'); }
      },
      draw() {
        g.fillStyle = gfx.ui(0); g.fillRect(0, 0, W, H);
        ui.frame(g, 0, 0, W, 96);
        txt('CHOOSE A ROOM', 8, 7);
        txt(ER.save.data.name, W - 8 - ER.save.data.name.length * 6, 7, 2);
        g.fillStyle = gfx.ui(2); g.fillRect(6, 17, W - 12, 1);
        ER.stages.forEach((s, k) => {
          const y = 24 + k * 14, d = done()[s.id];
          const label = unlocked(k) ? `${k + 1}. ${s.title}` : `${k + 1}. ? ? ?`;
          txt(label, 16, y, unlocked(k) ? 3 : 2);
          if (d) txt('★'.repeat(d.stars || 1), 140 - 6 * 3 + 6 * (3 - (d.stars || 1)), y);
          if (k === i) txt('▶', 7, y);
        });
        const oy = 24 + ER.stages.length * 14 + 4;
        txt('OPTIONS', 16, oy, 2); if (i === ER.stages.length) txt('▶', 7, oy);
        // Blurb box
        ui.frame(g, 0, 96, W, 48);
        let blurb = '';
        if (i === ER.stages.length) blurb = 'Text speed, color palette, music and sound.';
        else if (!unlocked(i)) blurb = 'Escape the previous room to unlock this one.';
        else {
          const s = ER.stages[i], d = done()[s.id];
          blurb = s.blurb + (d ? `\nBest: ${ER.fmtTime(d.time)}, ${d.hints} hint${d.hints === 1 ? '' : 's'}` : '');
        }
        font.wrap(blurb, 24).slice(0, 3).forEach((l, k) => txt(l, 8, 104 + k * 12));
      },
    };
  }
  ER.toStageSelect = () => { gfx.mode = 'light'; setScene(stageSelect()); };

  // ------------------------------------------------------------ Playing
  ER.startStage = (def) => {
    gfx.mode = 'light';
    const game = new ER.Game(def);
    ER.game = game;
    setScene({ update: (inp) => game.update(inp), click: (x, y) => game.click(x, y), draw: () => { game.draw(g); ER.bag.drawHeld(g, game); ui.draw(g); ui.drawToasts(g); }, game });
    audio.music('music' in def ? def.music : 'room');
    game.run(async (ctx) => {
      game.fade = 1; await ctx.fadeIn(16);
      if (def.onStart) await def.onStart(ctx);
      else if (def.intro) await ctx.say(...def.intro);
    });
  };

  // ------------------------------------------------------------ Results
  ER.finishStage = (game) => {
    const secs = game.frame / 60;
    const stars = game.hintsUsed === 0 ? 3 : game.hintsUsed <= 2 ? 2 : 1;
    const id = game.stage.id, prev = ER.save.data.done[id];
    const rec = { time: secs, hints: game.hintsUsed, steps: game.steps, stars };
    if (!prev || stars > prev.stars || (stars === prev.stars && secs < prev.time)) ER.save.data.done[id] = rec;
    ER.save.write();
    gfx.mode = 'light';
    let t = 0;
    setScene({
      update(inp) { t++; if (t > 40 && (inp.pressed('A') || inp.pressed('START'))) { audio.sfx('select'); ER.toStageSelect(); } },
      click(x, y, inp) { inp.pulse('A'); },
      draw() {
        g.fillStyle = gfx.ui(0); g.fillRect(0, 0, W, H);
        ui.frame(g, 8, 8, 144, 128);
        ctr('ESCAPED!', 18, 3, 2);
        ctr(game.stage.title, 40, 2);
        const rows = [['TIME', ER.fmtTime(secs)], ['STEPS', String(game.steps)], ['HINTS', String(game.hintsUsed)]];
        rows.forEach(([k, v], i) => { txt(k, 30, 58 + i * 12, 2); txt(v, 130 - v.length * 6, 58 + i * 12); });
        const s = '★'.repeat(stars) + '·'.repeat(3 - stars);
        ctr(s, 98, 3, 2);
        if (t > 40 && (t >> 5) % 2 === 0) ctr('PRESS A', 120, 2);
      },
    });
  };

  // ------------------------------------------------------------ Loop
  setScene(titleScene());
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(100, now - last); last = now;
    // Draw first: anything a finished script opened (in a microtask after the
    // last update) is then on screen, so menus never flicker between steps.
    if (acc >= 1000 / 60) drawScene();
    while (acc >= 1000 / 60) {
      // One tap per step: widgets handle their own, else it's an A press.
      const tap = input.taps.shift();
      if (tap) {
        const top = ui.top();
        if (top) { if (top.click) top.click(tap[0], tap[1], input); else input.pulse('A'); }
        else if (scene.click) scene.click(tap[0], tap[1], input);
      }
      scene.update(input);
      input.endFrame();
      ER.bag.sync();
      acc -= 1000 / 60;
    }
    requestAnimationFrame(frame);
  }
  drawScene();
  requestAnimationFrame(frame);

  // ------------------------------------------------------------ Layout
  function fit() {
    const wrap = document.getElementById('lcd');
    const r = wrap.getBoundingClientRect();
    let s = Math.min((r.width - 16) / W, (r.height - 16) / H);
    if (s >= 2) s = Math.floor(s);
    canvas.style.width = Math.floor(W * s) + 'px';
    canvas.style.height = Math.floor(H * s) + 'px';
  }
  window.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(document.getElementById('lcd'));
  fit();
  input.bindScreen(canvas);
  document.getElementById('menuBtn').addEventListener('click', () => { audio.unlock(); input.pulse(ui.top() ? 'B' : 'START'); });
})();
