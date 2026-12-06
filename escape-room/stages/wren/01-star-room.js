// CHAPTER 1 - THE STAR ROOM (astronomy)
// Aunt Wren's guest room. Everything here is about the night sky.
// - The door is bolted with no keyhole: "leave the way the stars do".
// - A stargazing book teaches POINTER STARS: two stars of the Ladle point at
//   the Still Star. Kill the lights and Aunt Wren's glow-paint sky appears on
//   the floor, readable only from the player's top-down view. Following the
//   pointers leads under a trunk, to a loose floorboard (the telescope eyepiece).
// - Through the telescope you see tonight's moon. A wall chart teaches the
//   moon's phases; the window lock asks for the moon tonight, in one week and
//   in two weeks.
(function () {
  const { gfx, font } = window.ER;
  const D = gfx.define;

  // Moon with phase 0-7 (0 new, 2 right half, 4 full, 6 left half).
  function drawMoon(P, cx, cy, r, phase) {
    const th = (phase / 8) * Math.PI * 2;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r * r + r * 0.6) continue;
      const w = Math.sqrt(Math.max(0, r * r - dy * dy));
      const lit = phase === 4 ? true : phase === 0 ? false : phase < 4 ? dx > Math.cos(th) * w : dx < -Math.cos(th) * w;
      const edge = d2 > (r - 1) * (r - 1) + (r - 1) * 0.6;
      P.px(cx + dx, cy + dy, edge ? 3 : lit ? 0 : 2);
    }
  }
  const PHASE_NAMES = ['new moon', 'thin crescent, lit on the right', 'right half', 'bulging, lit on the right', 'full moon', 'bulging, lit on the left', 'left half', 'thin crescent, lit on the left'];
  const TONIGHT = 1;
  const ANSWER = [TONIGHT, (TONIGHT + 2) % 8, (TONIGHT + 4) % 8].join('');

  // ---------------------------------------------------------------- sprites
  D('bed', 16, 32, (p) => {
    p.box(0, 0, 16, 32, 2, 3); p.rect(1, 1, 14, 3, 3);
    p.rbox(2, 5, 12, 6, 0, 3);
    p.box(1, 12, 14, 19, 1, 3);
    for (let y = 15; y < 30; y += 4) p.dither(2, y, 12, 1, 0);
    p.px(5, 18, 0); p.px(10, 22, 0); p.px(7, 26, 0); p.hline(1, 12, 14, 0);
  });
  D('trunk', 16, 16, (p) => {
    p.box(0, 3, 16, 13, 1, 3); p.rect(1, 4, 14, 3, 2); p.hline(1, 7, 14, 3);
    p.vline(4, 4, 11, 3); p.vline(11, 4, 11, 3);
    p.rect(6, 6, 4, 4, 3); p.rect(7, 7, 2, 2, 0);
  });
  ['tank_0', 'tank_1'].forEach((n, k) => D(n, 16, 16, (p) => {
    p.box(0, 1, 16, 11, 0, 3);
    p.dither(1, 4, 14, 7, 1, k);
    p.rect(1, 9, 14, 2, 2);
    const fx = k ? 8 : 4;
    p.rect(fx, 5, 4, 3, 2); p.px(fx + (k ? -1 : 4), 6, 2); p.px(fx + (k ? 3 : 0), 5, 0);
    p.rect(1, 12, 14, 4, 3); p.rect(3, 13, 10, 2, 2);
  }));
  D('desk', 32, 16, (p) => {
    p.box(0, 2, 32, 9, 1, 3); p.hline(1, 3, 30, 0);
    p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3); p.rect(18, 11, 10, 4, 2); p.hline(18, 15, 10, 3);
    p.box(3, 3, 10, 6, 0, 2); p.circle(8, 6, 2, 2); p.px(8, 6, 0);
    p.rect(23, 0, 2, 4, 3); p.rect(21, 0, 6, 2, 2);
  });
  D('moonchart', 16, 16, (p) => {
    p.box(1, 1, 14, 12, 0, 3);
    const P = p;
    [[4, 0], [8, 2], [12, 4]].forEach(([x, ph]) => { drawMoon(P, x, 5, 2, ph); });
    [[4, 6], [8, 7], [12, 0]].forEach(([x, ph]) => { drawMoon(P, x, 10, 2, ph); });
  });
  D('wallclock', 16, 16, (p) => {
    p.circle(8, 7, 6, 3); p.circle(8, 7, 5, 0);
    p.vline(8, 2, 5, 3); p.vline(8, 3, 4, 3); p.px(9, 7, 3); p.px(10, 7, 3);
  });
  D('telescope', 16, 16, (p) => {
    p.line(4, 15, 8, 8, 3); p.line(12, 15, 8, 8, 3); p.vline(8, 8, 8, 3);
    p.line(3, 10, 13, 2, 3); p.line(3, 9, 13, 1, 3); p.line(4, 10, 13, 3, 2);
    p.rect(12, 0, 3, 4, 3); p.rect(2, 8, 3, 3, 3);
  });
  D('telescope_fixed', 16, 16, (p) => {
    p.line(4, 15, 8, 8, 3); p.line(12, 15, 8, 8, 3); p.vline(8, 8, 8, 3);
    p.line(3, 10, 13, 2, 3); p.line(3, 9, 13, 1, 3); p.line(4, 10, 13, 3, 1);
    p.rect(12, 0, 3, 4, 3); p.rect(1, 9, 3, 3, 0); p.rect(1, 8, 2, 1, 3);
  });
  D('switch_glow', 16, 16, (p) => { p.px(5, 3, 'G'); p.px(10, 3, 'G'); p.px(5, 11, 'G'); p.px(10, 11, 'G'); p.rect(7, 5, 2, 1, 'G'); });
  D('rug_small', 32, 16, (p) => {
    p.rbox(0, 2, 32, 12, 1, 2); p.dither(3, 5, 26, 6, 0); p.rect(4, 7, 24, 2, 2);
  });
  D('floorboard', 16, 16, (p) => { p.rect(2, 8, 12, 7, 3); p.rect(3, 9, 10, 5, 2); });

  function drawWindow(p, open, latched, ladder) {
    p.rect(1, 1, 30, 13, 3);
    p.rect(3, 2, 26, 10, 2);
    p.px(7, 4, 0); p.px(20, 3, 0); p.px(25, 6, 0); p.px(12, 7, 1);
    if (!latched) { p.rect(3, 2, 26, 5, 3); p.hline(3, 7, 26, 1); } // sash raised
    else { p.hline(3, 7, 26, 3); p.vline(15, 2, 10, 3); p.vline(16, 2, 10, 3); }
    if (latched && open) { p.box(13, 8, 6, 4, 1, 3); p.px(14, 9, 0); p.px(16, 9, 0); }
    p.rect(0, 12, 32, 3, 1); p.hline(0, 14, 32, 3); p.hline(0, 0, 32, 3);
    const curtain = (x, w, left) => {
      p.rect(x, 1, w, 12, 1);
      for (let k = left ? 1 : 0; k < w; k += 2) p.vline(x + k, 1, 12, 0);
      p.vline(left ? x + w - 1 : x, 1, 12, 3);
    };
    if (!open) { curtain(2, 14, true); curtain(16, 14, false); }
    else { curtain(1, 5, true); curtain(26, 5, false); }
    if (ladder) { p.vline(13, 2, 13, 0); p.vline(18, 2, 13, 0); for (let y = 4; y < 15; y += 3) p.hline(13, y, 6, 0); }
  }
  for (const o of [0, 1]) for (const l of [0, 1]) for (const r of [0, 1]) D(`win_${o}${l}${r}`, 32, 16, (p) => drawWindow(p, o, l, r));

  // ---------------------------------------------------------------- the painted sky
  // The Ladle: a four-star bowl and a three-star handle. The bowl's front edge
  // (B1 -> B2) points, four gaps on, at the Still Star under the trunk.
  const LADLE = [[100, 116], [92, 100], [70, 106], [76, 122], [54, 110], [40, 118], [26, 128]];
  const STILL = [60, 36];
  const KITE = [[124, 44], [134, 56], [124, 68], [114, 56]];
  const STRAYS = [[20, 24], [146, 30], [12, 96], [146, 104], [88, 60], [36, 64], [140, 132], [110, 84]];
  function drawSky(g, sx, sy, ctx) {
    const P = gfx.painter(g);
    const star = (x, y, big, i) => {
      const X = sx + x, Y = sy + y;
      P.px(X, Y, 'G'); P.px(X - 1, Y, 'G'); P.px(X + 1, Y, 'G'); P.px(X, Y - 1, 'G'); P.px(X, Y + 1, 'G');
      if (big || (ctx.frame + i * 37) % 180 < 18) { P.px(X - 2, Y, 'G'); P.px(X + 2, Y, 'G'); P.px(X, Y - 2, 'G'); P.px(X, Y + 2, 'G'); }
      if (big) { P.px(X - 1, Y - 1, 'G'); P.px(X + 1, Y + 1, 'G'); P.px(X + 1, Y - 1, 'G'); P.px(X - 1, Y + 1, 'G'); }
    };
    LADLE.concat(KITE, STRAYS).forEach(([x, y], i) => star(x, y, false, i));
    star(STILL[0], STILL[1], true, 0);
  }

  // ---------------------------------------------------------------- closeups
  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  function stargazingBook(g, x, y) {
    const P = gfx.painter(g, 'light');
    ink(g, 'STARGAZING FOR BEGINNERS', x + 0, y + 8);
    P.rect(x + 10, y + 20, 124, 52, 3);
    // little Ladle diagram with the pointer line
    const pts = [[60, 58], [56, 46], [42, 50], [46, 62], [32, 54], [22, 60], [14, 66]];
    pts.forEach(([a, b]) => P.circle(x + a, y + b, 1, 0));
    for (let k = 1; k <= 8; k++) { const t = k / 2; P.px(x + Math.round(56 - 4 * t * 1.2), y + Math.round(46 - 12 * t * 0.5), 1); }
    P.circle(x + 40, y + 26, 2, 0); ink(g, 'STILL STAR', x + 50, y + 23, 0);
    ink(g, 'pointers', x + 68, y + 50, 1);
    const lines = ['The two stars on the', "Ladle's front edge point", 'at the Still Star. Go from', 'the lower one through the', 'upper one, 4 gaps further.'];
    lines.forEach((l, i) => ink(g, l, x + 2, y + 76 + i * 10, 3));
  }
  function moonChart(g, x, y) {
    const P = gfx.painter(g, 'light');
    ink(g, "THE MOON'S MONTH", x + 24, y + 8);
    for (let i = 0; i < 8; i++) drawMoon(P, x + 12 + i * 17, y + 32, 6, i);
    ink(g, 'new', x + 3, y + 42, 2); ink(g, 'full', x + 69, y + 42, 2);
    P.hline(x + 8, y + 52, 128, 2);
    const lines = ['The lit side grows from', 'the RIGHT until full,', 'then shrinks from the', 'right too. Each of the 8', 'phases lasts ~4 days:', 'ONE WEEK = TWO PHASES.'];
    lines.forEach((l, i) => ink(g, l, x + 6, y + 58 + i * 10, 3));
  }
  function telescopeView(g, x, y, w, h, t) {
    const P = gfx.painter(g, 'light');
    g.fillStyle = gfx.ui(3); g.fillRect(x, y, w, h);
    [[20, 20], [118, 30], [30, 96], [126, 104], [64, 14], [100, 70], [14, 60]].forEach(([a, b], i) => { P.px(x + a, y + b, (t + i * 20) % 60 < 40 ? 0 : 1); });
    P.circle(x + 72, y + 62, 30, 2);
    drawMoon(P, x + 72, y + 60, 26, TONIGHT);
    ink(g, 'THROUGH THE TELESCOPE', x + 9, y + 112, 1);
  }

  // ---------------------------------------------------------------- stage
  const winSprite = (ctx) => `win_${ctx.flag('curtainsOpen') ? 1 : 0}${ctx.flag('unlocked') ? 0 : 1}${ctx.flag('climbing') ? 1 : 0}`;

  ER.registerStage({
    story: 'wren',
    id: 'starroom',
    title: 'The Star Room',
    short: 'Star Room',
    blurb: "Aunt Wren's guest room. She painted the night sky in here, somewhere.",
    music: 'room',
    start: { room: 'bedroom', x: 4, y: 7, dir: 'up' },
    intro: [
      "Midnight at Wren Manor. You were invited for Great-Aunt Wren's birthday... and woke up to find the door bolted.",
      'A note was slipped under it: "My birthday present is watching you find me! I\'m in my workshop. Every door is locked, so think like ME. -Aunt W."',
      'Aunt Wren loves three things: stars, music, and plants. This is her Star Room.\n(Tap things, or use the keyboard. MENU has HINTS.)',
    ],

    items: {
      eyepiece: { icon: ['....kkkk....', '...kyyyyk...', '..kyYccYyk..', '..kYcwccYk..', '..kYccccYk..', '...kyyyyk...', '...kYyyYk...', '...kYyyYk...', '...kYyyYk...', '..kkyyyykk..', '..kYYYYYYk..', '...kkkkkk...'], name: 'Eyepiece', desc: 'A brass telescope eyepiece with a glass lens.' },
    },

    rooms: {
      bedroom: {
        map: [
          '##########',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
        ],
        objects: [
          { id: 'rug', x: 6, y: 3, w: 2, h: 1, sprite: 'rug_small', solid: false, layer: 'floor' },
          { id: 'sky', x: 0, y: 0, glow: true, draw: drawSky },
          {
            id: 'board', x: 3, y: 2, solid: false, layer: 'floor', sprite: (ctx) => (ctx.flag('gotEyepiece') ? 'floorboard' : null),
            onInteract: async (ctx) => {
              if (ctx.flag('gotEyepiece')) return ctx.say('An empty hole under the floorboard.');
              if (!ctx.dark) return ctx.say('The floorboards here creak a little.');
              await ctx.say("In the dark, the biggest painted star glows right on this floorboard... and it's loose!");
              ctx.set('gotEyepiece'); ctx.sfx('click');
              await ctx.say('You pry it up. Hidden underneath...');
              await ctx.give('eyepiece');
            },
          },
          {
            id: 'door', x: 1, y: 0, sprite: 'door',
            onInteract: async (ctx) => {
              await ctx.say('Bolted from the hallway. There is no keyhole on this side at all.');
              await ctx.say('A brass plate is screwed to it: "STAR ROOM GUESTS LEAVE THE WAY THE STARS DO. -W"');
              ctx.set('readPlate');
            },
            onUse: { '*': (ctx) => ctx.say('No keyhole, nothing to use it on. This door is not the way.') },
          },
          {
            id: 'switch', x: 2, y: 0, sprite: (ctx) => (ctx.dark ? 'switch_off' : 'switch'),
            onInteract: async (ctx) => {
              ctx.sfx('switch');
              ctx.setDark(!ctx.dark);
              if (ctx.dark && !ctx.flag('sawSky')) {
                ctx.set('sawSky');
                await ctx.wait(500);
                await ctx.say('Click. Darkness...', '...and the floor lights up with glow-in-the-dark stars! Aunt Wren painted a whole night sky down there.', "From down here it's just a jumble of dots. You'd need to see it from above.");
              }
            },
          },
          { id: 'switchGlow', x: 2, y: 0, glow: true, layer: 'top', sprite: 'switch_glow' },
          {
            id: 'chart', x: 3, y: 0, sprite: 'moonchart',
            onInteract: async (ctx) => {
              if (ctx.dark) return ctx.say("Too dark to read the chart.");
              await ctx.paper({ draw: moonChart });
              ctx.set('readChart');
            },
          },
          { id: 'clock', x: 4, y: 0, sprite: 'wallclock', text: "12:04 AM. Aunt Wren's birthday has officially begun." },
          {
            id: 'window', x: 5, y: 0, w: 2, sprite: winSprite,
            onInteract: windowInteract,
          },
          {
            id: 'telescope', x: 7, y: 1, sprite: (ctx) => (ctx.flag('fixed') ? 'telescope_fixed' : 'telescope'),
            onInteract: async (ctx) => {
              if (!ctx.flag('fixed')) return ctx.say("Aunt Wren's brass telescope, aimed out of the window.", "The eyepiece is missing! You can't look through it without one.");
              if (!ctx.flag('curtainsOpen')) return ctx.say("You look through the telescope... and see curtain. The curtains are closed.");
              await lookThrough(ctx);
            },
            onUse: {
              eyepiece: async (ctx) => {
                ctx.take('eyepiece'); ctx.set('fixed'); ctx.sfx('click');
                await ctx.say('The eyepiece twists into place with a satisfying click.');
                if (ctx.flag('curtainsOpen')) await lookThrough(ctx);
              },
            },
          },
          {
            id: 'shelf', x: 0, y: 0, h: 2, sprite: 'bookshelf',
            onInteract: async (ctx) => {
              if (ctx.dark) return ctx.say("Too dark to read the spines.");
              await ctx.say('Star atlases, comet logs, and one well-thumbed book: "Stargazing for Beginners".');
              await ctx.paper({ draw: stargazingBook });
              ctx.set('readBook');
            },
          },
          { id: 'desk', x: 8, y: 2, w: 2, sprite: 'desk', text: (ctx) => (ctx.dark ? 'You feel the edge of a desk.' : ['A desk with star maps and a magnifying glass.', 'A doodle: a ladle-shaped group of stars, with an arrow shooting out of it.']) },
          { id: 'tank', x: 0, y: 6, frames: ['tank_0', 'tank_1'], frameTime: 40, text: "Aunt Wren's goldfish, Galileo. He spends all night looking up." },
          { id: 'cactus', x: 0, y: 8, sprite: 'plant', text: 'A cactus with a tiny sign: "Please do not hug."' },
          { id: 'bed', x: 9, y: 6, h: 2, sprite: 'bed', text: 'The guest bed. The quilt is covered in tiny stitched stars.' },
          {
            id: 'trunk', x: 3, y: 2, sprite: 'trunk', pushable: true,
            text: ["A heavy travel trunk covered in observatory stickers.", "Too heavy to lift, but it would slide if you pushed it."],
          },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('gotEyepiece'),
        hints: [
          'The door has no keyhole. The plate says to leave "the way the stars do". Start by learning about stars: try the bookshelf.',
          "The book teaches pointer stars. Aunt Wren's painted sky only shows when the light is OFF.",
          'In the dark, find the Ladle on the floor (4-star bowl, 3-star handle). Follow its front edge upward, 4 gaps further.',
          'The line ends under the trunk. Push the trunk away, then check that floorboard while the lights are off.',
        ],
      },
      {
        done: (ctx) => ctx.flag('sawMoon'),
        hints: ['The telescope is missing its eyepiece. Use the one you found on it.', 'Open the curtains on the window, then look through the telescope.'],
      },
      {
        done: (ctx) => ctx.flag('unlocked'),
        hints: [
          'The window lock wants the moon tonight, in one week, and in two weeks. The chart by the door explains the phases.',
          'Tonight is a thin crescent lit on the right. The chart says one week moves the moon two phases on.',
          'Tonight: thin right crescent. +1 week: bulging, lit on the right. +2 weeks: bulging, lit on the left.',
        ],
      },
      { done: (ctx) => ctx.flag('climbing'), hints: ['The window is open. Interact with it to climb out.'] },
    ],
  });

  async function lookThrough(ctx) {
    await ctx.paper({ style: 'dark', draw: telescopeView });
    ctx.set('sawMoon');
    await ctx.say("Tonight's moon: a thin crescent, lit on the right side.");
  }

  async function windowInteract(ctx) {
    if (!ctx.flag('curtainsOpen')) {
      ctx.set('curtainsOpen'); ctx.sfx('rustle');
      await ctx.say('You pull back the curtains. Starlight spills in.', 'The window latch is locked with a strange dial lock. Engraved on it: "TONIGHT, IN A WEEK, IN TWO WEEKS."');
      return;
    }
    if (!ctx.flag('unlocked')) {
      if (ctx.dark) return ctx.say("Too dark to see the dials. The lock has little moons on it.");
      const v = await ctx.dial({
        title: 'NOW  +1 WK  +2 WK',
        wheels: [0, 1, 2].map(() => '01234567'.split('')),
        drawSymbol: (g, sym, cx, cy) => drawMoon(gfx.painter(g, 'light'), Math.round(cx), Math.round(cy), 6, +sym),
      });
      if (v === null) return;
      if (v === ANSWER) {
        ctx.set('unlocked'); ctx.sfx('unlock');
        await ctx.say('The moons line up... CLICK! The latch springs open and the window slides up.');
        await ctx.say('Coiled under the sill is a rope ladder with a tag: "UP, not down! Stars rise. -W"');
      } else { ctx.sfx('error'); await ctx.say("The dials spin back. That's not how the moon moves."); }
      return;
    }
    ctx.set('climbing');
    await ctx.say('You hook the rope ladder over the gutter and climb UP, onto the moonlit roof.');
    ctx.game.player.hidden = true; ctx.sfx('rustle');
    await ctx.wait(500);
    await ctx.win(['Across the rooftop, a window glows. Piano music drifts out of it.', "Aunt Wren's music room. That's where you're headed next."]);
  }
})();
