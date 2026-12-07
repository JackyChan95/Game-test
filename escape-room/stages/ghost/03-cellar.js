// THE FRIENDLY GHOST, stage 3: The Cellar
// SPOILERS:
// - Dad relights the boiler, says it's "cold enough to freeze the pipes", and
//   mentions that Nell's birthday is the 19th of March, the same day as her
//   great-great-granny Rose's. Then he goes back up.
// - A leaking pipe sends a stream of running water across the cellar.
//   Ghosts can't cross running water, and a puppet would be swept away.
// - Hug the leaky pipe: you're so cold the pipe freezes,
//   and the stream turns to ice. Now everyone can cross.
// - Float into the little window: frost spreads over the glass and shows
//   old finger writing, your own, from a hundred years ago: the trunk code is
//   Rose's birthday, month then day. 19 March = 3 1 9.
// - Ghost fingers go through the trunk's number wheels. The marionette has
//   fingers: climb inside it, turn the wheels to 319 and take the music box.
// - Carry the music box up the ladder (in the puppet).
(function () {
  const GH = ER.ghost;
  const { gfx } = ER;
  const D = gfx.define;

  D('calendar', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.box(3, 3, 10, 11, 0, 3); p.rect(3, 3, 10, 3, 3); for (let y = 8; y < 13; y += 2) for (let x = 4; x < 12; x += 2) p.px(x, y, 2); p.ring(9, 10, 2, 3); });
  D('drain', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.rect(3, 0, 10, 6, 3); for (let x = 4; x < 13; x += 2) p.vline(x, 1, 4, 1); });
  D('photo', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.box(4, 4, 8, 9, 0, 3); p.circle(6, 7, 1, 3); p.circle(10, 8, 1, 3); p.rect(5, 9, 3, 3, 2); p.rect(9, 10, 2, 2, 2); });
  D('ladder_up', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(3, 0, 2, 16, 1); p.rect(11, 0, 2, 16, 1); for (let y = 2; y < 16; y += 4) p.hline(3, y, 10, 1); });
  D('puppet_hook', 16, 16, (p) => { p.rect(7, 0, 2, 2, 3); p.vline(8, 0, 4, 3); p.vline(4, 3, 4, 2); p.vline(11, 3, 4, 2); p.hline(4, 3, 8, 3); p.circle(8, 7, 2, 3); p.circle(8, 7, 1, 0); p.rect(6, 10, 4, 4, 3); p.line(7, 14, 6, 16, 3); p.line(9, 14, 10, 16, 3); });

  const STREAM_X = 7;

  function freeze(ctx) {
    ctx.set('frozen');
    const room = ctx.game.rooms.cellar;
    for (let y = 1; y <= 9; y++) {
      const t = room.map[y][STREAM_X];
      if (y < 9) room.map[y][STREAM_X] = { sprite: 'water_ice', text: 'The stream, frozen solid. Not running anywhere now.' };
      else room.map[y][STREAM_X] = Object.assign({}, t, { text: 'The drain. Nothing is going down it now.' });
    }
  }

  ER.registerStage({
    story: 'ghost',
    id: 'cellar',
    title: 'The Cellar',
    short: 'Cellar',
    blurb: 'Your old trunk is still down here. So is a lot of water.',
    music: 'haunt',
    drawPlayer: GH.drawPlayer,
    start: { room: 'cellar', x: 2, y: 7, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.say('Dad clomps down the cellar steps, rubbing his arms. "Brrr! It\'s cold enough to freeze the pipes down here."');
      ctx.sfx('push');
      await ctx.say('He bangs the boiler with his fist. WHUMPH. A little blue flame flickers on. "There. Can\'t have Nell freezing on her birthday."');
      await ctx.say('"The nineteenth of March. Same birthday as her great-great-granny Rose, you know," he tells nobody in particular.', '"Funny old world." He yawns and clomps back up the steps.');
      ctx.hide('dad');
      await ctx.say('Rose. Your little sister Rose. And there, on the other side of the cellar, is your old trunk...');
    },
    tiles: GH.tiles({
      '.': { sprite: 'floor_cellar' },
      w: { sprite: 'wall_house', text: (ctx) => (ctx.flag('vessel') ? 'The cellar wall. Solid stone, from in here.' : 'The cellar wall. Stone, a whole foot thick. Not that that bothers you.') },
      P: { sprite: 'pipe_wall' },
      d: { sprite: 'drain', text: 'A drain in the wall. The water gurgles away down it.' },
      r: { sprite: 'water_run', text: (ctx) => (GH.isGhost(ctx) ? 'A stream of running water, gushing across the cellar floor. You can\'t cross running water. Your whole body just says NO.' : 'Running water, much too wide to step over. It would sweep you clean away.') },
    }),
    items: {
      out: GH.outItem,
      musicbox: {
        name: 'Music box', desc: 'A little wooden music box with a winding key.',
        icon: ['............','.kkkkkkkkkk.','.kwwwwwwwwk.','.kkkkkkkkkk.','.kSSSSSSSSk.','.kSSSkkSSSkk','.kSSSkkSSSk.','.kSSSSSSSSk.','.kkkkkkkkkk.','............','............','............'],
        examine: (ctx) => ctx.say('Your music box! You made the tune up yourself, for Rose. It took you weeks to get the little pins just right.', `There's a paper tag tied to it, in your own handwriting: "To Rose. Happy birthday! Love from ${ctx.name}."`),
      },
    },
    rooms: {
      cellar: (() => {
        const room = GH.prepare({
          map: [
            'wwwwwwwPwwwwww',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'w......r.....w',
            'wwwwwwwdwwwwww',
          ],
          objects: [
            { id: 'dad', x: 4, y: 2, sprite: 'dad_0', text: 'Dad.' },
            { id: 'shelf', x: 2, y: 0, sprite: 'photo', solid: false,
              text: (ctx) => ['A dusty old photo on a shelf: a boy and a little girl, grinning at the camera.', `On the back, in faded pencil: "${ctx.name} and Rose."`] },
            { id: 'calendar', x: 5, y: 0, sprite: 'calendar', solid: false, text: 'A calendar on the wall: MARCH. The 19th has a big red circle round it, and in Dad\'s writing: NELL\'S BIRTHDAY!' },
            { id: 'boiler', x: 4, y: 1, sprite: 'boiler', text: 'The boiler, chugging away. Its little blue flame is lit again.' },
            { id: 'ladder', x: 1, y: 8, sprite: 'ladder_up',
              onInteract: async (ctx) => {
                if (GH.isGhost(ctx)) { await ctx.say(ctx.obj('v_puppet').items.includes('musicbox') ? 'The puppet is still holding the music box. You can\'t carry it up yourself.' : 'The steps back up to the kitchen. You haven\'t got what you came for yet.'); return; }
                if (!ctx.has('musicbox')) { await ctx.say('The steps back up to the kitchen. You haven\'t got what you came for yet.'); return; }
                await ctx.win(['You climb the steps one wooden foot at a time, the music box clutched under your arm.', 'Up through the kitchen. Past the cake. Up the stairs... to the bedroom where Nell is fast asleep.']);
              } },
            // The leaking pipe: float into it to freeze it.
            { id: 'pipe', x: STREAM_X, y: 0, draw: () => {},
              onInteract: async (ctx) => {
                if (ctx.flag('frozen')) { await ctx.say('The pipe, frozen solid and covered in frost.'); return; }
                if (!GH.isGhost(ctx)) { await ctx.say('An old pipe runs down the wall. Water gushes out of a crack in it. You can\'t do anything about that with wooden hands.'); return; }
                await ctx.say('An old pipe runs down the wall, and water gushes out of a crack in it.', 'You float right up against it and wrap your arms round it. It\'s very cold. Well. It is now. YOU\'RE hugging it.');
                ctx.sfx('switch'); ctx.flash();
                freeze(ctx);
                await ctx.say('Crackle... crackle... Frost creeps over the pipe. The water slows... and stops. The whole stream freezes solid!', 'It isn\'t running water now. It\'s just ice.');
              } },
            { id: 'pipesprite', x: STREAM_X, y: 0, solid: false, layer: 'floor', sprite: (ctx) => (ctx.flag('frozen') ? 'pipe_ice' : 'pipe_wall') },
            // The window, with old finger writing.
            { id: 'window', x: 11, y: 0, solid: false, sprite: (ctx) => (ctx.flag('frost') ? 'cellwin_frost' : 'cellwin'),
              onEnter: async (ctx) => { if (GH.isGhost(ctx)) await frostWindow(ctx); },
              onInteract: async (ctx) => {
                if (ctx.flag('frost')) { await showWriting(ctx); return; }
                await ctx.say('A grimy little window, up at the level of the street. There are old greasy smudges all over the glass, like somebody drew on it with a finger once.');
              } },
            { id: 'trunk', x: 11, y: 5, sprite: (ctx) => (ctx.flag('trunkOpen') ? 'trunk_open' : 'trunk'),
              onInteract: async (ctx) => {
                if (ctx.flag('trunkOpen')) { await ctx.say('Your old trunk. Empty now, apart from a moth.'); return; }
                if (GH.isGhost(ctx)) { await ctx.say('Your old trunk! You\'d know it anywhere. It has a lock with three little number wheels.', 'You try to turn them. Your fingers go right through. You stick your head inside instead: it\'s too dark to see a thing.'); return; }
                const v = await ctx.dial({ title: 'TRUNK LOCK', wheels: [0, 1, 2].map(() => '0123456789'.split('')) });
                if (v == null) return;
                if (v !== '319') { ctx.sfx('error'); await ctx.say('You turn the wheels to ' + v + ' with your little wooden fingers. Clunk. It stays locked.'); return; }
                ctx.set('trunkOpen'); ctx.sfx('unlock');
                await ctx.say('3... 1... 9. CLICK! The lid of the trunk creaks open.', 'Inside, wrapped in an old scarf, is a little wooden box.');
                await ctx.give('musicbox');
                await ctx.say('Your music box. You made it for Rose. And it\'s been waiting down here all this time.');
              } },
            { id: 'crate1', x: 10, y: 2, sprite: 'crate', text: 'A crate of old paint tins.' },
            { id: 'crate2', x: 12, y: 8, sprite: 'crate', text: 'A crate of Christmas decorations.' },
            { id: 'crate3', x: 4, y: 6, sprite: 'crate', text: 'A crate of potatoes. Some of them have grown little hairy roots.' },
            GH.vesselObj({ vid: 'puppet', name: 'puppet', x: 2, y: 2,
              text: 'An old marionette, hanging from a hook. Wooden arms, wooden legs, and proper little wooden fingers.',
              inside: 'You wriggle inside the puppet. Clack clack! Your new fingers are tiny, but they can grip.' }),
            GH.squeak(10, 7, (ctx) => {
              if (ctx.flag('trunkOpen')) return ['Squeak sniffs the music box. "Ooh. That\'s lovely. Who\'s it for?"'];
              if (!ctx.flag('frozen')) return ['Squeak is on the far side of the water. "Can\'t get across, can you? Running water. Horrible. I came down the drainpipe, outside."'];
              return ['"Brr. Every time I sit near that window it goes all frosty. Pretty patterns."'];
            }),
          ],
        });
        // Running water stops ghosts AND things; walls in the pipe and the drain stop things.
        for (let y = 1; y <= 9; y++) room.objects.push({ id: 'water_' + y, x: STREAM_X, y, draw: () => {}, visible: (ctx) => !ctx.flag('frozen') });
        room.objects.push({ id: 'pipewall', x: STREAM_X, y: 0, draw: () => {}, visible: (ctx) => !!ctx.flag('vessel') });
        room.objects.push({ id: 'drainwall', x: STREAM_X, y: 9, draw: () => {}, visible: (ctx) => !!ctx.flag('vessel') });
        return room;
      })(),
    },
    hints: [
      { done: (ctx) => ctx.flag('frozen'), hints: ['Running water stops ghosts. And the stream is much too wide for anything little to cross.', 'Dad said it was cold enough down here to freeze the pipes. And you\'re the coldest thing in the house.', 'Go and touch the leaky pipe the water comes out of.'] },
      { done: (ctx) => ctx.flag('frost'), hints: ['The trunk needs a three-number code. Did you leave yourself a reminder, a hundred years ago?', 'Look at the smudges on the cellar window. Finger marks show up when glass mists or frosts over.', 'Float into the little window.'] },
      { done: (ctx) => ctx.flag('trunkOpen'), hints: ['Rose\'s birthday is the same as Nell\'s. Dad said so. Month first, then the day.', 'The nineteenth of March: 3, then 19. Ghost fingers go right through the wheels, though.', 'Climb inside the puppet, walk it over the ice and set the trunk to 319.'] },
      { done: () => false, hints: ['Take the music box back up the steps.', 'Carry it up the steps while you\'re inside the puppet.'] },
    ],
  });

  async function frostWindow(ctx) {
    if (!ctx.flag('frost')) {
      ctx.set('frost'); ctx.sfx('switch');
      await ctx.say('You float up into the window. The glass goes white with frost, in feathery swirls...', 'But where the old finger smudges are, the frost won\'t stick. Words appear in the glass!');
    }
    await showWriting(ctx);
  }
  async function showWriting(ctx) {
    await ctx.paper({ title: 'ON THE WINDOW', lines: ['TRUNK CODE:', '', 'ROSE\'S BIRTHDAY', '(MONTH, THEN DAY)', '', 'DON\'T TELL ROSE!', '   - ' + ctx.name.toUpperCase()] });
    await ctx.say('It\'s your own handwriting. You wrote it here so you wouldn\'t forget the code. Then you forgot the whole window.');
  }
})();
