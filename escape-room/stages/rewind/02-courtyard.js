// PRESS REWIND, stage 2: The Courtyard
// SPOILERS:
// - The footbridge to the station was swept away by an avalanche. The plaque
//   at the edge says the OLD PINE grew on that spot, leaning out over the
//   ravine toward the light, and when it blew down it fell right across.
// - Hans grew the little tree in the pot from one of its cones. REWIND it
//   twice and it's a pine cone again. (In the pot, FAST-FORWARD can't make it
//   any bigger.)
// - A snowman stands on the flower bed where the old pine grew. FAST-FORWARD
//   him (spring: he melts) or REWIND him (he un-builds himself).
// - Put the cone on the bed and FAST-FORWARD it: a seedling, a young tree, a
//   tall tree leaning out over the drop, and then a storm blows it down,
//   right across the ravine. A bridge!
// - The station door is frozen shut, but a little window high up is open a
//   crack. Hans chopped the old ladder up for kindling: REWIND the kindling
//   twice (broken ladder, then whole ladder) and take it.
// - Icicles hang over the window. FAST-FORWARD them (they fall and smash) or
//   REWIND them (back to drips). Then lean the ladder under the window.
(function () {
  const RW = ER.rewind;
  const { gfx } = ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  const lodgeExt = (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 3); p.hline(0, y + 1, 16, 1); }
    p.rect(0, 0, 16, 3, 0); p.px(3, 3, 0); p.px(10, 3, 0); p.px(11, 4, 0);
  };
  D('rw_lodge_lit', 16, 16, (p) => { lodgeExt(p); p.box(3, 5, 10, 9, 'G', 3); p.vline(8, 6, 7, 3); p.hline(4, 9, 8, 3); p.hline(3, 14, 10, 0); });
  D('rw_lodge_door', 16, 16, (p) => { lodgeExt(p); p.box(2, 3, 12, 13, 2, 3); p.rect(4, 5, 8, 4, 'G'); p.px(11, 11, 0); });
  D('rw_bed', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.box(1, 2, 14, 13, 2, 1); p.dither(2, 3, 12, 11, 3, 1);
    p.px(4, 5, 0); p.px(10, 8, 0); p.px(6, 11, 0); p.hline(2, 3, 12, 0);
  });
  D('rw_station_win', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.hline(0, 7, 16, 2); p.hline(0, 15, 16, 2); p.vline(13, 8, 7, 2); p.rect(0, 0, 16, 2, 0);
    p.box(3, 3, 10, 10, 0, 3); p.rect(4, 4, 8, 8, 3); p.vline(8, 4, 8, 0); // dark glass
    p.rect(9, 4, 3, 8, 2); p.vline(12, 4, 8, 0); p.px(10, 6, 1); // the right pane, open a crack
    p.hline(2, 13, 12, 0);
  });
  D('rw_station_door', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 2, 0);
    p.box(2, 2, 12, 14, 2, 3); p.rect(4, 4, 8, 4, 1); p.px(11, 10, 3);
    p.dither(2, 12, 12, 4, 0); p.hline(3, 2, 10, 0); p.px(5, 8, 0); p.px(9, 9, 0); // frost
  });
  D('rw_chasm_edge', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.px(3, 3, 2); p.px(12, 6, 2); p.px(6, 10, 2); p.px(10, 14, 2); });

  const pot = (p) => { p.rect(4, 11, 8, 5, 2); p.hline(3, 10, 10, 3); p.hline(3, 11, 10, 1); p.hline(5, 15, 6, 3); p.vline(4, 11, 5, 3); p.vline(11, 11, 5, 3); };
  D('rw_pot', 16, 16, (p) => { pot(p); p.hline(4, 10, 8, 3); });
  D('rw_pot_cone', 16, 16, (p) => { pot(p); p.rbox(6, 6, 4, 5, 2, 3); p.px(7, 7, 1); p.px(8, 8, 1); p.px(7, 9, 1); });
  D('rw_pot_seedling', 16, 16, (p) => { pot(p); p.vline(8, 6, 4, 2); p.px(7, 6, 2); p.px(9, 6, 2); p.px(6, 7, 2); p.px(10, 7, 2); });
  D('rw_pot_sapling', 16, 16, (p) => {
    pot(p); p.vline(8, 8, 3, 3);
    for (let y = 0; y < 9; y++) { const w = Math.floor((y % 4) * 0.8 + y / 4); p.hline(8 - w, y, w * 2 + 1, 2); }
    p.px(8, 0, 0); p.px(6, 4, 0); p.px(10, 7, 0);
  });
  D('rw_snowman', 16, 16, (p) => {
    p.circle(8, 11, 4, 3); p.circle(8, 11, 3, 0); p.circle(8, 4, 3, 3); p.circle(8, 4, 2, 0);
    p.px(7, 3, 3); p.px(9, 3, 3); p.rect(10, 4, 3, 1, 2); // eyes, carrot
    p.rect(5, 7, 7, 2, 2); p.px(6, 7, 3); p.px(8, 7, 3); p.px(10, 7, 3); p.rect(10, 8, 2, 3, 2); // scarf
    p.px(8, 10, 3); p.px(8, 12, 3);
  });
  D('rw_bed_snow', 16, 16, (p) => { p.rect(2, 4, 12, 10, 0); p.dither(2, 12, 12, 2, 1); p.hline(3, 4, 10, 1); });
  D('rw_bed_melted', 16, 16, (p) => { p.rbox(2, 6, 12, 7, 1, 2); p.rect(4, 8, 4, 1, 2); p.px(8, 8, 3); p.rect(9, 10, 4, 2, 2); p.px(10, 10, 3); p.px(12, 11, 3); });
  D('rw_bed_cone', 16, 16, (p) => { p.rbox(6, 7, 5, 6, 2, 3); p.px(7, 8, 1); p.px(9, 9, 1); p.px(8, 11, 1); });
  D('rw_bed_seedling', 16, 16, (p) => { p.vline(8, 7, 6, 2); p.px(7, 7, 2); p.px(9, 7, 2); p.px(6, 8, 2); p.px(10, 8, 2); p.px(7, 10, 2); p.px(9, 10, 2); });
  const pineRows = (p, top, bottom, cx, lean) => {
    for (let y = top; y <= bottom; y++) {
      const k = y - top, w = Math.min(7, Math.floor((k % 7) * 0.7 + k / 5) + 1);
      const c = Math.round(cx + (bottom - y) * lean);
      p.hline(c - w, y, w * 2 + 1, 2);
      p.px(c - w, y, 3); if (k % 7 === 6) p.hline(c - w, y, w * 2 + 1, 3);
      if (k % 7 === 0) p.px(c, y, 0); else if (k % 7 === 2) p.px(c - w + 1, y, 0);
    }
  };
  D('rw_tree_young', 16, 32, (p) => { p.rect(7, 24, 2, 8, 3); pineRows(p, 3, 25, 8, 0); });
  D('rw_tree_tall', 48, 48, (p) => {
    for (let y = 30; y < 48; y++) { const x = Math.round(7 + (47 - y) * 0.45); p.rect(x - 1, y, 3, 1, 3); }
    pineRows(p, 2, 34, 8, 0.6);
  });
  D('rw_tree_fallen', 80, 16, (p) => {
    p.circle(5, 8, 6, 3); p.circle(5, 8, 4, 2); p.px(3, 6, 3); p.px(7, 10, 3); p.px(2, 11, 1); p.px(9, 4, 1); // roots
    p.rect(9, 5, 55, 6, 2); p.hline(9, 5, 55, 3); p.hline(9, 10, 55, 3); p.hline(11, 6, 50, 1);
    for (let x = 14; x < 62; x += 7) { p.px(x, 8, 3); p.px(x + 3, 7, 3); }
    // the crown, lying on its side: a pine shape pointing across the ravine
    for (let x = 52; x < 80; x++) {
      const k = x - 52, h = Math.max(0, Math.round(7 - k * 0.24 - (k % 7) * 0.35));
      p.vline(x, 8 - h, h * 2 + 1, 2); p.px(x, 8 - h, 3); p.px(x, 8 + h, 3);
      if (k % 7 === 6) p.vline(x, 8 - h, h * 2 + 1, 3);
    }
    p.px(57, 3, 0); p.px(64, 4, 0); p.px(71, 6, 0); p.px(60, 12, 0); p.px(68, 11, 0); p.hline(52, 8, 26, 3);
  });
  D('rw_post', 16, 16, (p) => {
    p.rect(6, 3, 4, 12, 2); p.box(5, 2, 6, 3, 1, 3); p.vline(6, 5, 10, 3); p.hline(5, 15, 6, 3);
    p.line(10, 6, 13, 9, 3); p.line(10, 7, 12, 11, 3); p.px(14, 10, 2); p.px(13, 12, 2); // frayed rope
    p.rect(5, 2, 6, 1, 0);
  });
  D('rw_plaque', 16, 16, (p) => { p.rect(7, 9, 2, 7, 3); p.box(2, 2, 12, 8, 1, 3); p.hline(4, 4, 8, 2); p.hline(4, 6, 6, 2); p.rect(2, 1, 12, 1, 0); });
  D('rw_kindling', 16, 16, (p) => {
    for (const [x0, y0, x1, y1, s] of [[2, 14, 9, 11, 2], [4, 15, 12, 12, 3], [6, 13, 14, 15, 2], [3, 12, 7, 15, 3], [8, 10, 13, 14, 2], [10, 15, 14, 11, 3]]) p.line(x0, y0, x1, y1, s);
    p.px(5, 13, 1); p.px(11, 12, 1); p.px(9, 14, 1); // flecks of green paint
  });
  const ladder = (p, broken) => {
    p.vline(4, 1, 30, 3); p.vline(5, 1, 30, 2); p.vline(10, 1, 30, 3); p.vline(11, 1, 30, 2);
    for (let y = 4; y < 31; y += 5) { if (broken && y === 14) { p.hline(6, y, 1, 3); p.px(7, y + 1, 3); p.px(9, y - 1, 3); continue; } p.hline(6, y, 4, 3); }
  };
  D('rw_ladder', 16, 32, (p) => ladder(p));
  D('rw_ladder_broken', 16, 32, (p) => ladder(p, true));
  D('rw_block', 16, 16, (p) => { p.rbox(3, 7, 10, 8, 2, 3); p.ring(8, 8, 3, 1); p.line(7, 7, 4, 1, 3); p.rect(2, 0, 4, 2, 1); p.hline(2, 0, 4, 3); });
  D('rw_logpile', 16, 16, (p) => { for (const [x, y] of [[4, 12], [8, 12], [12, 12], [6, 8], [10, 8], [8, 4]]) { p.circle(x, y, 2, 3); p.circle(x, y, 1, 1); } });
  D('rw_icicles', 16, 16, (p) => {
    p.rect(0, 0, 16, 2, 0);
    for (const [x, h] of [[2, 6], [4, 10], [6, 5], [8, 12], [10, 7], [12, 11], [14, 5]]) { p.vline(x, 1, h, 1); p.vline(x - 1, 1, Math.floor(h / 2), 0); p.px(x, h, 0); }
  });
  D('rw_drips', 16, 16, (p) => { p.rect(0, 0, 16, 2, 0); p.px(4, 2, 1); p.px(9, 2, 1); p.px(9, 4, 1); p.px(13, 2, 1); });
  D('rw_ice_smashed', 16, 32, (p) => {
    p.rect(0, 0, 16, 2, 0);
    for (const [x, y, w] of [[2, 26, 3], [6, 28, 4], [11, 25, 2], [4, 30, 2], [9, 23, 3], [13, 29, 2]]) { p.hline(x, y, w, 1); p.px(x, y - 1, 0); }
  });
  D('rw_bench', 32, 16, (p) => { p.rect(1, 6, 30, 3, 2); p.hline(1, 6, 30, 3); p.rect(1, 3, 30, 2, 2); p.rect(3, 9, 2, 6, 3); p.rect(27, 9, 2, 6, 3); p.rect(1, 2, 30, 1, 0); p.rect(2, 5, 28, 1, 0); });
  D('rw_noticeboard', 16, 16, (p) => { p.rect(3, 10, 2, 6, 3); p.rect(11, 10, 2, 6, 3); p.box(1, 1, 14, 10, 1, 3); p.box(3, 3, 5, 5, 0, 2); p.box(9, 3, 4, 6, 0, 2); p.rect(1, 0, 14, 1, 0); });
  D('rw_lamppost', 16, 32, (p) => { p.rect(7, 8, 2, 23, 3); p.hline(5, 31, 6, 3); p.box(4, 2, 8, 7, 1, 3); p.rect(6, 4, 4, 3, 2); p.rect(4, 0, 8, 2, 0); });

  // ---------------------------------------------------------------- text
  const PLAQUE = {
    title: 'THE OLD PINE',
    lines: ['grew on this spot', 'for 200 years,', 'leaning out over', 'the ravine, toward', 'the light.', 'When it blew down,', 'it fell right across', 'and made the very', 'first bridge!'],
  };
  const HANS = {
    title: 'NOTE',
    lines: ['Chopped up the old', 'green ladder for', 'kindling. It had a', 'broken rung, and I', 'am NOT climbing', 'that again!', '', 'Must buy a new one.', '          - Hans'],
  };
  const notOnBridge = (ctx) => ctx.player.y === 6 && ctx.player.x >= 12 && ctx.player.x <= 16;
  const facingChasm = (ctx) => { const [fx, fy] = ctx.game.facing(); const r = ctx.game.room.def.map[fy]; return !!r && r[fx] === '~'; };
  const wide = 'The ravine is much wider than the ladder is long. It would just fall in.';

  async function climb(ctx) {
    const ic = ctx.obj('icicles');
    if (RW.is(ic, 'icicles')) { await ctx.say('You start to lean the ladder against the wall... then look up at the huge icicles hanging right over the window.', 'If one of those fell on you while you were climbing... No way.'); return; }
    ctx.take('ladder'); ctx.show('ladderUp'); ctx.sfx('click');
    await ctx.win([
      'You lean the ladder against the wall, right under the little window, and climb up. Wobble... wobble...',
      'The window squeaks open. You squeeze through head first and flop down onto a cold floor. It\'s pitch dark in here.',
    ]);
  }

  const items = {
    remote: RW.remoteItem,
    cone: {
      name: 'Pine cone',
      icon: ['............', '.....kk.....', '....kbbk....', '...kbtbbk...', '...kbbtbk...', '..kbtbbtbk..', '..kbbtbbbk..', '...kbbtbk...', '...kbtbbk...', '....kbbk....', '.....kk.....', '............'],
      desc: 'A pine cone. It came from the little tree in the pot, which grew from a cone off the old pine.',
      rew: 'Nothing changes. Before the little tree in the pot, it was a cone on the old pine. That tree is long gone.',
      ff: 'Nothing changes. Left alone in your bag, a pine cone just stays a pine cone.',
      onUse: async (ctx, target) => {
        if (target) return false;
        const [fx, fy] = ctx.game.facing(), ch = (ctx.game.room.def.map[fy] || '')[fx];
        if (ch === '.') { await ctx.say('Under the snow, the courtyard is all paving stones. Nothing could grow here.'); return; }
        if (ch === '~') { await ctx.say('It would just fall to the bottom of the ravine.'); return; }
        return false;
      },
    },
    ladder: {
      name: 'Ladder',
      icon: ['..k......k..', '..kgk..kgk..', '..kgkkkkgk..', '..kgk..kgk..', '..kgk..kgk..', '..kgkkkkgk..', '..kgk..kgk..', '..kgk..kgk..', '..kgkkkkgk..', '..kgk..kgk..', '..kgk..kgk..', '..k......k..'],
      desc: 'The old green ladder, good as new. Every rung is fine.',
      rew: 'Nothing changes. That\'s as far back as it goes.',
      ff: 'Better not! Last time, what happened next was a rung snapping.',
      onUse: async (ctx, target) => {
        if (!target && facingChasm(ctx)) { await ctx.say(wide); return; }
        return false;
      },
    },
  };

  ER.registerStage({
    story: 'rewind',
    id: 'courtyard',
    title: 'The Courtyard',
    short: 'Courtyard',
    blurb: 'The footbridge to the station is gone.',
    music: 'snowfall',
    start: { room: 'yard', x: 4, y: 2, dir: 'down' },
    onStart: async (ctx) => {
      await ctx.give('remote', { silent: true });
      await ctx.say(
        'Outside, the snow crunches under your boots. The sky is full of stars, and it\'s freezing.',
        'The cable-car station is right there, across the ravine. But the footbridge... isn\'t.',
      );
    },
    tiles: {
      L: { sprite: 'lodge_ext', solid: true, text: 'The lodge. Warm yellow light spills out of the windows.' },
      V: { sprite: 'rw_lodge_lit', solid: true, text: 'A lodge window, glowing warm and yellow. The fire is still going in there. Or not, depending on what you did to it.' },
      P: { sprite: 'pine', solid: true, text: 'Big old pine trees, heavy with snow. The forest goes on for miles.', place: 'That\'s the whole forest. You can\'t point the remote at just one tree in all that.' },
      '.': { sprite: 'snow' },
      D: { sprite: 'snow_drift', solid: true, text: 'Deep snowdrifts, taller than you.', place: 'That\'s just snow. Tons and tons of it.' },
      '~': { sprite: 'chasm', solid: true, text: 'A deep, deep ravine. You can\'t even see the bottom.', place: 'You can\'t point a remote at a big hole.' },
      S: { sprite: 'station_ext', solid: true, text: 'The cable-car station. All dark.' },
      H: { sprite: 'rw_station_win', solid: true },
      E: { sprite: 'rw_station_door', solid: true, text: 'The station door. It\'s frozen solid in its frame. You pull and pull. It won\'t budge.' },
      w: { sprite: 'shed_wall', solid: true, text: 'The woodshed wall.' },
      ',': { sprite: 'shed_floor' },
      b: { sprite: 'rw_bed', solid: true, text: 'A raised flower bed with a little stone wall round it, right at the edge of the ravine.' },
    },
    items,
    combine: RW.combos(items),
    drawOverlay: RW.drawOverlay,
    onStep: async (ctx, x) => {
      if (x >= 16 && !ctx.flag('across')) { ctx.set('across'); await ctx.say('You made it across!'); }
    },
    rooms: {
      yard: {
        map: [
          'LLVLLLLVLLLLL~~~SSSSSSSSSS',
          'LLVLLLLVLLLLL~~~SSSSSSSSSS',
          'P............~~~SSSSSSSSSS',
          'P............~~~SSSSSSSSSS',
          'P............~~~SSSSSSSSSS',
          'P............~~~SSSHSSESSS',
          'P...........b~~~.........P',
          'P............~~~.........P',
          'wwwwww.......~~~.........P',
          'w,,,,w.......~~~.........P',
          'w,,,,,.......~~~.........P',
          'w,,,,w.......~~~.........P',
          'wwwwww.......~~~.........P',
          'DDDDDDDDDDDDD~~~DDDDDDDDDD',
        ],
        objects: [
          { id: 'lodgedoor', x: 4, y: 1, sprite: 'rw_lodge_door', name: 'lodge door', place: true, text: 'The lodge door. Bruno is inside, snoring off his dinner. No going back now.' },
          RW.thing({
            id: 'pot', x: 6, y: 2, name: 'little tree', tape: ['cone', 'seedling', 'sapling'],
            states: {
              sapling: { sprite: 'rw_pot_sapling', text: 'A little pine tree in a pot by the door. The label says: GROWN FROM A CONE OFF THE OLD PINE. - HANS' },
              seedling: { sprite: 'rw_pot_seedling', text: 'A tiny pine seedling in a pot.' },
              cone: { sprite: 'rw_pot_cone' },
              empty: { sprite: 'rw_pot', text: 'An empty flowerpot. The label says: GROWN FROM A CONE OFF THE OLD PINE. - HANS' },
            },
            look: async (ctx, o) => {
              if (!RW.is(o, 'cone')) { await ctx.say(RW.state(o).text); return; }
              await ctx.say('A pine cone, sitting on the soil in the pot. You pick it up.');
              RW.record(o, 'empty');
              await ctx.give('cone');
            },
            on: {
              'sapling>seedling': 'The little tree shrinks... and shrinks... down into a tiny seedling.',
              'seedling>cone': 'The seedling wriggles back down into the soil... and a pine cone pops up out of it.',
              'cone>seedling': 'The cone sprouts a tiny seedling, just like before.',
              'seedling>sapling': 'The seedling grows back into a little pine tree, just like before.',
            },
            noPast: 'Nothing changes. Before it was in this pot, it was a cone on the old pine. And the old pine is long gone.',
            noFuture: (ctx, o) => (RW.is(o, 'empty') ? 'Nothing changes. Left alone, an empty pot just stays empty.' : 'Nothing changes. In a pot this small, it can\'t grow any bigger.'),
          }),
          { id: 'sign', x: 12, y: 10, sprite: 'sign_post', name: 'sign', text: 'A sign: FOOTBRIDGE CLOSED. Swept away by an avalanche. A new bridge will be built in the spring.' },
          {
            id: 'postL', x: 12, y: 9, sprite: 'rw_post', name: 'post', text: 'A wooden post with a frayed rope tied to it. The footbridge used to hang from here.',
            rewText: 'The frayed end of the rope untangles a bit... and that\'s all. The rest of the footbridge is miles down the mountain, under the snow. You\'d have to point the remote at THAT.',
            ffText: 'Nothing changes. Left alone, a post just stands here.',
            onUse: { ladder: async (ctx) => { await ctx.say(wide); } },
          },
          {
            id: 'postR', x: 16, y: 9, sprite: 'rw_post', flip: true, name: 'post', text: 'The other post. The other end of the footbridge used to be tied on here.',
            rewText: 'The frayed end of the rope untangles a bit... and that\'s all. The rest of the footbridge is miles down the mountain, under the snow.',
            ffText: 'Nothing changes. Left alone, a post just stands here.',
          },
          { id: 'plaque', x: 11, y: 5, sprite: 'rw_plaque', name: 'plaque', onInteract: async (ctx) => { await ctx.say('A little plaque on a post, right at the edge of the ravine.'); await ctx.paper(PLAQUE); } },
          RW.thing({
            id: 'snowman', x: 12, y: 6, name: 'snowman', tape: ['snow', 'snowman'],
            states: {
              snowman: { sprite: 'rw_snowman', text: 'A snowman, standing right in the middle of the flower bed at the edge of the ravine. He has a carrot nose and a stripy scarf.' },
              snow: { sprite: 'rw_bed_snow', solid: false, layer: 'floor', text: 'The flower bed, covered in a flat layer of snow.' },
              melted: { sprite: 'rw_bed_melted', solid: false, layer: 'floor', text: 'A puddle on the flower bed, with a carrot and a stripy scarf in it.' },
              gone: { sprite: 'rw_bed_snow', hidden: true },
            },
            future: (ctx, o, s) => (s === 'snowman' ? 'melted' : null),
            on: {
              'snowman>snow': 'The snowman\'s head rolls off... and un-rolls into the snow. So does his body. Soon there\'s just a flat bed of snow, like before anybody built him.',
              'snow>snowman': 'The snow rolls itself up into big balls, and the snowman builds himself again, carrot and all.',
              'snowman>melted': 'Days flash by. Weeks. The sun comes out, and it\'s spring! Drip, drip... the snowman melts away into a puddle. Plop! There goes his nose.',
              'melted>snowman': 'The puddle sloshes up and freezes back into a snowman, carrot and all.',
            },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: 'Nothing changes. It\'s just a puddle.',
            onUse: {
              cone: async (ctx, id, o) => {
                if (RW.is(o, 'snowman')) { await ctx.say('The snowman is standing right in the middle of the flower bed. There\'s no room.'); return; }
                ctx.take('cone'); RW.record(o, 'gone'); ctx.set('planted'); ctx.sfx('click');
                await ctx.say('You put the pine cone down on the flower bed, right where the old pine grew.');
              },
              ladder: async (ctx) => { await ctx.say(wide); },
            },
          }),
          RW.thing({
            id: 'tree', x: 12, y: 6, name: 'pine cone', tape: ['planted'], visible: (ctx) => ctx.flag('planted'),
            states: {
              planted: { sprite: 'rw_bed_cone', solid: false, layer: 'floor', text: 'Your pine cone, lying on the flower bed, right where the old pine grew.' },
              seedling: { sprite: 'rw_bed_seedling', solid: false, layer: 'floor', text: 'A tiny pine seedling, poking up out of the flower bed.' },
              young: { sprite: 'rw_tree_young', oy: -16, text: 'A young pine tree, a bit taller than you.' },
              tall: { sprite: 'rw_tree_tall', oy: -32, text: 'A tall pine tree, leaning right out over the ravine, toward the light. It creaks in the wind.' },
              fallen: { sprite: 'rw_tree_fallen', w: 5, walkable: true, layer: 'floor', text: 'The fallen pine lies right across the ravine. A bridge!' },
            },
            future: (ctx, o, s) => ({ planted: 'seedling', seedling: 'young', young: 'tall', tall: 'fallen' })[s] || null,
            guard: (ctx, o, dir) => (notOnBridge(ctx) ? 'Not while you\'re standing on it!' : null),
            on: {
              'planted>seedling': 'Snow melts, snow falls, snow melts... Spring! The cone\'s seeds sprout, and a tiny green seedling pokes up out of the soil.',
              'seedling>young': 'Summers and winters flash past, faster and faster. The seedling shoots up into a young pine tree, taller than you.',
              'young>tall': 'Years and years whizz by. The tree grows tall... and, right at the edge of the drop, it leans out over the ravine, toward the light.',
              'tall>fallen': async (ctx) => {
                await ctx.say('The wind howls. A huge storm! The tree\'s roots creak and groan...');
                ctx.shake(18); ctx.sfx('push');
                await ctx.say('CRAAACK! It topples over, the way it leaned... and lands right across the ravine with a WHUMP. A bridge!');
              },
              'fallen>tall': 'The fallen tree swings up off the ravine and stands back up, leaning out over the drop.',
              'tall>young': 'The tree shrinks and straightens, smaller and smaller, back into a young pine.',
              'young>seedling': 'The tree shrinks back down into a tiny seedling.',
              'seedling>planted': 'The seedling shrinks back into the soil. Just your pine cone again.',
            },
            noPast: 'Nothing changes. You only just put it there.',
            noFuture: 'Nothing changes. Left alone, it\'ll lie here for years, slowly going mossy. Which is fine by you.',
          }),

          // ---- the woodshed
          { id: 'hansnote', x: 2, y: 8, sprite: 'note_wall', name: 'note', onInteract: async (ctx) => { await ctx.say('A note, pinned to the woodshed wall.'); await ctx.paper(HANS); } },
          RW.thing({
            id: 'wood', x: 1, y: 9, name: 'kindling', tape: ['ladder', 'broken', 'kindling'],
            states: {
              kindling: { sprite: 'rw_kindling', text: 'A pile of kindling for the fire. Some of the sticks have flecks of green paint on them.' },
              broken: { sprite: 'rw_ladder_broken', oy: -16, text: 'An old green ladder, leaning against the wall. One rung is snapped right through. Hans was right: you\'re not climbing that.' },
              ladder: { sprite: 'rw_ladder', oy: -16 },
              gone: { sprite: 'rw_kindling', hidden: true },
            },
            look: async (ctx, o) => {
              if (!RW.is(o, 'ladder')) { await ctx.say(RW.state(o).text); return; }
              await ctx.say('The old green ladder, good as new. Every rung is fine. You pick it up.');
              RW.record(o, 'gone');
              await ctx.give('ladder');
            },
            on: {
              'kindling>broken': 'The sticks shuffle about... hop up... and join together into an old green ladder! But one of the rungs is snapped right through.',
              'broken>ladder': 'The snapped rung mends itself with a click. A whole ladder!',
              'ladder>broken': 'CRACK! One of the rungs snaps, just like before.',
              'broken>kindling': 'CHOP! CHOP! CHOP! The ladder chops itself up into kindling, just like when Hans did it.',
            },
            noPast: 'Nothing changes. It\'s been a ladder for years and years.',
            noFuture: 'Nothing changes. Left alone, it\'ll sit here until Hans burns it.',
          }),
          { id: 'block', x: 3, y: 9, sprite: 'rw_block', name: 'chopping block', text: 'A chopping block, with an axe stuck in it.' },
          { id: 'logs', x: 3, y: 11, sprite: 'rw_logpile', name: 'log pile', text: 'A neat stack of logs for the lodge fire.' },

          // ---- the station side
          RW.thing({
            id: 'icicles', x: 19, y: 5, name: 'icicles', tape: ['drips', 'icicles'],
            states: {
              icicles: { sprite: 'rw_icicles' },
              drips: { sprite: 'rw_drips' },
              fallen: { sprite: 'rw_ice_smashed', layer: 'floor' },
            },
            look: async (ctx, o) => {
              const s = RW.cur(o);
              await ctx.say('A little window, high up in the station wall. It\'s open a crack!' + (s === 'icicles' ? ' But huge, sharp icicles hang from the gutter, right over it.' : s === 'drips' ? ' Little drips of meltwater hang on the gutter above it.' : ' The icicles lie smashed to bits on the snow.'),
                'It\'s much too high to reach.');
            },
            future: (ctx, o, s) => (s === 'icicles' ? 'fallen' : null),
            on: {
              'icicles>fallen': async (ctx) => { await ctx.say('The icicles grow longer... and heavier...'); ctx.shake(10); ctx.sfx('error'); await ctx.say('CRACK! They drop like daggers and smash on the snow, right in front of your toes!'); },
              'icicles>drips': 'The icicles shrink back up, smaller and smaller, into little drips of meltwater on the gutter.',
              'drips>icicles': 'Drip... drip... The drips freeze, and grow back into huge, sharp icicles.',
              'fallen>icicles': 'The bits of ice leap up off the snow and stick themselves back onto the gutter. Huge, sharp icicles again.',
            },
            noPast: 'Nothing changes. Before that, it was snow on the roof.',
            noFuture: 'Nothing changes. They\'re smashed to bits.',
            onUse: { ladder: climb },
          }),
          { id: 'ladderUp', x: 19, y: 5, sprite: 'rw_ladder', oy: 0, hidden: true, name: 'ladder', text: 'The ladder.' },
          { id: 'notice', x: 24, y: 6, sprite: 'rw_noticeboard', name: 'noticeboard', text: 'SNOWCAP CABLE CAR. Last car down: 4:55 PM. Christmas Day: first car up at 8:00 AM. MERRY CHRISTMAS!' },
          { id: 'lamp', x: 21, y: 8, oy: -16, sprite: 'rw_lamppost', name: 'lamp post', text: 'A lamp post. The bulb is off. Everything over here is switched off for Christmas.' },
          { id: 'bench', x: 18, y: 11, w: 2, sprite: 'rw_bench', name: 'bench', text: 'A bench, buried in snow. Nobody will be sitting on that until the spring.' },
        ],
      },
    },
    hints: [
      { done: (ctx) => ctx.has('cone') || ctx.flag('planted'), hints: [
        'The footbridge is gone. Read the plaque at the edge of the ravine. What made the very first bridge?',
        'A new tree, right where the old pine grew, would lean out over the ravine too. The little tree by the lodge door grew from one of its cones.',
        'REWIND the little tree in the pot until it\'s a pine cone. Then pick it up.'] },
      { done: (ctx) => !RW.is(ctx.obj('snowman'), 'snowman'), hints: [
        'Somebody built a snowman right on the flower bed where the old pine grew.',
        'What happens to a snowman if you leave it alone for long enough? What was it before somebody built it?',
        'FAST-FORWARD the snowman (or REWIND him).'] },
      { done: (ctx) => ctx.flag('planted'), hints: ['Put the pine cone down on the flower bed, where the old pine grew.'] },
      { done: (ctx) => RW.is(ctx.obj('tree'), 'fallen'), hints: [
        'A pine cone needs time to grow. Lots and lots of time.',
        'FAST-FORWARD the pine cone. Then keep going!'] },
      { done: (ctx) => ctx.has('ladder') || !ctx.obj('ladderUp').hidden, hints: [
        'The station door is frozen shut. The little window is open a crack, but it\'s far too high.',
        'Read Hans\'s note in the woodshed. What was that pile of kindling before?',
        'REWIND the kindling in the woodshed until it\'s a whole ladder, then take it.'] },
      { done: (ctx) => !RW.is(ctx.obj('icicles'), 'icicles'), hints: [
        'Those icicles over the window look dangerous to climb under.',
        'Get rid of the icicles: FAST-FORWARD them until they fall, or REWIND them back to drips.'] },
      { done: () => false, hints: ['Use the ladder on the little window in the station wall.'] },
    ],
  });
})();
