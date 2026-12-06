// GLITCH QUEST 1 - THE SAVE POINT (saving and loading)
// - The exit gate needs TWO power gems. There is only one, in a vault.
// - The floor in front of the vault is full of invisible trapdoors. The dev's
//   note admits it, and points out that TAP-TO-WALK plans routes for you,
//   and the route planner knows where every trap is. Tap the vault and your
//   feet find the safe path. (Each trap you fall through shows a crack.)
// - Taking the gem slams the vault bars shut. The cracked crystal inside can
//   still LOAD: you pop back to the last save and the world resets. The gem
//   is back on its pedestal and the bars are open...
// - ...but loading never touches your BAG. You still have the gem. Take the
//   gem again and load again, and you have two.
(function () {
  const { gfx, ui } = window.ER;
  const D = gfx.define;
  const G = ER.glitch;

  // Trapdoors on the corridor x0..4, y4..6. Safe path: (0,6) (0,5) (1,5) (2,5) (2,4).
  const TRAPS = [[0, 4], [1, 4], [3, 4], [3, 5], [1, 6], [2, 6], [3, 6]];
  const START = { x: 8, y: 9, dir: 'up' };

  // ---------------------------------------------------------------- sprites
  const crystal = (p, bob, cracked) => {
    p.box(3, 11, 10, 5, 1, 3); p.hline(4, 12, 8, 0);
    const y = bob;
    p.line(8, y, 13, y + 5, 3); p.line(13, y + 5, 8, y + 10, 3); p.line(8, y + 10, 3, y + 5, 3); p.line(3, y + 5, 8, y, 3);
    for (let k = 1; k < 5; k++) p.hline(8 - k + 1, y + k, 2 * k - 1, k < 3 ? 'G' : 1);
    for (let k = 1; k < 5; k++) p.hline(8 - (5 - k) + 1, y + 5 + k - 1, 2 * (5 - k) - 1, 2);
    if (cracked) { p.line(6, y + 2, 9, y + 6, 3); p.line(9, y + 6, 7, y + 9, 3); }
  };
  D('crystal_0', 16, 16, (p) => crystal(p, 0, false));
  D('crystal_1', 16, 16, (p) => crystal(p, 1, false));
  D('crystalx_0', 16, 16, (p) => crystal(p, 0, true));
  D('crystalx_1', 16, 16, (p) => crystal(p, 1, true));
  D('pedestal', 16, 16, (p) => { p.box(3, 8, 10, 8, 1, 3); p.hline(2, 8, 12, 3); p.hline(4, 10, 8, 0); });
  D('gem', 16, 16, (p) => {
    p.line(8, 1, 12, 5, 3); p.line(12, 5, 8, 9, 3); p.line(8, 9, 4, 5, 3); p.line(4, 5, 8, 1, 3);
    p.rect(7, 3, 2, 5, 'G'); p.rect(6, 4, 4, 3, 'G'); p.px(7, 3, 0);
  });
  D('vaultbars', 16, 16, (p) => { p.rect(0, 0, 16, 2, 3); for (let x = 1; x < 16; x += 3) p.rect(x, 0, 2, 16, 3); p.rect(0, 7, 16, 2, 3); });
  D('vaultopen', 16, 16, (p) => { p.rect(0, 0, 16, 2, 3); p.rect(0, 0, 2, 16, 3); p.rect(14, 0, 2, 16, 3); p.dither(2, 2, 12, 2, 2); });
  D('crack', 16, 16, (p) => { p.line(3, 4, 7, 8, 3); p.line(7, 8, 12, 6, 3); p.line(7, 8, 8, 13, 3); p.line(2, 11, 5, 12, 2); });
  D('torch', 16, 16, (p) => { p.rect(7, 8, 2, 6, 3); p.rect(5, 7, 6, 2, 3); p.circle(8, 4, 3, 'G'); p.px(8, 1, 1); });
  const gate = (n) => (p) => {
    p.rect(0, 0, 32, 16, 3); p.rect(2, 2, 28, 14, 2);
    for (let x = 4; x < 29; x += 4) p.vline(x, 2, 14, 3);
    for (const [i, cx] of [[0, 9], [1, 23]]) {
      p.circle(cx, 6, 4, 3); p.circle(cx, 6, 3, i < n ? 'G' : 0);
      if (i < n) p.px(cx - 1, 5, 0);
    }
  };
  D('gate2_0', 32, 16, gate(0)); D('gate2_1', 32, 16, gate(1)); D('gate2_2', 32, 16, gate(2));
  D('gate2_open', 32, 16, (p) => { p.rect(0, 0, 32, 2, 3); p.rect(0, 0, 2, 16, 3); p.rect(30, 0, 2, 16, 3); p.dither(2, 2, 28, 3, 2); });

  // ---------------------------------------------------------------- saving
  // The save file is NOT a flag: flags are the world. Loading only restores
  // the world (two flags) and where you stood. The bag is left alone.
  const WORLD = ['gemGone', 'vaultShut'];
  function snapshot(ctx) {
    const p = ctx.player, w = {};
    WORLD.forEach((k) => { w[k] = !!ctx.flag(k); });
    return { x: p.x, y: p.y, dir: p.dir, world: w };
  }
  async function load(ctx) {
    const s = ctx.game.saveFile || { x: START.x, y: START.y, dir: START.dir, world: {} };
    ctx.sfx('select');
    await ctx.fadeOut(16);
    WORLD.forEach((k) => ctx.set(k, !!s.world[k]));
    Object.assign(ctx.player, { x: s.x, y: s.y, dir: s.dir, moving: false, wasMoving: false });
    await ctx.fadeIn(16);
    ctx.toast('GAME LOADED');
    ctx.set('loads', (ctx.flag('loads') || 0) + 1);
    if (ctx.has('gem') || ctx.has('gems')) {
      if (!ctx.flag('loadedWithGem')) { ctx.set('loadedWithGem'); await ctx.say('Everything is back exactly how it was when you saved...', '...isn\'t it?'); }
    }
  }

  const trapObjs = TRAPS.map(([x, y], i) => ({
    id: 'trap' + i, x, y, layer: 'floor', solid: false,
    draw: (g, sx, sy, ctx) => { if ((ctx.game.known || {})[i]) gfx.blit(g, 'crack', sx, sy); },
    onEnter: async (ctx) => {
      ctx.game.known = ctx.game.known || {}; ctx.game.known[i] = true;
      ctx.shake(10);
      await G.fall(ctx, 2, 7, 'up');
      ctx.set('fell', (ctx.flag('fell') || 0) + 1);
      if (ctx.flag('fell') === 1) await ctx.say('CREAK... WHOOSH! A trapdoor! You slide down a chute and pop out at the start of the corridor.', 'The floor looked perfectly normal. Now there\'s a crack where you fell.');
    },
  }));

  ER.registerStage({
    story: 'glitch',
    id: 'savepoint',
    title: 'The Save Point',
    short: 'Save Point',
    blurb: 'The gate needs two gems. There is only one.',
    music: 'room',
    start: { room: 'hall', ...START },
    intro: [
      'In the attic you found a dusty game cartridge: PIXEL KNIGHT. It wouldn\'t start, so you blew on it, hard...',
      'WHOOSH! Now you\'re INSIDE the game. Everything is blocky, the air hums, and a little bug is waving at you.',
    ],
    tiles: { W: { sprite: 'wall_glitch', solid: true }, '.': { sprite: 'floor_pixel' } },

    items: {
      gem: {
        name: 'Power gem', desc: 'A glowing power gem. It hums like a game console.',
        icon: ['.....kk.....','....kGGk....','...kGwGGk...','..kGwGGGGk..','.kGGGGGGGGk.','kGGGGGGGGGGk','.kGGGGGGGGk.','..kGGGGGGk..','...kGGGGk...','....kGGk....','.....kk.....','............'],
      },
      gems: {
        name: '2 Power gems', desc: 'TWO power gems! Exactly the same, down to the last pixel.',
        icon: ['...kk.......','..kGGk......','.kGwGGk..kk.','kGGGGGGkkGGk','.kGGGGkkGwGk','..kGGkkGGGGk','...kk.kGGGGk','......kGGGk.','.......kGk..','........k...','............','............'],
      },
    },

    rooms: {
      hall: {
        map: [
          'WWWWWWWWWWWW',
          'W...W.......',
          'W...W.......',
          'WW.WW.......',
          '.....W......',
          '.....W......',
          '.....W......',
          '............',
          '............',
          '............',
          '............',
        ],
        objects: [
          ...trapObjs,
          { id: 'torch1', x: 6, y: 0, frames: ['torch'], text: 'A torch. Its flame is three pixels and never flickers.' },
          { id: 'torch2', x: 11, y: 0, frames: ['torch'], text: 'A torch. Its flame is three pixels and never flickers.' },
          // ---- the vault
          {
            id: 'pedestal', x: 2, y: 1,
            draw: (g, sx, sy, ctx) => { gfx.blit(g, 'pedestal', sx, sy); if (!ctx.flag('gemGone')) gfx.blit(g, 'gem', sx, sy - 6 + (Math.floor(ctx.frame / 30) % 2)); },
            onInteract: async (ctx) => {
              if (ctx.flag('gemGone')) return ctx.say('An empty pedestal.');
              ctx.set('gemGone');
              if (ctx.has('gem')) { ctx.swap('gem', 'gems'); ctx.sfx('item'); await ctx.say(`${ctx.name} got ANOTHER power gem! That makes two.`); }
              else if (ctx.has('gems')) { await ctx.say('You already have two gems. That\'s all the gate needs.'); ctx.set('gemGone', false); return; }
              else await ctx.give('gem');
              ctx.set('vaultShut'); ctx.sfx('door'); ctx.shake(16);
              if (!ctx.flag('trapped')) { ctx.set('trapped'); await ctx.say('SLAM! Iron bars crash down over the vault door. It was a TRAP!'); }
              else await ctx.say('SLAM! The bars crash down again. You\'re trapped... again.');
            },
          },
          {
            id: 'crackedcrystal', x: 3, y: 1, frames: ['crystalx_0', 'crystalx_1'], frameTime: 40,
            onInteract: async (ctx) => {
              if (!ctx.flag('readCracked')) { ctx.set('readCracked'); await ctx.say('A SAVE CRYSTAL, but this one is cracked right down the middle.', 'It can\'t SAVE any more. It can still LOAD, though: back to the last time you saved.'); }
              const i = await ctx.ask('The cracked crystal glows.', ['LOAD', 'LEAVE']);
              if (i === 0) await load(ctx);
            },
          },
          { id: 'scratches', x: 1, y: 1, sprite: 'wallnote', text: ['Scratched into the wall:', '"Day 3. Still trapped. The bars never open. I should have SAVED somewhere better... -Hero #41"'] },
          { id: 'vaultopen', x: 2, y: 3, layer: 'floor', solid: false, sprite: 'vaultopen', visible: (ctx) => !ctx.flag('vaultShut') },
          { id: 'vaultbars', x: 2, y: 3, sprite: 'vaultbars', visible: (ctx) => ctx.flag('vaultShut'), text: 'Solid iron bars. They won\'t budge, not even a pixel.' },
          // ---- the hall
          G.note('trapnote', 5, 7, 'DEV NOTES', ['TODO: trapdoors are', 'invisible! Nobody', 'will find the path.', '', 'Funny, I never fall', 'in when I test it.', 'Then again, I never', 'steer. I just point', 'where I want to go.']),
          {
            id: 'crystal', x: 7, y: 4, frames: ['crystal_0', 'crystal_1'], frameTime: 40,
            onInteract: async (ctx) => {
              if (!ctx.flag('readCrystal')) {
                ctx.set('readCrystal');
                await ctx.say('A SAVE CRYSTAL! It speaks in a calm, beepy voice:', '"SAVE: I remember the world exactly as it is, and where you stand."', '"LOAD: I put the world back exactly how it was, and you where you stood. I autosaved when you arrived."');
              }
              const i = await ctx.ask('The save crystal glows.', ['SAVE', 'LOAD', 'LEAVE']);
              if (i === 0) { ctx.game.saveFile = snapshot(ctx); ctx.sfx('solve'); ctx.toast('GAME SAVED'); ctx.set('saved'); }
              else if (i === 1) await load(ctx);
            },
          },
          {
            id: 'gate', x: 8, y: 0, w: 2,
            sprite: (ctx) => (ctx.flag('open') ? 'gate2_open' : 'gate2_' + (ctx.flag('sockets') || 0)),
            onInteract: async (ctx) => {
              if (ctx.flag('open')) return;
              ctx.set('readGate');
              const n = ctx.flag('sockets') || 0;
              await ctx.say(n ? 'One socket glows. The other is still empty.' : 'The exit gate. It has two round, empty sockets, each the size of a POWER GEM.');
            },
            onUse: {
              gem: async (ctx) => { ctx.take('gem'); await fill(ctx, 1); },
              gems: async (ctx) => { if ((ctx.flag('sockets') || 0) === 1) { ctx.swap('gems', 'gem'); await fill(ctx, 1); } else { ctx.take('gems'); await fill(ctx, 2); } },
            },
          },
          G.bug(10, 7, (ctx) => {
            if (!ctx.flag('metBug')) { ctx.set('metBug'); return ['"Hi! I\'m BUG. The developer never squashed me, hee hee!"', '"This game was never finished, so it\'s full of glitches. Real-life rules won\'t get you out of here."', '"GAME rules will. Think like a player!"']; }
            if (ctx.has('gems') || (ctx.flag('sockets') || 0) >= 2) return '"Two gems! The dev only ever made one. You glitched the game!"';
            if (ctx.flag('loadedWithGem')) return '"Loading put everything back how it was. The gem, the bars, you... Everything? Hmm."';
            if (ctx.flag('trapped')) return '"Trapped in the vault? Hmm. Is there anything in there with you?"';
            if (ctx.flag('fell')) return '"WE can\'t see the trapdoors. But the game must know where they are. It put them there."';
            return '"The gate wants two gems. I\'ve only ever seen one... in the vault, top left."';
          }),
          { id: 'rock1', x: 0, y: 10, sprite: 'crate', text: 'A crate labelled UNUSED ASSETS.' },
          { id: 'rock2', x: 11, y: 10, sprite: 'crate', text: 'A crate labelled SOUND EFFECTS (BOING).' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readGate'), hints: ['Look at the gate at the top of the room.'] },
      {
        done: (ctx) => ctx.flag('trapped'),
        hints: ['There\'s a power gem in the vault, top left. The floor before it is full of hidden trapdoors.', 'Read the developer\'s note next to the trap floor.', 'Don\'t steer yourself: TAP the gem\'s pedestal. The auto-walk knows where the traps are, and walks round them.'],
      },
      { done: (ctx) => ctx.flag('loads'), hints: ['You\'re locked in the vault. What else is in there with you?', 'The cracked crystal can\'t save, but it can still LOAD.'] },
      {
        done: (ctx) => ctx.has('gems') || (ctx.flag('sockets') || 0) >= 2 || ((ctx.flag('sockets') || 0) === 1 && ctx.has('gem')),
        hints: ['After loading, look at the pedestal. Then look in your bag.', 'Loading puts the WORLD back how it was, but it never touches your BAG.', 'Go take the gem again (it\'s back!), then LOAD again. Two gems!'],
      },
      { done: (ctx) => ctx.flag('open'), hints: ['Use the gems on the gate.'] },
    ],
  });

  async function fill(ctx, k) {
    const n = Math.min(2, (ctx.flag('sockets') || 0) + k);
    ctx.set('sockets', n); ctx.sfx('click');
    if (n < 2) return ctx.say('The gem clicks into a socket and glows. One more to go.');
    ctx.set('open'); ctx.sfx('unlock');
    await ctx.say('Both sockets blaze with light. The gate grinds open!');
    await ctx.win(['Bzzzt. A message flickers in the air:', '"LEVEL 1 CLEAR! ...ERROR: GEM COUNT = 2. EXPECTED 1."', 'BUG giggles. "The dev is going to be SO confused."']);
  }
})();
