// THE FRIENDLY GHOST, stage 2: The Kitchen
// SPOILERS:
// - The cellar is under a padlocked hatch in the floor. Floors are a bother,
//   so you can't sink through. Dad has to open it.
// - Dad can't see or hear you, but ghosts are COLD: get close and he shivers
//   and decides the boiler's gone out. He needs the spare cellar key, which
//   he hid "somewhere high up, where Biscuit couldn't get it".
// - Poke your head into the biscuit tin on top of the dresser: the key's in
//   there. Your hands go through it.
// - Biscuit the cat can see ghosts. Wake him and he follows you everywhere.
//   Reach for the tin with Biscuit watching: he pounces and knocks it flying.
//   The key skitters under the fridge.
// - The clockwork mouse is hollow and small enough to get under the fridge.
//   Fetch the key and take it to Dad. Once he's cold AND has the key, he
//   opens the cellar and goes down. Follow him.
(function () {
  const GH = ER.ghost;
  const { gfx } = ER;
  const D = gfx.define;

  D('dresser_tin', 16, 16, (p) => { p.box(1, 6, 14, 10, 1, 3); p.hline(2, 10, 12, 3); p.px(8, 8, 3); p.px(8, 13, 3); p.box(4, 0, 8, 6, 2, 3); p.hline(4, 2, 8, 1); });
  D('dresser_cat', 16, 16, (p) => { p.box(1, 6, 14, 10, 1, 3); p.hline(2, 10, 12, 3); p.px(8, 8, 3); p.px(8, 13, 3); p.rbox(3, 1, 10, 5, 2, 3); p.circle(4, 2, 2, 3); p.px(2, 0, 3); p.px(6, 0, 3); p.line(12, 4, 14, 1, 3); });
  D('trapdoor', 16, 16, (p) => { p.box(1, 1, 14, 14, 1, 3); p.hline(2, 5, 12, 2); p.hline(2, 10, 12, 2); p.rbox(6, 6, 5, 5, 2, 3); p.ring(8, 6, 2, 3); });
  D('tin_floor', 16, 16, (p) => { p.box(2, 8, 9, 6, 2, 3); p.hline(2, 10, 9, 1); p.ring(13, 12, 2, 3); });
  D('sink', 16, 16, (p) => { p.box(0, 4, 16, 12, 1, 3); p.box(3, 5, 10, 5, 3, 2); p.vline(8, 0, 5, 3); p.hline(6, 0, 5, 3); });

  const near = (o, x, y, d) => Math.abs(o.x - x) + Math.abs(o.y - y) <= d;

  // Dad goes down to the cellar once he's cold and has the key.
  async function dadGoes(ctx) {
    ctx.set('cellarOpen'); ctx.sfx('unlock');
    await ctx.say('Dad unclips the padlock and hauls up the cellar hatch. Cold air puffs out.', '"Back in a tick," he tells Biscuit, and clomps down the steps into the dark.');
    ctx.hide('dad');
  }

  ER.registerStage({
    story: 'ghost',
    id: 'kitchen',
    title: 'The Kitchen',
    short: 'Kitchen',
    blurb: 'Dad is up late, icing a birthday cake. The cellar is locked.',
    music: 'haunt',
    drawPlayer: GH.drawPlayer,
    start: { room: 'kitchen', x: 1, y: 3, dir: 'right' },
    intro: [
      'You drift through the wall into the kitchen. It\'s warm and smells of sponge cake.',
      'A man in an apron is icing a cake. He looks a bit like your Dad used to. Same nose.',
      'And now you remember. A hundred years ago you hid a birthday present for your little sister Rose. Down in the cellar, in your old trunk.',
      'You never got the chance to give it to her. Maybe it\'s still down there.',
    ],
    tiles: GH.tiles({ '.': { sprite: 'floor_tiles' } }),
    items: {
      out: GH.outItem,
      key: {
        name: 'Cellar key', desc: 'A little iron key, a bit dusty from under the fridge.',
        icon: ['............','..kkk.......','.kwwwk......','.kw.wk......','.kwwwkkkkkk.','..kkk.kwkwk.','.......k.k..','............','............','............','............','............'],
      },
    },
    onStep: async (ctx, x, y) => {
      // Biscuit follows the ghost around, one step behind.
      if (!ctx.flag('catAwake') || ctx.flag('catDone') || !GH.isGhost(ctx)) { ctx.set('trail', [x, y]); return; }
      const cat = ctx.obj('cat'), last = ctx.flag('trail');
      if (last) {
        const [lx, ly] = last;
        const wall = ctx.game.room.def.map[ly][lx] === 'w';
        if (!wall && !(lx === x && ly === y) && !ctx.game.blocked(lx, ly, cat)) { cat.x = lx; cat.y = ly; }
      }
      ctx.set('trail', [x, y]);
    },
    rooms: {
      kitchen: GH.prepare({
        map: [
          'wwwwwwwwwwwwww',
          'w............w',
          'w............w',
          'w............w',
          'w............w',
          'w............w',
          'w............w',
          'w............w',
          'w............w',
          'wwwwwwwwwwwwww',
        ],
        objects: [
          { id: 'kwin', x: 5, y: 0, sprite: 'moonwin', solid: false, text: 'The kitchen window. It\'s dark out. A big round moon.' },
          { id: 'dresser', x: 3, y: 1, sprite: (ctx) => (ctx.flag('tinDown') ? 'dresser_cat' : 'dresser_tin'),
            onInteract: async (ctx) => {
              if (ctx.flag('tinDown')) { await ctx.say('The old dresser. Biscuit is curled up asleep on the very top now, where the tin used to be. Very pleased with himself.'); return; }
              if (!GH.isGhost(ctx)) { await ctx.say('The biscuit tin is right up on top of the dresser. Way out of reach from down here.'); return; }
              const cat = ctx.obj('cat');
              if (ctx.flag('catAwake') && near(cat, 3, 1, 3)) {
                await ctx.say('You float up and reach for the biscuit tin. Your see-through hand waggles about in the air...', 'Biscuit\'s eyes go HUGE. His bottom wiggles. His tail lashes...');
                ctx.shake(10); ctx.sfx('push');
                await ctx.say('POUNCE! He leaps right through you and smacks into the tin. CLANG! It tumbles off the dresser and the lid bursts off.', 'Something small and iron goes skittering across the floor... and vanishes under the fridge.');
                ctx.set('tinDown'); ctx.set('keyUnder'); ctx.set('catDone');
                ctx.hide('cat'); ctx.show('tinfloor');
                await ctx.say('Biscuit sits on top of the dresser, licking his paw like nothing happened. From the table Dad calls "BISCUIT!" without looking up.');
                return;
              }
              ctx.set('sawKey');
              await ctx.say('On top of the dresser sits an old biscuit tin. You float up and poke your head right through the lid.', 'Inside, in the dark: biscuit crumbs, and a little iron key!', 'You try to lift it out. Your fingers go right through it. Of course they do.');
            } },
          { id: 'tinfloor', x: 4, y: 2, sprite: 'tin_floor', solid: false, layer: 'floor', hidden: true, text: 'The biscuit tin, lying on its side. Empty, apart from crumbs.' },
          { id: 'fridge', x: 6, y: 1, sprite: 'fridge',
            onInteract: async (ctx) => {
              if (!ctx.flag('keyUnder')) { await ctx.say('A big humming fridge. There\'s a drawing stuck on it: a girl, a cat and a very tall cake. It says NELL in wobbly letters.'); return; }
              const v = GH.vessel(ctx);
              if (v === 'mouse') {
                ctx.set('keyUnder', false); ctx.set('gotKey');
                await ctx.say('You whirr right under the fridge, into the dust and the dark. There it is!');
                await ctx.give('key');
                await ctx.say('You grab the key in your little tin jaws and reverse out. Beep beep.');
                return;
              }
              if (v) { await ctx.say('The key is under the fridge, but you\'re much too big to get under there.'); return; }
              await ctx.say('You lie flat on the floor and peer under the fridge. The key is right at the back, in the dust.', 'You reach for it. Your hand goes right through. And even if it didn\'t, the gap is far too small for you.');
            } },
          { id: 'oven', x: 8, y: 1, sprite: 'oven', text: 'The oven. Still warm. That\'s nice. Not that you can feel it.' },
          { id: 'sink', x: 10, y: 1, sprite: 'sink', text: 'The sink, full of mixing bowls. Somebody has licked the spoon very thoroughly.' },
          { id: 'table1', x: 4, y: 5, sprite: 'table', text: 'The kitchen table, covered in sprinkles.' },
          { id: 'table2', x: 5, y: 5, sprite: 'table_cake', text: 'A big chocolate cake. In wobbly icing: HAPPY 9TH BIRTHDAY NELL.' },
          { id: 'dad', x: 6, y: 5, frames: ['dad_0', 'dad_1'], frameTime: 40,
            onInteract: async (ctx) => {
              const v = GH.vessel(ctx);
              if (v === 'mouse') {
                if (!ctx.has('key')) { await ctx.say('Dad glances down at the clockwork mouse whirring round his slippers. "Must have wound itself up," he mutters.'); return; }
                ctx.take('key'); ctx.set('dadKey'); ctx.sfx('item');
                await ctx.say('You trundle up to Dad and drop the key right on his slipper. Clink.', 'He looks down. "The spare cellar key! How on earth...?" He looks at the toy mouse. The toy mouse looks at him.');
                if (ctx.flag('cold')) { await ctx.say('"Never mind. Boiler first. It\'s freezing in here."'); await dadGoes(ctx); }
                else await ctx.say('"Well, I\'ll hang on to that," he says, and pops it in his apron pocket. Then he goes back to his icing.');
                return;
              }
              if (v) { await ctx.say('Dad is busy icing. He doesn\'t notice you.'); return; }
              if (!ctx.flag('cold')) {
                ctx.set('cold'); ctx.sfx('switch');
                await ctx.say('Dad is icing the cake with his tongue poking out. He can\'t see you. You float right up close and wave.', 'His breath puffs out white. He shivers all over. "Brrr! Where did THAT come from?"', '"The boiler\'s gone out again, I bet. I\'ll have to go down the cellar and relight it."');
                if (ctx.flag('dadKey')) { await ctx.say('"Good thing that key turned up."'); await dadGoes(ctx); return; }
                await ctx.say('He pats his pockets. "Now where did I put the spare cellar key? Somewhere high up, I know that. Where Biscuit couldn\'t get at it..."', 'He scratches his head, and goes back to his icing. "It\'ll come to me."');
                return;
              }
              await ctx.say('Dad shivers again. "Where IS that key? Up high somewhere. Up high, where Biscuit couldn\'t get it..."');
            } },
          { id: 'cellar', x: 11, y: 7, layer: 'floor', sprite: (ctx) => (ctx.flag('cellarOpen') ? 'hatch_open' : 'trapdoor'),
            onUse: { key: async (ctx) => { await ctx.say('The padlock is way up at the edge of the hatch, and a tin mouse can\'t turn a key anyway. This needs a person.'); } },
            onInteract: async (ctx) => {
              if (!ctx.flag('cellarOpen')) {
                if (GH.isGhost(ctx)) await ctx.say('The cellar hatch, set into the floor. There\'s a big padlock on it.', 'You try sinking down through it, but floors are a bother. You just bob there like a balloon.');
                else await ctx.say('The cellar hatch, padlocked shut.');
                return;
              }
              if (!GH.isGhost(ctx)) { await ctx.say('A clockwork mouse would just fall down those steps. Better go down yourself.'); return; }
              await ctx.win(['You float down into the dark after Dad.', 'The cellar. You haven\'t been down here for a hundred years. It smells exactly the same.']);
            } },
          { id: 'basket', x: 1, y: 8, sprite: 'basket', solid: false, layer: 'floor', text: 'Biscuit\'s basket.' },
          { id: 'cat', x: 1, y: 8, sprite: (ctx) => (ctx.flag('catAwake') ? 'cat_sit' : 'cat_sleep'),
            onInteract: async (ctx, o) => {
              if (!GH.isGhost(ctx)) { await ctx.say(ctx.flag('catAwake') ? 'Biscuit bats at the toy mouse, then gets bored of it.' : 'Biscuit is fast asleep. He doesn\'t care about toy mice.'); return; }
              if (ctx.flag('catAwake')) { await ctx.say('Biscuit stares at you with huge round eyes. His tail twitches. He follows you wherever you go.'); return; }
              ctx.set('catAwake'); ctx.sfx('blip'); o.solid = false;
              await ctx.say('Biscuit the cat is fast asleep in his basket, snoring a tiny snore.', 'You blow a chilly breath on his whiskers. One eye opens. Then the other.', 'He can SEE you. Animals can, you know. He sits up, tail twitching, and doesn\'t take his eyes off you for a second.');
            } },
          GH.vesselObj({ vid: 'mouse', name: 'clockwork mouse', x: 9, y: 7,
            text: 'A clockwork mouse made of tin, with a big wind-up key in its back.',
            inside: 'You squeeze inside the tin mouse. Whirr! Your new legs are very short and very, very fast.' }),
          GH.squeak(12, 3, (ctx) => {
            if (GH.vessel(ctx) === 'mouse') return ['Squeak looks at you. "That\'s... that\'s not funny."'];
            if (ctx.flag('cellarOpen')) return ['"Go on, follow him! I\'ll stay here near the cake. Just looking at it."'];
            if (ctx.flag('catAwake')) return ['"You woke the CAT? He chases me round the kitchen every night. He can see us, you know. Always trying to catch me."'];
            return ['"Ooh, I love it in here at night. All warm."', '"Don\'t bother saying anything to the big chap. The living can\'t hear us. But you could give him a bit of a chill, if you stood close enough. Hee hee."'];
          }),
        ],
      }),
    },
    hints: [
      { done: (ctx) => ctx.flag('cold') || ctx.flag('dadKey'), hints: ['You need to get into the cellar. Dad can\'t see or hear you. But can he feel anything?', 'Ghosts are very, very cold.', 'Go and stand right next to Dad.'] },
      { done: (ctx) => ctx.flag('tinDown'), hints: ['Dad hid the key up high, where Biscuit couldn\'t get at it. What\'s up high in here?', 'The key is in the tin on top of the dresser. You can\'t move it, but someone who can see you might.', 'Wake up Biscuit the cat. He\'ll follow you. Then reach for the tin on the dresser while he\'s watching.'] },
      { done: (ctx) => ctx.flag('gotKey'), hints: ['The key went under the fridge. The gap is tiny.', 'Is there anything small and hollow in here?', 'Climb inside the clockwork mouse and go under the fridge.'] },
      { done: (ctx) => ctx.flag('dadKey'), hints: ['Dad needs that key.', 'Take the key to Dad while you\'re in the mouse.'] },
      { done: (ctx) => ctx.flag('cellarOpen'), hints: ['Dad has the key. Does he have a reason to go down to the cellar yet?', 'Float out of the mouse and give Dad a chill.'] },
      { done: () => false, hints: ['The cellar hatch is open. Follow Dad down, as a ghost.'] },
    ],
  });
})();
