// CLOCK SHOP 3 - THE CLOCK TOWER (sand timers)
// - Grandpa made his bells "pigeon-proof": press START, then STRIKE exactly
//   9 minutes later. Every clock is stopped, so there's nothing to time it
//   with... except a 4-minute and a 7-minute sand timer.
// - The 4 is on the shelf. Pigeons have dragged the shiny 7 into their nest
//   on top of a tall post: push the crate under it and climb up.
// - The timer machine: time only runs while sand flows, and pauses with a
//   PING whenever a glass runs out, so it's about thinking, not reflexes.
//   Solution: START, flip both, GO. At 4: flip the 4. At 7: flip the 7.
//   At 8 (the 4 runs out again) the 7 has run for 1 minute: flip it, and
//   that 1 minute runs out at exactly 9. STRIKE!
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;

  const TARGET = 9, PER_MIN = 60;
  const NEST = [2, 5], UNDER = [2, 6], CRATE_HOME = [6, 6];

  // ---------------------------------------------------------------- timer
  class Timers extends ui.Layer {
    constructor() {
      super();
      this.glass = [{ cap: 4, top: 0 }, { cap: 7, top: 0 }];
      this.started = false; this.paused = false; this.time = 0; this.sel = 0;
      this.msg = 'Press START to begin.'; this.won = 0;
    }
    reset(msg) { this.started = false; this.paused = false; this.time = 0; this.glass.forEach((gl) => (gl.top = 0)); this.msg = msg; }
    press(k) {
      if (this.won) return;
      if (k <= 1) {
        if (!this.started) { audio.sfx('error'); this.msg = 'Press START first.'; return; }
        const gl = this.glass[k]; gl.top = gl.cap - gl.top; audio.sfx('click');
        this.msg = `You flip the ${gl.cap}.` + (this.paused ? ' Then GO.' : '');
      } else if (k === 2) {
        if (!this.started) { this.started = true; this.paused = true; audio.sfx('switch'); this.msg = 'Started! Flip, then GO.'; }
        else if (this.paused) { this.paused = false; audio.sfx('select'); this.msg = 'Sand trickles...'; }
      } else if (k === 3) {
        if (!this.started) { audio.sfx('error'); this.msg = 'Press START first.'; return; }
        const off = this.time - TARGET;
        if (Math.abs(off) < 0.2) { this.won = 1; audio.sfx('solve'); this.msg = 'BONG!'; return; }
        audio.sfx('error'); this.reset(off < 0 ? 'Too early! Start again.' : 'Too late! Start again.');
      } else { audio.sfx('cancel'); this.done(null); }
    }
    update(inp) {
      if (inp.repeat('right') || inp.repeat('down')) { this.sel = (this.sel + 1) % 5; audio.sfx('move'); }
      if (inp.repeat('left') || inp.repeat('up')) { this.sel = (this.sel + 4) % 5; audio.sfx('move'); }
      if (inp.pressed('A')) this.press(this.sel);
      if (inp.pressed('B')) this.press(4);
      if (this.won && ++this.won > 50) { this.done('win'); return; }
      if (!this.started || this.paused || this.won) return;
      const dt = 1 / PER_MIN;
      this.time += dt;
      const pings = [];
      for (const gl of this.glass) {
        if (gl.top <= 0) continue;
        gl.top -= dt;
        if (gl.top <= 1e-6) { gl.top = 0; pings.push(gl.cap); }
      }
      if (pings.length) {
        this.time = Math.round(this.time * 1000) / 1000;
        this.paused = true; audio.tone(1760, 0.08, { type: 'triangle', vol: 0.06 });
        this.msg = `PING! The ${pings.join('+')} ran out!`;
      }
    }
    click(x, y) {
      for (const [k, bx, by, w] of this.buttons()) if (ui.inR(x, y, bx, by, w, 13)) { this.sel = k; this.press(k); return; }
    }
    buttons() {
      const go = !this.started ? 'START' : 'GO';
      return [[0, 'FLIP 4', 8, 104], [1, 'FLIP 7', 58, 104], [2, go, 8, 120], [3, 'STRIKE', 58, 120], [4, 'BACK', 112, 120]]
        .map(([k, l, x, y]) => [k, x, y, l.length * 6 + 8, l]);
    }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      font.draw(g, 'PIGEON-PROOF BELLS', 26, 10, gfx.ui(3));
      this.glass.forEach((gl, i) => {
        const cx = 48 + i * 64, top = 24, hgt = 46;
        P.rect(cx - 16, top - 3, 32, 3, 3); P.rect(cx - 16, top + hgt, 32, 3, 3);
        // Glass outline: two triangles meeting at a narrow waist.
        for (let y = 0; y < hgt; y++) {
          const half = Math.round(Math.abs(y - hgt / 2) * 0.48) + 1;
          P.px(cx - half - 1, top + y, 3); P.px(cx + half + 1, top + y, 3);
        }
        const tf = gl.top / gl.cap, bf = 1 - tf;
        // Sand in the top bulb sits low, near the waist; in the bottom, it piles up.
        for (let y = 0; y < hgt / 2; y++) {
          const half = Math.round(Math.abs(y - hgt / 2) * 0.48);
          if (y >= hgt / 2 - tf * (hgt / 2 - 2)) P.rect(cx - half, top + y, half * 2 + 1, 1, 2);
        }
        for (let y = hgt / 2; y < hgt; y++) {
          const half = Math.round(Math.abs(y - hgt / 2) * 0.48);
          if (y >= hgt - bf * (hgt / 2 - 2)) P.rect(cx - half, top + y, half * 2 + 1, 1, 2);
        }
        if (gl.top > 0 && this.started && !this.paused) P.vline(cx, top + hgt / 2, 6 + (this.t % 3) * 3, 2);
        font.draw(g, `${gl.cap} MIN`, cx - 15, top + hgt + 5, gfx.ui(3));
      });
      font.draw(g, this.msg, 80 - Math.min(this.msg.length, 24) * 3, 90, gfx.ui(3));
      for (const [k, x, y, w, l] of this.buttons()) {
        ui.button(g, l, x, y);
        if (k === this.sel && (this.t >> 4) % 2) { g.fillStyle = gfx.ui(3); g.fillRect(x - 3, y + 4, 2, 5); }
      }
    }
  }

  // ---------------------------------------------------------------- sprites
  D('floor_tower', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 7, 16, 1); p.hline(0, 15, 16, 1); p.vline(4, 0, 7, 1); p.vline(12, 8, 7, 1); });
  D('wall_tower', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 2, 2);
    for (let y = 2; y < 13; y += 4) { p.hline(0, y + 3, 16, 2); for (let x = (y % 8 === 2 ? 2 : 6); x < 16; x += 8) p.vline(x, y, 4, 2); }
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('bigworks', 32, 32, (p) => {
    p.rect(0, 0, 32, 30, 3);
    for (const [x, y, r] of [[9, 9, 7], [22, 12, 5], [14, 22, 6]]) { p.circle(x, y, r, 2); p.circle(x, y, r - 2, 1); p.circle(x, y, 1, 3); }
    p.rect(0, 30, 32, 2, 2);
  });
  D('strikebox', 16, 16, (p) => { p.box(1, 3, 14, 13, 1, 3); p.rect(3, 5, 4, 3, 0); p.rect(9, 5, 4, 3, 2); p.circle(8, 12, 2, 3); });
  D('shelf_glass', 16, 16, (p) => { p.box(0, 10, 16, 3, 1, 3); p.rect(5, 2, 6, 1, 3); p.rect(5, 9, 6, 1, 3); p.line(6, 3, 9, 8, 2); p.line(9, 3, 6, 8, 2); p.rect(7, 7, 2, 2, 2); });
  D('shelf_bare', 16, 16, (p) => { p.box(0, 10, 16, 3, 1, 3); p.rect(2, 7, 4, 3, 2); });
  D('nestpost', 16, 16, (p) => {
    p.rect(7, 4, 2, 12, 3); p.rect(4, 14, 8, 2, 3);
    p.rbox(2, 0, 12, 5, 2, 3); p.px(5, 1, 1); p.px(10, 2, 1);
  });
  D('feathers', 16, 16, (p) => { p.line(3, 4, 6, 7, 2); p.line(10, 9, 13, 11, 2); p.line(6, 12, 8, 13, 2); });
  D('pigeon_0', 16, 16, (p) => { p.circle(8, 10, 4, 2); p.circle(11, 6, 2, 2); p.px(13, 6, 3); p.px(11, 5, 3); p.rect(6, 14, 1, 2, 3); p.rect(9, 14, 1, 2, 3); });
  D('pigeon_1', 16, 16, (p) => { p.circle(8, 10, 4, 2); p.circle(12, 8, 2, 2); p.px(14, 8, 3); p.px(12, 7, 3); p.rect(6, 14, 1, 2, 3); p.rect(9, 14, 1, 2, 3); });

  const crateUnder = (ctx) => { const c = ctx.obj('crate'); return c.x === UNDER[0] && c.y === UNDER[1]; };

  ER.registerStage({
    story: 'clockshop',
    id: 'tower',
    title: 'The Clock Tower',
    short: 'Tower',
    blurb: 'Make the great clock strike midnight.',
    music: 'room',
    start: { room: 'tower', x: 6, y: 8, dir: 'up' },
    intro: [
      'The top of the clock tower. Wind whistles through the slats, and pigeons coo in the rafters.',
      'Somewhere below, the town is waiting for the great clock to strike midnight... and unlock Grandpa\'s front door.',
    ],
    tiles: { W: { sprite: 'wall_tower', solid: true }, f: { sprite: 'floor_tower' } },

    items: {
      glass4: {
        name: '4-minute timer', desc: 'A sand timer. Turned over, its sand takes exactly 4 minutes to run through.',
        icon: ['..kkkkkkkk..','...kyyyyk...','...kwwwwk...','....kwwk....','.....kk.....','.....kk.....','....kyyk....','...kyyyyk...','..kkkkkkkk..','............','............','............'],
      },
      glass7: {
        name: '7-minute timer', desc: 'A bigger sand timer. Its sand takes exactly 7 minutes to run through.',
        icon: ['.kkkkkkkkkk.','..kyyyyyyk..','..kwwwwwwk..','...kwwwwk...','....kwwk....','.....kk.....','....kyyk....','...kyyyyk...','..kyyyyyyk..','.kkkkkkkkkk.','............','............'],
      },
    },

    rooms: {
      tower: {
        map: [
          'WWWWWWWWWWWW',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
          'ffffffffffff',
        ],
        objects: [
          { id: 'feathers', x: UNDER[0], y: UNDER[1], sprite: 'feathers', layer: 'floor', solid: false, text: 'Feathers and twigs, dropped from the nest above.' },
          {
            id: 'note', x: 1, y: 0, sprite: 'plaque',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'PIGEON-PROOF BELLS', lines: ['Pigeons kept landing', 'on my bell lever! So', 'now it only works', 'like this:', '', 'Press START, then', 'press STRIKE exactly', '9 minutes later.', '            - Otto'] });
              ctx.set('readNote');
            },
          },
          { id: 'works', x: 4, y: 0, w: 2, h: 2, sprite: 'bigworks', text: ['The great clock\'s works: huge gears as big as wagon wheels.', 'All perfectly still. Waiting.'] },
          {
            id: 'shelf', x: 10, y: 0, sprite: (ctx) => (ctx.flag('got4') ? 'shelf_bare' : 'shelf_glass'),
            onInteract: async (ctx) => {
              if (ctx.flag('got4')) return ctx.say('A shelf with an oil can and some rags. There\'s a ring in the dust where something bigger used to stand, too.');
              ctx.set('got4');
              await ctx.say('On the shelf: a sand timer labelled 4 MINUTES. Next to it, a ring in the dust where another, bigger timer used to stand.');
              await ctx.give('glass4');
            },
          },
          {
            id: 'nest', x: NEST[0], y: NEST[1], sprite: 'nestpost',
            onInteract: async (ctx) => {
              if (ctx.flag('got7')) return ctx.say('An empty pigeon nest, high on a post.');
              if (!crateUnder(ctx)) return ctx.say('A pigeon nest, way up on top of a tall post. Something in it glints: glass and brass!', "It's much too high to reach.");
              ctx.set('got7'); ctx.sfx('rustle');
              await ctx.say('You climb up onto the crate and peek into the nest. Among the shiny bottle caps and buttons...');
              await ctx.say('...a big sand timer, labelled 7 MINUTES! The pigeons coo crossly as you take it.');
              await ctx.give('glass7');
            },
          },
          { id: 'crate', x: CRATE_HOME[0], y: CRATE_HOME[1], sprite: 'crate', pushable: true, text: 'A sturdy wooden crate. You could stand on it.' },
          { id: 'pigeon', x: 9, y: 3, frames: ['pigeon_0', 'pigeon_1'], frameTime: 40, text: 'A pigeon. It looks at you, then at your shiny buttons. Then back at you.' },
          {
            id: 'strike', x: 8, y: 1, sprite: 'strikebox',
            onInteract: async (ctx) => {
              if (!ctx.has('glass4') || !ctx.has('glass7')) {
                await ctx.say('The bell machine. Two big buttons: START and STRIKE.');
                if (!ctx.flag('readNote')) return ctx.say("There's a note from Grandpa on the wall.");
                return ctx.say(ctx.has('glass4') ? 'With only a 4-minute timer, there\'s no way to time 9 minutes. You need something else.' : 'With every clock stopped, how will you time 9 minutes?');
              }
              const r = await ctx.open(new Timers());
              if (r !== 'win') return;
              ctx.set('won'); ctx.shake(30);
              for (let i = 0; i < 12; i++) ctx.after(i * 450, () => audio.tone(196, 0.5, { type: 'triangle', vol: 0.1 }));
              await ctx.say('BONG... BONG... BONG... The great clock strikes twelve, ringing out over the whole sleeping town.');
              await ctx.wait(1200);
              ctx.sfx('win');
              await ctx.say('Far below, the shop\'s front door clicks open. A minute later, Grandpa Otto puffs up the tower stairs.', `"${ctx.name}! The whole festival heard it! I thought the old tower was broken for good." He beams. "A true clockmaker!"`);
              await ctx.win(['THE END of the Tick-Tock Shop.', 'Grandpa lets you put on the festival\'s big brass hat.']);
            },
          },
          { id: 'bell', x: 10, y: 7, sprite: 'plant', text: 'A potted geranium. Grandpa likes a bit of green, even up here.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readNote'), hints: ["Read Grandpa's note on the wall."] },
      { done: (ctx) => ctx.flag('got4'), hints: ['Look on the shelf.'] },
      {
        done: (ctx) => ctx.flag('got7'),
        hints: ['A bigger timer is missing from the shelf. Pigeons love shiny things.', "The nest is too high. Push the crate under it: onto the feathers."],
      },
      {
        done: (ctx) => ctx.flag('won'),
        hints: [
          'Start both timers together. What can you do when the 4 runs out? And the 7?',
          'At 4 minutes flip the 4. At 7 minutes flip the 7. When the 4 runs out again it\'s 8 minutes: how much has the 7 run since you flipped it?',
          'At 8 minutes, the 7 has run for 1 minute. Flip it: that 1 minute runs back, and it empties at exactly 9. STRIKE!',
        ],
      },
    ],
  });
})();
