// STORY: THE DREAM HOTEL
// Every night you dream of the same strange hotel. Tonight you realise you're
// dreaming, and you want OUT. Each room is a deeper layer of the dream, with
// lots of puzzles that feed into each other. Some use real-life logic, and
// some use the rules of dreams (which are real things lucid dreamers use):
// - Text changes every time you reread it. The true parts stay the same most
//   of the time.
// - Light switches never work.
// - Clocks show a different time every time you look.
// - When you know you're dreaming, you can imagine things into being.
// Woolly, a very sleepy sheep, wanders the dream giving advice.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'dream',
    title: 'The Dream Hotel',
    blurb: 'You keep dreaming of the same hotel. Find a way to wake up!',
  });

  // ---------------------------------------------------------------- tiles
  D('wall_hotel', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 2, 2);
    for (let x = 1; x < 16; x += 5) { p.vline(x, 3, 8, 0); }
    p.rect(0, 11, 16, 1, 3); p.rect(0, 12, 16, 2, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('floor_hotel', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1);
    p.px(3, 3, 2); p.px(4, 4, 2); p.px(5, 3, 2); p.px(4, 2, 2);
    p.px(11, 11, 2); p.px(12, 12, 2); p.px(13, 11, 2); p.px(12, 10, 2);
    p.px(11, 3, 0); p.px(4, 11, 0);
  });
  D('floor_marble2', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 8, 8, 1); p.rect(8, 8, 8, 8, 1); p.dither(0, 0, 8, 8, 0, 1); p.dither(8, 8, 8, 8, 0, 1); });
  D('floor_cloud', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    p.circle(4, 5, 2, 1); p.circle(12, 11, 2, 1); p.px(10, 3, 1); p.px(3, 12, 1);
  });
  D('sky', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.px(4, 5, 0); p.px(12, 11, 1); p.px(9, 2, 1); });

  // ---------------------------------------------------------------- props
  // Woolly the sleepy sheep (the guide), and the dream sheep.
  const sheep = (p, f, sleepy) => {
    // Woolly bumps with a dark outline, so sheep show up on white clouds too.
    const bumps = [[4, 5], [8, 4], [11, 5], [3, 9], [7, 12], [12, 11]];
    p.rbox(2, 4, 12, 9, 3, 3);
    for (const [x, y] of bumps) p.circle(x, y, 3, 3);
    p.rect(3, 5, 10, 7, 0);
    for (const [x, y] of bumps) p.circle(x, y, 2, 0);
    p.dither(4, 7, 6, 3, 1);
    p.rbox(9, 6, 6, 6, 2, 3);
    if (sleepy) { p.hline(10, 8, 2, 3); p.hline(13, 8, 1, 3); } else { p.px(11, 8, 3); p.px(13, 8, 3); }
    p.rect(4, 13, 2, 3 - f, 3); p.rect(10, 13, 2, 2 + f, 3);
  };
  D('woolly_0', 16, 16, (p) => sheep(p, 0, true));
  D('woolly_1', 16, 16, (p) => { sheep(p, 1, true); p.text('z', 13, -1, 3); });
  D('sheep_0', 16, 16, (p) => sheep(p, 0, false));
  D('sheep_1', 16, 16, (p) => sheep(p, 1, false));
  D('hoteldoor', 16, 16, (p) => {
    p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 2); p.rect(3, 2, 10, 13, 1);
    p.rect(11, 8, 2, 2, 0); p.rect(5, 3, 6, 3, 0);
  });
  D('sconce', 16, 16, (p) => { p.rect(7, 6, 2, 5, 3); p.rect(4, 2, 8, 5, 3); p.rect(5, 3, 6, 3, 'G'); });
  D('sconce_off', 16, 16, (p) => { p.rect(7, 6, 2, 5, 3); p.rect(4, 2, 8, 5, 3); p.rect(5, 3, 6, 3, 1); });
  D('frame_land', 16, 16, (p) => { p.box(1, 2, 14, 11, 0, 3); p.rect(2, 3, 12, 9, 1); p.circle(10, 6, 2, 0); p.line(2, 11, 6, 6, 3); p.line(6, 6, 9, 9, 3); p.line(9, 9, 13, 5, 3); });
  D('frame_land_flip', 16, 16, (p) => { p.box(1, 2, 14, 11, 0, 3); p.rect(2, 3, 12, 9, 1); p.circle(10, 9, 2, 0); p.line(2, 4, 6, 9, 3); p.line(6, 9, 9, 6, 3); p.line(9, 6, 13, 10, 3); });
  D('bigplant', 16, 16, (p) => { p.rect(5, 11, 6, 5, 3); p.rect(6, 12, 4, 3, 2); for (const [a, b] of [[8, 2], [3, 5], [13, 5], [5, 8], [11, 8]]) p.line(8, 11, a, b, 3); p.circle(8, 4, 2, 2); p.circle(4, 7, 2, 2); p.circle(12, 7, 2, 2); });

  // ---------------------------------------------------------------- helpers
  const DH = (ER.dream = {});
  // Woolly. `lines(ctx)` returns what he mumbles right now.
  DH.woolly = (x, y, lines, extra) => Object.assign({
    id: 'woolly', x, y, frames: ['woolly_0', 'woolly_1'], frameTime: 50,
    onInteract: async (ctx) => { ctx.sfx('blip'); await ctx.say(...[].concat(lines(ctx))); },
  }, extra || {});
  // Dream text: each read shows the next version. The truth is whatever
  // most versions agree on.
  DH.unstable = (key, title, versions) => async (ctx) => {
    const n = ctx.flag(key) || 0;
    ctx.set(key, n + 1);
    const v = versions[n % versions.length];
    await ctx.paper({ title: typeof title === 'function' ? title(n) : title, lines: typeof v === 'function' ? v(ctx) : v });
  };
  // A dream clock: never the same time twice.
  DH.randomTime = () => `${1 + Math.floor(Math.random() * 12)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
  // A tiny 3x5 digit font, for door number plates.
  const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001010010', '111101111101111', '111101111001111'];
  DH.tiny = (g, x, y, str, shade) => {
    const P = gfx.painter(g);
    [...String(str)].forEach((ch, i) => { const d = DIG[+ch]; if (!d) return; for (let k = 0; k < 15; k++) if (d[k] === '1') P.px(x + i * 4 + (k % 3), y + Math.floor(k / 3), shade); });
  };
  // A rectangle of solid "look but don't touch" tiles drawn by draw().
  DH.many = (sprite, n) => (g, sx, sy) => { for (let i = 0; i < n; i++) gfx.blit(g, sprite, sx + i * 16, sy); };
})();
