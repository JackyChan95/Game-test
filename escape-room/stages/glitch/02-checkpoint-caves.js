// GLITCH QUEST 2 - THE CHECKPOINT CAVES (music, checkpoints, screen wrap)
// - The PHANTOM OF THE SOUNDTRACK blocks the only way into the caves. He is
//   made of the background music ("as long as my song plays..."), and the
//   dev's TODO list says he's only drawn while the music is on. Turn MUSIC
//   OFF in OPTIONS and he fades away.
// - The level key lies in a barred cell. Touching a CHECKPOINT flag makes it
//   your respawn point, and falling down a pit is not the end: you pop back at
//   the last flag. You can reach through the bars to touch the flag inside
//   the cell, then jump down the pit... and respawn INSIDE. A flag outside the
//   bars and a pit inside the cell get you back out.
// - The exit is walled off on the far right. The level is too wide, so its
//   edges join up like an old arcade screen: walk off the left edge on the
//   marked row and you come in from the right.
(function () {
  const { gfx, audio } = window.ER;
  const D = gfx.define;
  const G = ER.glitch;

  const START = { x: 8, y: 6, dir: 'up' };
  const FLAGS = { A: { x: 3, y: 7, sx: 4, sy: 7 }, B: { x: 1, y: 6, sx: 1, sy: 7 } };

  // ---------------------------------------------------------------- sprites
  const flag = (up) => (p) => {
    p.rect(3, 13, 10, 3, 3); p.vline(5, 1, 13, 3);
    const y = up ? 1 : 8;
    p.rect(6, y, 7, 5, 3); p.rect(6, y + 1, 6, 3, up ? 'G' : 1);
  };
  D('cpflag_down', 16, 16, flag(false)); D('cpflag_up', 16, 16, flag(true));
  D('cellbars', 16, 16, (p) => { p.rect(0, 0, 16, 2, 3); p.rect(0, 14, 16, 2, 3); for (let x = 1; x < 16; x += 5) p.rect(x, 0, 2, 16, 3); });
  const phantom = (f) => (p) => {
    const y = f;
    p.circle(8, 6 + y, 6, 3); p.circle(8, 6 + y, 5, 0); p.rect(2, 6 + y, 13, 7, 3); p.rect(3, 6 + y, 11, 6, 0);
    for (let x = 2; x < 15; x += 4) p.rect(x + (f ? 1 : 0), 12 + y, 2, 2, 3);
    p.rect(5, 4 + y, 2, 3, 3); p.rect(10, 4 + y, 2, 3, 3); p.circle(8, 9 + y, 1, 3);
    // music notes floating round him
    p.vline(f ? 1 : 14, 1, 4, 3); p.rect(f ? 0 : 13, 4, 2, 2, 3);
  };
  D('phantom_0', 16, 16, phantom(0)); D('phantom_1', 16, 16, phantom(1));
  D('pixelkey', 16, 16, (p) => { p.rect(3, 5, 6, 6, 3); p.rect(5, 7, 2, 2, 0); p.rect(9, 7, 6, 2, 3); p.rect(12, 9, 2, 2, 3); p.rect(14, 9, 1, 3, 3); });
  D('stalagmite', 16, 16, (p) => { p.line(3, 15, 8, 3, 3); p.line(8, 3, 13, 15, 3); for (let y = 6; y < 15; y++) { const w = Math.floor((y - 3) * 0.4); p.hline(8 - w + 1, y, Math.max(0, 2 * w - 1), y % 3 ? 1 : 2); } p.hline(2, 15, 13, 3); });

  async function respawn(ctx) {
    const cp = FLAGS[ctx.flag('cp')];
    if (cp) await G.fall(ctx, cp.sx, cp.sy, 'up');
    else await G.fall(ctx, START.x, START.y, START.dir);
    ctx.set('falls', (ctx.flag('falls') || 0) + 1);
    if (ctx.flag('falls') === 1) await ctx.say('GAME OVER...', '...just kidding! You pop back up' + (cp ? ' next to the checkpoint flag.' : ' where you started.'), 'BUG shouts from somewhere: "Nobody ever really falls forever in a game!"');
  }
  const pit = (id, x, y) => ({
    id, x, y, layer: 'floor', solid: false, sprite: 'pit',
    onEnter: async (ctx) => {
      if (await ctx.yes('A bottomless pit! Jump in?')) return respawn(ctx);
      const p = ctx.player, [dx, dy] = ER.DIRS[p.dir];
      ctx.game.path = ctx.game.pathAction = null;
      p.x -= dx; p.y -= dy;
      if (ctx.game.blocked(p.x, p.y)) { p.x += dx; p.y += dy; }
    },
  });
  const cpflag = (id, key) => ({
    id, x: FLAGS[key].x, y: FLAGS[key].y,
    sprite: (ctx) => (ctx.flag('cp') === key ? 'cpflag_up' : 'cpflag_down'),
    onInteract: async (ctx) => {
      if (ctx.flag('cp') === key) return ctx.say('This is your checkpoint. Its flag flutters proudly.');
      ctx.set('cp', key); ctx.sfx('solve'); ctx.set('touched' + key);
      await ctx.say(key === 'B' ? 'You squeeze your arm through the bars and tag the flag... It pops up! CHECKPOINT!' : 'You tag the flag. It pops up! CHECKPOINT!');
    },
  });
  const wrap = (id, x, y, tx, ty) => ({
    id, x, y, layer: 'floor', solid: false, sprite: 'wrapmark', flip: x > 0,
    onEnter: async (ctx) => {
      G.hop(ctx, tx, ty);
      if (!ctx.flag('wrapped')) { ctx.set('wrapped'); await ctx.say('ZIP! You walked off one side of the screen... and came straight back in on the other!'); }
    },
  });
  const bars = (i, x, y) => ({ id: 'bars' + i, x, y, sprite: 'cellbars', counter: true });

  ER.registerStage({
    story: 'glitch',
    id: 'caves',
    title: 'The Checkpoint Caves',
    short: 'Checkpoint Caves',
    blurb: 'A ghost made of music, and a key behind bars.',
    music: 'phantom',
    start: { room: 'caves', ...START },
    intro: [
      'LEVEL 2. You land in a cold, echoey cave. Spooky organ music is playing from nowhere.',
      'BUG lands on your shoulder. "Ooh, I don\'t like this level. Something in here is singing along."',
    ],
    tiles: { W: { sprite: 'wall_glitch', solid: true }, '.': { sprite: 'floor_pixel' } },

    items: {
      levelkey: {
        name: 'Level key', desc: 'A chunky key made of big square pixels.',
        icon: ['............','.kkkk.......','kyyyyk......','kykkyk......','kykkykkkkkkk','kyyyykyyyyyk','.kkkk.kkkyky','.........kyk','.........kk.','............','............','............'],
      },
    },

    // The phantom vanishes the moment the music goes off. And if the music was
    // already off when you came in, he switches it back on, rudely.
    onFrame: (ctx) => {
      if (ctx.flag('ghostGone') || ctx.game.busy) return;
      if (!ctx.flag('musicChecked')) {
        ctx.set('musicChecked');
        if (!audio.musicOn) {
          ctx.game.run(async () => {
            await ctx.say('A voice howls out of the dark: "WHO SILENCED MY SONG?!"');
            ER.save.data.options.music = true; audio.setMusicOn(true); ER.save.write();
            await ctx.say('The spooky music blasts back on. Somebody likes their soundtrack.');
          });
        }
        return;
      }
      if (!audio.musicOn) {
        ctx.set('ghostGone');
        ctx.game.run(async () => {
          ctx.flash();
          await ctx.say('The music stops. The Phantom freezes mid-wail...', '"My... song... Where did my soooong go...?"', 'He flickers, fizzles... and fades away like the last note of a song.');
        });
      }
    },

    rooms: {
      caves: {
        map: [
          'WWWWWWWWWWWWWWW',
          '.....W.....W...',
          '.....W.....W...',
          '.....W.....W...',
          '...........W...',
          '.....W.....W...',
          '.....W.....W...',
          '.....W.....W...',
          '.....W.....W...',
        ],
        objects: [
          // ---- the start area
          G.note('todo', 7, 0, 'DEV TODO LIST', ['1. The PHANTOM is', '   made of MUSIC. Only', '   draw him while it', '   is playing.', '2. Pits: just send', '   them to the last', '   FLAG they touched.', '3. Room is too wide!', '   Edges JOIN UP now.'], { sprite: 'wallnote' }),
          G.bug(9, 2, (ctx) => {
            if (!ctx.flag('ghostGone')) return ctx.flag('metPhantom') ? ['"He sings EXACTLY in time with the music. Every note. Like he IS the music..."', '"I wonder if YOU can change the music somehow?"'] : '"Something is blocking the way west. Go and look... carefully."';
            if (!ctx.has('levelkey') && !ctx.flag('opened')) return ctx.flag('touchedB') ? '"You touched the flag in the cell! So if you fell down a pit now... where would you come back?"' : '"The key\'s locked in that cell. No door. But a flag in there... hmm."';
            if (!ctx.flag('wrapped')) return '"The exit\'s behind that wall on the right. No door... But this room is too wide for the screen. Read the TODO list!"';
            return '"The exit door is right there!"';
          }),
          { id: 'rockA', x: 6, y: 8, sprite: 'stalagmite', text: 'A stalagmite. It looks a bit like a pixelated carrot.' },
          { id: 'rockB', x: 10, y: 1, sprite: 'stalagmite', text: 'A stalagmite. Drip... drip... drip, perfectly in time with the music.' },
          {
            id: 'phantom', x: 5, y: 4, frames: ['phantom_0', 'phantom_1'], frameTime: 24,
            visible: (ctx) => !ctx.flag('ghostGone'),
            onInteract: async (ctx) => {
              ctx.set('metPhantom');
              await ctx.say('"HOOOO-OOOO! I am the PHANTOM OF THE SOUNDTRACK! ♪"', '"I sing along with every note, forever and ever! As long as my SONG keeps playing, I will NEVER leave this hall! ♪"');
            },
          },
          // ---- the cave (west)
          pit('pit', 2, 3),
          { id: 'cpsign', x: 4, y: 5, sprite: 'devnote', onInteract: (ctx) => ctx.paper({ title: 'CHECKPOINTS', lines: ['Tag a FLAG to make', 'it your checkpoint.', '', 'Fall down a pit and', 'you\'ll pop back up', 'at the last flag you', 'touched. No harm', 'done!'] }) },
          bars(0, 0, 5), bars(1, 1, 5), bars(2, 2, 5), bars(3, 2, 6), bars(4, 2, 7), bars(5, 2, 8),
          cpflag('flagB', 'B'),
          cpflag('flagA', 'A'),
          pit('cellpit', 0, 6),
          {
            id: 'key', x: 0, y: 8, sprite: 'pixelkey', visible: (ctx) => !ctx.flag('gotKey'),
            onInteract: async (ctx) => { ctx.set('gotKey'); await ctx.give('levelkey'); },
          },
          wrap('wrapL', 0, 1, 14, 1),
          // ---- the exit (east)
          wrap('wrapR', 14, 1, 0, 1),
          {
            id: 'door', x: 13, y: 0, sprite: (ctx) => (ctx.flag('opened') ? 'door_open' : 'gdoor'),
            onInteract: async (ctx) => { if (!ctx.flag('opened')) await ctx.say('The level exit. It has a big, square, pixel-shaped keyhole.'); },
            onUse: {
              levelkey: async (ctx) => {
                ctx.take('levelkey'); ctx.set('opened'); ctx.sfx('unlock');
                await ctx.say('Clunk-clunk-CLICK. The door swings open.');
                await ctx.win(['LEVEL 2 CLEAR!', 'BUG whispers: "Only one level left. The dev\'s notes just say: FINAL BOSS. UNBEATABLE. Uh-oh."']);
              },
            },
          },
          { id: 'exitnote', x: 12, y: 8, sprite: 'devnote', onInteract: (ctx) => ctx.paper({ title: 'DEV NOTES', lines: ['Exit room done!', '', 'Forgot to add a door', 'into it, though.', '', '...Players can just', 'wrap round. Probably.'] }) },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('ghostGone'),
        hints: ['Talk to the ghost, then read the TODO list on the wall.', 'The Phantom says he stays as long as his SONG keeps playing. He IS the background music.', 'Open the MENU, go to OPTIONS, and turn the MUSIC off.'],
      },
      {
        done: (ctx) => ctx.flag('gotKey'),
        hints: ['The key is in a cell with no door. Read the sign about checkpoints.', 'You can reach through the bars. Tag the flag inside the cell.', 'Now jump down the pit. You\'ll respawn at the last flag you touched: inside the cell!'],
      },
      {
        done: (ctx) => !(ctx.player.x <= 1 && ctx.player.y >= 6),
        hints: ['To get out, do it backwards: reach through the bars to the flag outside the cell...', '...then jump down the pit inside the cell.'],
      },
      {
        done: (ctx) => ctx.flag('wrapped'),
        hints: ['The exit is walled off. Read point 3 of the TODO list.', 'The room\'s left and right edges join up. Look for the arrows on the floor.', 'Walk onto the arrow at the far left of the top row of the cave.'],
      },
      { done: (ctx) => ctx.flag('opened'), hints: ['Use the key on the exit door.'] },
    ],
  });
})();
