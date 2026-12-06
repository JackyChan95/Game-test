// STORY: GULL ROCK LIGHT
// You arrive as the new apprentice on Gull Rock just as a storm rolls in.
// Keeper Ada has rowed out to help a fishing boat and left you notes. Get
// into the lighthouse, light the lamp, and guide her home.
// Shared sprites for the story live here.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'gullrock',
    title: 'Gull Rock Light',
    blurb: 'Your first night as a lighthouse apprentice, and a storm is coming!',
  });

  D('floor_sand', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    for (const [x, y] of [[2, 3], [9, 1], [13, 6], [5, 9], [11, 12], [1, 13], [7, 14], [14, 10]]) p.px(x, y, 1);
    p.px(4, 5, 1); p.px(5, 5, 1); p.px(12, 3, 1); p.px(8, 11, 1); p.px(9, 11, 1);
  });
  D('wall_stone', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 2, 2);
    for (let y = 2; y < 13; y += 4) { p.hline(0, y + 3, 16, 2); for (let x = (y % 8 === 2 ? 0 : 4); x < 16; x += 8) p.vline(x, y, 4, 2); }
    p.dither(0, 2, 16, 11, 0, 1);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('stormwin', 32, 16, (p) => {
    p.rect(1, 1, 30, 13, 3); p.rect(3, 2, 26, 10, 2);
    p.dither(3, 2, 26, 10, 3);
    p.line(8, 2, 6, 6, 0); p.line(6, 6, 9, 7, 0); p.line(9, 7, 7, 11, 0);
    for (let x = 14; x < 28; x += 3) p.line(x, 3, x - 2, 10, 1);
    p.vline(15, 2, 10, 3); p.vline(16, 2, 10, 3); p.hline(3, 7, 26, 3);
    p.rect(0, 12, 32, 3, 1); p.hline(0, 14, 32, 3);
  });
  D('logdesk', 32, 16, (p) => {
    p.box(0, 3, 32, 8, 1, 3); p.hline(1, 4, 30, 0);
    p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3);
    p.box(10, 0, 12, 7, 0, 3); p.vline(16, 1, 5, 2); p.hline(12, 2, 3, 2); p.hline(18, 2, 3, 2); p.hline(12, 4, 3, 2);
  });
})();
