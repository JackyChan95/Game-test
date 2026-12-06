// CLOCK SHOP 2 - THE WORKSHOP (gears)
// - The tower stairs door has a bell-latch: ring the bell on the gear board
//   and it opens. The board has a crank, a bell gear and five empty pegs.
// - The poster: touching gears turn opposite ways, and three gears that all
//   touch each other JAM. The bell has a ratchet: it only rings clockwise.
// - You find three gears (workbench, the broken cuckoo clock, and a locked
//   drawer). The drawer code is engraved on a pocket watch, too tiny to read
//   until you use the watchmaker's loupe.
// - The obvious short route (2 gears over the top) turns the bell the WRONG
//   way. Adding a gear to it makes a triangle and jams. The long route along
//   the bottom uses all 3 gears and turns the bell clockwise.
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- the board
  const R = 15;
  const NODES = {
    M: [36, 66], B: [118, 66],
    a: [60, 49], b: [94, 49], c: [60, 83], d: [86, 103], e: [118, 99],
  };
  const PEGS = ['a', 'b', 'c', 'd', 'e'];
  const EDGES = [['M', 'a'], ['M', 'c'], ['a', 'c'], ['a', 'b'], ['b', 'B'], ['c', 'd'], ['d', 'e'], ['e', 'B']];

  function solve(placed) {
    const on = (n) => n === 'M' || n === 'B' || placed[n];
    const dir = { M: 1 }, q = ['M'];
    let jam = false;
    while (q.length) {
      const n = q.shift();
      for (const [u, v] of EDGES) {
        const m = u === n ? v : v === n ? u : null;
        if (!m || !on(m)) continue;
        if (dir[m] === undefined) { dir[m] = -dir[n]; q.push(m); } else if (dir[m] === dir[n]) jam = true;
      }
    }
    const result = jam ? 'jam' : dir.B === undefined ? 'none' : dir.B === 1 ? 'ring' : 'wrong';
    return { dir, result };
  }

  function drawGear(P, x, y, r, ang, big) {
    for (let k = 0; k < 10; k++) {
      const a = ang + (k / 10) * Math.PI * 2;
      P.rect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3, 3, 3);
    }
    P.circle(x, y, r - 1, 3); P.circle(x, y, r - 2, big ? 2 : 1);
    P.line(x, y, Math.round(x + Math.cos(ang) * (r - 4)), Math.round(y + Math.sin(ang) * (r - 4)), 0);
    P.circle(x, y, 2, 3);
  }

  class GearBoard extends ui.Layer {
    constructor(placed, stock) {
      super(); this.placed = placed; this.stock = stock; this.sel = 0; this.ang = {}; this.anim = 0; this.msg = ''; this.res = null;
    }
    toggle(n) {
      if (this.anim) return;
      if (this.placed[n]) { this.placed[n] = false; this.stock++; audio.sfx('click'); }
      else if (this.stock > 0) { this.placed[n] = true; this.stock--; audio.sfx('push'); }
      else { audio.sfx('error'); this.msg = 'No gears left!'; }
    }
    crank() {
      if (this.anim) return;
      const s = solve(this.placed);
      this.res = s; this.anim = 80; audio.sfx('switch');
      this.msg = { jam: 'JAMMED! Stuck fast.', none: "The bell doesn't move.", wrong: 'CLICK! Wrong way!', ring: 'DING DING DING!' }[s.result];
      if (s.result === 'ring') audio.sfx('solve');
      if (s.result === 'jam' || s.result === 'wrong') audio.sfx('error');
    }
    update(inp) {
      const n = PEGS.length + 2;
      if (inp.repeat('right') || inp.repeat('down')) { this.sel = (this.sel + 1) % n; audio.sfx('move'); }
      if (inp.repeat('left') || inp.repeat('up')) { this.sel = (this.sel + n - 1) % n; audio.sfx('move'); }
      if (inp.pressed('A')) { if (this.sel < PEGS.length) this.toggle(PEGS[this.sel]); else if (this.sel === PEGS.length) this.crank(); else return this.close(); }
      if (inp.pressed('B')) return this.close();
      if (this.anim) {
        this.anim--;
        const { dir, result } = this.res;
        for (const k in dir) {
          if (result === 'jam') this.ang[k] = (this.ang[k] || 0) + (this.anim % 8 < 4 ? 0.03 : -0.03);
          else if (result !== 'wrong' || k !== 'B') this.ang[k] = (this.ang[k] || 0) + dir[k] * 0.06;
        }
        if (result === 'ring' && this.anim % 16 === 0) audio.tone(1320, 0.15, { type: 'triangle', vol: 0.06 });
        if (!this.anim && result === 'ring') { this.done('ring'); }
      }
    }
    close() { audio.sfx('cancel'); this.done(null); }
    click(x, y) {
      if (y >= 116) { if (x < 60) this.crank(); else if (x >= 104) this.close(); return; }
      for (const n of PEGS) { const [px, py] = NODES[n]; if (Math.hypot(x - px, y - py) <= R) { this.sel = PEGS.indexOf(n); this.toggle(n); return; } }
    }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      font.draw(g, 'GEAR BOARD', 10, 10, gfx.ui(3));
      font.draw(g, `gears: ${this.stock}`, 98, 10, gfx.ui(2));
      for (const n of ['M', 'B'].concat(PEGS)) {
        const [x, y] = NODES[n];
        if (n === 'M' || n === 'B' || this.placed[n]) drawGear(P, x, y, R, this.ang[n] || 0, n === 'M' || n === 'B');
        else { P.circle(x, y, 3, 2); P.px(x, y, 3); }
        const i = PEGS.indexOf(n);
        if (i >= 0 && i === this.sel && (this.t >> 4) % 2) P.ring(x, y, R + 2, 3);
      }
      // The crank handle and the bell.
      const [mx, my] = NODES.M; P.rect(mx - 16, my - 2, 6, 4, 3); P.rect(mx - 20, my - 8, 4, 10, 3);
      font.draw(g, 'CRANK', mx - 28, my + 16, gfx.ui(2));
      const [bx, by] = NODES.B; P.line(bx, by, bx, by - 22, 3); P.circle(bx, by - 26, 5, 3); P.circle(bx, by - 26, 3, 1); P.rect(bx - 6, by - 21, 13, 2, 3);
      font.draw(g, 'BELL', bx + 8, by - 34, gfx.ui(2));
      if (this.msg) font.draw(g, this.msg, 80 - this.msg.length * 3, 22, gfx.ui(3));
      const cs = this.sel === PEGS.length, bs = this.sel === PEGS.length + 1;
      ui.button(g, (cs ? '▶' : '') + 'CRANK', 8, 120); ui.button(g, (bs ? '▶' : '') + 'BACK', 106, 120);
    }
  }

  // ---------------------------------------------------------------- sprites
  D('gearboard', 32, 16, (p) => {
    p.box(0, 0, 32, 14, 2, 3);
    for (const [x, y] of [[6, 7], [26, 7]]) { p.circle(x, y, 4, 3); p.circle(x, y, 2, 1); }
    for (const [x, y] of [[12, 4], [19, 4], [12, 10], [19, 11], [25, 3]]) p.px(x, y, 0);
  });
  D('gearposter', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); p.ring(5, 7, 3, 3); p.ring(11, 7, 3, 3); p.line(3, 3, 6, 3, 2); p.line(10, 11, 13, 11, 2); });
  D('watchhook', 16, 16, (p) => { p.px(8, 2, 3); p.vline(8, 3, 3, 3); p.circle(8, 9, 4, 3); p.circle(8, 9, 3, 0); p.vline(8, 7, 2, 3); });
  D('hook_empty2', 16, 16, (p) => { p.px(8, 2, 3); p.vline(8, 3, 3, 3); });
  D('workbench', 32, 16, (p) => {
    p.box(0, 4, 32, 7, 1, 3); p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3);
    p.rect(4, 1, 2, 4, 3); p.rect(3, 0, 4, 2, 2); p.rect(20, 2, 7, 3, 2);
  });
  D('drawers', 16, 16, (p) => { p.box(1, 1, 14, 15, 1, 3); for (let y = 5; y < 15; y += 4) { p.hline(2, y, 12, 3); p.rect(7, y - 2, 2, 1, 3); } p.rect(10, 2, 3, 2, 0); });
  D('brokencuckoo', 16, 16, (p) => {
    p.line(8, 0, 1, 6, 3); p.line(8, 0, 15, 6, 3); p.rect(2, 6, 12, 9, 3); p.rect(3, 6, 10, 8, 1);
    p.circle(8, 10, 3, 0); p.line(6, 8, 10, 12, 3); p.rect(11, 13, 3, 3, 2);
  });
  D('loupetray', 16, 16, (p) => { p.box(1, 6, 14, 8, 1, 3); p.rect(2, 14, 2, 2, 3); p.rect(12, 14, 2, 2, 3); p.ring(8, 6, 3, 3); p.rect(7, 2, 2, 2, 3); });

  // ---------------------------------------------------------------- stage
  const CODE = '314';
  const placed = (ctx) => ctx.flag('placed') || (ctx.set('placed', {}), ctx.flag('placed'));
  const found = (ctx) => ['gearBench', 'gearCuckoo', 'gearDrawer'].filter((k) => ctx.flag(k)).length;
  const stock = (ctx) => found(ctx) - PEGS.filter((n) => placed(ctx)[n]).length;
  async function giveGear(ctx, flag, text) {
    ctx.set(flag); await ctx.say(text);
    if (!ctx.has('gears')) await ctx.give('gears'); else { ctx.sfx('item'); await ctx.say(`You now have ${stock(ctx)} gears.`); }
  }
  async function readWatch(ctx) {
    if (!ctx.has('loupe')) return ctx.say('Tiny scratches on the back of the watch. Writing? Far too small to read.');
    ctx.set('readWatch'); ctx.sfx('select');
    await ctx.say('You squint through the loupe. The scratches are TINY letters!');
    return ctx.paper({ title: 'ENGRAVED ON THE BACK', lines: ['', '  To my workshop', '  drawer:', '', '     3 - 1 - 4', '', '        - Otto'] });
  }

  ER.registerStage({
    story: 'clockshop',
    id: 'workshop',
    title: 'The Workshop',
    short: 'Workshop',
    blurb: "Grandpa's workshop, full of gears, springs and tiny tools.",
    music: 'room',
    start: { room: 'shop', x: 6, y: 7, dir: 'up' },
    intro: [
      "Grandpa's workshop smells of oil and sawdust. Tiny tools, springs and gears cover every surface.",
      'In the corner, the door to the tower stairs. It has no keyhole... just a little bell.',
    ],
    tiles: { W: { sprite: 'wall_shop', solid: true } },

    items: {
      gears: {
        name: 'Gears', desc: 'Brass gears from around the workshop. Use them on the gear board.',
        examine: (ctx) => ctx.say(`You have ${stock(ctx)} gear${stock(ctx) === 1 ? '' : 's'} that aren't on the board yet.`),
        icon: ['............','....kkkk....','..k.kyyk.k..','.kykyyyykyk.','..kyyyyyyk..','.kyyykkyyyk.','.kyyykkyyyk.','..kyyyyyyk..','.kykyyyykyk.','..k.kyyk.k..','....kkkk....','............'],
      },
      loupe: {
        name: 'Loupe', desc: "A watchmaker's loupe: a little magnifying glass you hold up to your eye to see tiny things.",
        icon: ['............','....kkkk....','...kccwck...','..kccwccck..','..kcwcccck..','..kcccccck..','...kcccck...','....kkkkk...','.......kbk..','........kbk.','.........kk.','............'],
      },
      watch: {
        name: 'Pocket watch', desc: "Grandpa's old pocket watch. Stopped, of course.", examine: readWatch,
        icon: ['.....kk.....','....kyyk....','...kkkkkk...','..kyyyyyyk..','.kywwwwwwyk.','.kywwkwwwyk.','.kywwkkkwyk.','.kywwwwwwyk.','..kywwwwyk..','...kyyyyk...','....kkkk....','............'],
      },
    },
    combine: { 'watch+loupe': readWatch },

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
          {
            id: 'cuckoo', x: 1, y: 0, sprite: 'brokencuckoo',
            onInteract: async (ctx) => {
              if (ctx.flag('gearCuckoo')) return ctx.say('The broken cuckoo clock, waiting for Grandpa to fix it.');
              await ctx.say('A broken cuckoo clock, its front hanging open. A tag says: FOR PARTS.');
              if (await ctx.yes('Take a gear out of it?')) await giveGear(ctx, 'gearCuckoo', 'You wiggle a brass gear free.');
            },
          },
          {
            id: 'poster', x: 3, y: 0, sprite: 'gearposter',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'HOW GEARS WORK', lines: ['When two gears touch,', 'they turn OPPOSITE', 'ways: one clockwise,', 'one anticlockwise.', '', 'Three gears that ALL', 'touch each other in a', 'triangle get stuck', 'and JAM!'] });
              ctx.set('readGears');
            },
          },
          {
            id: 'board', x: 5, y: 0, w: 2, sprite: 'gearboard',
            onInteract: async (ctx) => {
              if (ctx.flag('rung')) return;
              if (!ctx.flag('readBoard')) {
                ctx.set('readBoard');
                await ctx.paper({ title: 'THE BELL-LATCH', lines: ['Turn the CRANK to', 'ring the bell, and', 'the stair door opens.', '', 'The bell has a', 'ratchet: it only', 'rings if it turns', 'CLOCKWISE, the way', 'the crank turns.'] });
              }
              const r = await ctx.open(new GearBoard(placed(ctx), stock(ctx)));
              if (r !== 'ring') return;
              ctx.set('rung'); ctx.sfx('unlock');
              await ctx.say('Ding! Ding! Ding! The bell rings out, and across the room the stairs door\'s latch clicks open.');
              ctx.sfx('win');
              await ctx.win(['You climb the narrow stairs, up and up, into the clock tower.', 'Above you, the great clock\'s giant gears sit perfectly still...']);
            },
          },
          {
            id: 'hook', x: 8, y: 0, sprite: (ctx) => (ctx.flag('gotWatch') ? 'hook_empty2' : 'watchhook'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotWatch')) return ctx.say('An empty hook.');
              ctx.set('gotWatch');
              await ctx.say("Grandpa's old pocket watch hangs on a hook.");
              await ctx.give('watch');
            },
          },
          {
            id: 'door', x: 11, y: 0, sprite: (ctx) => (ctx.flag('rung') ? 'door_open' : 'door'),
            text: ['The door to the tower stairs. No keyhole. A little bell-latch is wired to the gear board.'],
          },
          {
            id: 'bench', x: 2, y: 3, w: 2, sprite: 'workbench',
            onInteract: async (ctx) => {
              if (ctx.flag('gearBench')) return ctx.say('A vice, a magnifying lamp, and lots of tiny screws.');
              await giveGear(ctx, 'gearBench', 'On the workbench, among the tiny screws, sits a shiny brass gear.');
            },
          },
          {
            id: 'loupetray', x: 5, y: 3, sprite: 'loupetray',
            onInteract: async (ctx) => {
              if (ctx.flag('gotLoupe')) return ctx.say('A tray of tweezers and tiny screwdrivers.');
              ctx.set('gotLoupe');
              await ctx.say('A tray of tiny tools, and a little tube of glass: a watchmaker\'s LOUPE, for seeing very small things.');
              await ctx.give('loupe');
            },
          },
          {
            id: 'drawers', x: 9, y: 4, sprite: 'drawers',
            onInteract: async (ctx) => {
              if (ctx.flag('gearDrawer')) return ctx.say('Empty drawers. Well, apart from a lot of string.');
              await ctx.say('A set of drawers with a little three-number lock.');
              const v = await ctx.dial({ title: 'DRAWER LOCK', wheels: [0, 1, 2].map(() => '0123456789'.split('')) });
              if (v === null) return;
              if (v !== CODE) { ctx.sfx('error'); return ctx.say('It won\'t open.'); }
              ctx.sfx('unlock');
              await giveGear(ctx, 'gearDrawer', 'Click! In the top drawer: a big brass gear.');
            },
          },
          { id: 'crate', x: 0, y: 8, sprite: 'crate', text: 'A crate of clock springs. BOING.' },
          { id: 'plant', x: 11, y: 8, sprite: 'plant', text: 'A fern, growing out of an old clock case.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readBoard'), hints: ['The stairs door opens when the bell rings. Look at the gear board.'] },
      { done: (ctx) => found(ctx) >= 2, hints: ['You need gears. Search the workbench and the cuckoo clock.'] },
      {
        done: (ctx) => ctx.flag('gearDrawer'),
        hints: ['The drawers have a lock. The code is engraved somewhere tiny.', 'Read the back of the pocket watch with the loupe: COMBINE them.', 'The drawer code is 3-1-4.'],
      },
      {
        done: (ctx) => ctx.flag('rung'),
        hints: [
          'Read the gear poster. Each gear turns the opposite way to the one before it.',
          'The short route over the top turns the bell anticlockwise. Adding a third gear there makes a triangle and jams.',
          'Use all three gears on the bottom route: the three lowest pegs.',
        ],
      },
    ],
  });
})();
