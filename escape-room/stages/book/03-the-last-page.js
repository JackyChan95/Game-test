// BETWEEN THE PAGES, stage 3: The Last Page
// SPOILERS:
// - A bookworm has eaten the END off the story (THE ___), and the page number
//   off the page before the last one.
// - The lost property locker opens with "the number of this page". It's been
//   eaten, but the next page is 64, so this one is 63. Inside: glue.
// - The signpost says DEAD END. Cut the word END out of it with the scissors.
// - The bookworm blocks the way. It wants something sweet: cut CAKE off the
//   bakery sign and feed it to the worm. (It refuses END.)
// - Glue the hole in THE ___, then stick END on it.
// - The last sentence never stops ("...and opened the book again, and fell
//   back in, and..."). Dot is a full stop! Put Dot after "ran home" (or after
//   "climbed out of the book") to end the story.
(function () {
  const BK = ER.book;
  const { gfx } = ER;

  const LOOP = ['And the reader', 'climbed out of the', 'book, and ran home,', 'and opened the book', 'again, and fell back', 'in, and climbed out', 'of the book, and ran', 'home, and opened the', 'book again, and...'];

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
      cakeword: {
        name: 'The word CAKE', desc: 'The word CAKE, cut off the bakery sign. It smells of icing.',
        icon: ['............','............','kkkkkkkkkkkk','kppppppppppk','kpkkpkpkkppk','kpkppkpkpppk','kpkppkkkkppk','kpkppkpkpppk','kpkkpkpkkppk','kppppppppppk','kkkkkkkkkkkk','............'],
      },
    },

    rooms: {
      p63: {
        map: [
          'HHHHHHHHHHHH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'HppppppppppH',
          'mmmmmmmmmmmm',
        ],
        objects: [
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
              endword: async (ctx) => {
                if (!ctx.flag('glued')) { await ctx.say('You hold the word END in the gap. The moment you let go, it flutters straight off. It needs something to stick it on.'); return; }
                ctx.take('endword'); ctx.set('endBack'); ctx.sfx('item');
                await ctx.say('You press the word END onto the glue. It sticks!', 'THE END. The whole page sighs with relief.');
              },
              cakeword: async (ctx) => { await ctx.say('THE CAKE? That\'s a lovely thought, but it\'s not how stories finish.'); },
              dot: async (ctx) => { await ctx.say('"Not there," says Dot. "That\'s a title, not a sentence."'); },
            },
          },
          {
            id: 'sentence', x: 11, y: 0, sprite: 'strip',
            onInteract: async (ctx) => {
              ctx.set('readLoop');
              await ctx.say('The last sentence of the book, printed on a long strip of paper:');
              await ctx.paper({ lines: LOOP });
              await ctx.say('It goes round the strip and back to the start, and on and on. It never stops.');
            },
            onUse: {
              dot: async (ctx) => {
                if (!ctx.flag('endBack')) { await ctx.say('Dot hops onto the sentence, then straight back off again.', '"I could stop it," says Dot, "but there\'s no END for the story to go to!"'); return; }
                const i = await ctx.ask('Dot hops onto the strip. "Where shall I go?"', ['...climbed out of the book.', '...and ran home.', '...opened the book again.', '...and fell back in.', 'Not yet']);
                if (i === 4 || i < 0) return;
                if (i >= 2) {
                  ctx.sfx('error');
                  await ctx.say(i === 2 ? 'Dot settles onto the page. "...and opened the book again." THE END?' : 'Dot settles onto the page. "...and fell back in." THE END?', 'The ink starts to swirl. That\'s a story that ends with you INSIDE the book. Forever.', 'Dot pops right back off the page. "Nope! Not there! Not ever!"');
                  return;
                }
                ctx.take('dot');
                ctx.sfx('door');
                await ctx.win([
                  i === 0 ? 'Dot settles onto the page with a tiny plip. "And the reader climbed out of the book."' : 'Dot settles onto the page with a tiny plip. "And the reader climbed out of the book, and ran home."',
                  'The sentence stops. Just like that. And underneath it, in big curly letters: THE END.',
                  'The book shuts with a FWUMP. You\'re sitting on the attic floor, with Grandma\'s storybook in your lap.',
                  'On the last page, right after the last word, there\'s a little round dot. It looks very happy there.',
                ]);
              },
            },
          },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('lockerOpen'), hints: ['The locker wants the number of this page.', 'Page numbers go at the bottom of the page. This one has been eaten. What about the pages next to it?', 'Turn to the next page: it\'s page 64. So this is page 63. Open the locker with 63.'] },
      { done: (ctx) => ctx.flag('gotEnd'), hints: ['The bookworm ate THE END. You need a new END.', 'Is the word END written anywhere else?', 'Use the scissors on the DEAD END signpost to cut out END.'] },
      { done: (ctx) => ctx.flag('wormFed'), hints: ['The bookworm won\'t budge until it has eaten something sweet.', 'It eats words. Is there a sweet word written anywhere?', 'Cut CAKE off the bakery sign with the scissors, and give it to the bookworm.'] },
      { done: (ctx) => ctx.flag('endBack'), hints: ['THE END needs its END back.', 'A paper word won\'t stay on all by itself.', 'Use the glue on THE ___ sign, then put the word END on it.'] },
      { done: () => false, hints: ['Read the last sentence. Every sentence must END.', 'Dot used to sit at the end of a sentence. What sits at the end of a sentence?', 'Dot is a full stop! Use Dot on the long sentence and put Dot after "ran home".'] },
    ],
  });
})();
