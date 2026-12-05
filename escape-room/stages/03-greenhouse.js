// STAGE 3 - THE GREENHOUSE LAB
// Tricks: invisible ink that only shows up if you change the game's COLOR
// palette in OPTIONS (the in-world blacklight is broken); a word that must be
// dialled on a phone keypad (letters -> digits); a secret passage through a
// cracked wall; crates on pressure plates; and a shy sunflower that only
// grows while nobody is looking at it.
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

  // ---------------------------------------------------------------- helpers
  const PLATES = [[2, 9], [7, 5]];
  const CRATES = { crateA: [3, 4], crateB: [6, 8] };
  const GROW_STEP = 220; // frames of "not watching" per growth stage
  const sunnyStage = (ctx) => (ctx.flag('cardTaken') ? 4 : Math.min(3, Math.floor((ctx.flag('grow') || 0) / GROW_STEP)));
  const inGreenhouse = (ctx) => ctx.room === 'lab' && ctx.player.x >= 9;

  function ink(text, px, py) {
    return {
      x: Math.floor(px / 16), y: Math.floor(py / 16), ink: true, layer: 'floor',
      draw: (g, sx, sy) => font.draw(g, text, sx + (px % 16), sy + (py % 16), gfx.color('I')),
    };
  }

  async function checkPlates(ctx) {
    if (ctx.flag('gateOpen')) return;
    const covered = PLATES.every(([x, y]) => ctx.objectsAt(x, y).some((o) => o.id === 'crateA' || o.id === 'crateB'));
    if (!covered) { if (PLATES.some(([x, y]) => ctx.objectsAt(x, y).some((o) => o.pushable))) ctx.sfx('click'); return; }
    ctx.set('gateOpen');
    const gate = ctx.obj('gate'); gate.walkable = true;
    await ctx.wait(250);
    ctx.sfx('door'); ctx.shake(16);
    await ctx.say('CLUNK! Both plates are down. The greenhouse gate grinds open.');
  }

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    id: 'greenhouse',
    title: 'The Greenhouse Lab',
    short: 'Lab',
    blurb: "You're house-sitting Dr. Moss's lab. The door locked itself, and her keycard is nowhere to be found.",
    music: 'room',
    start: { room: 'lab', x: 4, y: 9, dir: 'up' },
    intro: [
      "You promised Dr. Moss you'd water her plants while she's away.",
      'Then the lab door hissed shut behind you. "KEYCARD REQUIRED," it says, smugly.',
    ],
    tiles: { G: { sprite: 'glass', solid: true, text: 'A wall of thick glass. Behind it, the greenhouse.' } },

    // Seeing the world in VIOLET counts as finding the ink.
    onFrame(ctx) {
      if (ctx.palette === 'VIOLET' && !ctx.flag('sawInk')) ctx.set('sawInk');
      // Sunny grows only while you're not watching.
      if (ctx.flag('watered') && !ctx.flag('bloomed') && !inGreenhouse(ctx)) {
        const before = sunnyStage(ctx);
        ctx.set('grow', (ctx.flag('grow') || 0) + 1);
        if (sunnyStage(ctx) !== before) ctx.sfx('rustle');
        if (sunnyStage(ctx) >= 3) ctx.set('bloomed');
      }
    },
    onPush: checkPlates,

    items: {
      can: { name: 'Watering can', desc: 'An empty watering can.' },
      canFull: { name: 'Full watering can', desc: 'A watering can, sloshing with water.' },
      keycard: { name: 'Keycard', desc: 'DR. MOSS - LEVEL 3 ACCESS. A little damp, and smells of sunflower.' },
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
          Object.assign(ink('PHONE ME: M-O-S-S-L-A-B', 4, 181), { id: 'ink1' }),
          Object.assign(ink('NO STARING', 162, 118), { id: 'ink2' }),
          ...PLATES.map(([x, y], i) => ({ id: 'plate' + i, x, y, sprite: 'plate', solid: false, layer: 'floor', text: 'A pressure plate set into the floor. It needs something heavy on it.' })),
          { id: 'scuffs', x: 5, y: 1, h: 2, solid: false, layer: 'floor', draw: (g, sx, sy) => { gfx.blit(g, 'scuffs', sx, sy); gfx.blit(g, 'scuffs', sx, sy + 16); } },
          {
            id: 'door', x: 1, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'door_open' : 'door'),
            text: 'The lab door. A red light blinks on the card reader beside it.',
            onUse: { keycard: (ctx) => swipe(ctx) },
          },
          {
            id: 'reader', x: 2, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'reader_ok' : 'reader'),
            onInteract: async (ctx) => {
              if (ctx.has('keycard')) { if (await ctx.yes('Swipe the keycard?')) await swipe(ctx); return; }
              ctx.sfx('error'); await ctx.say('"KEYCARD REQUIRED." The little light blinks red, smugly.');
            },
            onUse: { keycard: (ctx) => swipe(ctx) },
          },
          {
            id: 'crack', x: 5, y: 0, sprite: 'crackwall', walkable: true,
            text: 'The wall here is cracked, and you can feel a faint draft...',
            onEnter: async (ctx) => {
              if (!ctx.flag('foundCloset')) ctx.set('foundCloset');
              await ctx.warp('closet', 2, 3, 'up');
              if (!ctx.flag('closetSeen')) { ctx.set('closetSeen'); await ctx.say("You push right through the wall! It's just a painted curtain.", "Dr. Moss's secret supply closet."); }
            },
          },
          { id: 'board', x: 6, y: 0, w: 2, sprite: 'whiteboard', text: ['Equations, and a doodle of a sunflower wearing sunglasses.', '"SUNNY: DAY 41. STILL SHY."'] },
          {
            id: 'reset', x: 8, y: 0, sprite: 'resetbtn',
            onInteract: async (ctx) => {
              if (ctx.flag('gateOpen')) return ctx.say('A big button labeled "CRATE RESET". The gate is already open, though.');
              if (await ctx.yes('A button labeled "CRATE RESET". Press it?')) {
                const p = ctx.player;
                if (Object.values(CRATES).some(([x, y]) => p.x === x && p.y === y)) return ctx.say("You're standing where a crate needs to go. Step aside first.");
                for (const id in CRATES) { const o = ctx.obj(id); [o.x, o.y] = CRATES[id]; }
                ctx.sfx('push'); ctx.flash();
              }
            },
          },
          { id: 'beakers', x: 0, y: 0, h: 2, sprite: 'beakers', text: ['Shelves of bubbling beakers.', 'One is labeled "DO NOT DRINK (AGAIN)".'] },
          {
            id: 'uv', x: 3, y: 1, sprite: 'uvlamp',
            text: (ctx) => ctx.palette === 'VIOLET'
              ? ['A broken blacklight lamp.', '...Though right now, the whole world looks like it\'s under one.']
              : ['A blacklight lamp, for reading invisible ink. Its bulb is smashed to bits.', 'If only you could change how EVERYTHING looks...'],
          },
          { id: 'counter1', x: 6, y: 1, sprite: 'counter', text: 'A lab counter. Spotless, apart from a coffee ring.' },
          {
            id: 'sink', x: 7, y: 1, sprite: 'sink', text: 'A deep lab sink. The tap works.',
            onUse: {
              can: async (ctx) => { ctx.swap('can', 'canFull'); ctx.sfx('splash'); await ctx.say('You fill the watering can to the brim.'); },
              canFull: (ctx) => ctx.say("It's already full."),
            },
          },
          { id: 'counter2', x: 8, y: 1, sprite: 'counter', text: 'A lab counter. There is a jar of sunflower seeds labeled "SNACKS (MINE)".' },
          {
            id: 'desk', x: 0, y: 4, w: 2, sprite: 'labdesk',
            onInteract: async (ctx) => {
              const [fx] = ctx.game.facing();
              if (fx === 1) return ctx.say('A sticky note: "Note to self: STOP writing important things in invisible ink! You keep breaking the blacklight. -M"');
              await phone(ctx);
            },
          },
          { id: 'bench', x: 4, y: 6, w: 2, sprite: 'labbench', text: 'A lab bench covered in seed trays and a microscope.' },
          { id: 'crateA', x: 3, y: 4, sprite: 'crate', pushable: true, text: 'A heavy crate of potting soil. It slides if you push it.' },
          { id: 'crateB', x: 6, y: 8, sprite: 'crate', pushable: true, text: 'A heavy crate of potting soil. It slides if you push it.' },
          {
            id: 'gate', x: 9, y: 6, sprite: (ctx) => (ctx.flag('gateOpen') ? 'gate_open' : 'gate'),
            text: (ctx) => (ctx.flag('gateOpen') ? 'The gate is open.' : ['A locked glass gate into the greenhouse.', 'A label: "OPENS WHEN BOTH PLATES ARE WEIGHED DOWN."']),
          },
          // Greenhouse
          {
            id: 'sunny', x: 12, y: 4, h: 2, sprite: (ctx) => 'sunny_' + sunnyStage(ctx),
            onInteract: async (ctx) => {
              const st = sunnyStage(ctx);
              if (st === 3) { ctx.set('cardTaken'); await ctx.say('Sunny has bloomed! Tucked in the middle of the flower...'); await ctx.give('keycard'); return; }
              if (st === 4) return ctx.say('Sunny basks in the light, looking very pleased with herself.');
              if (!ctx.flag('watered')) return ctx.say('A sunflower bud in a pot. Its soil is bone dry.', "Something glints deep inside the bud, but it's shut tight.");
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
          { id: 'sign', x: 11, y: 2, sprite: 'sign', text: ['"SUNNY (Helianthus timidus)"', '"Water when dry. VERY shy: she will NOT grow while anyone is watching!"'] },
          { id: 'p1', x: 10, y: 1, sprite: 'planter', text: 'A planter of basil. It smells amazing.' },
          { id: 'p2', x: 13, y: 1, sprite: 'planter', text: 'A planter of tomatoes. Not ripe yet.' },
          { id: 'p3', x: 13, y: 8, sprite: 'planter', text: 'Mint. It is trying to take over the whole greenhouse.' },
          { id: 'p4', x: 10, y: 10, sprite: 'plant', text: 'A small lemon tree. One lemon.' },
          { id: 'p5', x: 13, y: 11, sprite: 'planter', text: 'Strawberries! You resist. Barely.' },
        ],
      },
      closet: {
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
          { id: 'coats', x: 0, y: 0, w: 2, sprite: 'coats', text: 'Three lab coats. All of them have seeds in the pockets.' },
          Object.assign(ink('HI! -M', 30, 4), { id: 'ink3', layer: 'top' }),
          { id: 'seeds', x: 5, y: 0, h: 2, sprite: 'seedboxes', text: 'Boxes of seeds, sorted by how shy the plants are.' },
          { id: 'mop', x: 0, y: 3, sprite: 'mop', text: 'A mop in a bucket. The water is suspiciously green.' },
          {
            id: 'canObj', x: 3, y: 1, sprite: 'can', visible: (ctx) => !ctx.flag('gotCan'),
            onInteract: async (ctx) => { ctx.set('gotCan'); await ctx.say("A watering can! It's empty."); await ctx.give('can'); },
          },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('sawInk') || ctx.flag('calledMoss'),
        hints: [
          'Dr. Moss writes in invisible ink, but her blacklight is broken. Is there another way to change how everything looks?',
          'Not everything can be solved inside the room. Check your START menu.',
          'In OPTIONS, change COLOR to VIOLET, then look around the floor.',
        ],
      },
      {
        done: (ctx) => ctx.flag('calledMoss'),
        hints: [
          "The ink spells out letters, but phones dial numbers. Look at the phone's keys.",
          'Each phone key has letters: M and O are on 6, S on 7, L on 5, A and B on 2.',
          'Dial 6677522 on the desk phone.',
        ],
      },
      {
        done: (ctx) => ctx.flag('gotCan'),
        hints: [
          "The voicemail mentioned a closet behind a cracked wall. The scuff marks on the floor lead somewhere.",
          'Walk straight into the cracked part of the top wall.',
        ],
      },
      {
        done: (ctx) => ctx.flag('gateOpen'),
        hints: ['The greenhouse gate opens when both floor plates are weighed down.', 'Push the two crates onto the two plates. Press CRATE RESET on the wall if one gets stuck.'],
      },
      { done: (ctx) => ctx.has('canFull') || ctx.flag('watered'), hints: ['Sunny needs water. Fill the watering can at the sink.'] },
      { done: (ctx) => ctx.flag('watered'), hints: ['USE the full watering can on Sunny, the sunflower bud in the greenhouse.'] },
      {
        done: (ctx) => ctx.flag('bloomed'),
        hints: ['Read the sign next to Sunny.', "She won't grow while you're watching. Leave the greenhouse for a while, then come back."],
      },
      { done: (ctx) => ctx.has('keycard') || ctx.flag('out'), hints: ['Sunny has bloomed. Take a look inside the flower.'] },
      { done: (ctx) => ctx.flag('out'), hints: ['Swipe the keycard at the reader next to the lab door.'] },
    ],
  });

  async function phone(ctx) {
    await ctx.say('A desk phone, with a label: "LAB 555-0199".');
    const n = await ctx.keypad({ title: 'LAB PHONE', max: 11 });
    if (!n) return;
    ctx.sfx('beep');
    await ctx.wait(300);
    if (n === '6677522') {
      for (let k = 0; k < 2; k++) { ctx.tone(440, 0.4, { type: 'sine', vol: 0.05 }); ctx.tone(480, 0.4, { type: 'sine', vol: 0.05 }); await ctx.wait(900); }
      ctx.set('calledMoss');
      await ctx.say('*click* "Hiii, you\'ve reached Dr. Moss! Leave a message!"');
      await ctx.say('"And if this is ME again, having forgotten AGAIN: the spare keycard is tucked inside Sunny\'s bud."');
      await ctx.say('"She only opens up after a good drink. The watering can\'s in the supply closet, behind the cracked wall."', '"Oh, and don\'t STARE at her. She hates that. Byeee!" *beep*');
    } else if (n === '5550199') {
      ctx.tone(480, 0.25, { vol: 0.05 }); await ctx.wait(500); ctx.tone(480, 0.25, { vol: 0.05 });
      await ctx.say("Busy tone. You're calling the phone you're holding.");
    } else if (['911', '999', '112'].includes(n)) {
      await ctx.say('"This is a game, so there are no emergency services here... but good instinct!"');
    } else {
      ctx.tone(950, 0.3, { vol: 0.04 }); await ctx.wait(330); ctx.tone(1400, 0.3, { vol: 0.04 }); await ctx.wait(330); ctx.tone(1800, 0.4, { vol: 0.04 });
      await ctx.say('"The number you have dialed is not in service."');
    }
  }

  async function swipe(ctx) {
    if (!ctx.has('keycard')) return;
    ctx.sfx('unlock'); ctx.set('out');
    await ctx.say('BEEP. The light turns green, and the door hisses open.');
    await ctx.win(["You slip out, leaving a note: \"Watered Sunny. Didn't stare. Mostly.\""]);
  }
})();
