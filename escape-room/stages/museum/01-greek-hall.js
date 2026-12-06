// MUSEUM 1 - THE GREEK HALL
// - The bronze gate has TWO locks: a keyhole and three letter wheels.
// - The guard's keyring (on a cork float) fell into a tall, narrow amphora.
//   Your hand won't fit and the water is too low. A vase tells the fable of
//   the Crow and the Pitcher: drop pebbles in and the water rises. Pebbles
//   come from the "touch table". Two handfuls float the key up.
// - The wheels: "Athena's bird guards this gate." The floor mosaic is just
//   smears from above. A plaque explains stretched pictures: look along one
//   from its end. Stand at the mosaic's left end, face along it, and look:
//   it's an OWL. (From the right end it's upside down.)
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  const OWL = [
    '...3........3...',
    '...33......33...',
    '...3233333323...',
    '..322222222223..',
    '..320003300023..',
    '..320330033023..',
    '..320330033023..',
    '..320003300023..',
    '..322223322223..',
    '..322222222223..',
    '..321212121223..',
    '..322121212123..',
    '..321212121223..',
    '...3222222223...',
    '....33333333....',
    '....3..33..3....',
  ];
  const MOSAIC = { x: 4, y: 6, w: 5 };

  // ---------------------------------------------------------------- sprites
  D('amphora', 16, 16, (p) => {
    p.rect(6, 0, 4, 1, 3); p.rect(6, 1, 4, 4, 3); p.rect(7, 1, 2, 4, 1);
    p.circle(8, 10, 5, 3); p.circle(8, 10, 4, 1); p.hline(4, 9, 9, 2); p.hline(4, 11, 9, 2);
    p.line(5, 3, 4, 7, 3); p.line(10, 3, 12, 7, 3); p.rect(6, 15, 4, 1, 3);
  });
  D('crowvase', 16, 16, (p) => {
    p.box(2, 11, 12, 5, 0, 3);
    p.rect(6, 0, 4, 2, 3); p.circle(8, 6, 5, 3); p.circle(8, 6, 4, 1);
    p.rect(6, 5, 3, 2, 3); p.px(9, 5, 3); p.px(5, 6, 3);
  });
  D('touchtable', 16, 16, (p) => {
    p.box(0, 4, 16, 8, 1, 3); p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3);
    for (const [x, y] of [[3, 6], [6, 8], [9, 6], [12, 8], [5, 10], [10, 10], [8, 7]]) { p.rect(x, y, 2, 2, 2); p.px(x, y, 0); }
  });
  D('helmet', 16, 16, (p) => {
    p.box(2, 10, 12, 6, 0, 3);
    p.circle(8, 5, 4, 3); p.circle(8, 5, 3, 1); p.rect(6, 5, 1, 4, 3); p.rect(9, 5, 1, 4, 3);
    p.rect(4, 0, 8, 2, 2); p.rect(7, 0, 2, 1, 3);
  });
  D('bronzegate', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3);
    for (let x = 2; x < 15; x += 3) p.vline(x, 1, 15, 2);
    p.hline(1, 4, 14, 2); p.hline(1, 12, 14, 2);
    p.box(5, 6, 6, 5, 0, 3); p.px(7, 8, 3); p.px(8, 8, 3);
  });
  D('bronzegate_open', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.dither(2, 2, 12, 14, 2); });

  // Draw the owl stretched sideways by `f` (and upside down if `flip`).
  function owlAt(g, cx, cy, sx, sy, flip) {
    g.save(); g.translate(cx, cy); g.scale(flip ? -sx : sx, flip ? -sy : sy); g.translate(-8, -8);
    gfx.painter(g, 'light').art(OWL); g.restore();
  }
  function drawMosaic(g, sx, sy) {
    const P = gfx.painter(g), w = MOSAIC.w * 16;
    P.rect(sx, sy + 1, w, 14, 0); P.hline(sx, sy + 1, w, 2); P.hline(sx, sy + 14, w, 2);
    // Little rope posts at the corners: no walking on the mosaic!
    for (const xx of [sx, sx + w - 2]) { P.rect(xx, sy - 2, 2, 5, 3); P.rect(xx, sy + 12, 2, 4, 3); }
    g.save(); g.translate(sx + w / 2, sy + 8); g.scale(w / 16, 1); g.translate(-8, -8);
    gfx.painter(g).art(OWL); g.restore();
  }

  // What you see depends on where you stand.
  function view(ctx) {
    const p = ctx.player;
    if (p.y === MOSAIC.y && p.x === MOSAIC.x - 1 && p.dir === 'right') return { f: 1, flip: false, end: 'left' };
    if (p.y === MOSAIC.y && p.x === MOSAIC.x + MOSAIC.w && p.dir === 'left') return { f: 1, flip: true, end: 'right' };
    if (p.y === MOSAIC.y) return { f: 2.4, flip: p.dir === 'left' };
    return { f: 5, flip: false };
  }
  const mosaicView = (ctx) => {
    const v = view(ctx);
    return (g, x, y, w, h) => {
      const P = gfx.painter(g, 'light');
      g.save(); g.beginPath(); g.rect(x + 4, y + 4, w - 8, 88); g.clip();
      P.rect(x + 4, y + 4, w - 8, 88, 1);
      owlAt(g, x + w / 2, y + 48, 4.5 * v.f, 4.5, v.flip);
      g.restore();
      const say = v.end === 'left' ? ['Looking along it from', 'the end, it squashes', 'into a picture!']
        : v.end === 'right' ? ['From this end it all', 'squashes up... but', "it's upside down!"]
          : ['A floor mosaic, roped', 'off. From the side:', 'just stretched smears.'];
      say.forEach((l, i) => ER.font.draw(g, l, x + 10, y + 95 + i * 10, gfx.ui(3)));
    };
  };

  function amphoraView(level) {
    return (g, x, y, w, h) => {
      const P = gfx.painter(g, 'light');
      const cx = x + w / 2;
      P.rect(cx - 10, y + 10, 20, 34, 3); P.rect(cx - 8, y + 10, 16, 34, 0);
      P.circle(cx, y + 74, 30, 3); P.circle(cx, y + 74, 28, 0);
      const top = [y + 92, y + 66, y + 40][level];
      for (let yy = top; yy < y + 102; yy++) for (let xx = cx - 28; xx <= cx + 28; xx++) {
        const dx = xx - cx, dy = yy - (y + 74);
        const inBody = dx * dx + dy * dy < 28 * 28, inNeck = Math.abs(dx) < 8 && yy < y + 50;
        if (inBody || inNeck) P.px(xx, yy, (xx + yy) % 5 ? 1 : 2);
      }
      for (let k = 0; k < level * 5; k++) P.rect(cx - 20 + (k * 13) % 40, y + 96 - Math.floor(k / 3) * 3, 3, 2, 2);
      P.rect(cx - 4, top - 5, 8, 5, 2); P.ring(cx + 6, top - 6, 3, 3); P.rect(cx + 8, top - 6, 6, 2, 3);
      const msg = level >= 2 ? 'The key is in reach!' : level ? 'Higher... nearly!' : 'Too low to reach.';
      ER.font.draw(g, msg, x + Math.round((w - msg.length * 6) / 2), y + 112, gfx.ui(3));
    };
  }

  ER.registerStage({
    story: 'museum',
    id: 'greekhall',
    title: 'The Greek Hall',
    short: 'Greek Hall',
    blurb: 'You wake up behind a statue. Everyone has gone home.',
    music: 'room',
    start: { room: 'hall', x: 6, y: 8, dir: 'up' },
    intro: [
      'You wake up with a jolt, curled up behind a marble statue. You must have dozed off on the school trip!',
      'The lights are dim. The museum is silent. Everyone has gone home... and the gate out of this hall is locked.',
    ],
    tiles: { W: { sprite: 'wall_museum', solid: true }, m: { sprite: 'floor_marble' } },

    items: {
      pebbles: {
        name: 'Pebbles', desc: 'A handful of smooth, round sea pebbles from the touch table.',
        icon: ['............','............','....kkk.....','...ksssk....','...ksSsk.kk.','....kkk.kssk','..kk...kssk.','.kssk...kk..','.ksSsk.kkk..','..kkk.ksssk.','......kkkk..','............'],
      },
      key: {
        name: 'Gate key', desc: 'A heavy bronze key on a cork keyring, still dripping.',
        icon: ['............','..kkk.......','.kbbbk......','.kbtbk......','.kbbbkkkkkk.','..kkkyyyyyyk','.....kkkykyk','........k.k.','............','............','............','............'],
      },
    },

    rooms: {
      hall: {
        map: [
          'WWWWWWWWWWWW',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
        ],
        objects: [
          {
            id: 'mosaic', x: MOSAIC.x, y: MOSAIC.y, w: MOSAIC.w, layer: 'floor', draw: drawMosaic,
            onInteract: async (ctx) => {
              const v = view(ctx);
              if (v.end === 'left') ctx.set('sawOwl');
              await ctx.paper({ draw: mosaicView(ctx) });
            },
          },
          {
            id: 'stretchplaque', x: 2, y: 0, sprite: 'plaque',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'STRETCHED PICTURES', lines: ['Some artists stretch', 'a picture out long', 'and thin. From the', 'side it looks like a', 'mess of smears.', '', 'But look ALONG it,', 'from one end, and the', 'picture appears!'] });
              ctx.set('readStretch');
            },
          },
          {
            id: 'gate', x: 6, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'bronzegate_open' : 'bronzegate'),
            onInteract: async (ctx) => {
              if (ctx.flag('out')) return;
              await ctx.paper({ title: 'THE OWNER\'S GATE', lines: ['Two locks hold me.', '', 'A KEY for the hole,', 'and a WORD for the', 'wheels:', '', "Athena's bird guards", 'this gate.'] });
              const v = await ctx.dial({ title: 'LETTER WHEELS', wheels: [0, 1, 2].map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')) });
              if (v === null) return;
              if (v !== 'OWL') { ctx.sfx('error'); return ctx.say('The wheels clunk, but nothing gives.'); }
              ctx.set('wordOK'); ctx.sfx('click');
              if (!ctx.flag('keyIn')) return ctx.say('Click! The letter wheels unlock... but the keyhole still holds the gate shut.');
              await openGate(ctx);
            },
            onUse: {
              key: async (ctx) => {
                ctx.take('key'); ctx.set('keyIn'); ctx.sfx('unlock');
                if (!ctx.flag('wordOK')) return ctx.say('The key turns with a CLUNK. One lock open... the letter wheels still hold.');
                await openGate(ctx);
              },
            },
          },
          { id: 'statue', x: 1, y: 1, sprite: 'statue', text: 'A marble runner, mid-race. You slept behind this guy.' },
          { id: 'helmet', x: 10, y: 1, sprite: 'helmet', text: 'A bronze soldier\'s helmet, 2,500 years old. Not a scratch on it.' },
          {
            id: 'amphora', x: 3, y: 3, sprite: 'amphora',
            onInteract: async (ctx) => {
              const lv = ctx.flag('level') || 0;
              if (ctx.flag('gotKey')) return ctx.say('The amphora, nearly full to the top with water and pebbles.');
              await ctx.say(lv ? 'The water is higher now. The keyring bobs inside the neck...' : 'A tall jar with a narrow neck. Deep inside, a keyring on a cork float bobs on a little water.');
              await ctx.paper({ draw: amphoraView(lv) });
              if (!lv) await ctx.say("Your hand won't fit down the neck. And it's far too heavy to tip over.");
            },
            onUse: {
              pebbles: async (ctx) => {
                const lv = (ctx.flag('level') || 0) + 1;
                ctx.take('pebbles'); ctx.set('level', lv); ctx.sfx('splash');
                await ctx.say('Plip. Plop. Plip. You drop the pebbles in one at a time...');
                await ctx.paper({ draw: amphoraView(lv) });
                if (lv < 2) return ctx.say('The water rose! The keyring bobbed up a bit. More pebbles?');
                ctx.set('gotKey');
                await ctx.say('The water rises right up the neck, and the cork float bobs up with it. You pluck out the keyring!');
                await ctx.give('key');
              },
            },
          },
          {
            id: 'crowvase', x: 9, y: 3, sprite: 'crowvase',
            onInteract: async (ctx) => {
              await ctx.say('A vase painted with a crow and a jug. There\'s a story on the label.');
              await ctx.paper({ title: 'THE CROW AND THE JUG', lines: ['A thirsty crow found', 'a jug with water at', 'the very bottom. Her', 'beak could not reach.', '', 'So she dropped in', 'pebbles, one by one,', 'and up came the water', 'till she could drink.'] });
              ctx.set('readCrow');
            },
          },
          {
            id: 'touchtable', x: 10, y: 6, sprite: 'touchtable',
            onInteract: async (ctx) => {
              if (ctx.has('pebbles')) return ctx.say('TOUCH TABLE: Feel how the sea makes stones smooth!', 'Your hands are already full of pebbles.');
              if (ctx.flag('gotKey')) return ctx.say('Smooth sea pebbles. You have no more use for them.');
              const first = !ctx.flag('tookPebbles'); ctx.set('tookPebbles');
              if (first) await ctx.say('TOUCH TABLE: Feel how the sea makes stones smooth! A big bowl of round pebbles.');
              else await ctx.say('You scoop up another handful.');
              await ctx.give('pebbles', { silent: !first });
            },
          },
          { id: 'bench', x: 1, y: 7, sprite: 'bench', text: 'A bench for tired visitors. Your class sat here for lunch.' },
          { id: 'statue2', x: 11, y: 8, sprite: 'statue', text: 'A statue of a discus thrower. Their discus is missing. Probably not your problem.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('gotKey'), hints: ['The gate needs a key. Look into the tall jar.', 'Read the story on the painted vase.', 'Take pebbles from the touch table and drop them in the jar. Do it twice.'] },
      {
        done: (ctx) => ctx.flag('wordOK'),
        hints: [
          'The gate wants the name of Athena\'s bird. Read the plaque about stretched pictures.',
          'The floor mosaic is a stretched picture. Look at it from the end, not from the side.',
          'Stand just left of the roped-off mosaic and look along it to the right. What bird is it? Three letters.',
        ],
      },
      { done: (ctx) => ctx.flag('out'), hints: ['Use the key on the gate, and set the wheels to OWL.'] },
    ],
  });

  async function openGate(ctx) {
    ctx.set('out'); ctx.sfx('door');
    await ctx.say('Both locks click open, and the heavy bronze gate swings wide.');
    await ctx.win(['You tiptoe out of the Greek Hall into a long, dark gallery.', 'Somewhere, a clock ticks. Painted faces line the walls...']);
  }
})();
