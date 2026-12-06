// GULL ROCK 1 - THE BOATHOUSE (compasses and tides)
// - Ada's note: the lighthouse key is buried "4 paces NORTH, then 3 paces
//   EAST" from the ANCHOR, and she took the shovel to bail out her boat.
// - There's no anchor to be seen: it's under water at high tide. The tide
//   chart explains tides; wait and the sea pulls back to reveal it (and later
//   comes in again). Your footprints in the sand help count paces.
// - The compass says north is UP... because Ada's cast-iron skillet sits on
//   a stool right above it, and the almanac explains that iron tugs the
//   needle. While you carry the skillet the needle points at YOU, so put it
//   down well away. True north is LEFT, so east is UP.
// - With no shovel, the skillet is the digging tool. From the anchor (9,8):
//   4 left, 3 up = (5,5). Trusting "up is north" digs up a boot at (12,4).
(function () {
  const { gfx, font, ui } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  D('anchor', 16, 16, (p) => {
    p.ring(8, 3, 2, 3); p.vline(8, 5, 9, 3); p.vline(7, 5, 9, 2); p.hline(4, 7, 9, 3);
    p.line(2, 10, 8, 14, 3); p.line(14, 10, 8, 14, 3); p.px(2, 9, 3); p.px(14, 9, 3);
    p.line(9, 3, 15, 1, 1); p.line(15, 1, 15, 5, 1);
  });
  D('toolrack', 16, 16, (p) => {
    p.rect(1, 2, 14, 3, 2); p.hline(1, 2, 14, 3);
    p.vline(5, 4, 10, 3); p.rect(3, 12, 5, 3, 3); p.rect(4, 12, 3, 2, 1);
    p.vline(11, 4, 11, 3); p.line(9, 14, 13, 14, 3);
  });
  D('toolrack_empty', 16, 16, (p) => {
    p.rect(1, 2, 14, 3, 2); p.hline(1, 2, 14, 3);
    p.vline(11, 4, 11, 3); p.line(9, 14, 13, 14, 3); p.px(5, 5, 3);
  });
  D('compasstable', 16, 16, (p) => {
    p.box(1, 6, 14, 6, 1, 3); p.rect(2, 12, 2, 4, 3); p.rect(12, 12, 2, 4, 3);
    p.circle(8, 6, 4, 3); p.circle(8, 6, 3, 0); p.px(8, 4, 3); p.px(8, 5, 3); p.px(8, 7, 2);
  });
  D('stool', 16, 16, (p) => { p.rbox(2, 6, 12, 4, 1, 3); p.rect(3, 10, 2, 6, 3); p.rect(11, 10, 2, 6, 3); p.hline(4, 13, 8, 2); });
  D('skillet', 16, 16, (p) => {
    p.circle(6, 8, 5, 3); p.circle(6, 8, 4, 2); p.px(4, 6, 1); p.px(5, 6, 1);
    p.rect(10, 7, 6, 2, 3); p.px(15, 7, 2);
  });
  D('rowboat', 48, 16, (p) => {
    p.rbox(1, 3, 46, 11, 1, 3); p.rect(4, 5, 40, 6, 2); p.rect(4, 5, 40, 2, 3);
    p.rect(14, 4, 3, 8, 1); p.rect(30, 4, 3, 8, 1);
    p.line(18, 2, 34, 13, 0); p.line(18, 3, 34, 14, 3);
  });
  D('nets', 16, 16, (p) => {
    for (let x = 1; x < 15; x += 3) p.line(x, 1, x + 2, 14, 2);
    for (let y = 2; y < 15; y += 3) p.hline(1, y, 14, 2);
    p.rect(0, 0, 16, 2, 3); p.circle(4, 9, 1, 1); p.circle(11, 6, 1, 1);
  });
  D('hole', 16, 16, (p) => { p.circle(8, 9, 5, 2); p.circle(8, 10, 4, 3); p.hline(4, 4, 8, 1); });
  D('lighthousedoor', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rbox(2, 1, 12, 15, 2, 3);
    p.vline(8, 2, 14, 3); p.circle(8, 9, 2, 1); p.rect(7, 10, 2, 3, 3);
    p.hline(3, 5, 10, 1); p.hline(3, 13, 10, 1);
  });

  // ---------------------------------------------------------------- the compass
  const COMPASS = [3, 3], ANCHOR = [9, 8], KEY_SPOT = [5, 5], BOOT_SPOT = [12, 4];
  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  // Iron within two tiles drags the needle toward it; otherwise it points
  // at true north, which in this boathouse is to the left of the screen.
  function needle(ctx) {
    const sk = ctx.obj('skillet');
    const iron = ctx.has('skillet') ? ctx.player : !sk.hidden ? sk : null;
    if (iron) {
      const dx = iron.x - COMPASS[0], dy = iron.y - COMPASS[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 2) return { near: true, a: Math.atan2(dy, dx), carried: ctx.has('skillet') };
    }
    return { near: false, a: Math.PI };
  }
  const compassView = (ctx) => (g, x, y, w, h, t) => {
    const P = gfx.painter(g, 'light');
    ink(g, 'THE COMPASS', x + 39, y + 8);
    const cx = x + 72, cy = y + 60;
    P.circle(cx, cy, 34, 3); P.circle(cx, cy, 32, 1); P.circle(cx, cy, 29, 0);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; P.px(Math.round(cx + Math.cos(a) * 26), Math.round(cy + Math.sin(a) * 26), 2); }
    const n = needle(ctx);
    const a = n.a + (n.near ? Math.sin(t / 3) * 0.08 : 0);
    const tx = cx + Math.cos(a) * 22, ty = cy + Math.sin(a) * 22;
    P.line(Math.round(cx - Math.cos(a) * 16), Math.round(cy - Math.sin(a) * 16), cx, cy, 2);
    P.line(cx, cy, Math.round(tx), Math.round(ty), 3);
    P.circle(cx, cy, 2, 3);
    ink(g, 'N', Math.round(cx + Math.cos(a) * 30) - 2, Math.round(cy + Math.sin(a) * 30) - 3, 3);
    const msg = n.carried ? ['The needle swings round', 'to point right at YOU.'] : n.near ? ['The needle shivers, as', 'if something tugs it.'] : ['The needle is calm', 'and perfectly still.'];
    msg.forEach((l, i) => ink(g, l, x + 8, y + 100 + i * 10, 2));
  };
  function almanac(g, x, y) {
    const P = gfx.painter(g, 'light');
    ink(g, "THE SAILOR'S COMPASS", x + 12, y + 8);
    const cx = x + 26, cy = y + 43;
    P.circle(cx, cy, 15, 3); P.circle(cx, cy, 14, 0);
    P.line(cx, cy - 11, cx, cy + 11, 2); P.line(cx - 11, cy, cx + 11, cy, 2);
    P.line(cx, cy, cx, cy - 11, 3);
    ink(g, 'N', cx - 2, cy - 26); ink(g, 'S', cx - 2, cy + 17); ink(g, 'W', cx - 23, cy - 3); ink(g, 'E', cx + 19, cy - 3);
    ['Face NORTH:', 'EAST is on', 'your RIGHT,', 'WEST on your', 'left.'].forEach((l, i) => ink(g, l, x + 58, y + 24 + i * 9));
    ['The needle points', 'north, but IRON tugs', 'it toward itself!', 'Keep compasses away', 'from pans, anchors', 'and chains.'].forEach((l, i) => ink(g, l, x + 8, y + 72 + i * 9, i < 3 ? 3 : 2));
  }

  D('tidechart', 16, 16, (p) => {
    p.box(1, 1, 14, 12, 0, 3);
    for (let x = 2; x < 14; x++) p.px(x, Math.round(7 + Math.sin(x / 2) * 3), 3);
    p.hline(2, 11, 12, 2);
  });

  // ---------------------------------------------------------------- the tide
  // Flooded rows from the bottom: high tide covers 3 rows, low tide just 1.
  const PERIOD = 3600;
  function tideRows(frame) {
    const f = frame % PERIOD;
    if (f < 600) return 3;
    if (f < 840) return f < 720 ? 3 : 2;
    if (f < 2760) return 1;
    if (f < 3000) return f < 2880 ? 1 : 2;
    return 3;
  }
  const ROWS = 10;
  const flooded = (ctx, y) => y >= ROWS - tideRows(ctx.frame);
  function drawWater(g, sx, sy, ctx, o) {
    if (!flooded(ctx, o.y)) return;
    const P = gfx.painter(g);
    const edge = o.y === ROWS - tideRows(ctx.frame);
    P.rect(sx, sy, 16 * 14, 16, 2);
    for (let x = 0; x < 14 * 16; x += 8) {
      const k = Math.floor((ctx.frame / 20 + x / 8 + o.y) % 4);
      P.hline(sx + x + k, sy + 5 + (x / 8 % 2) * 6, 4, 1);
    }
    if (edge) { P.dither(sx, sy, 16 * 14, 2, 0, Math.floor(ctx.frame / 15) % 2); }
  }

  const dug = (ctx) => ctx.flag('dug') || (ctx.set('dug', {}), ctx.flag('dug'));
  const prints = (ctx) => ctx.flag('prints') || (ctx.set('prints', []), ctx.flag('prints'));

  async function dig(ctx) {
    const p = ctx.player, d = dug(ctx), k = p.x + ',' + p.y;
    if (d[k]) return ctx.say("You've already dug here.");
    if (p.x === ANCHOR[0] && p.y === ANCHOR[1]) return ctx.say("You can't dig through an anchor.");
    d[k] = true; ctx.sfx('push'); ctx.shake(6);
    await ctx.wait(300);
    if (p.x === KEY_SPOT[0] && p.y === KEY_SPOT[1]) {
      await ctx.say('The skillet scoops sand like a champ. Clunk! It hits something metal...');
      await ctx.give('key');
    } else if (p.x === BOOT_SPOT[0] && p.y === BOOT_SPOT[1]) {
      await ctx.say('You scoop and scoop... and find an old rubber boot. Not a key.', 'Are you sure you went the right way?');
    } else await ctx.say(['Just wet sand.', 'Sand, and a very annoyed crab.', 'Only sand and a seashell.'][Object.keys(d).length % 3]);
  }

  const ADA_NOTE = ["A boat's in trouble,", "so I've rowed out.", 'Took the shovel to', 'bail water. Sorry!', '', "Key's buried: from", 'the ANCHOR, 4 paces', 'NORTH, 3 paces EAST.', '              -Ada'];

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    story: 'gullrock',
    id: 'boathouse',
    title: 'The Boathouse',
    short: 'Boathouse',
    blurb: 'Keeper Ada left you a note, and buried the lighthouse key.',
    music: 'room',
    start: { room: 'boat', x: 7, y: 6, dir: 'up' },
    intro: [
      'Gull Rock, at dusk. You hop off the supply boat with your bag, just as the first raindrops fall.',
      'This is your first night as apprentice to Keeper Ada... but the lighthouse is locked, and Ada is nowhere to be seen.',
      'Her boathouse is open to the sea, and the tide is in. Maybe she left a note.',
    ],
    tiles: { s: { sprite: 'floor_sand' }, W: { sprite: 'wall_stone', solid: true } },

    onFrame(ctx) {
      const rows = tideRows(ctx.frame);
      for (const y of [7, 8, 9]) ctx.obj('water' + y).solid = flooded(ctx, y);
      // Washed-away footprints.
      const pr = prints(ctx);
      for (let i = pr.length - 1; i >= 0; i--) if (flooded(ctx, pr[i][1])) pr.splice(i, 1);
      const p = ctx.player, last = ctx.flag('lastPos');
      if (!last || last[0] !== p.x || last[1] !== p.y) {
        ctx.set('lastPos', [p.x, p.y]);
        if (last) { pr.push([p.x, p.y]); if (pr.length > 30) pr.shift(); }
      }
      if (!p.moving && flooded(ctx, p.y) && !ctx.game.busy) {
        p.y = ROWS - rows - 1; p.path = null; ctx.game.path = null;
        ctx.sfx('splash'); ctx.toast('The tide is coming in!');
      }
      if (rows === 1 && !ctx.flag('sawLowTide')) { ctx.set('sawLowTide'); ctx.toast('The tide is going out...'); }
    },
    items: {
      skillet: {
        name: 'Iron skillet', desc: "Ada's cast-iron frying pan. Heavy, sturdy, and very much made of iron.", useOnGround: true,
        icon: ['............','...kkkk.....','..kSSSSk....','.kSsSSSSk...','.kSSSSSSkkkk','.kSSSSSSkSSk','.kSSSSSSkkkk','..kSSSSk....','...kkkk.....','............','............','............'],
        // Used on the ground: dig with it, or set it down.
        onUse: async (ctx) => {
          if (ctx.room !== 'boat') return false;
          const i = await ctx.ask('The skillet...', ['DIG HERE', 'PUT IT DOWN', 'CANCEL']);
          if (i === 0) return dig(ctx);
          if (i !== 1) return;
          const p = ctx.player;
          if (ctx.objectsAt(p.x, p.y).some((o) => !['holes', 'prints', 'skillet'].includes(o.id) && !o.id.startsWith('water'))) return ctx.say("There's no room to put it down right here.");
          const sk = ctx.obj('skillet');
          sk.x = p.x; sk.y = p.y; sk.hidden = false; sk.layer = 'floor'; sk.solid = true;
          ctx.take('skillet'); ctx.sfx('push');
          await ctx.say('You set the heavy skillet down on the sand.');
        },
      },
      key: {
        name: 'Lighthouse key', desc: 'A big iron key, still sandy.',
        icon: ['....kkkk....','...kyyyyk...','..kyk..kyk..','..kyk..kyk..','...kyyyyk...','....kyyk....','....kyyk....','....kyykk...','....kyyyyk..','....kyykk...','....kyyyk...','....kkkk....'],
      },
    },

    rooms: {
      boat: {
        map: [
          'WWWWWWWWWWWWWW',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
          'ssssssssssssss',
        ],
        objects: [
          {
            id: 'prints', x: 0, y: 0, layer: 'floor', solid: false,
            draw: (g, sx, sy, ctx) => {
              const P = gfx.painter(g);
              prints(ctx).forEach(([x, y], i) => { const X = sx + x * 16, Y = sy + y * 16; P.rect(X + 5, Y + 6 + (i % 2) * 3, 2, 3, 2); P.rect(X + 9, Y + 8 - (i % 2) * 3, 2, 3, 2); });
            },
          },
          {
            id: 'holes', x: 0, y: 0, layer: 'floor', solid: false,
            draw: (g, sx, sy, ctx) => { for (const k in dug(ctx)) { const [x, y] = k.split(',').map(Number); gfx.blit(g, 'hole', sx + x * 16, sy + y * 16); } },
          },
          {
            id: 'anchor', x: ANCHOR[0], y: ANCHOR[1], sprite: 'anchor', solid: false, layer: 'floor', blocksPush: true,
            visible: (ctx) => tideRows(ctx.frame) < 2,
            text: "A huge ship's anchor, half sunk in the sand. The tide hides it when it comes in.",
          },
          ...[7, 8, 9].map((y) => ({ id: 'water' + y, x: 0, y, w: 14, layer: 'floor', solid: y === 9, draw: drawWater, text: 'Cold, grey seawater.' })),
          {
            id: 'shelf', x: 0, y: 0, h: 2, sprite: 'bookshelf',
            onInteract: async (ctx) => {
              await ctx.say('Knot guides, a fish cookbook, and "The Sailor\'s Almanac".');
              await ctx.paper({ draw: almanac }); ctx.set('readAlmanac');
            },
          },
          { id: 'rack', x: 2, y: 0, sprite: 'toolrack_empty', text: 'A tool rack: an oar, a boathook, and an empty peg labeled SHOVEL.' },
          {
            id: 'desk', x: 5, y: 0, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => { await ctx.paper({ title: "KEEPER'S LOG", lines: ADA_NOTE }); ctx.set('readLog'); },
          },
          { id: 'window', x: 8, y: 0, w: 2, sprite: 'stormwin', text: 'Outside, the sea is getting rough. Lightning flickers on the horizon.' },
          {
            id: 'tides', x: 10, y: 0, sprite: 'tidechart',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'TIDES', lines: ['The sea creeps in and', 'out, over and over,', 'all day and night.', '', 'At LOW tide, things', 'hidden under water', 'come out to see you.', '', 'Be patient. Watch!'] });
              ctx.set('readTides');
            },
          },
          {
            id: 'door', x: 12, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'door_open' : 'lighthousedoor'),
            text: 'The door to the lighthouse stairs. Locked tight, with a big iron keyhole.',
            onUse: {
              key: async (ctx) => {
                ctx.set('out'); ctx.sfx('unlock');
                await ctx.say('The big key turns with a CLUNK. The lighthouse door swings open.');
                await ctx.win(['You climb the spiral stairs, round and round, up into the lamp room.', "But the lamp is dark... and a ship's horn sounds out at sea."]);
              },
            },
          },
          { id: 'nets', x: 13, y: 1, sprite: 'nets', text: 'Fishing nets, hung up to dry. One has a starfish tangled in it.' },
          {
            id: 'compass', x: COMPASS[0], y: COMPASS[1], sprite: 'compasstable',
            onInteract: async (ctx) => {
              await ctx.paper({ draw: compassView(ctx) });
              ctx.set(needle(ctx).near ? 'sawBadCompass' : 'sawTrueNorth');
            },
          },
          { id: 'stool', x: COMPASS[0], y: COMPASS[1] - 1, sprite: 'stool' },
          {
            id: 'skillet', x: COMPASS[0], y: COMPASS[1] - 1, sprite: 'skillet', layer: 'top',
            onInteract: async (ctx, o) => {
              const first = !ctx.flag('movedSkillet');
              await ctx.say(first ? "A cast-iron skillet on a stool. Ada's breakfast pan, by the smell of it." : 'The iron skillet, where you left it.');
              if (await ctx.yes('Pick it up?')) { o.hidden = true; ctx.set('movedSkillet'); await ctx.give('skillet', { silent: !first }); }
            },
          },
          { id: 'boat', x: 1, y: 8, w: 3, sprite: 'rowboat', text: 'A spare rowboat, bobbing at its rope. Ada took the other one.' },
          { id: 'buoy', x: 13, y: 5, sprite: 'plant', text: 'A potted sea-thrift plant. Even the plants here are salty.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readLog'), hints: ['Ada left a note. Try the desk.'] },
      {
        done: (ctx) => ctx.flag('sawLowTide') || ctx.has('key'),
        hints: ["There's no anchor in sight. Read the tide chart on the wall.", 'The anchor is under the water. Wait, and watch the water line.'],
      },
      {
        done: (ctx) => ctx.flag('sawTrueNorth') || ctx.has('key'),
        hints: [
          'Which way is north? Check the compass, and read the almanac on the shelf.',
          'The almanac says iron tugs a compass needle. What is sitting right next to the compass?',
          'Pick up the iron skillet. While you carry it, it still tugs the needle. Hold it, tap a spot far from the compass, and put it down.',
          'With the skillet put down well away, look at the compass again.',
        ],
      },
      {
        done: (ctx) => ctx.has('key') || ctx.flag('out'),
        hints: [
          "Ada took the shovel. What else could scoop sand?",
          'True north is to the LEFT. Facing left, your right hand points UP, so east is up.',
          'From the anchor: 4 steps left, then 3 steps up. Stand there, hold the skillet and dig.',
        ],
      },
      { done: (ctx) => ctx.flag('out'), hints: ['Use the key on the lighthouse door.'] },
    ],
  });
})();
