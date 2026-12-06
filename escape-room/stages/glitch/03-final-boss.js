// GLITCH QUEST 3 - THE FINAL BOSS (mirrors and counter overflow)
// - The arena gate opens when BOTH pressure plates are pressed: one on your
//   side of a magic mirror, one on your reflection's side. Your reflection
//   copies every step, but mirrored left-right, and it gets stuck on rocks
//   you don't. Use the rocks and walls to knock it out of step.
// - MEGABYTE the dragon has 996 HP and heals every scratch, and your wooden
//   sword does exactly 1 damage. Unbeatable... except the HP counter only has
//   THREE digits (the dev's note). Feed the dragon the MEGA POTION (+5 HP):
//   996 → 997, 998, 999, 000, 001. It rolls over like an odometer. One poke
//   finishes it.
(function () {
  const { gfx, font } = window.ER;
  const D = gfx.define;
  const G = ER.glitch;

  // Left zone x0..4, right zone x5..9, both y5..9. The mirror is a thin pane
  // between them, so the whole room fits on one screen (10 tiles wide).
  const ROCKS_L = [[4, 5], [0, 7], [4, 7], [1, 9]];
  const ROCKS_R = [[8, 5], [7, 6], [6, 6], [8, 8]];
  const PLATE_A = [2, 6], PLATE_B = [5, 9];
  const SHADOW0 = [7, 9];
  const MAX = 996;
  const pad = (n) => String(n).padStart(3, '0');
  const flipDir = { left: 'right', right: 'left', up: 'up', down: 'down' };

  // ---------------------------------------------------------------- sprites
  D('rock', 16, 16, (p) => { p.rbox(1, 4, 14, 12, 1, 3); p.rbox(3, 2, 9, 6, 1, 3); p.rect(4, 3, 7, 6, 1); p.hline(4, 6, 4, 0); p.px(10, 11, 2); });
  D('plate_up', 16, 16, (p) => { p.rbox(1, 2, 14, 13, 1, 3); p.rect(3, 4, 10, 8, 0); p.hline(3, 11, 10, 2); });
  D('plate_down', 16, 16, (p) => { p.rbox(1, 2, 14, 13, 2, 3); p.rect(3, 5, 10, 8, 1); });
  D('bossgate', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); for (let x = 2; x < 15; x += 4) p.rect(x, 0, 2, 16, 1); p.rect(0, 6, 16, 3, 3); p.rect(6, 6, 4, 3, 'G'); });
  D('chest', 16, 16, (p) => { p.box(1, 4, 14, 11, 1, 3); p.rect(1, 8, 14, 1, 3); p.rect(7, 7, 2, 3, 'G'); p.hline(2, 5, 12, 0); });
  D('chest_open', 16, 16, (p) => { p.box(1, 7, 14, 8, 1, 3); p.box(1, 2, 14, 5, 2, 3); p.rect(2, 8, 12, 2, 3); });
  D('mirrorplaque', 16, 16, (p) => { p.box(2, 2, 12, 11, 0, 3); p.rect(4, 4, 8, 7, 1); p.line(5, 9, 9, 5, 0); p.line(7, 10, 11, 6, 0); });
  const dragon = (f) => (p) => {
    // A big chunky pixel dragon, 48x32.
    p.rect(10, 12, 28, 16, 3); p.rect(11, 13, 26, 14, 1); for (let x = 13; x < 36; x += 4) p.rect(x, 20, 2, 6, 2);
    p.rect(17, 2, 14, 12, 3); p.rect(18, 3, 12, 10, 1);
    p.rect(20, 6, 3, 3, f ? 3 : 0); p.rect(26, 6, 3, 3, f ? 3 : 0); p.px(21, 7, 3); p.px(27, 7, 3);
    p.rect(21, 11, 7, 2, 3); for (let x = 21; x < 28; x += 2) p.px(x, 10, 0);
    p.line(18, 2, 15, 0, 3); p.line(30, 2, 33, 0, 3);
    p.line(10, 14, 1, 6 + f * 2, 3); p.line(1, 6 + f * 2, 4, 18, 3); p.line(4, 18, 10, 20, 3);
    p.line(38, 14, 47, 6 + f * 2, 3); p.line(47, 6 + f * 2, 44, 18, 3); p.line(44, 18, 38, 20, 3);
    p.rect(12, 28, 6, 4, 3); p.rect(30, 28, 6, 4, 3);
  };
  D('dragon_0', 48, 32, dragon(0)); D('dragon_1', 48, 32, dragon(1));

  // ---------------------------------------------------------------- the reflection
  // It copies each step you take, flipped left-right. Rocks and the edges of
  // its side stop it, even when you keep walking.
  const inRight = (x, y) => x >= 5 && x <= 9 && y >= 5 && y <= 9;
  function stepShadow(ctx, dx, dy) {
    const o = ctx.obj('shadow'), nx = o.x - dx, ny = o.y + dy;
    o.dir = flipDir[ctx.player.dir];
    if (!inRight(nx, ny) || ROCKS_R.some(([x, y]) => x === nx && y === ny)) return;
    const ddx = nx - o.x, ddy = ny - o.y;
    o.x = nx; o.y = ny; o.mx = -ddx * 16; o.my = -ddy * 16; o.walkT = (o.walkT || 0) + 1;
    const sp = 16 / 7;
    ctx.game.tweens.push(() => {
      o.mx = o.mx > 0 ? Math.max(0, o.mx - sp) : Math.min(0, o.mx + sp);
      o.my = o.my > 0 ? Math.max(0, o.my - sp) : Math.min(0, o.my + sp);
      return !o.mx && !o.my;
    });
  }
  function drawShadow(g, sx, sy, ctx, o) {
    let dir = o.dir || 'up', flip = false;
    if (dir === 'right') { dir = 'left'; flip = true; }
    const walking = o.mx || o.my;
    const frame = walking ? Math.floor(ctx.frame / 6) % 2 : 0;
    gfx.blit(g, `player_${dir}_${frame}`, sx, sy - 2, flip, 'dark');
  }

  async function hpRoll(ctx, to, ms) {
    ctx.set('hp', to);
    ctx.tone(300 + (to % 1000) * 0.3, 0.08, { type: 'square', vol: 0.05 });
    await ctx.wait(ms || 300);
  }

  ER.registerStage({
    story: 'glitch',
    id: 'finalboss',
    title: 'The Final Boss',
    short: 'Final Boss',
    blurb: 'Your sword does 1 damage. The dragon has 996 HP.',
    music: 'boss',
    start: { room: 'arena', x: 2, y: 9, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.say('FINAL LEVEL. Fanfare blares. Somewhere above, something enormous ROARS.', 'Next to you is a huge, gleaming mirror, and there you are in it, a darker copy of you.', 'A treasure box sits at your feet. Inside: a sword! ...A small, wooden sword.');
      await ctx.give('sword');
    },
    tiles: { W: { sprite: 'wall_glitch', solid: true }, '.': { sprite: 'floor_pixel' }, r: { sprite: 'floor_pixel', solid: true, text: 'That side is behind the mirror. Only your reflection can go there.' } },
    // The mirror: a pane of glass on the line between the two halves.
    drawOverlay: (g, ctx, cx, cy) => {
      const P = gfx.painter(g), x = 5 * 16 - 2 - cx, y = 5 * 16 - cy, h = 5 * 16;
      P.rect(x, y - 2, 4, h + 2, 1); P.vline(x, y - 2, h + 2, 3); P.vline(x + 3, y - 2, h + 2, 3);
      for (let k = 6; k < h; k += 14) { P.px(x + 1, y + k, 0); P.px(x + 2, y + k + 1, 0); P.px(x + 1, y + k + 2, 0); }
    },

    items: {
      sword: {
        name: 'Wooden sword', desc: 'A wooden sword. The label on the handle says: DAMAGE 1.',
        icon: ['..........kk','.........kwk','........kwk.','.......kwk..','......kwk...','.....kwk....','..k.kwk.....','..kkwk......','...kk.......','..kkkk......','.kk..k......','kk..........'],
        onUse: async (ctx) => { await ctx.say('You swing the sword. Swish! Very heroic.'); },
      },
      potion: {
        name: 'Mega potion', desc: 'MEGA POTION: heals +5 HP to whoever drinks it.',
        icon: ['....kkkk....','....kwwk....','.....kk.....','....kppk....','...kppppk...','..kppwpppk..','..kpwppppk..','..kppppppk..','..kppppppk..','...kppppk...','....kkkk....','............'],
        onUse: async (ctx) => { await ctx.say('You\'re already at full health. Better save it for somebody who needs it.'); },
      },
    },

    // Watch for steps (not on onStep, which would make walking stutter).
    // p.x/p.y change the moment a step lands, even while you keep walking, so
    // comparing every frame catches each step exactly once.
    onFrame: (ctx) => {
      const p = ctx.player, last = ctx.game.lastPos;
      if (!last) { ctx.game.lastPos = [p.x, p.y]; return; }
      const dx = p.x - last[0], dy = p.y - last[1];
      if (dx || dy) {
        ctx.game.lastPos = [p.x, p.y];
        if (Math.abs(dx) + Math.abs(dy) === 1) stepShadow(ctx, dx, dy);
      }
      const s = ctx.obj('shadow');
      if (!ctx.flag('gateOpen') && !ctx.game.busy && p.x === PLATE_A[0] && p.y === PLATE_A[1] && s.x === PLATE_B[0] && s.y === PLATE_B[1] && !s.mx && !s.my) {
        ctx.set('gateOpen');
        ctx.game.run(async () => {
          ctx.sfx('switch'); await ctx.wait(200); ctx.sfx('switch');
          ctx.sfx('door'); ctx.shake(14);
          await ctx.say('CLICK... CLICK! Both plates go down at once, and the arena gate grinds open!', 'In the mirror, your reflection gives you a thumbs up. You didn\'t.');
        });
      }
    },

    rooms: {
      arena: {
        map: [
          'WWWWWWWWWW',
          '..........',
          '..........',
          '..........',
          'WW.WWWWWWW',
          '.....rrrrr',
          '.....rrrrr',
          '.....rrrrr',
          '.....rrrrr',
          '.....rrrrr',
        ],
        objects: [
          // ---- the mirror puzzle
          ...ROCKS_L.map(([x, y], i) => ({ id: 'rl' + i, x, y, sprite: 'rock', text: 'A big grey rock.' })),
          ...ROCKS_R.map(([x, y], i) => ({ id: 'rr' + i, x, y, sprite: 'rock', text: 'A rock on the mirror side. There\'s no rock like it on yours.' })),
          { id: 'plateA', x: PLATE_A[0], y: PLATE_A[1], layer: 'floor', solid: false, sprite: (ctx) => (ctx.flag('gateOpen') || (ctx.player.x === PLATE_A[0] && ctx.player.y === PLATE_A[1]) ? 'plate_down' : 'plate_up') },
          { id: 'plateB', x: PLATE_B[0], y: PLATE_B[1], layer: 'floor', solid: false, sprite: (ctx) => { const s = ctx.obj('shadow'); return ctx.flag('gateOpen') || (s.x === PLATE_B[0] && s.y === PLATE_B[1]) ? 'plate_down' : 'plate_up'; } },
          { id: 'shadow', x: SHADOW0[0], y: SHADOW0[1], draw: drawShadow, dir: 'up', text: 'Your reflection. It does everything you do, but flipped.' },
          { id: 'gate', x: 2, y: 4, sprite: 'bossgate', visible: (ctx) => !ctx.flag('gateOpen'), text: 'The arena gate. A sign says: TWO PLATES, TWO HEROES. One plate on your side of the mirror... and one on the other side.' },
          {
            id: 'plaque', x: 3, y: 4, sprite: 'mirrorplaque',
            onInteract: async (ctx) => { ctx.set('readPlaque'); await ctx.paper({ title: 'MIRROR OF COPYING', lines: ['Your reflection', 'copies every step', 'you take...', '', '...but it IS a', 'mirror, so left and', 'right are swapped.', 'And mirror rocks', 'are not your rocks!'] }); },
          },
          G.bug(0, 4, (ctx) => {
            if (!ctx.flag('gateOpen')) return ['"Your reflection is stuck on its side of the mirror. But it copies you!"', '"If something blocks it and not you, it falls out of step. You can use that!"'];
            if (!ctx.flag('triedSword')) return '"The boss is up there. Go on, give it a whack! ...I\'ll wait here. On this wall. Far away."';
            if (!ctx.has('potion') && !ctx.flag('gulped')) return '"996 hits, and it heals every one. We need a different idea. Did you check that box in the corner?"';
            if (!ctx.flag('gulped')) return '"Read the dev\'s note up there. Look at the dragon\'s HP. Count the digits."';
            return '"HP 001! Quick, before the dev notices!"';
          }, { layer: 'top' }),
          // ---- the arena
          {
            id: 'chest', x: 0, y: 1, sprite: (ctx) => (ctx.flag('gotPotion') ? 'chest_open' : 'chest'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotPotion')) return ctx.say('An empty treasure box.');
              ctx.set('gotPotion'); await ctx.say('You open the treasure box...'); await ctx.give('potion');
            },
          },
          G.note('hpnote', 9, 2, 'DEV NOTES', ['The HP counter only', 'has 3 DIGITS, so the', 'biggest HP is 999.', '', 'Nothing will EVER go', 'over 999. Right?', '', '...Right??']),
          {
            id: 'exit', x: 5, y: 0, sprite: 'door_open', visible: (ctx) => ctx.flag('beaten'),
            onInteract: async (ctx) => {
              await ctx.win(['You step through the door... and tumble out of the cartridge onto the attic floor!', 'The old TV flickers on by itself: THE END.', 'Underneath, in tiny letters: "Thanks for playing PIXEL KNIGHT. And thanks for finding all my bugs. -The Dev"']);
            },
          },
          {
            id: 'dragon', x: 4, y: 1, w: 3, h: 2, visible: (ctx) => !ctx.flag('beaten'),
            draw: (g, sx, sy, ctx) => {
              const hurt = ctx.flag('hurtT') && ctx.frame < ctx.flag('hurtT');
              if (!hurt || ctx.frame % 4 < 2) gfx.blit(g, 'dragon_' + (Math.floor(ctx.frame / 40) % 2), sx, sy);
              const P = gfx.painter(g, 'light'), hp = ctx.flag('hp') == null ? MAX : ctx.flag('hp');
              P.box(sx + 4, sy - 14, 40, 11, 0, 3);
              font.draw(g, 'HP' + pad(hp), sx + 9, sy - 12, gfx.ui(3));
            },
            onInteract: async (ctx) => {
              ctx.set('metBoss');
              await ctx.say('"RAAAWR! I am MEGABYTE, the FINAL BOSS!"', `"I have ${pad(ctx.flag('hp') == null ? MAX : ctx.flag('hp'))} HP, and I heal every scratch! Nobody has EVER beaten me!"`);
            },
            onUse: {
              sword: async (ctx) => {
                ctx.set('triedSword');
                const hp = ctx.flag('hp') == null ? MAX : ctx.flag('hp');
                ctx.sfx('push'); ctx.set('hurtT', ctx.frame + 30);
                await hpRoll(ctx, hp - 1, 400);
                if (hp - 1 <= 0) {
                  ctx.set('beaten'); ctx.shake(40); ctx.flash(); ctx.music(null);
                  await ctx.say('"HP... ZERO?! IMPOSSIBLE! I was... UNBEATABLE..."', 'MEGABYTE flickers, breaks into a cloud of pixels... and is gone. Behind it is a door!');
                  return;
                }
                await ctx.say('Bonk! 1 damage.');
                await hpRoll(ctx, hp, 200);
                await ctx.say(`The dragon licks its scratch and it heals right up. HP ${pad(hp)}. "HA! Is that all, tiny hero?"`);
              },
              potion: async (ctx) => {
                ctx.take('potion'); ctx.set('gulped');
                await ctx.say('You hold out the Mega Potion. "A GIFT? For ME? How kind!" GULP! (+5 HP)');
                for (const v of [997, 998, 999, 0, 1]) await hpRoll(ctx, v, 450);
                ctx.shake(20);
                await ctx.say('The counter goes 999... then rolls round to 000... 001!', 'There\'s no room for a fourth digit! It rolled over, like a car\'s mileage counter.', '"Wait... HP 001?! I feel... FRAGILE!"');
              },
            },
          },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('gateOpen'),
        hints: ['Read the plaque by the mirror. You need to be on your plate while your reflection is on its plate.', 'Your reflection moves the opposite way left-right. When it walks into a rock or an edge, it stays put, but you don\'t.', 'Walk your reflection into rocks and walls to knock it out of step with you, until you are both on your plates.'],
      },
      { done: (ctx) => ctx.flag('triedSword'), hints: ['The boss is through the gate. Try your sword on it.'] },
      { done: (ctx) => ctx.flag('gotPotion'), hints: ['You can\'t out-hit its healing. Look in the treasure box in the corner.'] },
      {
        done: (ctx) => ctx.flag('gulped'),
        hints: ['Read the dev\'s note in the arena. How many digits does the HP counter have?', 'What happens when a 3-digit counter goes past 999? Think of a car\'s mileage counter.', 'Give the boss the potion! 996 + 5 HP rolls round to 001.'],
      },
      { done: (ctx) => ctx.flag('beaten'), hints: ['HP 001. One poke with your sword!'] },
      { done: () => false, hints: ['Walk through the door behind where the dragon was.'] },
    ],
  });
})();
