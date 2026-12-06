// GULL ROCK 2 - THE LAMP ROOM (light)
// - The matches are soaked. Ada's log: a lens gathers sunlight into one hot
//   spot. But the storm smashed the lens, and one of the mirrors too.
// - A poster explains that a mirror bounces light like a ball off a wall.
//   Four mirrors on pivots: tap one to turn it between / and \. The beam is
//   drawn live, so you can watch it bounce (and block it with your body).
// - The missing mirror is YOU: Ada's signal mirror (for flashing ships)
//   hangs on a hook. Stand in the beam on the broken mirror's base, tilt the
//   signal mirror, and you bounce the light on.
// - The lens: a poster says any clear, round ball of water focuses light.
//   A hollow glass fishing float does nothing on the stand... until it's
//   filled from the rain bucket under the leak.
//   Route: window -> (3,4)/ -> (3,1)/ -> (6,1)\ -> you at (6,5), tilted
//   right -> (8,5)\ -> down through the float (8,7) onto the wick.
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
    p.rbox(3, 1, 10, 10, 2, 3); p.rect(5, 3, 6, 6, 3);
    p.line(5, 3, 7, 6, 0); p.px(10, 4, 0); p.px(9, 8, 0); // jagged bits of broken glass
  });
  function floatOn(p, full) {
    p.rect(7, 11, 2, 4, 3); p.rect(4, 14, 8, 2, 3); p.rbox(3, 9, 10, 3, 1, 3);
    p.circle(8, 5, 5, 3); p.circle(8, 5, 4, 0);
    if (full) { p.rect(4, 5, 9, 4, 1); p.hline(4, 5, 9, 2); }
    p.px(6, 3, 3); p.rect(7, 0, 2, 1, 3);
  }
  D('floatstand', 16, 16, (p) => floatOn(p, false));
  D('floatstand_full', 16, 16, (p) => floatOn(p, true));
  D('mirrorbase', 16, 16, (p) => { p.rect(4, 10, 8, 3, 2); p.rect(7, 7, 2, 4, 2); p.px(6, 6, 1); p.px(9, 5, 1); p.px(5, 8, 1); });
  D('gearcrate', 16, 16, (p) => { p.box(1, 5, 14, 11, 1, 3); p.line(1, 5, 15, 15, 2); p.dither(2, 1, 12, 5, 2); p.circle(11, 4, 3, 3); p.circle(11, 4, 2, 0); });
  D('gearcrate_empty', 16, 16, (p) => { p.box(1, 5, 14, 11, 1, 3); p.line(1, 5, 15, 15, 2); p.dither(2, 1, 12, 5, 2); });
  D('bucket', 16, 16, (p) => { p.rect(3, 6, 10, 9, 3); p.rect(4, 7, 8, 7, 2); p.rect(4, 7, 8, 2, 1); p.hline(4, 7, 8, 0); p.line(3, 6, 8, 1, 3); p.line(13, 6, 8, 1, 3); });
  D('hook_mirror', 16, 16, (p) => { p.px(8, 2, 3); p.vline(8, 3, 3, 3); p.circle(8, 9, 4, 3); p.circle(8, 9, 3, 0); p.line(6, 11, 10, 7, 1); });
  D('hook_empty', 16, 16, (p) => { p.px(8, 2, 3); p.vline(8, 3, 3, 3); p.px(8, 6, 3); });
  D('dropposter', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); p.circle(8, 6, 3, 2); p.px(7, 5, 0); p.line(2, 4, 5, 5, 3); p.line(11, 7, 14, 9, 3); p.px(14, 10, 3); });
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
    let x = SRC[0], y = SRC[1], dir = 'right', result = 'none', prev = null; let hitYou = false;
    const r = ctx.game.room;
    for (let n = 0; n < 60; n++) {
      x += DV[dir][0]; y += DV[dir][1];
      const c = [x * 16 + 8, y * 16 + 8];
      if (x < 1 || y < 1 || x >= r.w || y >= r.h) { pts.push([x * 16 + 8 - DV[dir][0] * 8, y * 16 + 8 - DV[dir][1] * 8]); break; }
      const p = ctx.player;
      if (p.x === x && p.y === y && !p.moving) {
        pts.push(c); hitYou = true;
        const aim = ctx.flag('aim');
        if (aim && aim.x === x && aim.y === y && ctx.has('sigmirror')) { dir = aim.dir; prev = 'you'; continue; }
        result = 'player'; break;
      }
      const objs = ctx.objectsAt(x, y).filter((o) => !o.hidden);
      const m = objs.find((o) => o.mirror);
      if (m) {
        pts.push(c);
        dir = BOUNCE[m.slash ? '/' : '\\'][dir];
        prev = 'mirror'; continue;
      }
      // A float of water focuses light coming down through it; nothing else does.
      if (objs.some((o) => o.id === 'lens')) {
        if (ctx.flag('onStand') !== 'full') { prev = null; continue; }
        if (dir === 'down') { prev = 'lens'; continue; }
        pts.push(c); result = 'blocked'; break;
      }
      if (objs.some((o) => o.id === 'lamp')) { pts.push(c); result = prev === 'lens' && dir === 'down' ? 'lit' : 'warm'; break; }
      if (objs.some((o) => o.solid !== false)) { pts.push([c[0] - DV[dir][0] * 6, c[1] - DV[dir][1] * 6]); result = 'blocked'; break; }
      prev = null;
    }
    return { pts, result, hitYou };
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
    { id: 'm5', x: 8, y: 5, slash: true },
  ];
  const mirrorObj = (m) => ({
    id: m.id, x: m.x, y: m.y, mirror: true, slash: m.slash,
    sprite: (ctx, o) => `mirror_${o.slash ? 1 : 0}0`,
    onInteract: async (ctx, o) => {
      if (ctx.flag('lit')) return;
      o.slash = !o.slash; ctx.sfx('click');
    },
  });
  const DIRS = ['up', 'down', 'left', 'right'];
  const DROPS = ['A round drop of water', 'bends sunlight into', 'one tiny bright spot.', 'That is why dew', 'sparkles!', '', 'Any clear, ROUND ball', 'of WATER does this.', "It's a lens!"];
  const SIGNAL = ['SIGNAL MIRROR', '', 'To flash a ship:', 'stand in the sunshine', 'and tilt the mirror', 'toward them. The', 'light bounces off', 'you and away it goes!'];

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
        'The lamp room, at the very top of the lighthouse. The setting sun pours in through the window.',
        "A ship's horn sounds again, closer. The lamp MUST be lit before dark.",
        "There's a box of matches by the lamp... soaked through. The storm got in.",
      );
    },
    tiles: { W: { sprite: 'wall_stone', solid: true } },

    items: {
      sigmirror: {
        name: 'Signal mirror', desc: 'A small, shiny hand mirror on a cord. Sailors use them to flash sunlight at ships.', useOnGround: true,
        icon: ['....kkkk....','..kkccwckk..','.kcccwcccck.','.kccwccccck.','.kcwcccccck.','.kccccccccck','.kccccccwck.','..kkcccwkk..','....kkkk....','.....kk.....','.....bb.....','.....bb.....'],
        examine: (ctx) => ctx.paper({ title: 'ON THE BACK', lines: SIGNAL }),
        onUse: async (ctx) => {
          if (ctx.room !== 'lamp') return false;
          const i = await ctx.ask('Tilt the mirror to bounce light which way?', ['UP', 'DOWN', 'LEFT', 'RIGHT', 'CANCEL']);
          if (i < 0 || i > 3) return;
          const p = ctx.player;
          ctx.set('aim', { x: p.x, y: p.y, dir: DIRS[i] }); ctx.sfx('click');
          const t = trace(ctx);
          ctx.toast(t.hitYou ? 'You hold the mirror very still...' : 'You tilt the mirror. No sunlight on it here.');
        },
      },
      float: {
        name: 'Glass float', desc: 'A hollow ball of green glass that keeps fishing nets afloat. It has a cork in the top.',
        icon: ['............','.....kk.....','....kbbk....','...kkkkkk...','..kgggggGk..','.kggwgggGGk.','.kgwggggGGk.','.kgggggGGGk.','.kggggGGGGk.','..kgGGGGGk..','...kkkkkk...','............'],
      },
      floatfull: {
        name: 'Float of water', desc: 'The glass float, filled to the brim with clear rainwater and corked. A round ball of water.',
        icon: ['............','.....kk.....','....kbbk....','...kkkkkk...','..kgggggGk..','.kggwgggGGk.','.kuuuuuuuuk.','.kuuuuuuUUk.','.kuuuuuUUUk.','..kuUUUUUk..','...kkkkkk...','............'],
      },
    },

    onFrame(ctx) {
      if (ctx.flag('lit') || ctx.game.busy) return;
      const t = trace(ctx), r = t.result;
      if (r === 'lit') {
        ctx.set('lit');
        ctx.game.run(async (c) => {
          c.sfx('solve'); c.flash();
          await c.wait(500);
          await c.say('The water-filled glass squeezes the sunbeam into one dazzling white dot on the wick... it smokes... and FWOOMP! The lamp catches!');
          gfx.mode = 'light'; c.sfx('win');
          await c.win(['The great lamp blazes, and its beam sweeps out across the dark sea.', 'Far out on the water, a tiny light blinks back...']);
        });
      } else if (r === 'warm' && !ctx.flag('warned')) {
        ctx.set('warned');
        ctx.game.run((c) => c.say("The sunbeam hits the lamp, warming the glass. But it isn't nearly hot enough to light it.", c.flag('onStand') === 'full' ? 'It has to come straight DOWN through the glass ball to be focused.' : 'It needs to be focused into one hot spot, and the lens is broken.'));
      } else if (r === 'player' && !ctx.flag('feltSun')) {
        ctx.set('feltSun');
        ctx.game.run((c) => c.say(c.has('sigmirror') ? 'The sunbeam lands on you, warm and bright. Your signal mirror glints...' : 'The sunbeam lands on you, warm and bright. You are blocking it!'));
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
          { id: 'sun', x: SRC[0], y: SRC[1], sprite: 'sunsetwin', text: 'A window over the sea. The sun is sinking into the water, red and gold.' },
          { id: 'poster', x: 2, y: 0, sprite: 'lightposter', onInteract: async (ctx) => { await ctx.paper({ draw: lightPoster }); ctx.set('readPoster'); } },
          {
            id: 'hook', x: 4, y: 0, sprite: (ctx) => (ctx.flag('gotMirror') ? 'hook_empty' : 'hook_mirror'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotMirror')) return ctx.paper({ title: 'NOTE ON THE HOOK', lines: SIGNAL });
              await ctx.say('A little round mirror hangs on a hook, with a card pinned underneath.');
              await ctx.paper({ title: 'NOTE ON THE HOOK', lines: SIGNAL });
              ctx.set('gotMirror'); await ctx.give('sigmirror');
            },
          },
          { id: 'drops', x: 7, y: 0, sprite: 'dropposter', onInteract: async (ctx) => { await ctx.paper({ title: 'WATER DROPS', lines: DROPS }); ctx.set('readDrops'); } },
          {
            id: 'log', x: 8, y: 0, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => {
              await ctx.paper({ title: "KEEPER'S LOG", lines: ['If the matches are', 'ever wet: a LENS can', 'focus sunlight into a', 'spot hot enough to', 'light the wick.', '', 'PS. Storm smashed the', 'lens AND a mirror.', 'Fix next week! -Ada'] });
              ctx.set('readLog');
            },
          },
          { id: 'cupboard', x: 11, y: 0, sprite: 'cupboard', text: 'Spare wicks, a funnel, and a lot of dust.' },
          {
            id: 'crate', x: 11, y: 4, sprite: (ctx) => (ctx.flag('gotFloat') ? 'gearcrate_empty' : 'gearcrate'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotFloat')) return ctx.say('Old nets and rope. Nothing else useful.');
              await ctx.say('A crate of tangled fishing nets. Caught in the nets is a ball of green glass.');
              ctx.set('gotFloat'); await ctx.give('float');
            },
          },
          {
            id: 'bucket', x: 4, y: 7,
            draw: (g, sx, sy, ctx) => {
              gfx.blit(g, 'bucket', sx, sy);
              const P = gfx.painter(g), k = ctx.frame % 50;
              if (k < 40) P.rect(sx + 8, sy - 16 + Math.floor(k * k / 70), 1, 2, 1);
              else P.rect(sx + 6 + (k % 2) * 3, sy + 6, 1, 1, 0);
            },
            text: ['A bucket under a leak in the roof. Drip... drip... drip.', "It's half full of clear, clean rainwater."],
            onUse: {
              float: async (ctx) => {
                ctx.swap('float', 'floatfull'); ctx.sfx('splash');
                await ctx.say('You pull out the cork, sink the glass ball in the bucket, and glug glug glug... it fills right up. Cork back in.');
              },
              floatfull: (ctx) => ctx.say("The float's already full to the brim."),
            },
          },
          ...MIRRORS.map(mirrorObj),
          { id: 'base', x: 6, y: 5, sprite: 'mirrorbase', solid: false, layer: 'floor', text: 'An empty mirror base bolted to the floor. Its mirror was smashed in the storm.' },
          {
            id: 'lens', x: 8, y: 7,
            sprite: (ctx) => ({ empty: 'floatstand', full: 'floatstand_full' }[ctx.flag('onStand')] || 'lensstand'),
            onInteract: async (ctx) => {
              const on = ctx.flag('onStand');
              if (!on) return ctx.say('The lens stand, aimed straight down at the lamp. The lens itself is smashed.', 'Light coming DOWN through a lens here would focus onto the wick.');
              await ctx.say(on === 'full' ? 'The water-filled float sits in the lens ring, right above the wick.' : 'The empty glass float sits in the lens ring. Light goes straight through it, not bent at all.');
              if (await ctx.yes('Take it back?')) { ctx.set('onStand', null); await ctx.give(on === 'full' ? 'floatfull' : 'float', { silent: true }); }
            },
            onUse: {
              float: async (ctx) => {
                ctx.take('float'); ctx.set('onStand', 'empty'); ctx.sfx('click');
                await ctx.say('The glass ball fits snugly in the lens ring.', "But it's hollow. Light shines straight through it without bending at all.");
              },
              floatfull: async (ctx) => {
                ctx.take('floatfull'); ctx.set('onStand', 'full'); ctx.sfx('click');
                await ctx.say('You set the water-filled float in the lens ring. A round ball of water: just like a giant raindrop.');
              },
              sigmirror: (ctx) => ctx.say("A mirror bounces light. It won't focus it."),
            },
          },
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
        hints: ['The matches are useless. Read the log on the desk and the posters on the wall.'],
      },
      {
        done: (ctx) => ctx.flag('onStand') === 'full' || ctx.flag('lit'),
        hints: [
          'The lens over the lamp is smashed. Is there anything round and clear you could use instead? Read the water drops poster.',
          'There is a glass ball in the crate of nets. On its own it is hollow, so it does nothing.',
          'Fill the glass float from the rain bucket, then put it on the lens stand.',
        ],
      },
      {
        done: (ctx) => ctx.flag('lit'),
        hints: [
          'Tap a mirror to turn it. One mirror is missing: see the empty base on the floor.',
          'The note by the signal mirror says light can bounce off YOU. Stand on the empty base with the mirror.',
          'Mirrors in order: / / \\ (then you) \\. Stand on the base, hold the signal mirror, tap yourself, and tilt it RIGHT.',
        ],
      },
    ],
  });
})();
