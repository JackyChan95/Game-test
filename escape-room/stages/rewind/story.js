// STORY: PRESS REWIND
// Christmas Eve at Snowcap Lodge, at the top of a mountain. You missed the
// last cable car down. All you have is a remote you bought at a car-boot sale
// for 10p. It says UNIVERSAL on the back, and it works on REAL things:
// - REWIND takes a thing back to how it was before.
// - FAST-FORWARD takes it on to what happens next. Past "now", that's what
//   WILL happen to it if it's left alone, right where it is.
// - Things only: not floors, walls or doors. Never people or animals.
// Like a video tape, every thing has its own tape. Rewinding moves back along
// it; fast-forwarding plays it forward again, and past the end it shows the
// future. Moving or changing a thing records over the rest of its tape.
(function () {
  const { gfx, audio, font } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'rewind',
    title: 'Press Rewind',
    blurb: 'Christmas Eve. Snowed in. A 10p remote that rewinds REAL things!',
  });

  // ---------------------------------------------------------------- tiles
  D('lodge_wall', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 3); p.hline(0, y + 1, 16, 1); }
    p.px(4, 2, 3); p.px(11, 6, 3); p.px(7, 10, 3); p.px(13, 14, 3);
  });
  D('lodge_window', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 3); p.hline(0, y + 1, 16, 1); }
    p.box(2, 2, 12, 11, 3, 1); p.vline(8, 3, 9, 1); p.hline(3, 7, 10, 1);
    p.px(4, 4, 0); p.px(11, 5, 0); p.px(5, 10, 0); p.px(12, 9, 0); p.px(10, 11, 0);
  });
  D('lodge_floor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.hline(0, 0, 16, 2); p.hline(0, 8, 16, 2); p.vline(5, 1, 7, 2); p.vline(12, 9, 7, 2); p.px(9, 4, 2); p.px(2, 12, 2); });
  D('lodge_rug', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.dither(0, 0, 16, 16, 1); p.rect(5, 5, 6, 6, 2); p.px(8, 8, 0); });
  D('kitchen_floor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 8, 8, 1); p.rect(8, 8, 8, 8, 1); });
  D('doorway', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.rect(0, 6, 16, 4, 2); p.hline(0, 6, 16, 3); });
  D('snow', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.px(3, 4, 1); p.px(11, 2, 1); p.px(7, 11, 1); p.px(14, 13, 1); p.px(1, 14, 1); });
  D('snow_drift', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.dither(0, 10, 16, 6, 1);
    p.hline(2, 9, 5, 1); p.hline(9, 6, 6, 1); p.px(6, 4, 1); p.px(12, 12, 2);
  });
  D('chasm', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3);
    p.px(3, 3, 2); p.px(12, 6, 2); p.px(6, 10, 2); p.px(10, 14, 2); p.px(1, 12, 2);
    p.hline(5, 7, 3, 2); p.hline(11, 2, 2, 2);
  });
  D('pine', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    p.line(8, 0, 2, 11, 3); p.line(8, 0, 14, 11, 3);
    for (let y = 1; y < 11; y++) { const w = Math.floor(y * 0.55); p.hline(8 - w, y, w * 2 + 1, 2); }
    p.hline(3, 11, 11, 3); p.rect(7, 12, 2, 3, 3);
    p.hline(5, 4, 3, 0); p.hline(9, 7, 4, 0); p.hline(4, 9, 3, 0); p.px(8, 1, 0);
  });
  D('lodge_ext', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 3); p.hline(0, y + 1, 16, 1); }
    p.rect(0, 0, 16, 3, 0); p.px(3, 3, 0); p.px(10, 3, 0); p.px(11, 4, 0);
  });
  D('station_ext', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.hline(0, 7, 16, 2); p.hline(0, 15, 16, 2); p.vline(7, 0, 7, 2); p.vline(13, 8, 7, 2);
    p.rect(0, 0, 16, 2, 0);
  });
  D('station_wall', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 12, 16, 4, 3); p.hline(0, 11, 16, 1); p.vline(7, 0, 11, 3); });
  D('station_floor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.hline(0, 0, 16, 2); p.vline(0, 0, 16, 2); p.px(8, 8, 2); });
  D('shed_wall', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); for (let x = 0; x < 16; x += 4) p.vline(x, 0, 16, 3); p.px(2, 3, 3); p.px(6, 12, 3); p.px(10, 6, 3); p.rect(0, 0, 16, 2, 0); });
  D('shed_floor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.dither(0, 0, 16, 16, 2, 1); p.rect(3, 4, 2, 1, 2); p.rect(10, 11, 3, 1, 2); });
  D('deck', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); for (let y = 0; y < 16; y += 4) p.hline(0, y, 16, 2); p.px(2, 2, 3); p.px(13, 10, 3); });
  D('rail', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.px(4, 3, 0); p.px(12, 9, 0);
    p.rect(0, 9, 16, 2, 1); p.hline(0, 9, 16, 0); p.vline(2, 9, 7, 1); p.vline(10, 9, 7, 1);
  });
  D('night_sky', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.px(3, 4, 0); p.px(12, 2, 1); p.px(9, 11, 0); p.px(1, 13, 1); });
  D('valley', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.px(5, 6, 'G'); p.px(6, 6, 'G'); p.px(11, 10, 'G'); p.px(2, 12, 1); p.px(13, 3, 1); });

  // ---------------------------------------------------------------- shared things
  D('sign_post', 16, 16, (p) => { p.box(1, 2, 14, 8, 0, 3); p.hline(3, 4, 10, 2); p.hline(3, 7, 8, 2); p.rect(7, 10, 2, 6, 3); });
  D('note_wall', 16, 16, (p) => { p.box(4, 3, 8, 9, 0, 3); p.hline(5, 5, 6, 2); p.hline(5, 7, 5, 2); p.hline(5, 9, 6, 2); p.px(7, 3, 3); });
  D('lantern_out', 16, 16, (p) => {
    p.rbox(4, 4, 8, 11, 0, 3); p.rect(5, 2, 6, 2, 3); p.rect(7, 9, 2, 5, 1); p.px(8, 8, 3);
    p.px(9, 6, 2); p.px(8, 5, 2); p.px(9, 4, 2); // a curl of smoke
  });
  D('lantern_lit', 16, 16, (p) => {
    p.rbox(4, 4, 8, 11, 0, 3); p.rect(5, 2, 6, 2, 3); p.rect(7, 10, 2, 4, 1);
    p.rect(7, 7, 2, 3, 'G'); p.px(8, 6, 'G');
  });
  D('lantern_new', 16, 16, (p) => { p.rbox(4, 4, 8, 11, 0, 3); p.rect(5, 2, 6, 2, 3); p.rect(7, 6, 2, 8, 0); p.vline(7, 6, 8, 1); p.px(8, 5, 3); });

  // ---------------------------------------------------------------- music
  audio.tracks.snowfall = {
    bpm: 80,
    voices: [
      { type: 'triangle', vol: 0.06, notes: `
        E5:1 G5:1 A5:2 | G5:1 E5:1 D5:2 | C5:1 D5:1 E5:1 G5:1 | E5:4
        A5:1 G5:1 E5:2 | D5:1 C5:1 A4:2 | B4:1 C5:1 D5:1 E5:1 | C5:4` },
      { type: 'sine', vol: 0.05, notes: `C3:4 | G2:4 | A2:4 | E2:4 | F2:4 | C3:4 | G2:4 | C3:4` },
      { type: 'square', vol: 0.012, notes: `R:3 G6:1 | R:4 | R:3 E6:1 | R:2 C7:1 R:1 | R:3 A6:1 | R:4 | R:3 D6:1 | R:2 G6:1 R:1` },
    ],
  };
  audio.tracks.gondola = {
    bpm: 92,
    voices: [
      { type: 'triangle', vol: 0.06, notes: `
        A4:1 C5:1 E5:1 A5:1 | G5:2 E5:2 | F5:1 E5:1 D5:1 C5:1 | B4:2 E5:2
        A4:1 C5:1 E5:1 A5:1 | B5:2 G#5:2 | A5:1 E5:1 C5:1 B4:1 | A4:4` },
      { type: 'sine', vol: 0.05, notes: `A2:4 | C3:4 | D3:4 | E3:4 | A2:4 | E3:4 | A2:2 E2:2 | A2:4` },
    ],
  };
  audio.tracks.homecoming = {
    bpm: 104,
    voices: [
      { type: 'triangle', vol: 0.07, notes: `
        C5:1 E5:1 G5:1 C6:1 | B5:1 G5:1 E5:2 | F5:1 A5:1 C6:1 A5:1 | G5:4
        E5:1 G5:1 C6:1 E6:1 | D6:1 B5:1 G5:2 | A5:1 F5:1 D5:1 B4:1 | C5:4` },
      { type: 'sine', vol: 0.05, notes: `C3:4 | G2:4 | F2:4 | C3:4 | C3:4 | G2:4 | F2:2 G2:2 | C3:4` },
      { type: 'square', vol: 0.015, notes: `R:2 C7:1 R:1 | R:4 | R:2 A6:1 R:1 | R:4 | R:2 E7:1 R:1 | R:4 | R:2 F6:1 R:1 | R:4` },
    ],
  };

  // ---------------------------------------------------------------- the remote
  const RW = (ER.rewind = {});
  const lines = (t) => (Array.isArray(t) ? t : [t]);

  RW.rules = (ctx) => ctx.paper({
    title: 'UNIVERSAL REMOTE',
    lines: ['◀◀ REWIND: takes a', 'thing back to how it', 'was before.', '▶▶ FAST-FORWARD:', 'takes it on to what', 'happens next, if it', 'is left alone.', 'Things only. Never', 'people or animals!'],
  });

  RW.remoteItem = {
    name: 'Remote',
    icon: ['.....kkk....', '....kSSSk...', '....kSrSk...', '....kSSSk...', '....kwkwk...', '....kSSSk...', '....kwSwk...', '....kSSSk...', '....kSwSk...', '....kSSSk...', '....kSSSk...', '.....kkk....'],
    examine: async (ctx) => {
      if (ctx.flag('remoteDead')) { await ctx.say('The little red light has gone out. You press every button. Nothing.', 'The remote is ice cold. So are the batteries inside it.'); return; }
      await ctx.say('Your 10p remote from the car-boot sale. The writing on the back is worn, but you can still read it.');
      await RW.rules(ctx);
      await ctx.say('Hold it and tap a thing to point it there. To use it on something in your bag, COMBINE them.');
    },
    onUse: async (ctx, target) => { await RW.zap(ctx, target); },
  };

  // ---- the VCR look: tracking lines and an on-screen display.
  RW.fx = null;
  RW.drawOverlay = (g, ctx) => {
    const f = RW.fx;
    if (!f) return;
    const t = ctx.frame - f.t;
    if (t > 46) { RW.fx = null; return; }
    if (t < 30) {
      for (let k = 0; k < 3; k++) {
        const y = ((t * (5 + k * 3) + k * 47) % 150) - 4;
        g.fillStyle = gfx.color(k % 2 ? 0 : 3, 'light');
        for (let x = (t + k) % 3; x < 160; x += 3) g.fillRect(x, y, 2, 1 + (k === 1 ? 1 : 0));
        g.fillStyle = gfx.color(1, 'light');
        g.fillRect(0, y + 2, 160, 1);
      }
    }
    if ((t >> 3) % 2 === 0 || t > 20) {
      const label = f.dir === 'rew' ? '◀◀ REW' : '▶▶ FF';
      font.draw(g, label, 7, 7, gfx.color(3, 'light'));
      font.draw(g, label, 6, 6, gfx.color(0, 'light'));
    }
  };
  RW.play = async (ctx, dir) => {
    RW.fx = { dir, t: ctx.frame };
    if (dir === 'rew') { ctx.tone('C6', 0.1, { slide: 'C5', type: 'square', vol: 0.04 }); setTimeout(() => ctx.tone('G5', 0.1, { slide: 'G4', type: 'square', vol: 0.04 }), 110); setTimeout(() => ctx.tone('E5', 0.16, { slide: 'C4', type: 'square', vol: 0.04 }), 220); }
    else { ctx.tone('C4', 0.1, { slide: 'C5', type: 'square', vol: 0.04 }); setTimeout(() => ctx.tone('G4', 0.1, { slide: 'G5', type: 'square', vol: 0.04 }), 110); setTimeout(() => ctx.tone('C5', 0.16, { slide: 'E6', type: 'square', vol: 0.04 }), 220); }
    await ctx.wait(420);
  };

  // ---- things with a tape of states.
  RW.cur = (o) => o.tape[o.pos];
  RW.state = (o) => o.states[RW.cur(o)] || {};
  RW.apply = (o) => {
    const s = RW.state(o);
    o.solid = s.solid !== false;
    o.walkable = !!s.walkable;
    o.hidden = !!s.hidden;
    o.layer = s.layer || o.baseLayer || 'normal';
    if (s.w) o.w = s.w; else if (o.baseW) o.w = o.baseW;
    if (s.x != null) o.x = s.x; else if (o.baseX != null) o.x = o.baseX;
    o.ox = s.ox != null ? s.ox : o.baseOx || 0;
    o.oy = s.oy != null ? s.oy : o.baseOy || 0;
  };
  // Record a change made some other way (picking it up, moving it...). It
  // records over whatever was left on the tape.
  RW.record = (o, state) => { o.tape = o.tape.slice(0, o.pos + 1); o.tape.push(state); o.pos = o.tape.length - 1; RW.apply(o); };
  RW.is = (o, ...st) => !!o && st.includes(RW.cur(o));

  // A thing: { id, x, y, name, tape: [...], pos, states: { key: { sprite,
  // text, solid, walkable, hidden, layer, w, x } }, future(ctx, o, state) ->
  // next state or null, on: { 'from>to' | 'rew:to' | 'ff:to' | 'to': text or
  // fn }, after(ctx, o, from, to, how), noPast, noFuture, look(ctx, o),
  // guard(ctx, o, dir), hold(ctx, o, dir) }
  RW.thing = (def) => {
    const o = Object.assign({ baseLayer: def.layer, baseW: def.w, baseX: def.x, baseOx: def.ox, baseOy: def.oy }, def);
    o.tape = def.tape.slice();
    o.pos = def.pos == null ? o.tape.length - 1 : def.pos;
    o.sprite = (ctx, ob) => { const s = RW.state(ob).sprite; return typeof s === 'function' ? s(ctx, ob) : s; };
    if (!def.onInteract) {
      o.onInteract = async (ctx, ob) => {
        if (ob.look) { await ob.look(ctx, ob); return; }
        const t = RW.state(ob).text;
        await ctx.say(...lines(typeof t === 'function' ? t(ctx, ob) : t || `A ${ob.name}.`));
      };
    }
    RW.apply(o);
    return o;
  };

  async function narrate(ctx, o, from, to, how) {
    const n = o.on && (o.on[from + '>' + to] || o.on[how + ':' + to] || o.on[to]);
    if (typeof n === 'function') await n(ctx, o, from, to, how);
    else if (n) await ctx.say(...lines(n));
    if (o.after) await o.after(ctx, o, from, to, how);
  }
  RW.back = async (ctx, o) => {
    if (o.rew) { await o.rew(ctx, o); return; }
    if (!o.tape) { await ctx.say(...lines(o.rewText || `You rewind the ${o.name || 'thing'}. Nothing changes. Nothing much has happened to it for a long time.`)); return; }
    if (o.pos === 0) { await ctx.say(...lines(typeof o.noPast === 'function' ? o.noPast(ctx, o) : o.noPast || `Nothing changes. That's as far back as it goes.`)); return; }
    const from = RW.cur(o); o.pos--; RW.apply(o);
    await narrate(ctx, o, from, RW.cur(o), 'rew');
  };
  RW.fwd = async (ctx, o) => {
    if (o.ff) { await o.ff(ctx, o); return; }
    if (!o.tape) { await ctx.say(...lines(o.ffText || `You fast-forward the ${o.name || 'thing'}. Nothing changes. Left alone, it'll stay just like this for years and years.`)); return; }
    const from = RW.cur(o);
    if (o.pos < o.tape.length - 1) { o.pos++; RW.apply(o); await narrate(ctx, o, from, RW.cur(o), 'ff'); return; }
    const next = o.future && o.future(ctx, o, from);
    if (!next) { await ctx.say(...lines(typeof o.noFuture === 'function' ? o.noFuture(ctx, o) : o.noFuture || 'Nothing changes. Left alone, nothing else is going to happen to it.')); return; }
    // A new array, never push(): the stage def's copy must stay untouched so
    // RESTART starts from a fresh tape.
    o.tape = o.tape.concat([next]); o.pos++; RW.apply(o);
    await narrate(ctx, o, from, next, 'ff');
  };

  const PLACE = 'That\'s part of the building. The remote only works on THINGS, not on walls and floors and doors.';
  RW.tileName = (ctx) => {
    const [fx, fy] = ctx.game.facing();
    const t = ctx.game.room.map[fy] && ctx.game.room.map[fy][fx];
    return t;
  };
  // Point the remote at a thing (or at nothing).
  RW.zap = async (ctx, o) => {
    if (ctx.flag('remoteDead')) { await ctx.say('You point it and press the buttons. Nothing happens. The little red light won\'t come on.'); return; }
    if (!o) {
      const t = RW.tileName(ctx);
      if (t && t.solid) await ctx.say(...lines(t.place || ['You point the remote at it and press the buttons. Nothing happens.', PLACE]));
      else await ctx.say('There\'s nothing there to point it at.');
      return;
    }
    if (o.person) { await ctx.say('NEVER AT PEOPLE. It says so right on the back, in big letters.'); return; }
    if (o.animal) { await ctx.say(...lines(o.animalText || 'Never at animals, either. It says so on the back.')); return; }
    if (o.place) { await ctx.say(...lines(typeof o.place === 'string' ? o.place : PLACE)); return; }
    if (o.dark && o.dark(ctx, o)) { await ctx.say('It\'s too dark to see what you\'d be pointing at.'); return; }
    const opts = ['◀◀ REWIND', '▶▶ FAST-FORWARD', 'CANCEL'];
    const i = await ctx.ask(`Point the remote at the ${o.name || 'thing'}?`, opts);
    if (i !== 0 && i !== 1) return;
    const dir = i === 0 ? 'rew' : 'ff';
    // guard(ctx, o, dir) -> text: you think better of it before pressing.
    const no = o.guard && o.guard(ctx, o, dir);
    if (no) { await ctx.say(...lines(no)); return; }
    await RW.play(ctx, dir);
    // hold(ctx, o, dir) -> text: something stops the change once it starts
    // (a rope holding a cable car back, say). Nothing changes.
    const held = o.hold && o.hold(ctx, o, dir);
    if (held) { await ctx.say(...lines(held)); return; }
    if (dir === 'rew') await RW.back(ctx, o); else await RW.fwd(ctx, o);
  };
  // The remote on something in your bag. Items say what happens with rew/ff.
  RW.zapItem = async (ctx, id) => {
    if (ctx.flag('remoteDead')) { await ctx.say('Nothing happens. The little red light won\'t come on.'); return; }
    const item = ctx.game.items[id];
    const opts = ['◀◀ REWIND', '▶▶ FAST-FORWARD', 'CANCEL'];
    const i = await ctx.ask(`Point the remote at the ${item.name.toLowerCase()}?`, opts);
    if (i === 0) { await RW.play(ctx, 'rew'); if (typeof item.rew === 'function') await item.rew(ctx); else await ctx.say(...lines(item.rew || 'Nothing changes. Nothing much has happened to it lately.')); }
    else if (i === 1) { await RW.play(ctx, 'ff'); if (typeof item.ff === 'function') await item.ff(ctx); else await ctx.say(...lines(item.ff || 'Nothing changes. Left alone in your bag, it\'ll stay just like this.')); }
  };
  // Combine entries so every item can have the remote pointed at it.
  RW.combos = (items, extra) => {
    const c = Object.assign({}, extra || {});
    for (const id in items) if (id !== 'remote' && !c['remote+' + id]) c['remote+' + id] = (ctx) => RW.zapItem(ctx, id);
    return c;
  };

  RW.near = (ctx, x, y) => Math.abs(ctx.player.x - x) + Math.abs(ctx.player.y - y) <= 1;
})();
