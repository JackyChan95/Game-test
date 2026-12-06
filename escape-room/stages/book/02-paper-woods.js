// BETWEEN THE PAGES, stage 2: The Paper Woods
// SPOILERS:
// - Giant scissors are stuck in a tree stump. They cut through anything made
//   of paper, which here is everything, including the page you stand on.
// - The ferry is gone ("the ferryman went off to fold a new one"). The old
//   notice on the post is creased in a grid: look at it in your bag and fold
//   it along the creases into a paper boat. Use the boat on the river.
// - Use the scissors on the ground: you cut a flap and drop straight down to
//   the page underneath, to the same spot. Flaps work both ways.
// - Underneath is a tower with no door, below the far side of the river.
//   Cross the river and cut right above the tower to drop inside it.
// - In the tower: a notepad with a dot in the corner of every page. One page
//   tells you nothing; flicking through makes the dot draw 7, 4, 2, 5.
//   That opens the chest: a pencil sharpener.
// - On the page underneath there's a door that was only ever sketched. Your
//   pencil stub is too blunt for it. Sharpen it and trace over the door.
(function () {
  const BK = ER.book;
  const { gfx } = ER;
  const CODE = '7425';

  // ---- the flipbook: a dot that draws the code, one digit at a time.
  const STROKES = {
    7: [[0, 0], [4, 0], [1, 6]],
    4: [[3, 6], [3, 0], [0, 4], [4, 4]],
    2: [[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]],
    5: [[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]],
  };
  const FRAMES = [];
  for (const d of CODE) {
    const s = STROKES[d];
    for (let k = 0; k < s.length - 1; k++) {
      const [x0, y0] = s[k], [x1, y1] = s[k + 1];
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let i = 0; i < n; i++) FRAMES.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
    }
    FRAMES.push(s[s.length - 1]);
    for (let i = 0; i < 8; i++) FRAMES.push(null); // a blank page between digits
  }
  for (let i = 0; i < 12; i++) FRAMES.push(null);
  const dotAt = (g, f, shade) => { if (!f) return; const P = gfx.painter(g); P.circle(55 + Math.round(f[0] * 12), 38 + Math.round(f[1] * 10), 2, shade); };
  const pageCorner = (g, x, y, w, h) => { const P = gfx.painter(g); P.line(x + w - 30, y + h - 6, x + w - 6, y + h - 30, 2); };

  // ---- flaps cut through the page. Each one is a two-way hole between the
  // woods and the page underneath, at the same spot.
  const SOLID = 'HTBm~';
  function addFlap(ctx, x, y) {
    for (const [room, other] of [['woods', 'under'], ['under', 'woods']]) {
      ctx.game.rooms[room].objects.push({
        id: `flap_${x}_${y}`, x, y, w: 1, h: 1, ox: 0, oy: 0, mx: 0, my: 0, room,
        sprite: 'flap', layer: 'floor', solid: false,
        text: 'A flap you cut in the page.',
        onEnter: async (c) => { if (!await c.yes(room === 'woods' ? 'A flap in the page. Squeeze down through it?' : 'The flap you came through. Climb back up?')) return; await c.warp(other, x, y); },
      });
    }
  }
  function underBlocked(ctx, x, y) {
    const r = ctx.game.rooms.under;
    if (SOLID.includes(r.def.map[y][x])) return true;
    return ctx.game.objectsAt(x, y, r).some((o) => ctx.game.isSolidObj(o));
  }

  ER.registerStage({
    story: 'book',
    id: 'paperwoods',
    title: 'The Paper Woods',
    short: 'Paper Woods',
    blurb: 'A forest of folded paper, a river of ink, and a tower with no door.',
    music: 'storybook',
    start: { room: 'woods', x: 1, y: 5, dir: 'right' },
    onStart: async (ctx) => {
      await ctx.say('Chapter Two. The Paper Woods.', 'Folded paper trees rustle all around you. A river of ink runs through the middle of the page.', 'You still have Grandma\'s stubby pencil in your pocket.');
      await ctx.give('pencil', { silent: true });
    },
    tiles: {
      H: { sprite: 'wall_ink', solid: true, text: 'A hedge, drawn in loopy pen scribbles.' },
      g: { sprite: 'grass_ink' },
      p: { sprite: 'floor_paper' },
      '.': { sprite: 'floor_stone' },
      T: { sprite: 'tower_wall', solid: true, text: 'The tower wall. Solid stone, drawn brick by brick. There\'s no door anywhere.' },
      B: { sprite: 'bramble', solid: true, text: 'A tangle of inky brambles. Ouch. No way through.' },
      '~': { sprite: 'river_ink', solid: true, text: 'A river of wet blue ink. Much too wide to jump.' },
      m: { sprite: 'margin', solid: true, text: 'The bottom margin of the page.' },
    },

    items: {
      pencil: {
        name: 'Pencil stub', desc: 'Grandma\'s pencil. The lead is just a tiny blunt stub. Fine for little things, useless for anything big.',
        icon: ['..........kk','.........kyk','........kyyk','.......kyyk.','......kyyk..','.....kyyk...','....kyyk....','...kSSk.....','..krrk......','.krrrk......','.krrk.......','..kk........'],
      },
      sharp: {
        name: 'Sharp pencil', desc: 'Grandma\'s pencil, sharpened to a long, fine point. Good for drawing big things.',
        icon: ['..........kk','.........kyk','........kyyk','.......kyyk.','......kyyk..','.....kyyk...','....kyyk....','...koyk.....','..kook......','.kook.......','.kkk........','k...........'],
      },
      scissors: {
        useOnGround: true,
        name: 'Giant scissors', desc: 'Huge scissors, nearly as big as you. They\'ll cut through anything made of paper. Which, in here, is everything.',
        icon: ['.kk.....kk..','kSSk...kSSk.','kSkSk.kSkSk.','.kSSkkkSSk..','..kkSSSkk...','....kSk.....','...kSkSk....','..kSk.kSk...','.kSk...kSk..','kSk.....kSk.','kk.......kk.','............'],
        onUse: async (ctx) => {
          if (ctx.room === 'under') { await ctx.say('Cut another hole down here? You\'d only fall even deeper into the book. Better not.'); return; }
          const p = ctx.player;
          if (ctx.objectsAt(p.x, p.y).some((o) => o.id.startsWith('flap_'))) { await ctx.say('There\'s already a flap here.'); return; }
          if (underBlocked(ctx, p.x, p.y)) { await ctx.say('You start to snip the page under your feet... but there\'s something solid right underneath. The scissors won\'t go through. Try another spot.'); return; }
          ctx.sfx('push');
          await ctx.say('You kneel down and snip, snip, snip a flap in the page under your feet...', 'It drops open, and so do you!');
          addFlap(ctx, p.x, p.y);
          ctx.set('cuts', (ctx.flag('cuts') || 0) + 1);
          await ctx.warp('under', p.x, p.y);
        },
      },
      sheet: {
        name: 'Old notice', desc: 'A big square notice. LOST: ONE FERRY BOAT.',
        examine: async (ctx) => {
          await ctx.paper({
            title: 'LOST',
            draw: (g, x, y) => {
              const P = gfx.painter(g);
              for (let k = 0; k < 5; k++) for (let i = 0; i < 112; i += 4) { P.px(x + 16 + i, y + 30 + k * 22, 1); P.px(x + 16 + k * 28, y + 30 + i * 0.8, 1); }
              P.line(x + 16, y + 30, x + 128, y + 118, 1); P.line(x + 128, y + 30, x + 16, y + 118, 1);
            },
            lines: ['', 'ONE FERRY BOAT.', '', 'If found, please', 'return to the', 'ferryman.'], center: true,
          });
          await ctx.say('The paper is soft and worn, with neat creases all over it, like it has been folded up into something before.');
          if (await ctx.yes('Fold it up along the creases?')) {
            ctx.sfx('push');
            await ctx.say('Fold... flip... tuck... pull... and there it is: a paper boat, just big enough for you!');
            ctx.swap('sheet', 'boat');
          }
        },
      },
      boat: {
        name: 'Paper boat', desc: 'A paper boat folded from the old notice. It says LOST on the side, which isn\'t very reassuring.',
        icon: ['............','.....k......','....kwk.....','...kwwwk....','..kwwwwwk...','.....k......','kkkkkkkkkkkk','kwwwwwwwwwwk','.kwwwwwwwwk.','..kwwwwwwk..','...kkkkkk...','............'],
        onUse: async (ctx) => {
          const [fx, fy] = ctx.game.facing();
          const m = ctx.game.room.def.map, t = m[fy] && m[fy][fx];
          if (t !== '~') { await ctx.say('You need to be at the river\'s edge, facing the water.'); return; }
          const dx = fx - ctx.player.x, dy = fy - ctx.player.y;
          const nx = fx + dx, ny = fy + dy;
          if (ctx.game.blocked(nx, ny)) { await ctx.say('There\'s nowhere to land on the other side, just there.'); return; }
          ctx.set('rowed');
          await ctx.say('You pop the paper boat on the ink, climb in and paddle across with your hands. Your fingers come out blue.');
          await ctx.warp('woods', nx, ny);
        },
      },
      sharpener: {
        name: 'Sharpener', desc: 'A little metal pencil sharpener.',
        icon: ['............','............','..kkkkkkkk..','.kSSSSSSSSk.','.kSkkkkkkSk.','.kSk....kSk.','.kSk....kSk.','.kSkkkkkkSk.','.kSSSSSSSSk.','..kkkkkkkk..','............','............'],
      },
    },
    combine: {
      'pencil+sharpener': { result: 'sharp', text: 'You twist the pencil round and round in the sharpener. Curly shavings everywhere... and now it has a long, sharp point!' },
    },

    rooms: {
      woods: {
        map: [
          'HHHHHHHHHHHHHHHH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'Hgggggg~gggggggH',
          'mmmmmmmmmmmmmmmm',
        ],
        objects: [
          { id: 'tree1', x: 1, y: 1, sprite: 'tree_ink', text: 'A tree folded out of green paper. The leaves are little paper fans.' },
          { id: 'tree2', x: 5, y: 8, sprite: 'tree_ink', text: 'A paper tree. Somebody has carved a heart into it with a pencil.' },
          { id: 'tree3', x: 9, y: 1, sprite: 'tree_ink', text: 'A paper tree. It crinkles in the breeze.' },
          { id: 'tree4', x: 14, y: 1, sprite: 'tree_ink', text: 'A paper tree, a little bit torn at the bottom.' },
          { id: 'tree5', x: 10, y: 7, sprite: 'tree_ink', text: 'A paper tree. There\'s a paper squirrel in it, but it\'s only drawn on.' },
          { id: 'tree6', x: 14, y: 8, sprite: 'tree_ink', text: 'A paper tree, folded very neatly.' },
          {
            id: 'stump', x: 2, y: 2, sprite: (ctx) => (ctx.flag('gotScissors') ? 'stump' : 'stump_sc'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotScissors')) { await ctx.say('A tree stump, cut perfectly flat.'); return; }
              ctx.set('gotScissors');
              await ctx.say('A tree stump, cut perfectly flat. Stuck in the top is a pair of GIANT scissors.', 'Of course. In a paper forest, the woodcutter doesn\'t use an axe.', 'You wiggle them free.');
              await ctx.give('scissors');
            },
          },
          { id: 'ferrysign', x: 6, y: 3, sprite: 'signpost', text: ['A sign by the river: FERRY CLOSED.', 'Underneath, in smaller writing: "Old boat went soggy. Gone to fold a new one. Back soon. - The Ferryman"'] },
          {
            id: 'notice', x: 3, y: 7, sprite: (ctx) => (ctx.flag('gotSheet') ? 'postbare' : 'poster'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotSheet')) { await ctx.say('An empty post with a drawing pin in it.'); return; }
              ctx.set('gotSheet');
              await ctx.say('A big square notice pinned to a post: LOST: ONE FERRY BOAT.', 'It isn\'t pinned on very well. It comes away in your hand.');
              await ctx.give('sheet');
            },
          },
          BK.dot(4, 5, (ctx) => {
            if (!ctx.flag('metDot2')) { ctx.set('metDot2'); return ['"Psst! Told you I\'d catch up! Dots get everywhere."', '"This is the Paper Woods. Everything here is folded, or cut out, or drawn. Be careful, paper tears."']; }
            if (!ctx.flag('gotScissors')) return '"The woodcutter round here never used an axe. Not on paper trees."';
            if (!ctx.flag('rowed')) return '"No ferry. Poor ferryman. If I was a boat, I\'d be a very small one."';
            if (!ctx.flag('cuts')) return '"Grandma\'s book had a hole in one page once. You could poke your finger right through to the next page."';
            if (!ctx.flag('inTower')) return ctx.flag('sawTower') ? '"A tower on the page underneath? So it\'s down there somewhere, right under this page. Under our feet."' : '"What\'s on the page underneath? Is it nice? Is there a dot there?"';
            if (!ctx.has('sharp')) return '"A sharpener! Grandma had one shaped like a little globe."';
            return '"A door that isn\'t finished... Grandma always said: finish what you start!"';
          }),
        ],
      },
      under: {
        map: [
          'HHHHHHHHHHHHHHHH',
          'HppppppBBppppppH',
          'HppppppBBpTTTTTH',
          'HppppppBBpT...TH',
          'HppppppBBpT...TH',
          'HppppppBBpT...TH',
          'HppppppBBpTTTTTH',
          'HppppppBBppppppH',
          'HppppppBBppppppH',
          'mmmmmmmmmmmmmmmm',
        ],
        onEnter: async (ctx) => {
          if (ctx.player.x >= 11 && ctx.player.x <= 13 && ctx.player.y >= 3 && ctx.player.y <= 5) {
            if (!ctx.flag('inTower')) { ctx.set('inTower'); await ctx.say('You drop right into a round stone room. Inside the tower! No doors, no windows... and you\'re in.'); }
          } else if (!ctx.flag('sawUnder')) {
            ctx.set('sawUnder');
            await ctx.say('You land on the page underneath. It\'s plain paper, only half coloured in, like the artist ran out of time.');
          }
        },
        objects: [
          { id: 'towersign', x: 6, y: 4, sprite: 'signpost', onInteract: async (ctx) => { ctx.set('sawTower'); await ctx.say('A sign, pointing over the brambles at the tower:', '"THE TALL TOWER. No doors. No windows. No visitors. Definitely no way in."'); } },
          {
            id: 'sketch', x: 3, y: 0, sprite: (ctx) => (ctx.flag('doorDrawn') ? 'realdoor' : 'sketchdoor'),
            onInteract: async (ctx) => {
              if (!ctx.flag('doorDrawn')) {
                ctx.set('sawSketch');
                await ctx.say('A door, sketched very faintly in pencil. The artist never went over it, so it isn\'t finished.', 'You try to grab the handle. Your fingers go right through. You can\'t open a door that isn\'t finished.');
                return;
              }
              ctx.sfx('door');
              await ctx.win(['You turn the handle of the door you finished yourself. It opens onto bright white light...', 'You step through, into the very last chapter of the book.']);
            },
            onUse: {
              pencil: async (ctx) => { await ctx.say('You try to go over the lines with your pencil stub, but it\'s far too blunt. You\'d wear it away to nothing before you got to the handle.'); },
              sharp: async (ctx) => {
                ctx.set('doorDrawn'); ctx.sfx('item');
                await ctx.say('Carefully, you go over every faint line with the sharp pencil. The frame. The panels. The little round handle.', 'The door goes dark and solid. It\'s a REAL door now.');
              },
            },
          },
          { id: 'tree7', x: 2, y: 7, sprite: 'tree_ink', text: 'A paper tree, only half coloured in.' },
          {
            id: 'chest', x: 12, y: 3, sprite: (ctx) => (ctx.flag('chestOpen') ? 'chest_open' : 'chest_ink'),
            onInteract: async (ctx) => {
              if (ctx.flag('chestOpen')) { await ctx.say('An empty chest.'); return; }
              await ctx.say('A wooden chest with a big padlock. The padlock has four little number buttons.');
              const v = await ctx.keypad({ title: 'PADLOCK', max: 4, submit: 'OPEN', letters: false });
              if (v == null) return;
              if (v !== CODE) { ctx.sfx('error'); await ctx.say('Click. The padlock doesn\'t budge.'); return; }
              ctx.set('chestOpen'); ctx.sfx('door');
              await ctx.say('CLICK! The padlock pops open. Inside, all alone, is a little metal pencil sharpener.');
              await ctx.give('sharpener');
            },
          },
          {
            id: 'notepad', x: 13, y: 5, sprite: 'notepad',
            onInteract: async (ctx) => {
              const i = await ctx.ask('A little notepad. Every page has a tiny drawing in the corner: just a dot.', ['Look at a page', 'Flick through it', 'Leave it']);
              if (i === 0) {
                const n = ctx.flag('padPage') || 0; ctx.set('padPage', (n + 7) % FRAMES.length);
                await ctx.paper({ title: `PAGE ${n + 1}`, draw: (g, x, y, w, h) => { dotAt(g, FRAMES[n], 3); pageCorner(g, x, y, w, h); } });
                await ctx.say(FRAMES[n] ? 'Just a dot. That\'s all.' : 'This page is blank.');
              } else if (i === 1) {
                ctx.set('flicked'); ctx.sfx('push');
                await ctx.paper({
                  draw: (g, x, y, w, h, t) => {
                    const k = Math.floor(t / 3) % FRAMES.length;
                    for (let j = 3; j >= 0; j--) dotAt(g, FRAMES[(k - j + FRAMES.length) % FRAMES.length], j ? 1 + (j < 2 ? 1 : 0) : 3);
                    pageCorner(g, x, y, w, h);
                  },
                });
              }
            },
          },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('gotScissors'), hints: ['How does a woodcutter chop down paper trees?', 'Look at the tree stump.'] },
      { done: (ctx) => ctx.flag('rowed'), hints: ['The ferry is gone. You need a new boat.', 'The old notice on the post is creased all over, like it was folded up before. Look at it in your bag.', 'Take the notice, look at it in your bag and fold it into a boat. Then stand by the river and use the boat.'] },
      { done: (ctx) => ctx.flag('cuts'), hints: ['The scissors cut through anything made of paper. Look down. What are you standing on?', 'Use the scissors on the ground where you\'re standing.', 'Use the scissors anywhere on the ground to cut a flap and drop to the page underneath.'] },
      { done: (ctx) => ctx.flag('inTower'), hints: ['The tower on the page underneath has no way in. But it\'s under part of THIS page.', 'Cutting a flap drops you to the very same spot on the page underneath.', 'Cross the river and cut a flap right above the middle of the tower: about five steps right of the river, four rows down from the top.'] },
      { done: (ctx) => ctx.flag('chestOpen'), hints: ['The notepad has a little drawing on every page.', 'Looking at one page at a time won\'t tell you much. Flick through it and watch.', 'Flick through the notepad: the dot draws 7, 4, 2, 5. Use that on the chest.'] },
      { done: (ctx) => ctx.flag('doorDrawn'), hints: ['The door on the page underneath was never finished.', 'Your pencil is too blunt for a big drawing. Put it together with the sharpener.', 'Combine the pencil with the sharpener, then use the sharp pencil on the sketched door.'] },
    ],
  });
})();
