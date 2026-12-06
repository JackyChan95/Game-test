// MUSEUM 3 - THE DINOSAUR HALL
// - The front doors are locked, and the night guard (who has the keys) is
//   fast asleep with headphones on. Shaking him doesn't work: you need
//   something LOUD. The Timeline exhibit ends with a T. rex ROAR.
// - The Timeline needs its three dinosaur models pushed onto its pads,
//   oldest to newest. Nobody tells you the order:
//   * The rock layers wall: mud piles up like pancakes, so the bottom layer
//     is oldest. Stegosaurus is in the bottom layer. Triceratops and T. rex
//     are BOTH in the top layer.
//   * The footprint pit: a T. rex print squashed on top of a Triceratops
//     print. The print on top was made LAST, so T. rex came after.
//   Order: Stegosaurus, Triceratops, T. rex. Exhibit power must be on.
(function () {
  const { gfx, font, audio } = window.ER;
  const D = gfx.define;

  const PADS = [[5, 7], [7, 7], [9, 7]];
  const ORDER = ['stego', 'trike', 'rex'];
  const HOME = { stego: [4, 4], trike: [8, 4], rex: [10, 5] };
  const NAMES = { stego: 'Stegosaurus', trike: 'Triceratops', rex: 'T. rex' };

  // ---------------------------------------------------------------- sprites
  const wheels = (p) => { p.box(1, 12, 14, 3, 1, 3); p.circle(4, 15, 1, 3); p.circle(12, 15, 1, 3); };
  D('m_rex', 16, 16, (p) => {
    wheels(p);
    p.line(1, 7, 6, 6, 3); p.line(1, 8, 6, 7, 3);
    p.rect(5, 5, 5, 4, 3); p.rect(9, 1, 6, 4, 3); p.px(13, 2, 0); p.hline(10, 4, 5, 2);
    p.px(10, 7, 3); p.px(11, 7, 3); p.rect(6, 9, 1, 3, 3); p.rect(8, 9, 1, 3, 3);
  });
  D('m_trike', 16, 16, (p) => {
    wheels(p);
    p.rect(2, 6, 9, 4, 3); p.line(0, 7, 2, 7, 3);
    p.rect(10, 4, 3, 5, 3); p.line(11, 4, 9, 1, 3); p.line(13, 6, 15, 4, 3); p.line(12, 4, 15, 2, 3); p.px(12, 6, 0);
    for (const x of [3, 5, 8, 9]) p.rect(x, 10, 1, 2, 3);
  });
  D('m_stego', 16, 16, (p) => {
    wheels(p);
    p.rect(3, 7, 9, 3, 3); p.line(0, 9, 3, 8, 3); p.rect(12, 8, 3, 2, 3);
    for (const [x, h] of [[4, 2], [6, 4], [8, 4], [10, 2]]) p.line(x, 7, x + 1, 7 - h, 3);
    p.line(0, 9, 0, 7, 3); for (const x of [4, 6, 9, 11]) p.rect(x, 10, 1, 2, 3);
  });
  D('pad', 16, 16, (p) => { p.box(1, 1, 14, 14, 1, 2); p.box(3, 3, 10, 10, 0, 2); });
  D('lever_off', 16, 16, (p) => { p.box(3, 4, 10, 10, 0, 3); p.rect(7, 8, 2, 5, 3); p.line(8, 9, 4, 13, 3); p.rect(3, 12, 3, 2, 2); });
  D('lever_on', 16, 16, (p) => { p.box(3, 4, 10, 10, 0, 3); p.rect(7, 8, 2, 5, 3); p.line(8, 9, 12, 5, 3); p.rect(11, 5, 3, 2, 'G'); });
  D('cliffwall', 32, 16, (p) => {
    p.rect(0, 0, 32, 14, 3);
    p.rect(1, 1, 30, 3, 0); p.rect(1, 4, 30, 3, 1); p.rect(1, 7, 30, 3, 0); p.rect(1, 10, 30, 3, 2);
    p.px(6, 2, 3); p.px(20, 2, 3); p.px(12, 11, 0); p.px(13, 11, 0); p.px(14, 11, 0);
  });
  D('skeleton', 32, 32, (p) => {
    p.box(0, 26, 32, 6, 1, 3);
    p.line(2, 14, 12, 10, 3); p.line(12, 10, 20, 10, 3);
    for (let x = 12; x < 21; x += 2) p.vline(x, 10, 5, 3);
    p.rect(20, 3, 10, 6, 3); p.rect(21, 4, 8, 4, 0); p.px(26, 5, 3); for (let x = 22; x < 30; x += 2) p.px(x, 8, 3);
    p.line(14, 15, 13, 26, 3); p.line(18, 15, 19, 26, 3); p.line(20, 12, 22, 14, 3);
  });
  D('footpit', 32, 16, (p) => {
    p.box(0, 1, 32, 14, 1, 3); p.dither(1, 2, 30, 12, 2);
    p.circle(10, 8, 4, 3); p.circle(10, 8, 3, 1);
    p.line(18, 10, 18, 4, 3); p.line(18, 10, 14, 5, 3); p.line(18, 10, 22, 5, 3); p.circle(18, 11, 2, 3);
  });
  D('guarddesk', 32, 16, (p) => {
    p.box(0, 6, 32, 7, 1, 3); p.rect(1, 13, 3, 3, 3); p.rect(28, 13, 3, 3, 3);
    p.circle(16, 5, 4, 3); p.circle(16, 5, 3, 1); p.rect(12, 1, 8, 2, 3); p.rect(11, 3, 2, 4, 2); p.rect(19, 3, 2, 4, 2);
    p.rect(8, 7, 16, 3, 2); p.rect(25, 3, 4, 3, 0);
  });

  // ---------------------------------------------------------------- closeups
  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  function cliffView(g, x, y, w) {
    const P = gfx.painter(g, 'light');
    ink(g, 'THE ROCK LAYERS', x + 27, y + 6);
    const bands = [['TOP', 0], ['', 1], ['', 0], ['BOTTOM', 2]];
    bands.forEach(([lbl, s], i) => { P.rect(x + 6, y + 18 + i * 18, w - 12, 18, s); P.hline(x + 6, y + 18 + i * 18, w - 12, 3); });
    // Top layer: a triceratops skull and a T. rex tooth.
    P.rect(x + 12, y + 22, 8, 8, 3); P.line(x + 19, y + 22, x + 22, y + 19, 3); P.line(x + 12, y + 25, x + 9, y + 22, 3);
    ink(g, 'TRICERATOPS', x + 25, y + 23, 3);
    P.line(x + 95, y + 21, x + 98, y + 31, 3); P.line(x + 98, y + 31, x + 101, y + 21, 3);
    ink(g, 'T.REX', x + 105, y + 23, 3);
    // Middle layers: little shells.
    for (const k of [20, 60, 100]) { P.ring(x + k, y + 45, 3, 3); P.ring(x + k + 18, y + 63, 2, 3); }
    // Bottom layer: a stegosaurus with plates.
    P.rect(x + 20, y + 80, 30, 5, 3); for (const k of [24, 32, 40]) P.line(x + k, y + 80, x + k + 3, y + 74, 3);
    ink(g, 'STEGOSAURUS', x + 56, y + 78, 0);
    ['Mud piles up, layer on', 'layer, like pancakes.', 'BOTTOM = OLDEST.'].forEach((l, i) => ink(g, l, x + 8, y + 93 + i * 10));
  }
  function printsView(g, x, y, w) {
    const P = gfx.painter(g, 'light');
    ink(g, 'THE FOOTPRINT PIT', x + 21, y + 6);
    P.rect(x + 6, y + 16, w - 12, 72, 1);
    // A round, stubby triceratops print...
    const tx = x + 56, ty = y + 54;
    P.circle(tx, ty, 18, 2);
    for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) P.circle(Math.round(tx + Math.sin(a) * 22), Math.round(ty - Math.cos(a) * 22), 4, 2);
    // ...with a big three-toed T. rex print stomped right over it.
    const rx = x + 84, ry = y + 70;
    P.circle(rx, ry, 9, 3);
    for (const [dx, dy] of [[-22, -30], [0, -40], [22, -30]]) for (let k = 0; k <= 20; k++) P.circle(Math.round(rx + dx * k / 20), Math.round(ry + dy * k / 20), 3, 3);
    ['Round, 5 stubby toes:', 'TRICERATOPS. Three', 'long toes: T. REX.'].forEach((l, i) => ink(g, l, x + 8, y + 93 + i * 10));
  }

  // ---------------------------------------------------------------- logic
  const modelAt = (ctx, x, y) => ORDER.find((id) => { const o = ctx.obj(id); return o.x === x && o.y === y; });
  async function check(ctx) {
    const on = PADS.map(([x, y]) => modelAt(ctx, x, y));
    if (on.some((m) => !m)) return;
    if (!ctx.flag('power')) { if (!ctx.flag('saidPower')) { ctx.set('saidPower'); await ctx.say('All three models are on the timeline... but nothing happens. The exhibit seems to be switched off.'); } return; }
    if (on.join() !== ORDER.join()) {
      ctx.sfx('error');
      return ctx.say(`The timeline buzzes: "${NAMES[on[0]]}, ${NAMES[on[1]]}, ${NAMES[on[2]]}? That's not the right order!"`);
    }
    ctx.set('roared'); ctx.sfx('solve');
    await ctx.say('The timeline lights up, pad by pad! A deep voice booms: "Millions of years ago, the mightiest hunter of all was..."');
    ctx.shake(40); ctx.tone(70, 1.4, { type: 'sawtooth', slide: 35, vol: 0.14 }); audio.noise(1.2, 0.12);
    await ctx.say('"RRRROOOOAAAARRRR!!!"');
    await ctx.say('"AAAH!" The guard leaps out of his chair, headphones flying. "WHO\'S THERE?! Oh... it\'s a kid?"');
    ctx.sfx('win');
    await ctx.say(`"You got locked in? And you solved your way through the whole museum?" He jingles his keys and unlocks the doors. "Wait till your teacher hears about this, ${ctx.name}!"`);
    await ctx.win(['THE END of the Midnight Museum.', 'The guard calls your family, and makes you hot chocolate while you wait.']);
  }

  ER.registerStage({
    story: 'museum',
    id: 'dinohall',
    title: 'The Dinosaur Hall',
    short: 'Dino Hall',
    blurb: 'The way out is right there... and so is a snoring guard.',
    music: 'room',
    start: { room: 'hall', x: 2, y: 6, dir: 'up' },
    intro: [
      'The great Dinosaur Hall. A T. rex skeleton towers over you, and past it, the museum\'s front doors!',
      'And next to the doors, slumped over a desk... the night guard. Snoring.',
    ],
    tiles: { W: { sprite: 'wall_museum', solid: true }, m: { sprite: 'floor_marble' } },

    onPush(ctx) { return check(ctx); },

    rooms: {
      hall: {
        map: [
          'WWWWWWWWWWWWWW',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
        ],
        objects: [
          ...PADS.map(([x, y], i) => ({ id: 'pad' + i, x, y, sprite: 'pad', layer: 'floor', solid: false, text: `Timeline pad ${i + 1}.` })),
          {
            id: 'timeline', x: 5, y: 8, w: 5, layer: 'floor',
            draw: (g, sx, sy) => {
              const P = gfx.painter(g); P.box(sx, sy + 2, 80, 12, 0, 3);
              font.draw(g, 'OLD', sx + 4, sy + 5, gfx.color(3)); font.draw(g, 'NEW', sx + 58, sy + 5, gfx.color(3));
              P.hline(sx + 24, sy + 8, 30, 3); P.line(sx + 50, sy + 5, sx + 53, sy + 8, 3); P.line(sx + 50, sy + 11, sx + 53, sy + 8, 3);
            },
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'THE DINO TIMELINE', lines: ['Push our three models', 'onto the pads, from', 'OLDEST (left) to', 'NEWEST (right).', '', 'Get it right and hear', 'the show... and the', 'mightiest ROAR!'] });
              ctx.set('readTimeline');
              if (await ctx.yes('Roll the models back to where they started?')) {
                for (const id of ORDER) { const o = ctx.obj(id); [o.x, o.y] = HOME[id]; }
                ctx.sfx('push');
              }
            },
          },
          {
            id: 'lever', x: 1, y: 0, sprite: (ctx) => (ctx.flag('power') ? 'lever_on' : 'lever_off'),
            onInteract: async (ctx) => {
              ctx.toggle('power'); ctx.sfx('switch');
              await ctx.say(ctx.flag('power') ? 'EXHIBIT POWER: ON. Lights flicker on all around the hall.' : 'EXHIBIT POWER: OFF.');
              if (ctx.flag('power')) await check(ctx);
            },
          },
          { id: 'cliff', x: 3, y: 0, w: 2, sprite: 'cliffwall', onInteract: async (ctx) => { await ctx.paper({ draw: cliffView }); ctx.set('readCliff'); } },
          { id: 'skeleton', x: 6, y: 1, w: 2, h: 2, sprite: 'skeleton', text: 'A real T. rex skeleton! Its teeth are as long as bananas.' },
          {
            id: 'printplaque', x: 9, y: 0, sprite: 'plaque',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'WHO WALKED FIRST?', lines: ['Footprints pressed in', 'mud can tell a story.', '', 'When a new footprint', 'squashes an old one,', 'the print on TOP was', 'made LAST.'] });
              ctx.set('readPrintPlaque');
            },
          },
          {
            id: 'door', x: 12, y: 0, sprite: 'museumdoor',
            text: ['The museum\'s front doors. Locked tight.', 'The keys are clipped to the guard\'s belt.'],
          },
          {
            id: 'guard', x: 11, y: 2, w: 2, sprite: 'guarddesk',
            onInteract: async (ctx) => {
              if (ctx.flag('roared')) return;
              await ctx.say('The night guard, fast asleep, with huge headphones on. "Snnnrrrk... zzzz..."');
              if (await ctx.yes('Shake him awake?')) {
                ctx.set('triedWake');
                await ctx.say('You shake his arm. "Mmf... five more minutes, Mum..." He rolls over and snores even louder.', "You'd need something really LOUD to wake him.");
              }
            },
          },
          { id: 'pit', x: 1, y: 8, w: 2, sprite: 'footpit', onInteract: async (ctx) => { await ctx.paper({ draw: printsView }); ctx.set('readPrints'); } },
          ...ORDER.map((id) => ({
            id, x: HOME[id][0], y: HOME[id][1], sprite: 'm_' + id, pushable: true,
            text: `A model ${NAMES[id]} on a wheeled stand. It rolls if you push it.`,
          })),
          { id: 'plant', x: 13, y: 9, sprite: 'plant', text: 'A big fern, the kind dinosaurs used to munch.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('triedWake') || ctx.flag('readTimeline'), hints: ['The guard has the keys. Try to wake him up.'] },
      { done: (ctx) => ctx.flag('readTimeline'), hints: ['You need something LOUD. Read the sign on the timeline on the floor.'] },
      {
        done: (ctx) => ctx.flag('readCliff') && ctx.flag('readPrints'),
        hints: ['Which dinosaur is oldest? Study the rock layers on the wall.', 'Two dinosaurs are in the same layer. The footprint pit can tell them apart.'],
      },
      {
        done: (ctx) => ctx.flag('roared'),
        hints: [
          'Bottom layer = oldest: Stegosaurus. The T. rex print is on top of the Triceratops print, so T. rex came last.',
          'Push the models onto the pads: Stegosaurus, then Triceratops, then T. rex. Turn on the exhibit power lever.',
        ],
      },
    ],
  });
})();
