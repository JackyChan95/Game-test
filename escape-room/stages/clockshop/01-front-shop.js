// CLOCK SHOP 1 - THE FRONT SHOP (pendulums and mirrors)
// - The time lock on the workshop door needs winding, and then setting to
//   "the hour the WALL CLOCK stopped" (Grandpa's note).
// - The winding key is locked inside the grandfather clock, which runs slow.
//   Its tag: tune it to the metronome and it will open. A poster explains
//   pendulums: a SHORT pendulum swings FAST. Raise the bob until it swings in
//   time with the metronome (the tuner shows both swinging side by side).
// - The wall clock is hidden behind a tall cabinet bolted to the floor. The
//   only way to see it is in the hat mirror, where it's flipped: the hand
//   seems to point at 4, but really it's 8. (The clock has no numbers.)
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;

  const TARGET = 3, START_LEN = 6, STOPPED = 8;
  const period = (L) => Math.round(26 * Math.sqrt(L));
  const swing = (t, L) => 0.38 * Math.sin((t / period(L)) * Math.PI * 2);

  // ---------------------------------------------------------------- sprites
  D('cabinet', 16, 32, (p) => {
    p.box(0, 0, 16, 32, 1, 3); p.rect(2, 2, 12, 26, 2);
    for (let y = 4; y < 26; y += 6) { p.hline(2, y + 4, 12, 3); for (let x = 3; x < 13; x += 4) p.ring(x + 1, y + 1, 1, 0); }
  });
  D('hatmirror', 16, 16, (p) => {
    p.rect(7, 12, 2, 3, 3); p.rect(4, 14, 8, 2, 3);
    p.rbox(3, 0, 10, 13, 0, 3); p.line(5, 9, 9, 3, 1); p.line(6, 10, 10, 4, 1);
    p.rect(1, 0, 4, 2, 2); p.px(2, 2, 2);
  });
  D('metronome', 16, 16, (p) => { p.box(1, 10, 14, 6, 1, 3); p.line(4, 10, 7, 2, 3); p.line(12, 10, 9, 2, 3); p.hline(7, 2, 3, 3); p.vline(8, 4, 6, 2); });
  D('pendposter', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); p.line(5, 3, 3, 9, 3); p.circle(3, 9, 1, 3); p.line(11, 3, 12, 7, 3); p.circle(12, 7, 1, 3); });

  function drawGrandfather(g, sx, sy, ctx) {
    const P = gfx.painter(g);
    P.box(sx + 1, sy, 14, 32, 1, 3); P.rect(sx + 3, sy + 2, 10, 10, 3); P.circle(sx + 8, sy + 7, 4, 0);
    P.vline(sx + 8, sy + 4, 3, 3); P.px(sx + 9, sy + 7, 3);
    P.rect(sx + 3, sy + 13, 10, 16, ctx.flag('tuned') ? 2 : 3);
    const L = ctx.flag('L') || START_LEN, a = swing(ctx.frame, L), len = 4 + L * 1.6;
    const bx = Math.round(sx + 8 + Math.sin(a) * len), by = Math.round(sy + 14 + Math.cos(a) * len);
    P.line(sx + 8, sy + 14, bx, by, 1); P.rect(bx - 1, by - 1, 3, 3, 0);
    P.rect(sx + 2, sy + 29, 12, 3, 3);
  }

  // ---------------------------------------------------------------- the tuner
  class Tuner extends ui.Layer {
    constructor(L) { super(); this.L = L; this.tc = 0; this.tm = 0; }
    update(inp) {
      if (inp.repeat('up')) this.set(this.L - 1);
      if (inp.repeat('down')) this.set(this.L + 1);
      if (this.raise) { this.raise = false; this.set(this.L - 1); }
      if (this.lower) { this.lower = false; this.set(this.L + 1); }
      // A tick at each end of each swing: low for the clock, high for the metronome.
      const c = Math.floor(this.t / (period(this.L) / 2)), m = Math.floor(this.t / (period(TARGET) / 2));
      if (c !== this.tc) { this.tc = c; audio.tone(220, 0.04, { type: 'square', vol: 0.04 }); }
      if (m !== this.tm) { this.tm = m; audio.tone(880, 0.03, { type: 'square', vol: 0.03 }); }
      if (inp.pressed('A') || this.ok) { audio.sfx('select'); this.done(this.L); }
      else if (inp.pressed('B')) { audio.sfx('cancel'); this.done(this.L); }
    }
    set(L) { L = Math.max(1, Math.min(7, L)); if (L !== this.L) { this.L = L; audio.sfx('click'); } }
    click(x, y) { if (y < 112) return; if (x < 56) this.raise = true; else if (x < 104) this.lower = true; else this.ok = true; }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      font.draw(g, 'BIG CLOCK', 18, 10, gfx.ui(3)); font.draw(g, 'METRONOME', 92, 10, gfx.ui(3));
      // The clock's pendulum hangs down; the bob slides up and down the rod.
      const a = swing(this.t, this.L), rod = 74, bob = 10 + this.L * 9;
      P.rect(42, 22, 12, 3, 3);
      P.line(48, 24, Math.round(48 + Math.sin(a) * rod), Math.round(24 + Math.cos(a) * rod), 2);
      P.circle(Math.round(48 + Math.sin(a) * bob), Math.round(24 + Math.cos(a) * bob), 6, 3);
      P.circle(Math.round(48 + Math.sin(a) * bob), Math.round(24 + Math.cos(a) * bob), 4, 1);
      // The metronome ticks upside down, at just the right speed.
      const b = swing(this.t, TARGET);
      P.box(96, 92, 32, 14, 1, 3);
      P.line(112, 92, Math.round(112 + Math.sin(b) * 60), Math.round(92 - Math.cos(b) * 60), 3);
      P.rect(Math.round(112 + Math.sin(b) * 40) - 2, Math.round(92 - Math.cos(b) * 40) - 2, 5, 5, 3);
      ui.button(g, 'RAISE', 8, 118); ui.button(g, 'LOWER', 56, 118); ui.button(g, 'DONE', 110, 118);
    }
  }

  // ---------------------------------------------------------------- the mirror
  function mirrorView(g, x, y, w) {
    const P = gfx.painter(g, 'light');
    P.rbox(x + 14, y + 4, w - 28, 92, 1, 3); P.rbox(x + 18, y + 8, w - 36, 84, 0, 2);
    // The wall clock, peeking over the top of the cabinet, flipped.
    const cx = x + w / 2, cy = y + 42;
    P.circle(cx, cy, 26, 3); P.circle(cx, cy, 24, 0);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, r1 = k % 3 ? 20 : 17;
      P.line(Math.round(cx + Math.sin(a) * r1), Math.round(cy - Math.cos(a) * r1), Math.round(cx + Math.sin(a) * 22), Math.round(cy - Math.cos(a) * 22), 3);
    }
    P.circle(cx, cy - 13, 2, 3);
    // Real hour STOPPED, seen in a mirror: the angle flips left to right.
    const ah = -(STOPPED / 12) * Math.PI * 2;
    for (let d = -1; d <= 1; d++) P.line(cx + d, cy, Math.round(cx + Math.sin(ah) * 13) + d, Math.round(cy - Math.cos(ah) * 13), 3);
    P.line(cx, cy, cx, cy - 19, 3);
    P.circle(cx, cy, 2, 3);
    font.draw(g, 'OTTO', cx - 12, cy + 11, gfx.ui(2), { mirror: true });
    P.rect(x + 18, y + 76, w - 36, 16, 2); P.hline(x + 18, y + 76, w - 36, 3);
    ['The wall clock, seen', 'in the mirror over the', 'top of the cabinet.'].forEach((l, i) => font.draw(g, l, x + 8, y + 94 + i * 10, gfx.ui(3)));
  }

  ER.registerStage({
    story: 'clockshop',
    id: 'frontshop',
    title: 'The Front Shop',
    short: 'Front Shop',
    blurb: 'The time lock clicked shut, and the clocks all stopped.',
    music: 'room',
    start: { room: 'shop', x: 5, y: 7, dir: 'up' },
    intro: [
      "You're minding Grandpa Otto's clock shop while he's away at the Town Clock Festival.",
      'At closing time the lights flicker... and CLUNK. The shop\'s time lock slams shut. Every clock in the shop stops ticking.',
      'Every clock, except one big, slow TOCK... TOCK...',
    ],
    tiles: { W: { sprite: 'wall_shop', solid: true } },

    items: {
      windkey: {
        name: 'Winding key', desc: 'A brass key with a square end, for winding clocks.',
        icon: ['............','....kkkk....','...kyyyyk...','...kykkyk...','...kyyyyk...','....kkkk....','.....kk.....','.....ky.....','.....ky.....','....kkkk....','....kyyk....','....kkkk....'],
      },
    },

    rooms: {
      shop: {
        map: [
          'WWWWWWWWWWWW',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
        ],
        objects: [
          { id: 'cuckoo1', x: 1, y: 0, sprite: 'cuckoo', text: 'A cuckoo clock. Silent. The little bird is stuck halfway out.' },
          {
            id: 'grandfather', x: 2, y: 0, h: 2, draw: drawGrandfather,
            onInteract: async (ctx) => {
              if (ctx.flag('tuned')) return ctx.say('The big clock ticks along, perfectly in time with the metronome.');
              await ctx.paper({ title: "GRANDPA'S TAG", lines: ['This old clock runs', 'SLOW, and it guards', 'my winding key.', '', 'Tune it to tick in', 'time with the', 'metronome, and its', 'little door opens.'] });
              const L = await ctx.open(new Tuner(ctx.flag('L') || START_LEN));
              ctx.set('L', L);
              if (L !== TARGET) return ctx.say(L < TARGET ? 'TICKTICKTICK! Now the clock is racing ahead of the metronome.' : 'Tock...... tock...... Still slower than the metronome.');
              ctx.set('tuned'); ctx.sfx('solve');
              await ctx.say('Tick, tock, tick, tock... the big clock and the metronome swing together, perfectly in time.', 'BONG! A little door in the clock pops open.');
              await ctx.give('windkey');
            },
          },
          { id: 'pendposter', x: 4, y: 0, sprite: 'pendposter', onInteract: async (ctx) => { await ctx.paper({ title: 'PENDULUMS', lines: ['A pendulum is a', 'weight on a rod.', '', 'LONG pendulum: slow,', 'lazy swings.', 'SHORT pendulum: fast!', '', 'Slide the weight UP', 'to make it shorter.'] }); ctx.set('readPend'); } },
          { id: 'cuckoo2', x: 6, y: 0, sprite: 'cuckoo', text: 'A cuckoo clock carved with tiny pine trees. Stopped.' },
          { id: 'cuckoo3', x: 7, y: 0, sprite: 'cuckoo', text: 'A cuckoo clock shaped like a little house. Stopped.' },
          {
            id: 'cabinet', x: 9, y: 0, h: 2, sprite: 'cabinet',
            text: ['A tall cabinet full of pocket watches, bolted firmly to the floor.', "There's a clock on the wall behind it. You can hear nothing, and you can't see its face."],
          },
          {
            id: 'door', x: 11, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'door_open' : 'timelock'),
            onInteract: async (ctx) => {
              if (ctx.flag('out')) return;
              if (!ctx.flag('wound')) return ctx.say('The workshop door, held by the TIME LOCK. Its dial is wound right down.', 'There is a small square hole beside it, for a winding key.');
              const h = await ctx.clock({ initial: 12 });
              if (h == null) return;
              if (h !== STOPPED) { ctx.sfx('error'); return ctx.say(`You set the time lock to ${h} o'clock. Clunk. It stays locked.`); }
              ctx.set('out'); ctx.sfx('unlock');
              await ctx.say(`${STOPPED} o'clock. The time lock whirs... CLICK! The workshop door swings open.`);
              await ctx.win(['The front door is still locked, though. It\'s chained to the great clock up in the tower...', '...and to get up there, you\'ll have to go through Grandpa\'s workshop.']);
            },
            onUse: {
              windkey: async (ctx) => {
                ctx.set('wound'); ctx.take('windkey'); ctx.sfx('click');
                await ctx.say('Crank, crank, crank. The time lock winds up and its dial starts to glow. Now it wants an hour.');
              },
            },
          },
          {
            id: 'counter', x: 3, y: 4, w: 4, draw: (g, sx, sy) => { for (let i = 0; i < 4; i++) gfx.blit(g, 'counter', sx + i * 16, sy); },
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'A NOTE FROM GRANDPA', lines: ['If the power cuts out', 'the TIME LOCK shuts!', '', 'To open it: wind it', 'up, then set it to', 'the hour the WALL', 'CLOCK stopped at.', '', '    Love, Grandpa'] });
              ctx.set('readNote');
            },
          },
          { id: 'metronome', x: 7, y: 4, sprite: 'metronome', text: 'A metronome, ticking steadily: tick, tick, tick. Grandpa uses it to check his clocks.' },
          {
            id: 'mirror', x: 9, y: 6, sprite: 'hatmirror',
            onInteract: async (ctx) => {
              if (!ctx.flag('readMirrorSign')) {
                await ctx.say('A tall mirror, for trying on hats. There\'s a sign stuck to it.');
                await ctx.paper({ title: 'MIRROR, MIRROR', lines: ['Everything in a', 'mirror is flipped', 'left to right.', '', 'Wave your RIGHT hand,', 'and mirror-you waves', 'their LEFT!'] });
                ctx.set('readMirrorSign');
              }
              ctx.set('sawMirror');
              await ctx.paper({ draw: mirrorView });
            },
          },
          { id: 'plant', x: 0, y: 8, sprite: 'plant', text: 'A potted fern. It\'s the only thing in here that doesn\'t tick.' },
          { id: 'hats', x: 11, y: 7, sprite: 'crate', text: 'A box of hats for the mirror. Grandpa says every clockmaker needs a good hat.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readNote'), hints: ['Grandpa left a note on the counter.'] },
      {
        done: (ctx) => ctx.flag('tuned'),
        hints: ['The time lock needs winding. Read the tag on the big clock.', 'Read the pendulum poster. Is the big clock too fast, or too slow?', 'The big clock is too slow: RAISE the weight a few times, until it swings exactly with the metronome.'],
      },
      { done: (ctx) => ctx.flag('wound'), hints: ['Use the winding key on the time lock.'] },
      {
        done: (ctx) => ctx.flag('out'),
        hints: ["The wall clock is hidden behind the cabinet. Can you see it some other way?", 'Look in the hat mirror. Remember, mirrors flip left and right.', "In the mirror the hand points to 4. Flipped back, that's 8 o'clock."],
      },
    ],
  });
})();
