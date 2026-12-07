// THE FRIENDLY GHOST, stage 1: The Attic
// SPOILERS:
// - You wake up as a ghost in a little box room with no door. Walls are no
//   bother to a ghost: just float straight through.
// - The only way down is the loft hatch, but Dad (downstairs) heard bumps and
//   poured a ring of salt round it. Ghosts can't cross salt.
// - An old suit of armour is HOLLOW. Float through the wall into the cupboard
//   and climb inside it. The cupboard is latched from the inside: in the
//   armour you can lift the latch (ghost hands go through it).
// - Salt doesn't stop armour. Clank across the salt and heave the hatch open.
// - The ladder's far too rickety for a suit of armour. Float out INSIDE the
//   salt ring and go down the ladder yourself.
(function () {
  const GH = ER.ghost;

  const map = [
    'wwwwwwwwwwwwww',
    'w..w.....w...w',
    'w..w.....w...w',
    'wwww.....ww.ww',
    'w............w',
    'w...sssss....w',
    'w...s...s....w',
    'w...s...s....w',
    'w...s...s....w',
    'w...sssss....w',
    'wwwwwwwwwwwwww',
  ];

  ER.registerStage({
    story: 'ghost',
    id: 'attic',
    title: 'The Attic',
    short: 'Attic',
    blurb: 'You wake up feeling light, draughty... and a bit see-through.',
    music: 'haunt',
    drawPlayer: GH.drawPlayer,
    start: { room: 'attic', x: 1, y: 2, dir: 'right' },
    intro: [
      'You wake up in the little box room at the top of the house. Something feels different.',
      'You feel light. Draughty. You look down at your hands... you can see the floor through them.',
      'Oh. Right. You\'re a ghost. You have been for about a hundred years, now you think about it.',
      'And there\'s something you never got round to doing. Something important...',
    ],
    tiles: GH.tiles({
      '.': { sprite: 'floor_wood' },
      w: { sprite: 'wall_attic', text: (ctx) => (ctx.flag('vessel') ? 'A wall. Very solid, from in here.' : 'The attic wall. It looks a lot less solid than it used to.') },
    }),
    items: {
      out: GH.outItem,
    },
    rooms: {
      attic: GH.prepare({
        map,
        objects: [
          { id: 'pamphlet', x: 2, y: 1, sprite: 'pamphlet', solid: false, layer: 'floor',
            onInteract: async (ctx) => {
              ctx.set('readRules');
              await ctx.say('A leaflet lies open on the floor. Someone has written on it in very spidery writing: "For the new ghost. Welcome!"');
              await GH.rulesPaper(ctx);
              if (GH.isGhost(ctx)) await ctx.say('You try to pick it up. Your hand goes straight through it.');
            } },
          { id: 'boxwin', x: 1, y: 0, sprite: 'roundwin', solid: false, text: 'A little round window. Outside, the moon is up over the rooftops.' },
          { id: 'boxroom', x: 2, y: 2, sprite: 'box_junk', text: (ctx) => (GH.isGhost(ctx) ? ['A cardboard box of old toys. You put your head inside it. Hmm. Dusty.', 'It\'s hollow, but a box has no arms or legs. You couldn\'t do much with it.'] : 'A box of old toys.') },
          GH.squeak(6, 2, (ctx) => {
            if (ctx.flag('vessel') === 'armour') return ['"Ooh! Very knightly!" Squeak claps his tiny see-through paws.'];
            if (ctx.flag('hatchOpen')) return ['"Off you go, then. Mind the bottom step. Oh, it doesn\'t matter, does it? You can\'t trip any more."'];
            if (!ctx.flag('metSqueak')) {
              ctx.set('metSqueak');
              return ['A little see-through mouse is sitting on a beam. "Oh! A new one! Hello! I\'m Squeak. I\'ve been dead for ages. You get used to it."',
                '"Big day downstairs tomorrow. Little Nell\'s birthday. There\'s going to be CAKE." He sighs. "Not that we can eat it."',
                '"Read the leaflet in the box room, if you haven\'t. Everyone gets one."'];
            }
            return ['"The man downstairs heard bumps up here last week, so he poured salt all round the loft hatch. Rude, I call it."',
              '"Salt is horrid stuff. Doesn\'t bother anything else, of course. Just us."'];
          }),

          // The cupboard, latched from the inside.
          GH.vesselObj({ vid: 'armour', name: 'suit of armour', x: 11, y: 1,
            text: 'An old suit of armour, rusty at the knees.',
            inside: 'You climb inside the armour. CLANK. Your new arms are heavy and stiff... but they can actually hold things!' }),
          { id: 'cupdoor', x: 11, y: 3, sprite: (ctx) => (ctx.flag('cupOpen') ? 'cupboard_open' : 'cupboard'),
            onInteract: async (ctx, o) => {
              if (ctx.flag('cupOpen')) { await ctx.say('The cupboard door hangs open.'); return; }
              const inside = ctx.player.y < 3;
              if (GH.isGhost(ctx)) {
                await ctx.say(inside ? 'The cupboard door is held shut by an old hook-and-eye latch on this side.' : 'The cupboard door is shut tight. It must be latched on the inside.',
                  ...(inside ? ['You try to lift the hook. Your fingers go straight through it.'] : []));
                return;
              }
              if (!inside) { await ctx.say('It\'s latched from the inside. You can\'t get at the latch from out here.'); return; }
              ctx.set('cupOpen'); o.solid = false; o.layer = 'floor'; ctx.sfx('unlock');
              await ctx.say('You lift the hook with one clanky iron finger. The cupboard door creaks open.');
            } },

          // Things that look hollow but aren't, and things that are hollow but useless.
          { id: 'rocking', x: 2, y: 8, sprite: 'rocking', text: (ctx) => (GH.isGhost(ctx) ? ['An old rocking horse. You try to climb inside it...', '...and bonk your head on solid wood. It\'s carved from one big block. Not hollow at all.'] : 'An old rocking horse.') },
          { id: 'junk1', x: 11, y: 6, sprite: 'box_junk', text: (ctx) => (GH.isGhost(ctx) ? 'A box of old curtains. Hollow, but it has no arms or legs. A box can\'t do much.' : 'A box of old curtains.') },
          { id: 'junk2', x: 12, y: 8, sprite: 'crate', text: 'A crate of jam jars. Empty ones.' },

          // The hatch, inside the salt ring.
          { id: 'hatch', x: 6, y: 7, layer: 'floor', sprite: (ctx) => (ctx.flag('hatchOpen') ? 'hatch_open' : 'hatch_shut'),
            onInteract: async (ctx) => {
              if (!ctx.flag('hatchOpen')) {
                if (GH.isGhost(ctx)) { await ctx.say('The loft hatch. It\'s shut. You try to sink through it, but floors are a bother. You just bob there.'); return; }
                ctx.set('hatchOpen'); ctx.sfx('door');
                await ctx.say('You grab the ring and heave. The hatch swings open with a thump. A rickety wooden ladder leads down into the dark.');
                return;
              }
              if (!GH.isGhost(ctx)) {
                ctx.shake(8); ctx.sfx('error');
                await ctx.say('You put one iron boot on the ladder. CRRRACK! It bends like a twig.', 'You pull your foot back just in time. A whole suit of armour would go straight through it.');
                return;
              }
              await ctx.win(['You float down the ladder, light as a feather. You don\'t even need the rungs.', 'Down through the dark, past the landing... towards the smell of baking.']);
            } },
        ],
      }),
    },
    hints: [
      { done: (ctx) => ctx.player.x > 3 || ctx.player.y > 3 || ctx.flag('vessel'), hints: ['There\'s no door out of the box room. But you\'re not exactly solid any more.', 'Read the leaflet on the floor.', 'Ghosts can walk straight through walls. Just walk out.'] },
      { done: (ctx) => ctx.flag('vessel') === 'armour' || ctx.flag('hatchOpen'), hints: ['The way down is the hatch, but there\'s salt all round it.', 'Salt only stops ghosts. Is there anything up here you could get inside?', 'Float through the wall into the cupboard and climb inside the suit of armour.'] },
      { done: (ctx) => ctx.flag('cupOpen') || ctx.flag('hatchOpen'), hints: ['A suit of armour can\'t float through walls. How do you get out of the cupboard?', 'Lift the latch on the cupboard door from the inside.'] },
      { done: (ctx) => ctx.flag('hatchOpen'), hints: ['Salt doesn\'t bother a suit of armour.', 'Clank over the salt and open the hatch.'] },
      { done: () => false, hints: ['That ladder won\'t hold a suit of armour. But it doesn\'t need to hold a ghost.', 'Float out of the armour inside the salt ring, not on it. Then go down the ladder yourself.'] },
    ],
  });
})();
