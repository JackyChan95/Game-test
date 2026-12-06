// STORY: TICK-TOCK SHOP
// You're minding Grandpa Otto's clock shop while he's away at the Town Clock
// Festival. At closing time the shop's TIME LOCK clicked shut, with you
// inside, and every clock in the place has stopped. Get the shop ticking,
// all the way up to the great clock in the tower.
// Shared sprites for the story live here.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'clockshop',
    title: 'Tick-Tock Shop',
    blurb: "Grandpa's clock shop locked you in, and every clock has stopped!",
  });

  D('wall_shop', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 16, 2, 2);
    for (let x = 2; x < 16; x += 6) for (let y = 4; y < 13; y += 4) { p.px(x, y, 1); p.px(x + 1, y + 1, 1); }
    p.rect(0, 12, 16, 1, 2); p.rect(0, 13, 16, 1, 1); p.rect(0, 14, 16, 2, 3);
  });
  D('wallclock2', 16, 16, (p) => {
    p.circle(8, 7, 6, 3); p.circle(8, 7, 5, 0);
    for (const [x, y] of [[8, 3], [12, 7], [8, 11], [4, 7]]) p.px(x, y, 2);
    p.vline(8, 4, 4, 3); p.line(8, 7, 10, 9, 3);
  });
  D('counter', 16, 16, (p) => { p.box(0, 3, 16, 13, 1, 3); p.hline(1, 4, 14, 0); p.rect(2, 8, 12, 1, 2); });
  D('cuckoo', 16, 16, (p) => {
    p.line(8, 0, 1, 6, 3); p.line(8, 0, 15, 6, 3); p.rect(2, 6, 12, 9, 3); p.rect(3, 6, 10, 8, 1);
    p.circle(8, 10, 3, 0); p.px(8, 9, 3); p.px(9, 10, 3); p.rect(7, 3, 2, 2, 3);
  });
  D('timelock', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(1, 1, 14, 15, 1);
    p.circle(8, 6, 4, 3); p.circle(8, 6, 3, 0); p.vline(8, 3, 3, 3); p.px(9, 6, 3);
    p.rect(11, 10, 2, 3, 3);
  });
})();
