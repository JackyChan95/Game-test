// STORY: GLITCH QUEST
// You blew on a dusty old game cartridge (PIXEL KNIGHT) and got sucked inside.
// The game was never finished. Real-life logic won't help much in here: every
// puzzle is solved with the rules of VIDEO GAMES. Saves, checkpoints, the
// music, screen edges, mirrors and counters with too few digits.
// Shared sprites, the BUG guide and a few helpers live here.
(function () {
  const { gfx, audio } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'glitch',
    title: 'Glitch Quest',
    blurb: 'You blew on an old game cartridge and got sucked inside!',
  });

  // ---------------------------------------------------------------- tiles
  D('wall_glitch', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 14; y += 4) { p.hline(0, y, 16, 3); for (let x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) p.vline(x, y, 4, 3); }
    p.px(5, 2, 1); p.px(13, 6, 1); p.px(2, 10, 1);
    p.rect(0, 13, 16, 3, 3);
  });
  D('floor_pixel', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.hline(0, 15, 16, 1); p.vline(15, 0, 16, 1);
    p.px(4, 4, 1); p.px(11, 9, 1);
  });
  D('glass', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.dither(0, 0, 16, 16, 0);
    p.vline(0, 0, 16, 3); p.vline(15, 0, 16, 3);
    p.line(4, 12, 9, 3, 0); p.line(7, 14, 12, 5, 0);
  });

  // ---------------------------------------------------------------- shared props
  D('devnote', 16, 16, (p) => {
    p.rect(7, 10, 2, 6, 3);
    p.box(2, 1, 12, 10, 0, 3); p.hline(4, 3, 8, 2); p.hline(4, 5, 6, 2); p.hline(4, 7, 7, 2);
    p.rect(11, 1, 3, 3, 1);
  });
  D('wallnote', 16, 16, (p) => { p.box(3, 3, 10, 9, 0, 3); p.hline(5, 5, 6, 2); p.hline(5, 7, 4, 2); p.hline(5, 9, 5, 2); p.px(8, 2, 3); });
  // BUG, the developer's leftover debug sprite. A little beetle.
  const bug = (p, f) => {
    p.circle(8, 9, 5, 3); p.circle(8, 9, 4, 1); p.vline(8, 5, 9, 3);
    p.circle(8, 4, 2, 3); p.px(7, 3, 0); p.px(9, 3, 0);
    p.line(6, 2, 4, f ? 0 : 1, 3); p.line(10, 2, 12, f ? 0 : 1, 3);
    for (const y of [7, 10, 13]) { p.px(2 + f, y, 3); p.px(13 - f, y, 3); }
    p.px(6, 8, 0); p.px(10, 11, 0);
  };
  D('bug_0', 16, 16, (p) => bug(p, 0));
  D('bug_1', 16, 16, (p) => bug(p, 1));
  D('pit', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rbox(1, 1, 14, 14, 3, 2); p.rect(3, 3, 10, 10, 3);
    p.dither(2, 2, 12, 2, 2);
  });
  D('wrapmark', 16, 16, (p) => {
    p.dither(0, 0, 16, 16, 1);
    p.line(3, 8, 7, 4, 3); p.line(3, 8, 7, 12, 3); p.hline(3, 8, 10, 3);
    p.line(12, 4, 13, 5, 3); p.line(12, 12, 13, 11, 3);
  });
  D('gdoor', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(2, 2, 12, 14, 1); p.rect(3, 3, 10, 13, 2);
    p.rect(6, 7, 4, 4, 3); p.rect(7, 10, 2, 3, 3);
  });

  // Animated glitch sparkle shown when the game "corrupts".
  D('glitchy', 16, 16, (p) => { for (let i = 0; i < 10; i++) p.rect((i * 7) % 15, (i * 5) % 15, 2, 1, i % 2 ? 3 : 1); });

  // ---------------------------------------------------------------- music
  // The Phantom of the Soundtrack's song: spooky, in a minor key.
  audio.tracks.phantom = {
    bpm: 76,
    voices: [
      { type: 'square', vol: 0.03, notes: `
        A4:1 C5:1 E5:1 D#5:1 | E5:1 C5:1 A4:2 | G4:1 B4:1 D5:1 C#5:1 | D5:1 B4:1 G4:2
        F4:1 A4:1 C5:1 B4:1 | C5:1 A4:1 F4:1 E4:1 | D#4:1 F#4:1 A4:1 C5:1 | B4:4` },
      { type: 'triangle', vol: 0.09, notes: `A2:4 | A2:4 | G2:4 | G2:4 | F2:4 | F2:4 | B1:4 | E2:4` },
    ],
  };
  audio.tracks.boss = {
    bpm: 132,
    voices: [
      { type: 'square', vol: 0.028, notes: `
        E5:0.5 E5:0.5 R:0.5 E5:0.5 G5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 D5:0.5 R:0.5 D5:0.5 F5:0.5 D5:0.5 C5:0.5 B4:0.5
        C5:0.5 C5:0.5 R:0.5 C5:0.5 E5:0.5 C5:0.5 B4:0.5 A4:0.5 | B4:1 G#4:1 B4:1 E5:1` },
      { type: 'triangle', vol: 0.09, notes: `A2:0.5 A3:0.5 A2:0.5 A3:0.5 A2:0.5 A3:0.5 A2:0.5 A3:0.5 | G2:0.5 G3:0.5 G2:0.5 G3:0.5 G2:0.5 G3:0.5 G2:0.5 G3:0.5 | F2:0.5 F3:0.5 F2:0.5 F3:0.5 F2:0.5 F3:0.5 F2:0.5 F3:0.5 | E2:0.5 E3:0.5 E2:0.5 E3:0.5 E2:0.5 E3:0.5 E2:0.5 E3:0.5` },
    ],
  };

  // ---------------------------------------------------------------- helpers
  const G = (ER.glitch = {});
  // BUG lives in every room. `lines(ctx)` returns what he says right now.
  G.bug = (x, y, lines, extra) => Object.assign({
    id: 'bug', x, y, frames: ['bug_0', 'bug_1'], frameTime: 20,
    onInteract: async (ctx) => { ctx.sfx('beep'); await ctx.say(...[].concat(lines(ctx))); },
  }, extra || {});
  // Drop through the floor: shrink, fall, fade, and pop up somewhere else.
  G.fall = async (ctx, x, y, dir) => {
    const game = ctx.game, p = game.player;
    game.path = game.pathAction = game.queuedTap = null;
    ctx.tone(700, 0.7, { type: 'square', slide: 90, vol: 0.05 });
    await ctx.wait(250); p.hidden = true;
    await ctx.fadeOut(14);
    Object.assign(p, { x, y, moving: false, wasMoving: false, dir: dir || 'down' });
    p.hidden = false;
    await ctx.fadeIn(14);
    ctx.sfx('blip');
  };
  // An instant hop (no fade), used for screen-wrap edges.
  G.hop = (ctx, x, y) => {
    const game = ctx.game, p = game.player;
    game.path = game.pathAction = game.queuedTap = null;
    Object.assign(p, { x, y, moving: false, prog: 0 });
    ctx.flash(); ctx.sfx('switch');
  };
  // A little paper with a dev's TODO notes on it.
  G.note = (id, x, y, title, lines, extra) => Object.assign({
    id, x, y, sprite: 'devnote',
    onInteract: async (ctx) => { await ctx.paper({ title, lines }); ctx.set('read_' + id); },
  }, extra || {});
})();
