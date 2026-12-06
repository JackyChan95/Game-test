// BETWEEN THE PAGES, stage 3: The Last Page
// SPOILERS:
// - A bookworm has eaten the END off the story (THE ___), and the page number
//   off the page before the last one.
// - A scribbly pencil dragon blocks the gap in the hedge to the corner of the
//   page. Right next to it, the King's printed notice says there are NO
//   dragons left in the kingdom. Written down means true, so the dragon can't
//   be real: walk straight through it. It's only a doodle.
// - The lost property locker opens with "the number of this page". It's been
//   eaten, but the next page is 64, so this one is 63. Inside: glue.
// - The signpost says DEAD END. Cut the word END out of it with the scissors.
// - The bookworm blocks the way. It wants something sweet: cut CAKE off the
//   bakery sign and feed it to the worm. (It refuses END.)
// - The last sentence never stops ("...and opened the book again and fell
//   back in and..."). Dot is a full stop! Put Dot after "ran home" (or after
//   "climbed out of the book"). Everything after Dot falls off the strip.
// - Last of all: stick END into the hole in THE ___, with glue on the sign or
//   on the back of the word. (It won't stick while the last sentence is
//   still running on.)
(function () {
  const BK = ER.book;
  const { gfx } = ER;

  const LOOP = ['And the reader', 'climbed out of the', 'book and ran home and', 'opened the book again', 'and fell back in and', 'climbed out of the', 'book and ran home and', 'opened the book again', 'and fell back in...'];
  const ENDINGS = [['And the reader', 'climbed out of the', 'book.'], ['And the reader', 'climbed out of the', 'book and ran home.']];
  const LEFTOVER = ['and', 'opened', 'the', 'book', 'again', 'and', 'fell', 'back', 'in', 'and', 'climbed', 'out', 'ran', 'home'];

  // Sticking END back on is the very last thing. Glue on the sign, or on the
  // back of the word: either works.
  async function finish(ctx, id) {
    if (!ctx.flag('sentenceDone')) { await ctx.say('You hold the word END up to the gap... and it shivers and won\'t go on.', 'A story can\'t END halfway through a sentence. And the last sentence is still going round and round.'); return; }
    if (id === 'endword' && !ctx.flag('glued')) { await ctx.say('You hold the word END in the gap. The moment you let go, it flutters straight off. It needs something to make it stick.'); return; }
    ctx.take(id); ctx.set('endBack'); ctx.sfx('door');
    await ctx.win([
      'You press the word END into the gap. It sticks! THE END.',
      'The letters glow. The whole book gives a happy sigh... and then the pages start to close around you.',
      'FWUMP. You\'re sitting on the attic floor, with Grandma\'s storybook in your lap.',
      'You turn to the last page. "...and ran home." Right after the last word sits a little round dot. It looks very happy there.',
    ]);
  }

  // The dragon: a doodle nobody wrote into the story, in a kingdom where the
  // printed text says there are no dragons at all.
  async function dragonTry(ctx) {
    if (!ctx.flag('readDecree')) {
      ctx.shake(10); ctx.sfx('error');
      const first = !ctx.flag('roared'); ctx.set('roared');
      await ctx.say('ROOOAAAR! A dragon fills the gap in the hedge. It snaps at you and you jump back.', ...(first ? ['It\'s drawn in smudgy grey pencil, all scribbly. Everything else on this page is printed in ink.'] : []));
      return;
    }
    await ctx.say('Hang on. The King\'s notice says there are NO dragons left in the kingdom. Not one.', 'It\'s printed in the book, so it\'s true. Which means this scribbly thing can\'t be a real dragon at all.', 'You take a deep breath and walk straight at it. ROOOAAAR!');
    ctx.set('notTrue');
    await ctx.say('...and you walk right through it, like a puff of pencil dust. It was only a doodle that somebody scribbled in the margin. It was never part of the story at all.');
  }

  ER.registerStage({
    story: 'book',
    id: 'lastpage',
    title: 'The Last Page',
    short: 'Last Page',
    blurb: 'A hungry bookworm has eaten THE END. Now the story can\'t finish.',
    music: 'storybook',
    start: { room: 'p63', x: 2, y: 7, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.say('Chapter Three. Nearly the end of the book.', 'You still have the giant scissors. And something tickles your pocket...', 'Dot pokes out. "I\'m coming too! I\'m good at endings, I think. I used to be part of one."');
      await ctx.give('scissors', { silent: true });
      await ctx.give('dot', { silent: true });
    },
    tiles: {
      H: { sprite: 'wall_ink', solid: true, text: 'A hedge, drawn in loopy pen scribbles.' },
      p: { sprite: 'floor_ruled' },
      m: { sprite: 'margin', solid: true, text: 'The bottom margin of the page.' },
    },

    items: {
      scissors: {
        name: 'Giant scissors', desc: 'Huge scissors. They\'ll cut through anything made of paper.',
        icon: ['.kk.....kk..','kSSk...kSSk.','kSkSk.kSkSk.','.kSSkkkSSk..','..kkSSSkk...','....kSk.....','...kSkSk....','..kSk.kSk...','.kSk...kSk..','kSk.....kSk.','kk.......kk.','............'],
        onUse: async (ctx) => { await ctx.say('Cut holes in the last pages of the book? Then there\'d be no ending at all. Better only cut what you need.'); },
      },
      dot: {
        name: 'Dot', desc: 'Dot, your friend. Small, round and a bit lost. "I used to sit at the end of something," Dot says. "I miss it."',
        icon: ['............','............','....kkkk....','...kkkkkk...','..kkwkkwkk..','..kkkkkkkk..','..kkkkkkkk..','..kkwwwwkk..','...kkkkkk...','....kkkk....','............','............'],
        onUse: async (ctx, target) => { if (!target) await ctx.say('"Where are we going?" says Dot.'); else return false; },
      },
      glue: {
        name: 'Glue stick', desc: 'A glue stick. Very sticky.',
        icon: ['....kkkk....','...kwwwwk...','...kkkkkk...','...kBBBBk...','...kBwwBk...','...kBwwBk...','...kBwwBk...','...kBBBBk...','...kBBBBk...','...kBBBBk...','....kkkk....','............'],
      },
      endword: {
        name: 'The word END', desc: 'The word END, cut out of a signpost. Paper, and a bit ragged round the edges.',
        icon: ['............','............','kkkkkkkkkkkk','kwwwwwwwwwwk','kwkkwkwkwkkw','kwkwwkkkwkwk','kwkkwkwkwkwk','kwkwwkwkwkwk','kwkkwkwkwkkw','kwwwwwwwwwwk','kkkkkkkkkkkk','............'],
      },
      stickyend: {
        name: 'Sticky END', desc: 'The word END, cut out of a signpost, with glue all over the back. Sticky.',
        icon: ['............','............','kkkkkkkkkkkk','kwwwwwwwwwwk','kwkkwkwkwkkw','kwkwwkkkwkwk','kwkkwkwkwkwk','kwkwwkwkwkwk','kwkkwkwkwkkw','kwwwwwwwwwwk','kkkkkkkkkkkk','.BB..BB..BB.'],
      },
      cakeword: {
        name: 'The word CAKE', desc: 'The word CAKE, cut off the bakery sign. It smells of icing.',
        icon: ['............','............','kkkkkkkkkkkk','kppppppppppk','kpkkpkpkkppk','kpkppkpkpppk','kpkppkkkkppk','kpkppkpkpppk','kpkkpkpkkppk','kppppppppppk','kkkkkkkkkkkk','............'],
      },
    },

    combine: {
      'glue+endword': { result: 'stickyend', consume: ['endword'], text: 'You smear glue all over the back of the word END. Lovely and sticky.' },
    },

    rooms: {
      p63: {
        map: [
          'HHHHHHHHHHHH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HpppppppHHHH',
          'HppppppppppH',
          'HpppppppHppH',
          'mmmmmmmmmmmm',
        ],
        objects: [
          {
            id: 'decree', x: 7, y: 5, sprite: 'signpost',
            onInteract: async (ctx) => { ctx.set('readDecree'); await ctx.say('A proper printed notice, in the same neat ink as the rest of the book:'); await ctx.paper({ title: 'BY ORDER OF', lines: ['THE KING', '', 'There are NO dragons', 'left anywhere in this', 'kingdom. Not one.', '', 'The last one moved', 'away in Chapter 2.'], center: true }); },
          },
          {
            id: 'dragon', x: 8, y: 6, layer: 'top', draw: (g, sx, sy, ctx) => { g.save(); g.translate(sx - 8, sy - 16); g.scale(2, 2); gfx.blit(g, (ctx.frame >> 3) % 2 ? 'doodle_1' : 'doodle_0', 0, 0); g.restore(); }, visible: (ctx) => !ctx.flag('notTrue'),
            onInteract: dragonTry, onBump: dragonTry,
            onUse: {
              scissors: async (ctx) => { await ctx.say('You try to cut the dragon out of the page. It won\'t keep still! SNAP, SNAP, ROAR. You give up.'); },
              dot: async (ctx) => { await ctx.say('"I\'m not going near THAT," says Dot.', '"Mind you, I don\'t remember a dragon in this chapter. And I\'ve read it LOTS of times."'); },
            },
          },
          { id: 'tree1', x: 1, y: 1, sprite: 'tree_ink', text: 'A paper tree. Its leaves are going yellow, like old pages.' },
          { id: 'tree2', x: 10, y: 3, sprite: 'tree_ink', text: 'A paper tree. A bit chewed at the bottom. Hmm.' },
          {
            id: 'shop', x: 4, y: 0, sprite: (ctx) => (ctx.flag('gotCake') ? 'shop_bare' : 'shop'),
            text: (ctx) => (ctx.flag('gotCake') ? 'A little bakery with no name over the door any more. Just a cake-shaped gap.' : ['A little paper bakery, drawn in ink. The shop is shut.', 'Painted in big letters over the door: CAKE.']),
            onUse: {
              scissors: async (ctx) => {
                if (ctx.flag('gotCake')) { await ctx.say('You\'ve already cut the sign off.'); return; }
                ctx.set('gotCake'); ctx.sfx('push');
                await ctx.say('Snip, snip, snip... You cut the word CAKE neatly out of the bakery sign.');
                await ctx.give('cakeword');
              },
            },
          },
          {
            id: 'locker', x: 8, y: 0, sprite: (ctx) => (ctx.flag('lockerOpen') ? 'locker_open' : 'locker'),
            onInteract: async (ctx) => {
              if (ctx.flag('lockerOpen')) { await ctx.say('An empty locker.'); return; }
              await ctx.say('A tall metal locker with a little number keypad on the door.');
              const v = await ctx.keypad({ title: 'LOST PROPERTY', max: 3, submit: 'OPEN', letters: false });
              if (v == null) return;
              if (v !== '63') { ctx.sfx('error'); await ctx.say('Bzzt. The locker stays shut.'); return; }
              ctx.set('lockerOpen'); ctx.sfx('door');
              await ctx.say('Click! The locker swings open. Inside: a glue stick, and a label saying LOST BY THE AUTHOR.');
              await ctx.give('glue');
            },
          },
          { id: 'lockernote', x: 9, y: 0, sprite: 'banner', onInteract: (ctx) => ctx.paper({ title: 'LOST PROPERTY', lines: ['To open, type the', 'number of this page.', '', 'You\'ll find it at', 'the bottom, same as', 'always.'] }) },
          {
            id: 'deadend', x: 2, y: 4, sprite: (ctx) => (ctx.flag('gotEnd') ? 'sign_dead' : 'sign_deadend'),
            text: (ctx) => (ctx.flag('gotEnd') ? 'A signpost that just says DEAD now, with a word-shaped hole next to it.' : 'A signpost pointing at a hedge. It says: DEAD END. Well, it\'s not wrong.'),
            onUse: {
              scissors: async (ctx) => {
                if (ctx.flag('gotEnd')) { await ctx.say('There\'s nothing left worth cutting.'); return; }
                ctx.set('gotEnd'); ctx.sfx('push');
                await ctx.say('Snip, snip, snip... You cut the word END right out of the signpost.');
                await ctx.give('endword');
              },
            },
          },
          { id: 'bitten', x: 5, y: 8, sprite: 'bitten', text: ['The bottom middle of the page, where the page number goes.', 'But it\'s gone! Something has nibbled it right out. There are teeny tiny tooth marks.'] },
          {
            id: 'corner', x: 10, y: 7, sprite: 'pagecorner',
            onInteract: async (ctx) => {
              if (!await ctx.yes('The corner of the page. Turn to the next page?')) return;
              await ctx.warp('p64', 2, 7, 'right');
            },
          },
        ],
      },
      p64: {
        map: [
          'HHHHHHHHHHHHHH',
          'HppppppHpppppH',
          'HppppppHpppppH',
          'HppppppHpppppH',
          'HppppppppppppH',
          'HppppppHpppppH',
          'HppppppHpppppH',
          'HppppppHpppppH',
          'mmmmmmmmmmmmmm',
        ],
        onEnter: async (ctx) => { if (!ctx.flag('sawLast')) { ctx.set('sawLast'); await ctx.say('The very last page of the book. Half of it is blank, like the story stopped too soon.'); } },
        objects: [
          {
            id: 'back', x: 1, y: 7, sprite: 'pagecorner', flip: true,
            onInteract: async (ctx) => { if (await ctx.yes('Turn back a page?')) await ctx.warp('p63', 9, 7, 'left'); },
          },
          {
            id: 'pagenum', x: 7, y: 8,
            draw: (g, sx, sy) => { gfx.blit(g, 'pagenum', sx, sy); BK.tiny(g, sx + 5, sy + 6, '64', 3); },
            text: 'The page number, printed small at the bottom of the page: 64.',
          },
          {
            id: 'worm', x: 7, y: 4, frames: ['worm_0', 'worm_1'], frameTime: 30, visible: (ctx) => !ctx.flag('wormFed'),
            onInteract: async (ctx) => {
              ctx.set('metWorm');
              await ctx.say('"Mmmf. Crunch. Oh, hello. I\'m a bookworm. I eat WORDS."', '"I ate the END off this story. And the page number off the page before. Crunchy!"', '"I\'m not moving, though. Still peckish. I could really go for something sweet."');
            },
            onUse: {
              cakeword: async (ctx) => {
                ctx.take('cakeword'); ctx.set('wormFed');
                await ctx.say('"CAKE! My favourite word!" CHOMP. Gone in one bite.', '"Ohhh, that was lovely. So full. So... sleepy..." The bookworm curls up in the corner and starts to snore.');
              },
              endword: async (ctx) => { await ctx.say('"END? Bleh. I\'ve eaten enough ENDs for one day. I want something SWEET."'); },
              dot: async (ctx) => { await ctx.say('"A full stop? Too small to bother with. Like eating a crumb."', 'Dot hides behind your thumb.'); },
              '*': async (ctx) => { await ctx.say('"That\'s not a word. I only eat words."'); },
            },
          },
          { id: 'wormzz', x: 6, y: 1, sprite: 'worm_sleep', visible: (ctx) => ctx.flag('wormFed'), text: 'The bookworm, curled up and snoring. "Zzz... cake... zzz..."' },
          {
            id: 'theend', x: 10, y: 0, sprite: (ctx) => (ctx.flag('endBack') ? 'theend_ok' : 'theend'),
            text: (ctx) => {
              if (ctx.flag('endBack')) return 'Big letters across the top of the page: THE END. Perfect.';
              if (ctx.flag('glued')) return 'Big letters: THE... and then a bitten hole, smeared with sticky glue.';
              return 'Big letters across the top of the page: THE... and then a ragged, bitten hole where the next word should be.';
            },
            onUse: {
              glue: async (ctx) => {
                if (ctx.flag('glued')) { await ctx.say('It\'s plenty sticky already.'); return; }
                ctx.set('glued'); await ctx.say('You smear glue all over the bitten hole. Nice and sticky.');
              },
              endword: async (ctx) => finish(ctx, 'endword'),
              stickyend: async (ctx) => finish(ctx, 'stickyend'),
              cakeword: async (ctx) => { await ctx.say('THE CAKE? That\'s a lovely thought, but it\'s not how stories finish.'); },
              dot: async (ctx) => { await ctx.say('"Not there," says Dot. "That\'s a title, not a sentence."'); },
            },
          },
          {
            id: 'sentence', x: 11, y: 0, sprite: (ctx) => (ctx.flag('sentenceDone') ? 'strip_done' : 'strip'),
            onInteract: async (ctx) => {
              if (ctx.flag('sentenceDone')) { await ctx.paper({ lines: ENDINGS[ctx.flag('ending')], center: true }); await ctx.say('One neat, finished sentence, with Dot at the end of it, looking very proud.'); return; }
              ctx.set('readLoop');
              await ctx.say('The last sentence of the book, printed on a long loop of paper:');
              await ctx.paper({ lines: LOOP });
              await ctx.say('It goes all the way round the loop and back to the start, and on and on. It never stops.');
            },
            onUse: {
              dot: async (ctx) => {
                const i = await ctx.ask('Dot hops onto the strip. "Where shall I go?"', ['...climbed out of the book.', '...and ran home.', '...opened the book again.', '...and fell back in.', 'Not yet']);
                if (i === 4 || i < 0) return;
                if (i >= 2) {
                  ctx.sfx('error');
                  await ctx.say(i === 2 ? 'Dot settles in after "...and opened the book again."' : 'Dot settles in after "...and fell back in."', 'The ink starts to swirl. That sentence ends with you going back INTO the book. Forever.', 'Dot pops right back off the page. "Nope! Not there! Not ever!"');
                  return;
                }
                ctx.take('dot'); ctx.set('sentenceDone'); ctx.set('ending', i);
                ctx.sfx('item');
                await ctx.say('Dot settles onto the strip with a tiny "plip".', 'Everything after Dot isn\'t part of the sentence any more. The leftover words come unstuck, peel off the loop one by one...');
                await ctx.paper({
                  center: true, lines: ENDINGS[i],
                  draw: (g, x, y, w, h, t) => {
                    LEFTOVER.forEach((wd, k) => {
                      const fy = y + 64 + (k % 4) * 9 + t * (0.5 + (k % 3) * 0.2) - k * 6;
                      if (fy < y + 62 || fy > y + h - 18) return;
                      ER.font.draw(g, wd, x + 10 + ((k * 37) % 100) + Math.sin((t + k * 20) / 12) * 4, fy, gfx.ui(1 + (k % 2)));
                    });
                  },
                });
                await ctx.say('...and flutter away like autumn leaves. What\'s left is one neat, finished sentence.', '"I\'m an ending again!" squeaks Dot.');
              },
            },
          },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('notTrue'), hints: ['A dragon blocks the gap to the corner of the page. Remember the first rule of storybooks.', 'Read the King\'s notice right next to the dragon. If it\'s written down, it\'s true.', 'The notice says there are NO dragons in the kingdom, so this one can\'t be real. Walk straight through it.'] },
      { done: (ctx) => ctx.flag('lockerOpen'), hints: ['The locker wants the number of this page.', 'Page numbers go at the bottom of the page. This one has been eaten. What about the pages next to it?', 'Turn to the next page: it\'s page 64. So this is page 63. Open the locker with 63.'] },
      { done: (ctx) => ctx.flag('gotEnd'), hints: ['The bookworm ate THE END. You\'ll need a new END.', 'Is the word END written anywhere else?', 'Use the scissors on the DEAD END signpost to cut out END.'] },
      { done: (ctx) => ctx.flag('wormFed'), hints: ['The bookworm won\'t budge until it has eaten something sweet.', 'It eats words. Is there a sweet word written anywhere?', 'Cut CAKE off the bakery sign with the scissors, and give it to the bookworm.'] },
      { done: (ctx) => ctx.flag('sentenceDone'), hints: ['Read the last sentence. "Every sentence must END."', 'Dot used to sit at the end of a sentence. What sits at the end of a sentence?', 'Dot is a full stop! Use Dot on the long sentence and put Dot after "ran home".'] },
      { done: () => false, hints: ['THE END needs its END back.', 'A paper word won\'t stay on all by itself.', 'Put glue on THE ___ sign (or on the back of the word END), then stick END on.'] },
    ],
  });
})();
