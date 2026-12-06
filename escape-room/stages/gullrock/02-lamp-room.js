// GULL ROCK 2 - THE LAMP ROOM (light)
// - The matches are soaked. Ada's log: a lens gathers sunlight into one hot
//   spot, and the setting sun shines in the west window.
// - A poster explains that a mirror bounces light like a ball off a wall.
//   Five mirrors on pivots: tap one to turn it between / and \. The beam is
//   drawn live, so you can watch it bounce (and block it with your body).
// - The last mirror is too tarnished to reflect. Combine the rag with the
//   brass polish, then polish it. Beam route: window -> (3,4)/ -> (3,1)/ ->
//   (6,1)\ -> (6,5)\ -> (8,5)\ -> down through the lens (8,7) onto the wick.
(function () {
  const { gfx, font } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  function mirror(p, slash, dull) {
    p.rect(7, 10, 2, 5, 3); p.rect(4, 14, 8, 2, 3);
    p.circle(8, 6, 6, 3); p.circle(8, 6, 5, dull ? 2 : 0);
    if (dull) { p.dither(3, 1, 10, 10, 3); }
    // The glass's angle: a bright bar along the mirror's slope.
    if (slash) { p.line(4, 10, 12, 2, 3); p.line(5, 10, 12, 3, 1); }
    else { p.line(4, 2, 12, 10, 3); p.line(4, 3, 11, 10, 1); }
  }
  for (const s of [0, 1]) for (const d of [0, 1]) D(`mirror_${s}${d}`, 16, 16, (p) => mirror(p, s, d));
  D('lensstand', 16, 16, (p) => {
    p.rect(7, 11, 2, 4, 3); p.rect(4, 14, 8, 2, 3);
    p.rbox(3, 1, 10, 10, 0, 3); p.rect(5, 3, 6, 6, 1); p.rect(6, 4, 2, 2, 0);
  });
  D('bigLamp', 16, 16, (p) => {
    p.rect(3, 12, 10, 4, 3); p.rect(2, 1, 12, 12, 3); p.rect(3, 2, 10, 10, 1);
    for (let y = 3; y < 11; y += 2) p.hline(3, y, 10, 2);
    p.rect(7, 5, 2, 4, 3);
  });
  D('bigLamp_lit', 16, 16, (p) => {
    p.rect(3, 12, 10, 4, 3); p.rect(2, 1, 12, 12, 3); p.rect(3, 2, 10, 10, 0);
    for (let y = 3; y < 11; y += 2) p.hline(3, y, 10, 1);
    p.circle(8, 7, 2, 'G'); p.px(8, 4, 'G');
  });
  D('sunsetwin', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(2, 2, 12, 12, 0); p.dither(2, 2, 12, 12, 1);
    p.circle(8, 12, 4, 'G'); p.rect(2, 13, 12, 1, 2); p.vline(7, 2, 12, 3); p.vline(8, 2, 12, 3);
  });
  D('oiltank', 16, 16, (p) => { p.rbox(2, 2, 12, 14, 1, 3); p.hline(3, 6, 10, 3); p.hline(3, 12, 10, 3); p.rect(6, 0, 4, 3, 3); });
  D('cupboard', 16, 16, (p) => { p.box(1, 1, 14, 15, 1, 3); p.vline(8, 2, 13, 3); p.px(6, 8, 3); p.px(10, 8, 3); });
  D('raghook', 16, 16, (p) => { p.rect(6, 2, 4, 2, 3); p.vline(8, 4, 3, 3); p.rect(4, 6, 8, 8, 0); p.rect(4, 6, 8, 8, 1); p.dither(4, 6, 8, 8, 0); p.hline(4, 13, 8, 2); });
  D('raghook_empty', 16, 16, (p) => { p.rect(6, 2, 4, 2, 3); p.vline(8, 4, 3, 3); });
  D('trapdoor', 16, 16, (p) => { p.box(1, 1, 14, 14, 2, 3); for (let y = 4; y < 14; y += 3) p.hline(2, y, 12, 3); });
  D('lightposter', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); p.line(2, 10, 8, 4, 2); p.line(8, 4, 14, 10, 2); p.hline(3, 11, 10, 3); });

  // ---------------------------------------------------------------- the beam
  const DV = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  // '/' and '\' reflections, as on the poster.
  const BOUNCE = {
    '/': { right: 'up', up: 'right', left: 'down', down: 'left' },
    '\\': { right: 'down', down: 'right', left: 'up', up: 'left' },
  };
  const SRC = [0, 4];
  function trace(ctx) {
    const pts = [[SRC[0] * 16 + 15, SRC[1] * 16 + 8]];
    let x = SRC[0], y = SRC[1], dir = 'right', result = 'none', prev = null;
    const r = ctx.game.room;
    for (let n = 0; n < 60; n++) {
      x += DV[dir][0]; y += DV[dir][1];
      const c = [x * 16 + 8, y * 16 + 8];
      if (x < 1 || y < 1 || x >= r.w || y >= r.h) { pts.push([x * 16 + 8 - DV[dir][0] * 8, y * 16 + 8 - DV[dir][1] * 8]); break; }
      const p = ctx.player;
      if (p.x === x && p.y === y && !p.moving) { pts.push(c); result = 'player'; break; }
      const objs = ctx.objectsAt(x, y).filter((o) => !o.hidden);
      const m = objs.find((o) => o.mirror);
      if (m) {
        pts.push(c);
        if (m.dull && !ctx.flag('polished')) { result = 'dull'; break; }
        dir = BOUNCE[m.slash ? '/' : '\\'][dir];
        prev = 'mirror'; continue;
      }
      if (objs.some((o) => o.id === 'lens')) { if (dir === 'down') { prev = 'lens'; continue; } pts.push(c); result = 'blocked'; break; }
      if (objs.some((o) => o.id === 'lamp')) { pts.push(c); result = prev === 'lens' && dir === 'down' ? 'lit' : 'warm'; break; }
      if (objs.some((o) => o.solid !== false)) { pts.push([c[0] - DV[dir][0] * 6, c[1] - DV[dir][1] * 6]); result = 'blocked'; break; }
      prev = null;
    }
    return { pts, result };
  }
  function drawBeam(g, ctx, cx, cy) {
    const { pts, result } = trace(ctx);
    const P = gfx.painter(g);
    const wob = Math.floor(ctx.frame / 6) % 2;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const x0 = Math.min(ax, bx) - cx, y0 = Math.min(ay, by) - cy;
      const w = Math.abs(bx - ax), h = Math.abs(by - ay);
      if (h === 0) { P.rect(x0, y0 - 1, w + 1, 3, 'G'); P.dither(x0, y0 - 2 + wob * 4, w + 1, 1, 'G'); }
      else { P.rect(x0 - 1, y0, 3, h + 1, 'G'); P.dither(x0 - 2 + wob * 4, y0, 1, h + 1, 'G'); }
    }
    const [ex, ey] = pts[pts.length - 1];
    if (result === 'dull') { P.ring(ex - cx, ey - cy, 4 + wob, 'G'); }
    if (result === 'lit' || ctx.flag('lit')) { P.ring(ex - cx, ey - cy, 6 + wob * 2, 'G'); P.ring(ex - cx, ey - cy, 3, 'G'); }
  }

  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  function lightPoster(g, x, y) {
    const P = gfx.painter(g, 'light');
    ink(g, 'HOW MIRRORS WORK', x + 24, y + 8);
    // A ray coming from the left hits a / mirror and goes up.
    const mx = x + 72, my = y + 46;
    P.line(mx - 10, my + 10, mx + 10, my - 10, 3); P.line(mx - 9, my + 10, mx + 10, my - 9, 2);
    P.hline(x + 34, my, mx - x - 34, 3); P.vline(mx, y + 20, my - y - 20, 3);
    P.line(x + 50, my - 3, x + 53, my, 3); P.line(x + 50, my + 3, x + 53, my, 3);
    P.line(mx - 3, y + 25, mx, y + 22, 3); P.line(mx + 3, y + 25, mx, y + 22, 3);
    ink(g, 'in', x + 36, my + 4, 2); ink(g, 'out', mx + 5, y + 22, 2);
    ['Light travels in', 'straight lines. A', 'mirror bounces it', 'like a ball off a', 'wall: it leaves at', 'the angle it came in.'].forEach((l, i) => ink(g, l, x + 8, y + 66 + i * 9, 3));
  }

  // ---------------------------------------------------------------- stage
  const MIRRORS = [
    { id: 'm1', x: 3, y: 4, slash: false },
    { id: 'm2', x: 3, y: 1, slash: false },
    { id: 'm3', x: 6, y: 1, slash: true },
    { id: 'm4', x: 6, y: 5, slash: true },
    { id: 'm5', x: 8, y: 5, slash: true, dull: true },
  ];
  const mirrorObj = (m) => ({
    id: m.id, x: m.x, y: m.y, mirror: true, slash: m.slash, dull: !!m.dull,
    sprite: (ctx, o) => `mirror_${o.slash ? 1 : 0}${o.dull && !ctx.flag('polished') ? 1 : 0}`,
    onInteract: async (ctx, o) => {
      if (ctx.flag('lit')) return;
      o.slash = !o.slash; ctx.sfx('click');
      if (o.dull && !ctx.flag('polished') && !ctx.flag('sawDull')) {
        ctx.set('sawDull');
        await ctx.say('This mirror is black with tarnish. It barely reflects anything.', 'It needs a really good polish.');
      }
    },
    onUse: {
      polishrag: async (ctx, id, o) => {
        if (!o.dull || ctx.flag('polished')) return ctx.say('This mirror is already shiny.');
        ctx.take('polishrag'); ctx.set('polished'); ctx.sfx('solve');
        await ctx.say('Rub, rub, rub... The tarnish comes off, and the mirror shines like new!');
      },
      rag: (ctx) => ctx.say('You rub it with the dry rag. It just smears the tarnish around.', 'You need some kind of polish on the rag.'),
      polish: (ctx) => ctx.say("You'd need something to rub the polish in with."),
    },
  });

  ER.registerStage({
    story: 'gullrock',
    id: 'lamproom',
    title: 'The Lamp Room',
    short: 'Lamp Room',
    blurb: 'A ship is coming, the lamp is dark, and the matches are soaked.',
    music: 'room',
    start: { room: 'lamp', x: 2, y: 8, dir: 'up' },
    onStart: async (ctx) => {
      gfx.mode = 'dim';
      await ctx.say(
        'The lamp room, at the very top of the lighthouse. The setting sun pours through the west window.',
        "A ship's horn sounds again, closer. The lamp MUST be lit before dark.",
        "There's a box of matches by the lamp... soaked through. The storm got in.",
      );
    },
    tiles: { W: { sprite: 'wall_stone', solid: true } },

    items: {
      rag: { name: 'Rag', desc: 'A soft, dry cleaning rag.', icon: ['............','..kkkkkkk...','.kwwwswwwk..','.kwswwwswk..','.kwwwwwwwk..','..kswwwswk..','..kwwwwwwk..','.kwwswwwk...','.kwwwwwwk...','..kkwkkkk...','....k.......','............'] },
      polish: { name: 'Brass polish', desc: 'A tin of polish. "Makes metal and mirrors SHINE!"', icon: ['............','............','..kkkkkkkk..','.kyyyyyyyyk.','.kYYYYYYYYk.','.kyyyyyyyyk.','.kyrrrrrryk.','.kyrwwwwryk.','.kyrrrrrryk.','.kyyyyyyyyk.','..kkkkkkkk..','............'] },
      polishrag: { name: 'Polishing rag', desc: 'A rag dabbed with brass polish.', icon: ['............','..kkkkkkk...','.kwwwyywwk..','.kwyyyyywk..','.kwyyYyywk..','..kyyyyywk..','..kwyyywwk..','.kwwywwwk...','.kwwwwwwk...','..kkwkkkk...','....k.......','............'] },
    },
    combine: {
      'rag+polish': { text: 'You dab some brass polish onto the rag.', result: 'polishrag' },
    },

    onFrame(ctx) {
      if (ctx.flag('lit') || ctx.game.busy) return;
      const r = trace(ctx).result;
      if (r === 'lit') {
        ctx.set('lit');
        ctx.game.run(async (c) => {
          c.sfx('solve'); c.flash();
          await c.wait(500);
          await c.say('The focused sunbeam burns a bright white dot onto the wick... it smokes... and FWOOMP! The lamp catches!');
          gfx.mode = 'light'; c.sfx('win');
          await c.win(['The great lamp blazes, and its beam sweeps out across the dark sea.', 'Far out on the water, a tiny light blinks back...']);
        });
      } else if (r === 'warm' && !ctx.flag('warned')) {
        ctx.set('warned');
        ctx.game.run((c) => c.say('The sunbeam hits the lamp, warming the glass. But it isn\'t nearly hot enough to light it.', 'It needs to be focused into one hot spot.'));
      }
    },
    drawOverlay: drawBeam,

    rooms: {
      lamp: {
        map: [
          'WWWWWWWWWWWW',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
          'W...........',
        ],
        objects: [
          { id: 'sun', x: SRC[0], y: SRC[1], sprite: 'sunsetwin', text: 'The west window. The sun is sinking into the sea, red and gold.' },
          { id: 'poster', x: 2, y: 0, sprite: 'lightposter', onInteract: async (ctx) => { await ctx.paper({ draw: lightPoster }); ctx.set('readPoster'); } },
          {
            id: 'rag', x: 5, y: 0, sprite: (ctx) => (ctx.flag('gotRag') ? 'raghook_empty' : 'raghook'),
            onInteract: async (ctx) => { if (ctx.flag('gotRag')) return ctx.say('An empty hook.'); ctx.set('gotRag'); await ctx.say('A cleaning rag hangs on a hook.'); await ctx.give('rag'); },
          },
          {
            id: 'log', x: 8, y: 0, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => {
              await ctx.paper({ title: "KEEPER'S LOG", lines: ['Note to self: if the', 'matches are ever wet,', 'use the old trick.', 'A LENS can focus the', 'sun into a spot, hot', 'enough to light a', 'wick. The lens stand', 'is above the lamp.', '              -Ada'] });
              ctx.set('readLog');
            },
          },
          {
            id: 'cupboard', x: 11, y: 0, sprite: 'cupboard',
            onInteract: async (ctx) => {
              if (ctx.flag('gotPolish')) return ctx.say('Spare wicks, a funnel, and a lot of dust.');
              ctx.set('gotPolish'); await ctx.say('A supply cupboard. Spare wicks, a funnel... and a tin of polish.'); await ctx.give('polish');
            },
          },
          ...MIRRORS.map(mirrorObj),
          { id: 'lens', x: 8, y: 7, sprite: 'lensstand', text: ['A big magnifying lens on a stand, aimed straight down at the lamp.', 'Light coming DOWN through it would be focused onto the wick.'] },
          {
            id: 'lamp', x: 8, y: 8, sprite: (ctx) => (ctx.flag('lit') ? 'bigLamp_lit' : 'bigLamp'),
            text: (ctx) => (ctx.flag('lit') ? 'The lamp blazes.' : ['The great lighthouse lamp. A fresh wick, full of oil. Completely dark.', 'Beside it, a box of matches, soaked through.']),
          },
          { id: 'tank', x: 10, y: 7, sprite: 'oiltank', text: 'A tank of lamp oil. Full.' },
          { id: 'stairs', x: 1, y: 9, sprite: 'trapdoor', solid: false, layer: 'floor', text: 'The hatch to the spiral stairs.' },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('readLog') || ctx.flag('readPoster'),
        hints: ['The matches are useless. Read the log on the desk and the poster on the wall.'],
      },
      {
        done: (ctx) => ctx.flag('polished') || ctx.flag('lit'),
        hints: [
          'Tap a mirror to turn it. Steer the sunbeam from the window toward the lens above the lamp.',
          'One mirror is too tarnished to reflect. You need to polish it.',
          'Get the rag from its hook and the polish from the cupboard. Combine them (tap one in your bag twice), then use it on the tarnished mirror.',
        ],
      },
      {
        done: (ctx) => ctx.flag('lit'),
        hints: [
          'The beam has to come DOWN through the lens onto the lamp.',
          'From the window: the first mirror sends it up, the second sends it right, the third down, the fourth right, the last down into the lens.',
          'Mirror angles, in order: / / \\ \\ \\. Don\'t stand in the beam!',
        ],
      },
    ],
  });
})();
