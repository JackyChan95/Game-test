// GULL ROCK 1 - THE BOATHOUSE (compasses)
// - Ada buried the lighthouse key: "From the ANCHOR, 4 paces NORTH, then 3
//   paces EAST, and dig."
// - The compass says north is UP the screen... because Ada's cast-iron
//   skillet is sitting on a stool right above it. The almanac explains that
//   iron drags a compass needle toward itself. Carry the skillet off (while
//   you hold it, the needle points at YOU), set it down well away, and the
//   needle swings: true north is to the LEFT, so east is UP.
// - From the anchor (9,8): 4 left, 3 up = (5,5). Dig there with the shovel.
//   Trusting "up is north" sends you to (12,4): a boot.
(function () {
  const { gfx, font } = window.ER;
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

  const dug = (ctx) => ctx.flag('dug') || (ctx.set('dug', {}), ctx.flag('dug'));

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    story: 'gullrock',
    id: 'boathouse',
    title: 'The Boathouse',
    short: 'Boathouse',
    blurb: 'Keeper Ada left you a note, and buried the lighthouse key.',
    music: 'room',
    start: { room: 'boat', x: 7, y: 9, dir: 'up' },
    intro: [
      'Gull Rock, at dusk. You hop off the supply boat with your bag, just as the first raindrops fall.',
      'This is your first night as apprentice to Keeper Ada... but the lighthouse is locked, and Ada is nowhere to be seen.',
      'Her boathouse door is open. Maybe she left a note.',
    ],
    tiles: { s: { sprite: 'floor_sand' }, W: { sprite: 'wall_stone', solid: true } },

    items: {
      shovel: {
        name: 'Shovel', desc: 'A short, sturdy shovel for digging in sand.', useOnGround: true,
        icon: ['..........kk','.........kss','........kssk','.......kssk.','......kbbk..','.....kbbk...','..k.kbbk....','.kskbbk.....','ksssbk......','kssssk......','.kssk.......','..kk........'],
        // Dig wherever you're standing.
        onUse: async (ctx) => {
          const p = ctx.player, d = dug(ctx), k = p.x + ',' + p.y;
          if (ctx.room !== 'boat' || p.y < 1) return false;
          if (d[k]) return ctx.say("You've already dug here.");
          d[k] = true; ctx.sfx('push'); ctx.shake(6);
          await ctx.wait(300);
          if (p.x === KEY_SPOT[0] && p.y === KEY_SPOT[1]) {
            await ctx.say('Clunk! The shovel hits something metal...');
            await ctx.give('key');
          } else if (p.x === BOOT_SPOT[0] && p.y === BOOT_SPOT[1]) {
            await ctx.say('You dig and dig... and find an old rubber boot. Not a key.', 'Are you sure you went the right way?');
          } else if (p.x === ANCHOR[0] && p.y === ANCHOR[1]) {
            await ctx.say("You can't dig through an anchor.");
            delete d[k];
          } else await ctx.say(['Just wet sand.', 'Sand, and a very annoyed crab.', 'Only sand and a seashell.'][Object.keys(d).length % 3]);
        },
      },
      skillet: {
        name: 'Iron skillet', desc: "Ada's cast-iron frying pan. Heavy, and very much made of iron.", useOnGround: true,
        icon: ['............','...kkkk.....','..kSSSSk....','.kSsSSSSk...','.kSSSSSSkkkk','.kSSSSSSkSSk','.kSSSSSSkkkk','..kSSSSk....','...kkkk.....','............','............','............'],
        // Set it down where you're standing.
        onUse: async (ctx) => {
          const p = ctx.player;
          if (ctx.room !== 'boat' || ctx.objectsAt(p.x, p.y).some((o) => o.id !== 'holes' && o.id !== 'skillet')) return ctx.say("There's no room to put it down right here.");
          const sk = ctx.obj('skillet');
          sk.x = p.x; sk.y = p.y; sk.hidden = false; sk.layer = 'floor'; sk.solid = false;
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
            id: 'holes', x: 0, y: 0, layer: 'floor', solid: false,
            draw: (g, sx, sy, ctx) => { for (const k in dug(ctx)) { const [x, y] = k.split(',').map(Number); gfx.blit(g, 'hole', sx + x * 16, sy + y * 16); } },
          },
          {
            id: 'anchor', x: ANCHOR[0], y: ANCHOR[1], sprite: 'anchor', solid: false, layer: 'floor', blocksPush: true,
            text: "A huge ship's anchor, half sunk in the sand. Ada's note mentions it.",
          },
          {
            id: 'shelf', x: 0, y: 0, h: 2, sprite: 'bookshelf',
            onInteract: async (ctx) => {
              await ctx.say('Tide tables, knot guides, and "The Sailor\'s Almanac".');
              await ctx.paper({ draw: almanac }); ctx.set('readAlmanac');
            },
          },
          {
            id: 'rack', x: 2, y: 0, sprite: (ctx) => (ctx.flag('gotShovel') ? 'toolrack_empty' : 'toolrack'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotShovel')) return ctx.say('An oar, a boathook, and an empty peg.');
              ctx.set('gotShovel'); await ctx.say('A tool rack. There\'s a shovel on it.'); await ctx.give('shovel');
            },
          },
          {
            id: 'desk', x: 5, y: 0, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => {
              await ctx.paper({
                title: 'KEEPER\'S LOG',
                lines: ['Apprentice! Welcome.', 'A boat is in trouble,', 'so I\'ve rowed out.', 'The lighthouse key is', 'buried in the sand.', 'From the ANCHOR, walk', '4 paces NORTH, then', '3 paces EAST. Dig!', '              -Ada'],
              });
              ctx.set('readLog');
            },
          },
          { id: 'window', x: 8, y: 0, w: 2, sprite: 'stormwin', text: 'Outside, the sea is getting rough. Lightning flickers on the horizon.' },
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
              await ctx.say(first ? "A cast-iron skillet, left on the stool. Ada's breakfast pan, by the smell of it." : 'The iron skillet, where you left it.');
              if (await ctx.yes('Pick it up?')) { o.hidden = true; ctx.set('movedSkillet'); await ctx.give('skillet', { silent: !first }); }
            },
          },
          { id: 'boat', x: 1, y: 8, w: 3, sprite: 'rowboat', text: "A spare rowboat. Ada must have taken the other one." },
          { id: 'buoy', x: 13, y: 8, sprite: 'plant', text: 'A potted sea-thrift plant. Even the plants here are salty.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readLog'), hints: ['Ada left a note. Try the desk.'] },
      { done: (ctx) => ctx.flag('gotShovel'), hints: ["You'll need something to dig with. Check the tool rack."] },
      {
        done: (ctx) => ctx.flag('sawTrueNorth') || ctx.has('key'),
        hints: [
          'Which way is north? Check the compass, and read the almanac on the shelf.',
          'The almanac says iron tugs a compass needle. What is sitting right next to the compass?',
          "Pick up the iron skillet. While you carry it, it still tugs the needle. Hold it, then tap a spot far from the compass to set it down.",
          'With the skillet put down well away, look at the compass again.',
        ],
      },
      {
        done: (ctx) => ctx.has('key') || ctx.flag('out'),
        hints: [
          'True north is to the LEFT. Facing left, your right hand points UP, so east is up.',
          'From the anchor: 4 steps left, then 3 steps up. Stand there and use the shovel.',
        ],
      },
      { done: (ctx) => ctx.flag('out'), hints: ['Use the key on the lighthouse door.'] },
    ],
  });
})();
