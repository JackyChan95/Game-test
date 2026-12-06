// CHAPTER 3 - THE GREENHOUSE (plants)
// - Bees see ultraviolet: flowers hide "nectar guides" only bees can see. The
//   blacklight is broken, so you switch the game's COLOR to VIOLET in OPTIONS
//   and follow the glowing bee trail from flower to flower to the planter
//   where Aunt Wren buried her pruning shears.
// - Shears cut the ivy over the potting shed door: a watering can inside.
// - Sun-lover vs shade-lover: push the cactus into the sunbeam and the fern
//   into the shade to make the Plant Happiness Sensor open Sunny's gate.
// - Water Sunny, the shy sunflower, then let her grow while you're NOT
//   watching. She blooms around the workshop keycard.
(function () {
  const { gfx, font } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  D('glass', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.dither(0, 0, 16, 16, 1, 1);
    p.rect(6, 0, 4, 16, 3); p.rect(7, 0, 2, 16, 2);
    p.line(1, 12, 4, 3, 0); p.line(11, 14, 14, 6, 0);
  });
  D('gate', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2); p.rect(1, 1, 14, 14, 0);
    for (let x = 2; x < 15; x += 3) p.vline(x, 1, 14, 3);
    p.hline(1, 7, 14, 3); p.rect(6, 6, 4, 3, 1);
  });
  D('gate_open', 16, 16, (p) => { p.rect(0, 0, 2, 16, 3); p.rect(14, 0, 2, 16, 3); p.dither(2, 0, 12, 1, 2); });
  D('plate', 16, 16, (p) => { p.rect(2, 2, 12, 12, 3); p.rect(3, 3, 10, 10, 1); p.rect(4, 4, 8, 8, 2); p.px(4, 4, 0); });
  D('counter', 16, 16, (p) => { p.box(0, 1, 16, 15, 1, 3); p.hline(1, 2, 14, 0); p.rect(1, 6, 14, 1, 3); p.rect(6, 9, 4, 1, 3); });
  D('sink', 16, 16, (p) => {
    p.box(0, 1, 16, 15, 1, 3); p.rbox(2, 3, 12, 6, 2, 3); p.rect(4, 5, 8, 2, 0);
    p.rect(7, 0, 2, 4, 3); p.rect(7, 1, 4, 1, 3); p.rect(1, 10, 14, 1, 3);
  });
  D('labdesk', 32, 16, (p) => {
    p.box(0, 3, 32, 8, 1, 3); p.hline(1, 4, 30, 0);
    p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3);
    // phone
    p.rbox(3, 1, 11, 7, 2, 3); p.rect(4, 0, 9, 2, 3); p.rect(6, 4, 5, 3, 0); p.px(7, 5, 3); p.px(9, 5, 3);
    // paper note
    p.rect(19, 4, 8, 5, 0); p.hline(20, 5, 6, 2); p.hline(20, 7, 4, 2);
  });
  D('uvlamp', 16, 16, (p) => {
    p.rect(3, 1, 10, 4, 3); p.rect(4, 2, 8, 2, 2);
    p.px(5, 5, 3); p.px(7, 6, 1); p.px(9, 5, 3); p.px(11, 6, 3);
    p.rect(7, 5, 2, 8, 3); p.rect(4, 13, 8, 3, 3);
  });
  D('crackwall', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 16, 2, 2);
    p.hline(0, 7, 16, 1); p.vline(7, 2, 5, 1);
    p.line(4, 3, 7, 8, 3); p.line(7, 8, 5, 12, 3); p.line(7, 8, 11, 10, 3); p.px(10, 4, 2);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('scuffs', 16, 16, (p) => { p.dither(5, 1, 6, 4, 1); p.dither(4, 8, 7, 3, 1, 1); p.px(7, 14, 1); p.px(9, 13, 1); });
  D('reader', 16, 16, (p) => { p.rbox(4, 2, 8, 11, 1, 3); p.rect(6, 4, 4, 2, 3); p.rect(7, 8, 2, 4, 3); p.px(10, 4, 0); });
  D('reader_ok', 16, 16, (p) => { p.rbox(4, 2, 8, 11, 1, 3); p.rect(6, 4, 4, 2, 0); p.rect(7, 8, 2, 4, 3); p.px(10, 4, 'G'); });
  D('resetbtn', 16, 16, (p) => { p.box(3, 3, 10, 9, 0, 3); p.circle(8, 7, 2, 3); p.px(8, 7, 1); });
  D('whiteboard', 32, 16, (p) => {
    p.rect(1, 1, 30, 12, 3); p.rect(2, 2, 28, 10, 0);
    p.hline(4, 4, 9, 2); p.hline(4, 7, 6, 2); p.hline(4, 10, 8, 2);
    p.circle(22, 6, 2, 1); p.vline(22, 9, 3, 2); p.px(21, 10, 2); p.rect(1, 13, 30, 1, 2);
  });
  D('beakers', 16, 32, (p) => {
    p.rect(0, 0, 16, 32, 3); p.rect(1, 1, 14, 30, 2);
    for (const sy of [2, 12]) {
      p.rect(1, sy + 8, 14, 1, 3);
      p.rect(2, sy + 2, 3, 6, 0); p.rect(2, sy + 5, 3, 3, 1);
      p.rect(6, sy, 2, 2, 0); p.rbox(5, sy + 2, 5, 6, 1, 0);
      p.rect(11, sy + 3, 3, 5, 0); p.rect(11, sy + 6, 3, 2, 3);
    }
    p.rect(1, 23, 14, 8, 1); p.rect(7, 25, 2, 4, 3);
  });
  D('labbench', 32, 16, (p) => {
    p.box(0, 2, 32, 10, 1, 3); p.hline(1, 3, 30, 0);
    p.rect(1, 12, 3, 4, 3); p.rect(28, 12, 3, 4, 3);
    p.rect(5, 0, 3, 5, 0); p.rect(5, 3, 3, 2, 2); p.rbox(12, 1, 6, 5, 0, 3); p.rect(13, 3, 4, 2, 1);
    p.circle(25, 5, 2, 3); p.px(25, 5, 0);
  });
  D('planter', 16, 16, (p) => {
    p.box(1, 8, 14, 8, 2, 3); p.hline(2, 9, 12, 1);
    p.line(4, 8, 3, 3, 3); p.line(8, 8, 8, 1, 3); p.line(12, 8, 13, 3, 3);
    p.circle(3, 3, 1, 1); p.circle(8, 2, 2, 1); p.circle(13, 3, 1, 1);
  });
  D('sign', 16, 16, (p) => { p.box(2, 2, 12, 8, 0, 3); p.hline(4, 4, 8, 2); p.hline(4, 6, 6, 2); p.rect(7, 10, 2, 6, 3); });
  D('can', 16, 16, (p) => {
    p.rbox(4, 7, 8, 7, 1, 3); p.line(11, 9, 15, 6, 3); p.px(15, 5, 3);
    p.ring(8, 6, 3, 3); p.rect(4, 12, 8, 2, 2);
  });
  D('mop', 16, 16, (p) => { p.box(3, 9, 10, 7, 1, 3); p.line(6, 0, 9, 10, 3); p.dither(6, 8, 6, 3, 2); });
  D('coats', 32, 16, (p) => {
    p.hline(0, 1, 32, 3);
    for (const x of [2, 12, 22]) { p.rbox(x, 2, 9, 14, 0, 3); p.vline(x + 4, 4, 11, 1); p.px(x + 3, 3, 3); }
  });
  D('seedboxes', 16, 32, (p) => {
    p.rect(0, 0, 16, 32, 3); p.rect(1, 1, 14, 30, 2);
    for (const sy of [2, 11, 20]) { p.rect(1, sy + 8, 14, 1, 3); p.box(2, sy + 2, 5, 6, 0, 3); p.box(8, sy + 1, 6, 7, 1, 3); }
  });
  // Sunny the sunflower: 0 = bud, 1 = taller, 2 = big bud, 3 = bloom (card), 4 = bloom (empty)
  function sunny(p, st) {
    p.box(3, 24, 10, 8, 2, 3); p.hline(4, 25, 8, 1);
    const top = [16, 11, 6, 2, 2][st];
    p.rect(7, top + 4, 2, 24 - top - 4, 3);
    p.rect(8, top + 4, 1, 24 - top - 4, 2);
    const leaf = (x, y, dir) => { p.rect(x, y, 3, 2, 2); p.px(x + (dir > 0 ? 3 : -1), y, 3); };
    if (st >= 1) { leaf(9, top + 10, 1); leaf(4, top + 13, -1); }
    if (st <= 2) { p.rbox(5, top, 6, 6, st === 2 ? 1 : 2, 3); p.px(8, top + 1, 0); }
    else {
      for (let a = 0; a < 10; a++) {
        const an = (a / 10) * Math.PI * 2;
        p.circle(Math.round(8 + Math.cos(an) * 5), Math.round(top + 5 + Math.sin(an) * 5), 2, 0);
      }
      p.ring(8, top + 5, 7, 3);
      p.circle(8, top + 5, 4, 3); p.circle(8, top + 5, 3, 2);
      if (st === 3) { p.rect(5, top + 4, 7, 4, 0); p.rect(6, top + 5, 2, 2, 3); p.hline(9, top + 5, 2, 1); }
    }
  }
  for (let st = 0; st < 5; st++) D('sunny_' + st, 16, 32, (p) => sunny(p, st));
  D('cactuspot', 16, 16, (p) => {
    p.box(4, 10, 8, 6, 2, 3); p.hline(5, 11, 6, 1);
    p.rbox(6, 1, 4, 10, 1, 3); p.rbox(2, 4, 3, 5, 1, 3); p.rbox(11, 3, 3, 5, 1, 3);
    p.px(7, 3, 0); p.px(8, 6, 0); p.px(7, 8, 0); p.px(3, 6, 0); p.px(12, 5, 0);
  });
  D('fernpot', 16, 16, (p) => {
    p.box(4, 10, 8, 6, 2, 3); p.hline(5, 11, 6, 1);
    for (const [x0, y0, x1, y1] of [[8, 10, 2, 3], [8, 10, 14, 3], [8, 10, 8, 0], [8, 10, 1, 8], [8, 10, 15, 8]]) {
      p.line(x0, y0, x1, y1, 3);
      p.line(x0, y0 - 1, x1, y1 + 1, 1);
    }
  });
  D('sunpatch', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(1, 1, 14, 14, 0); p.circle(8, 8, 2, 1); p.line(2, 2, 5, 5, 1); p.line(13, 2, 10, 5, 1); p.line(2, 13, 5, 10, 1); p.line(13, 13, 10, 10, 1);
  });
  D('shadepatch', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.dither(0, 0, 16, 16, 3); p.rect(3, 3, 10, 10, 2); });
  D('ivydoor', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(2, 1, 12, 15, 1);
    for (const [x, y] of [[2, 1], [7, 2], [11, 0], [4, 6], [10, 7], [1, 10], [6, 11], [12, 12], [3, 14], [9, 14]]) { p.circle(x + 1, y + 1, 2, 2); p.px(x + 1, y, 0); }
    p.line(1, 0, 4, 15, 3); p.line(14, 0, 11, 15, 3); p.line(4, 4, 12, 9, 3);
  });
  D('barrel', 16, 16, (p) => {
    p.rbox(2, 2, 12, 14, 1, 3); p.hline(3, 5, 10, 3); p.hline(3, 12, 10, 3);
    p.rect(3, 2, 10, 3, 2); p.hline(4, 3, 8, 0); p.vline(6, 6, 5, 2); p.vline(10, 6, 5, 2);
  });
  D('flowerpot', 16, 16, (p) => {
    p.box(4, 11, 8, 5, 2, 3); p.vline(8, 6, 5, 3); p.px(6, 8, 1); p.px(7, 8, 1); p.px(9, 9, 1); p.px(10, 9, 1);
    for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2; p.circle(Math.round(8 + Math.cos(an) * 3), Math.round(4 + Math.sin(an) * 3), 1, 0); }
    p.ring(8, 4, 4, 3); p.circle(8, 4, 1, 2);
  });
  D('beeposter', 16, 16, (p) => {
    p.box(1, 1, 14, 12, 0, 3);
    p.rbox(5, 4, 6, 5, 1, 3); p.vline(7, 4, 5, 3); p.vline(9, 4, 5, 3);
    p.circle(4, 4, 2, 0); p.ring(4, 4, 2, 2); p.circle(12, 4, 2, 0); p.ring(12, 4, 2, 2);
    p.hline(3, 10, 10, 2);
  });

  // ---------------------------------------------------------------- the bee trail (UV ink)
  // Nectar guides on flower A point right; dots lead to flower B, whose guide
  // points down; dots lead to the planter holding the shears.
  const TARGET = [6, 11];
  function drawGuides(g, sx, sy) {
    const P = gfx.painter(g);
    const arrow = (x, y, dir) => {
      if (dir === 'r') { P.hline(x - 3, y, 7, 'I'); P.px(x + 2, y - 1, 'I'); P.px(x + 2, y + 1, 'I'); P.px(x + 1, y - 2, 'I'); P.px(x + 1, y + 2, 'I'); }
      else { P.vline(x, y - 3, 7, 'I'); P.px(x - 1, y + 2, 'I'); P.px(x + 1, y + 2, 'I'); P.px(x - 2, y + 1, 'I'); P.px(x + 2, y + 1, 'I'); }
    };
    arrow(sx + 24, sy + 116, 'r');
    arrow(sx + 104, sy + 116, 'd');
    P.ring(sx + 104, sy + 184, 7, 'I');
  }
  function drawTrail(g, sx, sy) {
    const P = gfx.painter(g);
    for (let x = 36; x <= 92; x += 8) { P.px(sx + x, sy + 120, 'I'); P.px(sx + x + 1, sy + 120, 'I'); P.px(sx + x, sy + 121, 'I'); P.px(sx + x + 1, sy + 121, 'I'); }
    for (let y = 132; y <= 172; y += 8) { P.px(sx + 104, sy + y, 'I'); P.px(sx + 105, sy + y, 'I'); P.px(sx + 104, sy + y + 1, 'I'); P.px(sx + 105, sy + y + 1, 'I'); }
  }

  // ---------------------------------------------------------------- helpers
  const SUN = [3, 5], SHADE = [7, 4];
  const POTS = { cactus: [3, 3], fern: [5, 5] };
  const GROW_STEP = 220; // frames of "not watching" per growth stage
  const sunnyStage = (ctx) => (ctx.flag('cardTaken') ? 4 : Math.min(3, Math.floor((ctx.flag('grow') || 0) / GROW_STEP)));
  const inGreenhouse = (ctx) => ctx.room === 'lab' && ctx.player.x >= 9;
  const at = (ctx, id, [x, y]) => { const o = ctx.obj(id); return o.x === x && o.y === y; };

  async function checkPlants(ctx) {
    if (ctx.flag('gateOpen')) return;
    const cactusSun = at(ctx, 'cactus', SUN), fernShade = at(ctx, 'fern', SHADE);
    if (cactusSun && fernShade) {
      ctx.set('gateOpen'); ctx.obj('gate').walkable = true;
      await ctx.wait(250); ctx.sfx('door'); ctx.shake(16);
      await ctx.say('The Plant Happiness Sensor chimes: "ALL PLANTS HAPPY!" The gate to Sunny\'s corner slides open.');
      return;
    }
    if (at(ctx, 'cactus', SHADE) || at(ctx, 'fern', SUN)) {
      ctx.sfx('error');
      await ctx.say('The Plant Happiness Sensor buzzes: "UNHAPPY PLANT DETECTED." Check its tag.');
    }
  }

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    story: 'wren',
    id: 'greenhouse',
    title: 'The Greenhouse',
    short: 'Greenhouse',
    blurb: "Aunt Wren's greenhouse. Her workshop door is here... and it wants a keycard.",
    music: 'room',
    start: { room: 'lab', x: 4, y: 9, dir: 'up' },
    intro: [
      "Warm, damp air. Aunt Wren's greenhouse is overflowing with plants.",
      'At the far wall: her WORKSHOP door, with a card reader. A sticky note on it: "Sunny is minding my keycard. Be nice to her. -W"',
    ],
    tiles: { G: { sprite: 'glass', solid: true, text: 'A wall of thick glass. Behind it, a sunflower in a pot.' } },

    onFrame(ctx) {
      // Being in the greenhouse is what unlocks the ????? color, quietly.
      ER.unlockPalette('VIOLET');
      if (ctx.palette === 'VIOLET' && ctx.room === 'lab' && !ctx.flag('sawInk')) ctx.set('sawInk');
      // Sunny grows only while you're not watching.
      if (ctx.flag('watered') && !ctx.flag('bloomed') && !inGreenhouse(ctx)) {
        const before = sunnyStage(ctx);
        ctx.set('grow', (ctx.flag('grow') || 0) + 1);
        if (sunnyStage(ctx) !== before) ctx.sfx('rustle');
        if (sunnyStage(ctx) >= 3) ctx.set('bloomed');
      }
    },
    onPush: checkPlants,

    items: {
      shears: { icon: ['.kk......kk.', 'krrk....krrk', 'krrk....krrk', '.krrk..krrk.', '..kkk..kkk..', '....kssk....', '....kSsk....', '...kssssk...', '...ksk.ksk..', '..ksk...ksk.', '..ksk...ksk.', '..kk.....kk.'], name: 'Pruning shears', desc: 'Sharp garden shears, a little muddy.' },
      can: { icon: ['............', '....kkkk....', '...k....k...', '.kkkkkkkkk..', 'kSssssssskkk', 'kSsssssssk.k', 'kSssssssskk.', 'kSsssssssk..', 'kSsssssssk..', 'kSsssssssk..', '.kkkkkkkk...', '............'], name: 'Watering can', desc: 'An empty watering can.' },
      canFull: { icon: ['......u.u...', '....kkkk.u..', '...k....k...', '.kkkkkkkkku.', 'kSuuuuuuukkk', 'kSuucuuuuk.k', 'kSuuuuuuukk.', 'kSuuuuucuk..', 'kSuuuuuuuk..', 'kSuuuuuuuk..', '.kkkkkkkk...', '............'], name: 'Full watering can', desc: 'A watering can, sloshing with rainwater.' },
      keycard: { icon: ['............', '.kkkkkkkkkk.', 'kuuuuuuuuuuk', 'kuwwuuuuuuuk', 'kuwwuyyyyuuk', 'kuuuuuuuuuuk', 'kkkkkkkkkkkk', 'kSSSSSSSSSSk', 'kuuuuuuuuuuk', 'kuggguuuuuuk', '.kkkkkkkkkk.', '............'], name: 'Keycard', desc: 'E. WREN - WORKSHOP. A little damp, and smells of sunflower.' },
    },

    rooms: {
      lab: {
        map: [
          'LLLLLLLLLLLLLL',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
          ',,,,,,,,,G""""',
        ],
        objects: [
          { id: 'trail', x: 2, y: 7, ink: true, layer: 'floor', draw: (g, sx, sy) => drawTrail(g, sx - 32, sy - 112) },
          { id: 'sun', x: SUN[0], y: SUN[1], sprite: 'sunpatch', solid: false, layer: 'floor', text: 'A bright patch of sunlight from the skylight. Well, moonlight right now, but the sensor counts it.' },
          { id: 'shade', x: SHADE[0], y: SHADE[1], sprite: 'shadepatch', solid: false, layer: 'floor', text: 'A cool, deep patch of shade under a hanging shelf.' },
          {
            id: 'door', x: 1, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'door_open' : 'door'),
            text: 'The WORKSHOP door. Light glows under it. A card reader blinks beside it.',
            onUse: { keycard: (ctx) => swipe(ctx) },
          },
          {
            id: 'reader', x: 2, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'reader_ok' : 'reader'),
            onInteract: async (ctx) => {
              if (ctx.has('keycard')) { if (await ctx.yes('Swipe the keycard?')) await swipe(ctx); return; }
              ctx.sfx('error'); await ctx.say('"KEYCARD REQUIRED." The little light blinks red.');
            },
            onUse: { keycard: (ctx) => swipe(ctx) },
          },
          {
            id: 'poster', x: 4, y: 0, sprite: 'beeposter',
            onInteract: async (ctx) => {
              await ctx.paper({
                title: 'BEES SEE ULTRAVIOLET',
                lines: ['Flowers hide patterns', 'called NECTAR GUIDES.', 'We can\'t see them.', 'Bees see ultraviolet,', 'so to bees they glow:', 'arrows to the nectar!', '"My shears are where', ' a bee would end up."', '              -W'],
              });
              ctx.set('readPoster');
            },
          },
          {
            id: 'ivy', x: 5, y: 0, sprite: (ctx) => (ctx.flag('ivyCut') ? 'door_open' : 'ivydoor'),
            onInteract: async (ctx) => {
              if (ctx.flag('ivyCut')) return;
              await ctx.say('A door labeled "POTTING SHED", completely smothered in thick, woody ivy.', "You can't pull it off by hand. You'd need something to cut it.");
            },
            onUse: {
              shears: async (ctx) => {
                ctx.set('ivyCut'); ctx.obj('ivy').walkable = true; ctx.sfx('rustle');
                await ctx.say('Snip, snip, SNIP! You hack through the ivy. The potting shed door creaks open.');
              },
            },
            onEnter: async (ctx) => {
              await ctx.warp('shed', 2, 3, 'up');
            },
          },
          {
            id: 'uv', x: 3, y: 1, sprite: 'uvlamp',
            text: (ctx) => ctx.palette === 'VIOLET'
              ? ['A broken blacklight.', "...Though right now the whole world looks like it's under one."]
              : ['A blacklight lamp, for seeing what bees see. The bulb is smashed to bits.', 'If only you could change how EVERYTHING looks...'],
          },
          { id: 'barrel', x: 7, y: 1, sprite: 'barrel', text: 'A rain barrel, full to the brim with rainwater. Plants love rainwater.',
            onUse: {
              can: async (ctx) => { ctx.swap('can', 'canFull'); ctx.sfx('splash'); await ctx.say('You dunk the watering can and fill it with rainwater.'); },
              canFull: (ctx) => ctx.say("It's already full."),
            } },
          {
            id: 'reset', x: 8, y: 0, sprite: 'resetbtn',
            onInteract: async (ctx) => {
              if (ctx.flag('gateOpen')) return ctx.say('A button labeled "RESET POTS". No need now.');
              if (await ctx.yes('A button labeled "RESET POTS". Press it?')) {
                const p = ctx.player;
                if (Object.values(POTS).some(([x, y]) => p.x === x && p.y === y)) return ctx.say("You're standing where a pot goes back. Step aside first.");
                for (const id in POTS) { const o = ctx.obj(id); [o.x, o.y] = POTS[id]; }
                ctx.sfx('push'); ctx.flash();
              }
            },
          },
          { id: 'seeds', x: 0, y: 0, h: 2, sprite: 'seedboxes', text: 'Seed boxes, labeled by how much sun each plant wants: FULL SUN, PART SHADE, FULL SHADE.' },
          { id: 'bench', x: 0, y: 4, w: 2, sprite: 'labbench', text: ['A potting bench covered in soil.', 'A note: "Stop writing in invisible ink, Eloise! You keep breaking the blacklight." (She wrote it to herself.)'] },
          { id: 'cactus', x: POTS.cactus[0], y: POTS.cactus[1], sprite: 'cactuspot', pushable: true, text: ['A potted cactus. Its tag: "DESERT PLANT. Needs FULL SUN. Hates damp shade."', 'It would slide if you pushed it.'] },
          { id: 'fern', x: POTS.fern[0], y: POTS.fern[1], sprite: 'fernpot', pushable: true, text: ['A potted fern. Its tag: "FOREST-FLOOR PLANT. Loves SHADE. Strong sun scorches it."', 'It would slide if you pushed it.'] },
          { id: 'flowerA', x: 1, y: 7, sprite: 'flowerpot', text: 'A pot of bright flowers. A bee would love these.' },
          { id: 'flowerB', x: 6, y: 7, sprite: 'flowerpot', text: 'Another pot of flowers, buzzing faintly.' },
          { id: 'guides', x: 1, y: 7, ink: true, layer: 'top', draw: (g, sx, sy) => drawGuides(g, sx - 16, sy - 112) },
          ...[1, 2, 3, 4, 5, 6, 7].map((x) => ({
            id: 'herb' + x, x, y: 11, sprite: 'planter',
            onInteract: async (ctx) => {
              const names = { 1: 'basil', 2: 'thyme', 3: 'mint', 4: 'sage', 5: 'parsley', 6: 'lavender', 7: 'chives' };
              if (x === TARGET[0] && ctx.flag('sawInk') && !ctx.flag('gotShears')) {
                await ctx.say('The bee trail ends right here, at the lavender. You dig into the soil...');
                ctx.set('gotShears'); await ctx.give('shears'); return;
              }
              await ctx.say(`A planter of ${names[x]}.` + (x === TARGET[0] && !ctx.flag('gotShears') ? ' Bees would love it.' : ''));
            },
          })),
          {
            id: 'gate', x: 9, y: 6, sprite: (ctx) => (ctx.flag('gateOpen') ? 'gate_open' : 'gate'),
            text: (ctx) => (ctx.flag('gateOpen') ? 'The gate is open.' : ['A glass gate wired to a gadget: the PLANT HAPPINESS SENSOR.', 'It watches a patch of sun and a patch of shade. "OPENS WHEN EVERY PLANT IS HAPPY."']),
          },
          // Sunny's corner
          {
            id: 'sunny', x: 12, y: 4, h: 2, sprite: (ctx) => 'sunny_' + sunnyStage(ctx),
            onInteract: async (ctx) => {
              const st = sunnyStage(ctx);
              if (st === 3) { ctx.set('cardTaken'); await ctx.say('Sunny has bloomed! Tucked in the middle of her flower...'); await ctx.give('keycard'); return; }
              if (st === 4) return ctx.say('Sunny basks, very pleased with herself.');
              if (!ctx.flag('watered')) return ctx.say('Sunny, a sunflower bud in a pot. Her soil is bone dry.', 'Something glints deep inside the bud, but it is shut tight.');
              if (!ctx.flag('stared')) { ctx.set('stared'); return ctx.say('Sunny has soaked up the water... and is just sitting there.', 'You stare at her. She seems to stare back. Awkward.'); }
              await ctx.say("Nothing's happening while you're watching.");
            },
            onUse: {
              canFull: async (ctx) => {
                if (ctx.flag('watered')) return ctx.say('She has had plenty, thanks.');
                ctx.swap('canFull', 'can'); ctx.set('watered'); ctx.sfx('splash');
                await ctx.say('Glug glug glug... Sunny drinks every drop.', 'And then... nothing. She just sits there. With you watching.');
              },
              can: (ctx) => ctx.say('The watering can is empty.'),
            },
          },
          { id: 'sign', x: 11, y: 2, sprite: 'sign', text: ['"SUNNY the sunflower. Keeper of my keycard."', '"Water when dry. VERY shy: she will NOT grow while anyone is watching! -W"'] },
          { id: 'p1', x: 10, y: 1, sprite: 'planter', text: 'Tomatoes, not quite ripe.' },
          { id: 'p2', x: 13, y: 1, sprite: 'planter', text: 'Strawberries! You resist. Barely.' },
          { id: 'p3', x: 13, y: 8, sprite: 'planter', text: 'Mint, trying to take over the whole greenhouse.' },
          { id: 'p4', x: 10, y: 10, sprite: 'plant', text: 'A small lemon tree with exactly one lemon.' },
        ],
      },
      shed: {
        map: [
          'LLLLLL',
          ',,,,,,',
          ',,,,,,',
          ',,,,,,',
          'XX,XXX',
        ],
        objects: [
          {
            id: 'exit', x: 2, y: 4, walkable: true, solid: false,
            draw: (g, sx, sy) => { const p = gfx.painter(g); p.rect(sx, sy, 16, 16, 0); p.dither(sx, sy, 16, 16, 1); },
            onEnter: (ctx) => ctx.warp('lab', 5, 1, 'down'),
          },
          { id: 'coats', x: 0, y: 0, w: 2, sprite: 'coats', text: 'Gardening aprons, every pocket full of seeds.' },
          { id: 'seeds2', x: 5, y: 0, h: 2, sprite: 'seedboxes', text: 'More seed boxes. One is labeled "SUNNY\'S BABY PICTURES".' },
          { id: 'mop', x: 0, y: 3, sprite: 'mop', text: 'A bucket of compost. It smells exactly like compost.' },
          {
            id: 'canObj', x: 3, y: 1, sprite: 'can', visible: (ctx) => !ctx.flag('gotCan'),
            onInteract: async (ctx) => { ctx.set('gotCan'); await ctx.say("A watering can! It's empty."); await ctx.give('can'); },
          },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('sawInk') || ctx.flag('gotShears'),
        hints: [
          'Read the bee poster. Aunt Wren hid her shears at the end of a trail only bees can see, but her blacklight is broken.',
          "You can't fix the lamp. Is there another way to change how EVERYTHING looks? Check the MENU.",
          'Remember the locked ????? color in OPTIONS? It isn\'t locked any more. Try it, then look at the flowers.',
        ],
      },
      {
        done: (ctx) => ctx.flag('gotShears'),
        hints: ['Follow the glowing nectar guides: flower, dots, flower, dots...', 'The trail ends at the lavender planter, second from the right along the bottom. Search it.'],
      },
      { done: (ctx) => ctx.flag('ivyCut'), hints: ['Use the pruning shears on the ivy-covered potting shed door.'] },
      { done: (ctx) => ctx.flag('gotCan'), hints: ['Go into the potting shed and look around.'] },
      {
        done: (ctx) => ctx.flag('gateOpen'),
        hints: [
          'The Plant Happiness Sensor watches the sun patch and the shade patch. Read the tags on the two pots.',
          'The cactus needs sun; the fern needs shade. Push each pot onto its patch. RESET POTS is on the wall if one gets stuck.',
        ],
      },
      { done: (ctx) => ctx.has('canFull') || ctx.flag('watered'), hints: ['Fill the watering can at the rain barrel.'] },
      { done: (ctx) => ctx.flag('watered'), hints: ['USE the full watering can on Sunny.'] },
      {
        done: (ctx) => ctx.flag('bloomed'),
        hints: ['Read the sign next to Sunny.', "She won't grow while you're watching. Leave her corner for a while, then come back."],
      },
      { done: (ctx) => ctx.has('keycard') || ctx.flag('out'), hints: ['Sunny has bloomed. Look inside the flower.'] },
      { done: (ctx) => ctx.flag('out'), hints: ['Swipe the keycard at the reader beside the workshop door.'] },
    ],
  });

  async function swipe(ctx) {
    if (!ctx.has('keycard')) return;
    ctx.sfx('unlock'); ctx.set('out');
    await ctx.say('BEEP. The light turns green and the workshop door swings open.');
    await ctx.say('Inside, surrounded by gadgets, sits Great-Aunt Wren with a birthday cake.', `"${ctx.name}! You found me! Stars, music AND plants. You really do think like me."`);
    await ctx.win(['"Now, who wants cake? And maybe... the spare key to the manor?"', 'THE END. Happy birthday, Aunt Eloise.']);
  }
})();
