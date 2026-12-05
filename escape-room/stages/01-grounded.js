// STAGE 1 - GROUNDED
// Tricks: the door is a red herring (no keyhole on this side); killing the
// lights reveals glow-in-the-dark stars that only read as digits from the
// player's top-down view; a pushable chest hides part of one digit; items
// combine into a rope.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  D('bed', 16, 32, (p) => {
    p.box(0, 0, 16, 32, 2, 3); p.rect(1, 1, 14, 3, 3);
    p.rbox(2, 5, 12, 6, 0, 3);
    p.box(1, 12, 14, 19, 1, 3);
    for (let y = 15; y < 30; y += 4) p.dither(2, y, 12, 1, 0);
    p.hline(1, 12, 14, 0);
  });
  D('bed_bare', 16, 32, (p) => {
    p.box(0, 0, 16, 32, 2, 3); p.rect(1, 1, 14, 3, 3);
    p.rbox(2, 5, 12, 6, 0, 3);
    p.box(1, 12, 14, 19, 2, 3);
    for (let x = 3; x < 14; x += 3) p.vline(x, 13, 17, 1);
  });
  D('chest', 16, 16, (p) => {
    p.box(0, 3, 16, 13, 1, 3); p.rect(1, 4, 14, 3, 2); p.hline(1, 7, 14, 3);
    p.rect(6, 6, 4, 4, 3); p.rect(7, 7, 2, 2, 0);
    p.px(2, 10, 2); p.px(13, 12, 2);
  });
  ['tank_0', 'tank_1'].forEach((n, k) => D(n, 16, 16, (p) => {
    p.box(0, 1, 16, 11, 0, 3);
    p.dither(1, 4, 14, 7, 1, k);
    p.rect(1, 9, 14, 2, 2);
    const fx = k ? 8 : 4;
    p.rect(fx, 5, 4, 3, 2); p.px(fx + (k ? -1 : 4), 6, 2); p.px(fx + (k ? 3 : 0), 5, 0);
    p.px(11 - k * 6, 3, 1); p.px(12 - k * 6, 2, 1);
    p.rect(1, 12, 14, 4, 3); p.rect(3, 13, 10, 2, 2);
  }));
  D('desk', 32, 16, (p) => {
    p.box(0, 2, 32, 9, 1, 3); p.hline(1, 3, 30, 0);
    p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3); p.rect(18, 11, 10, 4, 2); p.hline(18, 15, 10, 3);
    p.box(3, 3, 10, 6, 0, 2); p.line(5, 7, 8, 4, 2); p.line(8, 4, 11, 6, 3);
    p.rect(23, 0, 2, 4, 3); p.rect(21, 0, 6, 2, 2);
  });
  D('yoyo_on_desk', 32, 16, (p) => { p.circle(17, 6, 2, 3); p.px(17, 6, 1); });
  D('poster', 16, 16, (p) => {
    p.box(2, 1, 12, 12, 2, 3);
    p.rect(7, 3, 2, 6, 0); p.px(7, 2, 0); p.px(8, 2, 0); p.rect(6, 7, 1, 3, 0); p.rect(9, 7, 1, 3, 0);
    p.px(7, 10, 1); p.px(8, 11, 1); p.px(4, 4, 0); p.px(11, 6, 0);
  });
  D('wallclock', 16, 16, (p) => {
    p.circle(8, 7, 6, 3); p.circle(8, 7, 5, 0);
    p.vline(8, 3, 4, 3); p.hline(8, 7, 3, 3); p.px(8, 2, 2); p.px(13, 7, 2); p.px(3, 7, 2); p.px(8, 12, 2);
  });
  D('switch_glow', 16, 16, (p) => { p.px(5, 3, 'G'); p.px(10, 3, 'G'); p.px(5, 11, 'G'); p.px(10, 11, 'G'); p.rect(7, 5, 2, 1, 'G'); });
  D('rug_small', 32, 16, (p) => {
    p.rbox(0, 2, 32, 12, 1, 2); p.dither(3, 5, 26, 6, 0); p.rect(4, 7, 24, 2, 2);
  });

  // The bedroom window: drawn from its state flags.
  function drawWindow(p, st) {
    p.rect(1, 1, 30, 13, 3);
    p.rect(3, 2, 26, 10, 2);
    p.px(7, 4, 0); p.px(20, 3, 0); p.px(25, 6, 0); p.px(12, 7, 1);
    p.circle(23, 5, 2, 0); p.px(24, 4, 2); p.px(22, 5, 2);
    if (st.u) { p.rect(3, 7, 26, 5, 3); p.hline(3, 7, 26, 1); } // sash raised
    else { p.hline(3, 7, 26, 3); p.vline(15, 2, 10, 3); p.vline(16, 2, 10, 3); }
    if (!st.u && st.o) { p.box(14, 8, 4, 4, 1, 3); p.rect(15, 6, 2, 2, 3); p.px(15, 7, 2); }
    p.rect(0, 12, 32, 3, 1); p.hline(0, 14, 32, 3);
    p.hline(0, 0, 32, 3);
    const curtain = (x, w, left) => {
      p.rect(x, 1, w, 12, 1);
      for (let k = left ? 1 : 0; k < w; k += 2) p.vline(x + k, 1, 12, 0);
      p.vline(left ? x + w - 1 : x, 1, 12, 3);
      p.hline(x, 12, w, 2);
    };
    if (!st.o) { curtain(2, 14, true); curtain(16, 14, false); }
    else { if (!st.t) curtain(1, 5, true); curtain(26, 5, false); }
    if (st.r) { p.rect(16, 11, 4, 3, 0); p.px(17, 12, 3); p.vline(18, 14, 2, 0); }
  }
  D('bw_c', 32, 16, (p) => drawWindow(p, {}));
  for (const t of [0, 1]) for (const u of [0, 1]) for (const r of [0, 1]) {
    D(`bw_o${t}${u}${r}`, 32, 16, (p) => drawWindow(p, { o: 1, t, u, r }));
  }

  // Glow-in-the-dark stars stuck on the floor. Three digits (2, 8, 5) drawn
  // on an 8px grid, plus a few strays so it doesn't look too deliberate.
  const DIGITS = {
    2: ['###', '..#', '###', '#..', '###'],
    8: ['###', '#.#', '###', '#.#', '###'],
    5: ['###', '#..', '###', '..#', '###'],
  };
  const STARS = [];
  [[24, '2'], [64, '8'], [104, '5']].forEach(([x0, d]) => {
    DIGITS[d].forEach((row, r) => { for (let c = 0; c < 3; c++) if (row[c] === '#') STARS.push([x0 + c * 8 + 4, 56 + r * 8 + 4]); });
  });
  const STRAYS = [[20, 24], [140, 30], [12, 116], [86, 122], [146, 104], [58, 26]];
  function drawStars(g, sx, sy, ctx) {
    const P = gfx.painter(g);
    const tw = ctx.frame;
    STARS.concat(STRAYS).forEach(([x, y], i) => {
      const X = sx + x, Y = sy + y;
      P.px(X, Y, 'G'); P.px(X - 1, Y, 'G'); P.px(X + 1, Y, 'G'); P.px(X, Y - 1, 'G'); P.px(X, Y + 1, 'G');
      if ((tw + i * 37) % 160 < 20) { P.px(X - 2, Y, 'G'); P.px(X + 2, Y, 'G'); P.px(X, Y - 2, 'G'); P.px(X, Y + 2, 'G'); }
    });
  }

  // ---------------------------------------------------------------- stage
  const winSprite = (ctx) => {
    if (!ctx.flag('curtainsOpen')) return 'bw_c';
    return `bw_o${ctx.flag('curtainTaken') ? 1 : 0}${ctx.flag('unlocked') ? 1 : 0}${ctx.flag('ropeTied') ? 1 : 0}`;
  };

  ER.registerStage({
    id: 'grounded',
    title: 'Grounded',
    short: 'Bedroom',
    blurb: 'Mom locked you in your room. Your friends are waiting at the arcade.',
    music: 'room',
    start: { room: 'bedroom', x: 4, y: 7, dir: 'up' },
    intro: [
      "9:47 PM. You've been grounded... and Mom locked your bedroom door from the outside!",
      "Your friends are waiting at the arcade. Time to break out.\n(START opens your menu. Stuck? Ask for a HINT.)",
    ],

    items: {
      bedsheet: { name: 'Bedsheet', desc: 'A long cotton bedsheet. Smells like laundry day.' },
      curtain: { name: 'Curtain', desc: 'A heavy curtain. Long, and surprisingly strong.' },
      rope: { name: 'Knotted rope', desc: 'A bedsheet and a curtain tied together. Long enough to reach the ground?' },
      yoyo: {
        name: 'Yo-yo', desc: 'Your trusty yo-yo.',
        examine: ['Your trusty yo-yo. You can do "walk the dog" and "around the world".', 'The string is way too thin to hold anything heavier than a yo-yo.'],
        onUse: async (ctx) => { await ctx.say('You do a perfect "walk the dog"!', '...It does not help you escape.'); },
      },
    },

    combine: {
      'bedsheet+curtain': {
        text: ['You tie the bedsheet and the curtain together with your best knot.', 'That should hold!'],
        result: 'rope',
      },
      'yoyo+bedsheet': async (ctx) => ctx.say('The yo-yo string is way too thin to add any length.'),
      'yoyo+curtain': async (ctx) => ctx.say('The yo-yo string is way too thin to add any length.'),
      'yoyo+rope': async (ctx) => ctx.say("The rope doesn't need a yo-yo. Nothing needs a yo-yo, really."),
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
          { id: 'stars', x: 0, y: 0, w: 1, h: 1, glow: true, draw: drawStars },
          { id: 'rug', x: 6, y: 7, w: 2, h: 1, sprite: 'rug_small', solid: false, layer: 'floor' },
          {
            id: 'door', x: 1, y: 0, sprite: 'door',
            onInteract: async (ctx) => {
              if (!ctx.flag('triedDoor')) {
                ctx.set('triedDoor');
                await ctx.say('Locked. A note is taped to it:', '"GROUNDED. No arcade. No leaving this room until morning! -Mom"');
                await ctx.say("You check for a keyhole... there isn't one on this side. It's bolted from the hallway.");
              } else await ctx.say('Bolted from the outside. No keyhole on this side.', "No key in the world will open this from in here.");
            },
            onUse: { '*': (ctx) => ctx.say("There's no keyhole on this side of the door. That won't help.") },
          },
          {
            id: 'switch', x: 2, y: 0, sprite: (ctx) => (ctx.dark ? 'switch_off' : 'switch'),
            onInteract: async (ctx) => {
              ctx.sfx('switch');
              ctx.setDark(!ctx.dark);
              if (ctx.dark && !ctx.flag('sawStars')) {
                ctx.set('sawStars');
                await ctx.wait(500);
                await ctx.say('Click. Darkness...', '...and the glow-in-the-dark stars you stuck on the floor years ago light up!', 'From down here they just look like random dots.');
              }
            },
          },
          { id: 'switchGlow', x: 2, y: 0, glow: true, layer: 'top', sprite: 'switch_glow' },
          {
            id: 'poster', x: 3, y: 0, sprite: 'poster',
            text: (ctx) => (ctx.dark ? "It's too dark to see the poster." : ['A rocket poster: "REACH FOR THE STARS!"', "You're more of a sit-near-the-stars kind of person."]),
          },
          {
            id: 'window', x: 5, y: 0, w: 2, sprite: winSprite,
            onInteract: windowInteract,
            onUse: {
              rope: async (ctx) => {
                if (!ctx.flag('unlocked')) return ctx.say("The window's still latched shut.");
                ctx.take('rope'); ctx.set('ropeTied'); ctx.sfx('push');
                await ctx.say('You tie the knotted rope to the radiator and toss the other end out of the window.', 'It reaches the ground. Perfect!');
                await escape(ctx);
              },
              bedsheet: async (ctx) => {
                if (!ctx.flag('unlocked')) return ctx.say("The window's still latched shut.");
                await ctx.say('You dangle the bedsheet out of the window...', "It only reaches halfway down. You'll need something to make it longer.");
              },
              curtain: async (ctx) => {
                if (!ctx.flag('unlocked')) return ctx.say("The window's still latched shut.");
                await ctx.say("You dangle the curtain out of the window. It's not nearly long enough on its own.");
              },
            },
          },
          { id: 'clock', x: 7, y: 0, sprite: 'wallclock', text: (ctx) => (ctx.dark ? 'Tick... tock... tick...' : "9:47 PM. The arcade closes at 11. Better hurry.") },
          {
            id: 'shelf', x: 0, y: 0, h: 2, sprite: 'bookshelf',
            text: (ctx) => (ctx.dark ? "Too dark to read the spines." : [
              'Comics, a dinosaur atlas, and "Glow-in-the-Dark Astronomy for Kids".',
              'You loved that book. You once stuck a whole pack of its glow stars all over your floor.',
            ]),
          },
          {
            id: 'desk', x: 8, y: 1, w: 2, sprite: 'desk',
            onInteract: async (ctx) => {
              if (!ctx.flag('gotYoyo')) {
                await ctx.say('Your desk. A half-finished drawing of a dragon, a lamp... and your yo-yo!');
                ctx.set('gotYoyo'); await ctx.give('yoyo');
              } else await ctx.say(ctx.dark ? 'You feel the edge of your desk.' : 'A half-finished dragon drawing. It needs more fire.');
            },
          },
          { id: 'yoyoSprite', x: 8, y: 1, w: 2, solid: false, layer: 'top', sprite: 'yoyo_on_desk', visible: (ctx) => !ctx.flag('gotYoyo') },
          {
            id: 'tank', x: 0, y: 6, frames: ['tank_0', 'tank_1'], frameTime: 40,
            text: (ctx) => (ctx.dark ? "Bubbles the goldfish's eyes glint in the dark. Creepy." : ['Bubbles the goldfish blows a bubble at you.', 'He looks like he knows something. He does not.']),
          },
          { id: 'cactus', x: 0, y: 8, sprite: 'plant', text: 'Your cactus, Spike. The only plant you have ever kept alive.' },
          {
            id: 'bed', x: 9, y: 6, h: 2, sprite: (ctx) => (ctx.flag('sheetTaken') ? 'bed_bare' : 'bed'),
            onInteract: async (ctx) => {
              if (ctx.flag('sheetTaken')) return ctx.say('A bare mattress. Very sad-looking.');
              await ctx.say('Your bed. You "made" it this morning. Sort of.');
              if (await ctx.yes('Pull off the bedsheet?')) { ctx.set('sheetTaken'); ctx.sfx('rustle'); await ctx.give('bedsheet'); }
            },
          },
          {
            id: 'chest', x: 4, y: 5, sprite: 'chest', pushable: true,
            text: ["Your old toy chest, stuffed with junk you can't throw away.", "It's too heavy to lift, but it slides on the wooden floor."],
            onPushed: async (ctx) => {
              if (ctx.dark && !ctx.flag('pushedInDark')) { ctx.set('pushedInDark'); await ctx.wait(200); }
            },
          },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('curtainsOpen'),
        hints: [
          "The door is bolted from the outside. Is there another way out of a bedroom?",
          'Take a look at the window on the top wall.',
          'Open the curtains on the window.',
        ],
      },
      {
        done: (ctx) => ctx.flag('unlocked'),
        hints: [
          'The padlock wants 3 digits. Something in this room shows numbers, but only in the right conditions.',
          'The bookshelf mentions glow-in-the-dark stars. What happens when you turn off the light by the door?',
          "In the dark, look at the stars from up here, the way only YOU can see them. Is anything sitting on top of them?",
          'Push the toy chest off the middle digit. The code is 2-8-5.',
        ],
      },
      {
        done: (ctx) => ctx.has('rope') || ctx.flag('ropeTied'),
        hints: [
          "It's too far to jump. What in this room is long and made of fabric?",
          'Your bed has a sheet. The window has curtains.',
          'Take the bedsheet and a curtain, then COMBINE them in your BAG.',
        ],
      },
      { done: (ctx) => ctx.flag('ropeTied'), hints: ['USE the knotted rope while facing the open window.'] },
    ],
  });

  async function windowInteract(ctx) {
    const [fx] = ctx.game.facing();
    if (!ctx.flag('curtainsOpen')) {
      await ctx.say('The curtains are drawn shut.');
      if (await ctx.yes('Open them?')) {
        ctx.set('curtainsOpen'); ctx.sfx('rustle');
        await ctx.say(ctx.dark ? 'You pull the curtains back. Faint moonlight.' : 'You pull the curtains back. The moon is out.', 'The window latch is fastened with a little combination padlock.');
      }
      return;
    }
    const left = fx === 5;
    if (left) {
      if (ctx.flag('curtainTaken')) return ctx.say('A bare curtain rod.');
      await ctx.say("A long, heavy curtain on a flimsy rod.");
      if (await ctx.yes('Yank it down?')) { ctx.set('curtainTaken'); ctx.sfx('rustle'); await ctx.give('curtain'); }
      return;
    }
    if (!ctx.flag('unlocked')) {
      if (ctx.dark) return ctx.say("A combination padlock... but it's too dark to see the dials.");
      const v = await ctx.dial({ title: 'PADLOCK', wheels: [0, 1, 2].map(() => '0123456789'.split('')) });
      if (v === null) return;
      if (v === '285') {
        ctx.set('unlocked'); ctx.sfx('unlock');
        await ctx.say('Click! The padlock pops open.', 'You slide the window up. Cool night air rushes in.');
        await ctx.say("You lean out... It's a LONG way down to the yard. Way too far to jump.");
      } else if (v === '295') {
        ctx.sfx('error'); await ctx.say("Nope. That's what the stars show... or is it all of them?");
      } else { ctx.sfx('error'); await ctx.say("The padlock doesn't budge."); }
      return;
    }
    await ctx.say("The window is open. The yard is way too far down to jump.");
  }

  async function escape(ctx) {
    await ctx.wait(300);
    await ctx.say("Here goes nothing...");
    ctx.game.player.hidden = true;
    ctx.sfx('rustle');
    await ctx.wait(600);
    await ctx.win(['You shimmy down the rope and land softly in the flowerbed.', "See you at the arcade! (Mom doesn't need to know.)"]);
  }
})();
