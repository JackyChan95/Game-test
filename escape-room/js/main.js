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
  opt.palette = 'GREEN'; // every launch starts on the default colors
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
          runScene(launch);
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
  // Every time you press play: options first, then your name. Colors start
  // on GREEN and the name starts blank, so both are a fresh choice each time.
  async function launch() {
    const o = ER.save.data.options;
    o.palette = 'GREEN'; gfx.setPalette('GREEN'); ER.applyTheme(); ER.save.write();
    await ui.say('First, set the game up how you like it. You can change these any time from MENU > OPTIONS.');
    await ER.optionsMenu();
    await ui.say('Now, before you get locked in anywhere... what should we call you?');
    const n = await ui.open(new ui.NameEntry({ title: 'YOUR NAME?', initial: '' }));
    ER.save.data.name = n; ER.save.write();
    await ui.say(`${n}! Remember that name. It might matter more than you think.`);
    setScene(storySelect());
  }

  // ------------------------------------------------------------ Story and room lists
  // One list screen for both menus: a title, rows, a blurb box underneath.
  function listScene(o) {
    let i = o.start || 0, top = 0, pendingPick = false;
    audio.music('title');
    const n = () => o.rows().length;
    // Five rows fit; longer lists scroll to keep the selected row in view.
    const VIS = 5;
    const scroll = () => { top = Math.max(0, Math.min(top, i, n() - VIS)); if (i >= top + VIS) top = i - VIS + 1; };
    return {
      update(inp) {
        if (ui.stack.length) { ui.update(inp); return; }
        if (sceneBusy) { pendingPick = false; return; }
        // A tap on the chosen row picks it when the finger lifts, unless the
        // touch turned into a swipe.
        if (pendingPick && !inp.held('TOUCH')) { pendingPick = false; if (!inp.dragged) { o.pick(i); return; } }
        if (inp.repeat('down')) { i = (i + 1) % n(); audio.sfx('move'); }
        if (inp.repeat('up')) { i = (i + n() - 1) % n(); audio.sfx('move'); }
        if (inp.pressed('START')) { runScene(() => ER.optionsMenu()); return; }
        if (inp.pressed('A')) o.pick(i);
        if (inp.pressed('B')) o.back();
      },
      // Swipe or wheel: move the view, keeping the cursor on a visible row.
      scrollBy(s) {
        scroll();
        const t = Math.max(0, Math.min(n() - VIS, top + s));
        if (t === top) return;
        top = t; i = Math.max(top, Math.min(top + VIS - 1, i));
        audio.sfx('move');
      },
      click(x, y, inp) {
        if (y >= 96) return;
        scroll();
        // The arrows above and below the rows scroll one row.
        if (y < 21) { if (top > 0) this.scrollBy(-1); return; }
        if (y >= 88 && top + VIS < n()) { this.scrollBy(1); return; }
        const k = top + Math.floor((y - 21) / 14);
        if (k < top || k >= Math.min(n(), top + VIS)) return;
        if (k === i) pendingPick = true; else { i = k; audio.sfx('move'); }
      },
      draw() {
        g.fillStyle = gfx.ui(0); g.fillRect(0, 0, W, H);
        ui.frame(g, 0, 0, W, 96);
        txt(o.title, 8, 7);
        const nm = ER.save.data.name || '';
        txt(nm, W - 8 - nm.length * 6, 7, 2);
        g.fillStyle = gfx.ui(2); g.fillRect(6, 17, W - 12, 1);
        scroll();
        o.rows().forEach((r, k) => {
          if (k < top || k >= top + VIS) return;
          const y = 24 + (k - top) * 14;
          txt(r.label, 16, y, r.dim ? 2 : 3);
          if (r.right) txt(r.right, W - 10 - r.right.length * 6, y, r.dim ? 2 : 3);
          if (k === i) txt('▶', 7, y);
        });
        // Little scroll arrows in the gaps above and below the rows.
        g.fillStyle = gfx.ui(2);
        if (top > 0) for (let k = 0; k < 3; k++) g.fillRect(W / 2 - k, 19 + k, 2 * k + 1, 1);
        if (top + VIS < n()) for (let k = 0; k < 3; k++) g.fillRect(W / 2 - k, 91 - k, 2 * k + 1, 1);
        ui.frame(g, 0, 96, W, 48);
        font.wrap(o.rows()[i].blurb || '', 24).slice(0, 3).forEach((l, k) => txt(l, 8, 104 + k * 12));
      },
    };
  }

  const done = () => ER.save.data.done;
  const storyStages = (st) => ER.stages.filter((s) => (s.story || ER.stories[0].id) === st.id);
  let currentStory = null;

  function storySelect() {
    const stories = ER.stories;
    return listScene({
      title: 'CHOOSE A STORY',
      start: Math.max(0, stories.indexOf(currentStory)),
      rows: () => stories.map((st) => {
        const ss = storyStages(st), n = ss.filter((s) => done()[s.id]).length;
        return { label: st.title, right: `${n}/${ss.length}`, blurb: st.blurb };
      }).concat([{ label: 'OPTIONS', dim: true, blurb: 'Text speed, colors, music and sound.' }]),
      pick(i) {
        audio.sfx('select');
        if (i === stories.length) { runScene(() => ER.optionsMenu()); return; }
        currentStory = stories[i];
        setScene(stageSelect(currentStory));
      },
      back() { setScene(titleScene()); },
    });
  }

  function stageSelect(story) {
    const ss = storyStages(story);
    const unlocked = (k) => k === 0 || !!done()[ss[k - 1].id] || !!done()[ss[k].id];
    let start = ss.findIndex((s) => !done()[s.id]); if (start < 0 || !unlocked(start)) start = 0;
    return listScene({
      title: story.title.toUpperCase(),
      start,
      rows: () => ss.map((s, k) => {
        const d = done()[s.id];
        let blurb = s.blurb;
        if (!unlocked(k)) blurb = 'Escape the previous room to unlock this one.';
        else if (d) blurb += `\nBest: ${ER.fmtTime(d.time)}, ${d.hints} hint${d.hints === 1 ? '' : 's'}`;
        return { label: unlocked(k) ? `${k + 1}. ${s.title}` : `${k + 1}. ? ? ?`, dim: !unlocked(k), right: d ? '★'.repeat(d.stars || 1) : '', blurb };
      }).concat([{ label: 'BACK TO STORIES', dim: true, blurb: 'Pick a different story.' }]),
      pick(i) {
        if (i === ss.length) { audio.sfx('cancel'); setScene(storySelect()); return; }
        if (!unlocked(i)) { audio.sfx('error'); return; }
        audio.sfx('select');
        ER.startStage(ss[i]);
      },
      back() { audio.sfx('cancel'); setScene(storySelect()); },
    });
  }
  ER.toStageSelect = () => {
    gfx.mode = 'light';
    const st = ER.game && ER.stories.find((s) => s.id === (ER.game.stage.story || ER.stories[0].id));
    if (st) currentStory = st;
    setScene(currentStory ? stageSelect(currentStory) : storySelect());
  };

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
      if (input.scrolls) { if (!ui.top() && scene.scrollBy) scene.scrollBy(input.scrolls); input.scrolls = 0; }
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
