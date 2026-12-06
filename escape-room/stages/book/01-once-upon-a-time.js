// BETWEEN THE PAGES, stage 1: Once Upon a Time
// SPOILERS:
// - The pencil on the desk is mostly eraser. With it you can rub out letters
//   of the CAPITAL word in any printed sentence, but the change only sticks if
//   it leaves a real word that makes sense there ("Nonsense never sticks").
// - The cottage door says "The door was locked.*". The star points to a
//   footnote at the very bottom of the page: "*...from the inside." You're
//   inside, so now you can just slide the bolt.
// - CROW -> COW on the windowsill is just for fun (and to learn the rules).
// - The troll on the bridge: TROLL -> ROLL (a seagull eats it) or
//   TROLL -> TOLL (a toll booth: pay with the coin from MONKEY -> MONEY).
// - A STONE sits on the corner of the page. STONE -> TONE, a musical note
//   that floats away. Then lift the corner and turn the page.
(function () {
  const BK = ER.book;
  const W = (ctx, key, def) => BK.word(ctx, key, def);

  const crossed = (ctx) => ctx.flag('trollGone') || ctx.flag('paid');

  const crowSentence = BK.sentence({
    key: 'crow', before: 'A big black ', word: 'CROW', after: ' sat on the windowsill.',
    ok: { COW: { msg: 'MOOO! A whole cow, squashed onto the windowsill. Silly, but it makes sense.' } },
    silly: ['ROW'],
  });

  const monkeySentence = BK.sentence({
    key: 'monkey', before: 'A cheeky ', word: 'MONKEY', after: ' sat up in the apple tree.',
    ok: { MONEY: { msg: 'The monkey goes POP... and the apple tree is dripping with gold coins!', close: true } },
    locked: (ctx) => W(ctx, 'monkey', 'MONKEY') === 'MONEY',
    onChange: async (ctx, w) => {
      if (w !== 'MONEY' || ctx.flag('gotCoin')) return;
      ctx.set('gotCoin');
      await ctx.say('Clink! One of the coins drops out of the tree and rolls right up to your feet.');
      await ctx.give('coin');
    },
  });

  const trollSentence = BK.sentence({
    key: 'troll', before: 'A grumpy ', word: 'TROLL', after: ' guarded the bridge.',
    ok: {
      ROLL: { msg: 'POOF! The troll shrinks into a small, grumpy bread roll.', close: true },
      TOLL: { msg: 'CLUNK! The troll folds itself up into a little toll booth.', close: true },
    },
    locked: (ctx) => W(ctx, 'troll', 'TROLL') !== 'TROLL',
    onChange: async (ctx, w) => {
      if (w === 'ROLL') {
        ctx.sfx('push');
        await ctx.say('The bread roll glares at you. It\'s still grumpy, and it\'s still sitting on the bridge...', 'SWOOP! A seagull drops out of the sky, snatches the roll and flaps away with it. The bridge is clear!');
        ctx.set('trollGone');
      } else if (w === 'TOLL') {
        await ctx.say('A painted sign on the booth says: TOLL BRIDGE. ONE COIN, PLEASE. The barrier is down.');
      }
    },
  });

  const stoneSentence = BK.sentence({
    key: 'stone', before: 'A heavy ', word: 'STONE', after: ' held down the corner of the page.',
    ok: { TONE: { msg: 'The stone turns into a low humming TONE. Tones don\'t weigh a thing.', close: true } },
    locked: (ctx) => W(ctx, 'stone', 'STONE') === 'TONE',
    onChange: async (ctx, w) => {
      if (w !== 'TONE') return;
      ctx.tone(196, 1.2, { type: 'sine', vol: 0.08 });
      await ctx.say('Hmmmmmmmm... The note floats up off the corner of the page and drifts away over the hedge.');
      ctx.set('stoneGone');
    },
  });

  ER.registerStage({
    story: 'book',
    id: 'onceupon',
    title: 'Once Upon a Time',
    short: 'Once Upon a Time',
    blurb: 'A cottage, a troll, and a door that says it\'s locked.',
    music: 'storybook',
    start: { room: 'page', x: 3, y: 5, dir: 'down' },
    intro: [
      'You open Grandma\'s old storybook. The pages smell of dust and something sweet, like toffee...',
      '...and then the words start to swirl. WHOOSH! You tumble headfirst into the page.',
      'You land on a floor drawn in ink. Everything around you is paper: the walls, the bed, the fire. Even you look a bit sketchy.',
    ],
    tiles: {
      C: { sprite: 'wall_cottage', solid: true, text: 'A wall, drawn brick by brick in ink.' },
      H: { sprite: 'wall_ink', solid: true, text: 'A hedge, drawn in loopy pen scribbles.' },
      '.': { sprite: 'floor_boards' },
      g: { sprite: 'grass_ink' },
      b: { sprite: 'floor_boards' },
      '~': { sprite: 'river_ink', solid: true, text: 'A river of wet blue ink. You\'d come out blue all over.' },
      m: { sprite: 'margin', solid: true, text: 'The bottom margin of the page. The edge of the world, really.' },
    },

    items: {
      pencil: {
        name: 'Pencil stub', desc: 'A pencil worn right down. The lead is just a tiny stub, but the eraser on the end is nice and big.',
        icon: ['..........kk','.........kyk','........kyyk','.......kyyk.','......kyyk..','.....kyyk...','....kyyk....','...kSSk.....','..krrk......','.krrrk......','.krrk.......','..kk........'],
      },
      coin: {
        name: 'Gold coin', desc: 'A gold coin. It still smells a little bit of monkey.',
        icon: ['............','....kkkk....','...kyyyyk...','..kyYYYYyk..','..kyYyyYyk..','..kyYyyYyk..','..kyYyyYyk..','..kyYYYYyk..','...kyyyyk...','....kkkk....','............','............'],
      },
    },

    rooms: {
      page: {
        map: [
          'CCCCCCCHHHHHHHHH',
          'C.....Cgggg~gggH',
          'C.....Cgggg~gggH',
          'C.....Cgggg~gggH',
          'C......ggggbgggH',
          'C.....Cgggg~gggH',
          'C.....Cgggg~gggH',
          'C.....Cgggg~gggH',
          'C.....Cgggg~gggH',
          'mmmmmmmmmmmmmmmm',
        ],
        objects: [
          // ---- the cottage
          { id: 'fire', x: 1, y: 0, sprite: 'fireplace', text: 'A drawing of a fire. It isn\'t hot, but it looks very cosy.' },
          { id: 'window', x: 3, y: 0, draw: (g, sx, sy, ctx) => { ER.gfx.blit(g, 'window_ink', sx, sy); const w = W(ctx, 'crow', 'CROW'); ER.gfx.blit(g, w === 'COW' ? 'cow' : 'crow', sx, sy + 3); }, text: (ctx) => (W(ctx, 'crow', 'CROW') === 'COW' ? 'A cow is wedged onto the windowsill. It looks quite pleased about it. "Moo."' : 'A big black crow on the windowsill. The window behind it is only painted on.') },
          { id: 'crowline', x: 4, y: 0, sprite: 'banner', onInteract: crowSentence },
          { id: 'bed', x: 1, y: 2, sprite: 'bed_ink', text: 'A bed drawn with about four lines. Not very comfy.' },
          {
            id: 'desk', x: 5, y: 1, sprite: (ctx) => (ctx.flag('gotPencil') ? 'desk_ink' : 'pencil_on'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotPencil')) { await ctx.say('An empty desk. Somebody has doodled a little flower in the corner.'); return; }
              ctx.set('gotPencil');
              await ctx.say('On the desk: a stubby little pencil. It\'s been used so much, it\'s nearly all eraser.');
              await ctx.give('pencil');
            },
          },
          {
            id: 'shelf', x: 5, y: 8, sprite: 'shelf_ink',
            onInteract: async (ctx) => {
              await ctx.say('Tiny books, drawn in ink. One of them is called STORYBOOK RULES.');
              await ctx.paper({ title: 'STORYBOOK RULES', lines: ['1. If it is written', '   down, it is true.', '', '2. Nonsense never', '   sticks.', '', '3. Every sentence', '   must END.'] });
            },
          },
          {
            id: 'door', x: 6, y: 4, sprite: 'cdoor', visible: (ctx) => !ctx.flag('doorOpen'),
            onInteract: async (ctx) => {
              if (!ctx.flag('footnote')) {
                ctx.set('readDoor');
                await ctx.say('The door won\'t budge. Printed neatly across the middle of it:', '"The door was locked.*"');
                return;
              }
              await ctx.say('"The door was locked*... *from the inside."', 'Well. You ARE on the inside.');
              ctx.sfx('door');
              await ctx.say('You slide the bolt across. CLUNK. The door swings open!');
              ctx.set('doorOpen');
            },
          },
          { id: 'dooropen', x: 6, y: 4, sprite: 'cdoor_open', layer: 'floor', visible: (ctx) => ctx.flag('doorOpen'), solid: false },
          {
            id: 'footnote', x: 2, y: 9, sprite: 'footnote',
            onInteract: async (ctx) => {
              ctx.set('footnote');
              await ctx.say('Right at the bottom of the page, in teeny tiny print:');
              await ctx.paper({ lines: ['', '', '', '', '*...from the inside.'], center: true });
            },
          },
          BK.dot(3, 7, (ctx) => {
            if (!ctx.flag('metDot')) { ctx.set('metDot'); return ['"Oh! A visitor! Hello! I\'m Dot."', '"I used to sit at the end of a sentence, but I fell off. Now that sentence goes on and on and on and on and..."', '"Anyway! Welcome to Chapter One. Everything here is made of words and pictures. Mind the ink. It smudges."']; }
            if (!ctx.flag('gotPencil')) return '"Grandma never read this book without a pencil handy. She liked to fix the bits she didn\'t like."';
            if (!ctx.flag('readDoor')) return '"Have you tried the door? I\'ve never been outside. I\'m very small."';
            if (!ctx.flag('doorOpen')) return '"Ooh, there\'s a little star on that door. I always wanted to be a star. I\'m just a dot."';
            return '"The door\'s open! I\'ll meet you outside. Dots get everywhere."';
          }, { visible: (ctx) => !ctx.flag('doorOpen') }),

          // ---- the garden
          {
            id: 'tree', x: 8, y: 1,
            draw: (g, sx, sy, ctx) => { const w = W(ctx, 'monkey', 'MONKEY'); ER.gfx.blit(g, 'appletree', sx, sy); ER.gfx.blit(g, w === 'MONEY' ? 'coins' : 'monkey', sx, sy - 2); },
            text: (ctx) => (W(ctx, 'monkey', 'MONKEY') === 'MONEY' ? 'An apple tree, glittering with gold coins. They\'re stuck on tight. You only got the one that fell.' : ['A monkey sits in the apple tree, chewing an apple and staring at you.', 'It throws the core at your head. Rude.']),
          },
          { id: 'monkeyline', x: 9, y: 1, sprite: 'signpost', onInteract: monkeySentence },
          {
            id: 'troll', x: 11, y: 4, sprite: 'troll', visible: (ctx) => W(ctx, 'troll', 'TROLL') === 'TROLL',
            text: ['A big grumpy troll, sitting slap bang in the middle of the bridge.', '"NOBODY CROSSES MY BRIDGE! NOBODY!"'],
          },
          {
            id: 'booth', x: 11, y: 4, sprite: 'tollbooth', visible: (ctx) => W(ctx, 'troll', 'TROLL') === 'TOLL' && !ctx.flag('paid'),
            text: 'A little toll booth with its barrier down. TOLL BRIDGE. ONE COIN, PLEASE.',
            onUse: {
              coin: async (ctx) => { ctx.take('coin'); ctx.set('paid'); ctx.sfx('item'); await ctx.say('You drop the coin in the slot. Clink. The barrier swings up. "THANK YOU," says the booth, very grumpily.'); },
            },
          },
          { id: 'boothup', x: 11, y: 4, sprite: 'tollup', solid: false, visible: (ctx) => ctx.flag('paid'), text: 'The toll booth, with its barrier up. It\'s sulking.' },
          { id: 'trollline', x: 10, y: 3, sprite: 'signpost', onInteract: trollSentence },
          BK.dot(8, 7, (ctx) => {
            if (!crossed(ctx)) {
              if (W(ctx, 'troll', 'TROLL') === 'TOLL') return '"A toll booth! They always want money. I\'ve never had any money. I\'m a dot."';
              return '"Trolls! I hate trolls. I hate the WORD troll, even. Far too many L\'s."';
            }
            if (!ctx.flag('stoneGone')) return '"See the corner of the page, down there? That\'s how you turn to the next one. But something\'s sitting on it."';
            return '"Go on, turn the page! I\'ll catch you up."';
          }, { id: 'dot2', visible: (ctx) => ctx.flag('doorOpen') }),
          {
            id: 'stone', x: 14, y: 8, sprite: 'stone', visible: (ctx) => !ctx.flag('stoneGone'),
            text: 'A great big stone, sitting right on the corner of the page. You push it. It doesn\'t even wobble.',
          },
          { id: 'stoneline', x: 13, y: 6, sprite: 'signpost', onInteract: stoneSentence },
          {
            id: 'corner', x: 14, y: 8, sprite: 'pagecorner', layer: 'floor', visible: (ctx) => ctx.flag('stoneGone'),
            onInteract: async (ctx) => {
              if (!await ctx.yes('The corner of the page, curling up a little. Turn the page?')) return;
              ctx.sfx('door');
              await ctx.win(['You grab the corner of the page and HEAVE. The whole world flips over like a page... because it is one.', 'FLUMP. You land on a new page, deep in a forest. The trees are made of folded paper.']);
            },
          },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('gotPencil'), hints: ['Look around the cottage. Something on the furniture might be useful.', 'Check the desk.'] },
      { done: (ctx) => ctx.flag('doorOpen'), hints: ['Read exactly what the door says.', 'There\'s a little star after "locked". In books, a star sends you to the small print at the bottom of the page.', 'Go to the very bottom of the cottage, near the bookshelf, and read the footnote in the margin. Then try the door again.'] },
      { done: crossed, hints: ['If it\'s written down, it\'s true. So the troll is only there because the sign says so.', 'Your pencil is nearly all eraser. Use it on the troll\'s sign. Only real words that make sense will stick.', 'Rub out the T to make ROLL, or the R to make TOLL. A toll needs a coin: rub the K out of MONKEY.'] },
      { done: (ctx) => ctx.flag('stoneGone'), hints: ['The corner of the page is how you turn it. Something heavy is in the way.', 'What\'s heavy is just a word. Take away one letter and it weighs nothing at all.', 'Rub out the S: STONE becomes TONE, a musical note. Then turn the page.'] },
    ],
  });
})();
