// Shared sprites: the player, floors, walls and common furniture.
// Stages can define their own with ER.gfx.define / ER.gfx.art.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define, A = gfx.art;

  // ---- Player (16x16, four facings, two frames) ----
  const HAT = [
    '....33333333....',
    '...3111111113...',
    '..311111111113..',
    '..311111111113..',
    '..333333333333..',
  ];
  const DOWN = HAT.concat([
    '..300000000003..',
    '..300300003003..',
    '..300300003003..',
    '...3000000003...',
    '....33333333....',
    '...3222112223...',
    '..322221122223..',
    '..302221122203..',
    '...3333333333...',
  ]);
  const UP = HAT.concat([
    '..322222222223..',
    '..322222222223..',
    '..322222222223..',
    '...3222222223...',
    '....33333333....',
    '...3222222223...',
    '..322222222223..',
    '..302222222203..',
    '...3333333333...',
  ]);
  const SIDE = [
    '.....33333333...',
    '....3111111113..',
    '...31111111113..',
    '...31111111113..',
    '.3333333333333..',
    '..300000022223..',
    '..303000022223..',
    '..303000022223..',
    '..300000002223..',
    '...3333333333...',
    '....32222223....',
    '....32222223....',
    '....30222223....',
    '....33333333....',
  ];
  const LEGS = ['...3113..3113...', '...3333..3333...'];
  const STEP = ['...3113...333...', '...3333.........'];
  A('player_down_0', DOWN.concat(LEGS));
  A('player_down_1', DOWN.concat(STEP));
  A('player_up_0', UP.concat(LEGS));
  A('player_up_1', UP.concat(STEP));
  A('player_left_0', SIDE.concat(['.....3113.......', '....33333.......']));
  A('player_left_1', SIDE.concat(['...3113.3113....', '..3333..3333....']));

  D('missing', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(0, 0, 8, 8, 1); p.rect(8, 8, 8, 8, 1); });
  D('shadow', 16, 16, (p) => { p.dither(3, 13, 10, 2, 2); });

  // ---- Floors ----
  D('floor_wood', 16, 16, (p) => {
    // Long planks: one butt joint per tile so boards read as long runs.
    p.rect(0, 0, 16, 16, 0);
    p.hline(0, 7, 16, 1); p.hline(0, 15, 16, 1);
    p.vline(10, 8, 7, 1);
    p.hline(2, 3, 3, 1); p.px(12, 2, 1); p.hline(4, 11, 2, 1); p.px(14, 12, 1);
  });
  D('floor_tile', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    p.hline(0, 15, 16, 1); p.vline(15, 0, 16, 1);
    p.px(2, 2, 1); p.px(3, 2, 1); p.px(2, 3, 1);
  });
  D('floor_check', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 8, 8, 1); p.rect(8, 8, 8, 8, 1);
  });
  D('floor_carpet', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    for (let y = 1; y < 16; y += 4) for (let x = (y >> 2) % 2 ? 3 : 1; x < 16; x += 4) p.px(x, y, 1);
  });
  D('floor_grass', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    const t = [[2, 3], [9, 2], [13, 9], [5, 11], [11, 13]];
    for (const [x, y] of t) { p.px(x, y, 1); p.px(x + 1, y - 1, 1); p.px(x + 2, y, 1); }
  });

  // ---- Walls ----
  D('wall', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    p.rect(0, 0, 16, 2, 2);
    for (let x = 1; x < 16; x += 4) p.vline(x, 2, 11, 1);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('wall_plain', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 16, 2, 2);
    p.dither(0, 2, 16, 11, 1);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('wall_lab', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.rect(0, 0, 16, 2, 2);
    p.hline(0, 7, 16, 1); p.vline(7, 2, 5, 1); p.vline(15, 8, 5, 1);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('void', 16, 16, (p) => p.rect(0, 0, 16, 16, 3));

  // ---- Common furniture ----
  D('door', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3);
    p.rect(2, 1, 12, 15, 1);
    p.rect(3, 2, 10, 5, 0); p.rect(3, 8, 10, 7, 0);
    p.rect(4, 3, 8, 3, 1); p.rect(4, 9, 8, 5, 1);
    p.rect(11, 8, 2, 2, 3);
  });
  D('door_open', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(2, 1, 3, 15, 1); p.rect(5, 1, 9, 15, 3);
    p.dither(5, 10, 9, 6, 2);
  });
  D('bookshelf', 16, 32, (p) => {
    p.rect(0, 0, 16, 32, 3); p.rect(1, 1, 14, 30, 2);
    const shades = [0, 1, 0, 0, 1, 0, 1];
    for (let s = 0; s < 3; s++) {
      const sy = 2 + s * 8;
      p.rect(1, sy + 7, 14, 1, 3);
      for (let i = 0; i < 6; i++) {
        const top = (i * 7 + s * 3) % 3;
        p.rect(2 + i * 2, sy + top, 2, 7 - top, shades[(i + s * 2) % 7]);
        p.vline(2 + i * 2 + 1, sy + top, 7 - top, shades[(i + s * 2) % 7] + 1);
      }
    }
    p.rect(1, 26, 14, 5, 1); p.rect(7, 27, 2, 3, 3);
  });
  D('plant', 16, 16, (p) => {
    p.circle(8, 6, 6, 3); p.circle(8, 6, 5, 1);
    p.circle(5, 5, 2, 0); p.px(10, 3, 0); p.px(11, 4, 0); p.px(8, 8, 2); p.px(6, 9, 2); p.px(11, 8, 2);
    p.box(4, 10, 8, 6, 2, 3); p.hline(5, 11, 6, 1);
  });
  D('table', 16, 16, (p) => {
    p.box(0, 2, 16, 10, 1, 3); p.hline(1, 3, 14, 0);
    p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3);
  });
  D('crate', 16, 16, (p) => {
    p.box(0, 1, 16, 15, 1, 3);
    p.rect(1, 2, 14, 2, 0);
    p.line(2, 4, 13, 14, 2); p.line(13, 4, 2, 14, 2);
    p.rect(1, 4, 14, 1, 3); p.rect(1, 14, 14, 1, 2);
  });
  D('sparkle', 16, 16, (p) => {
    p.vline(8, 3, 9, 'G'); p.hline(4, 7, 9, 'G'); p.px(6, 5, 'G'); p.px(10, 9, 'G'); p.px(10, 5, 'G'); p.px(6, 9, 'G');
  });
  D('window', 16, 16, (p) => {
    p.rect(0, 1, 16, 12, 3); p.rect(2, 3, 12, 8, 0); p.dither(2, 3, 12, 8, 1);
    p.vline(7, 3, 8, 3); p.hline(2, 6, 12, 3); p.rect(1, 12, 14, 2, 2);
  });
  D('picture', 16, 16, (p) => {
    p.box(2, 2, 12, 10, 0, 3); p.rect(4, 4, 8, 6, 1); p.circle(10, 6, 1, 0); p.line(4, 9, 7, 6, 2); p.line(7, 6, 11, 9, 2);
  });
  D('lamp', 16, 16, (p) => {
    p.rect(4, 1, 8, 1, 3); p.rect(3, 2, 10, 5, 3); p.rect(4, 2, 8, 4, 0);
    p.rect(7, 7, 2, 6, 3); p.rect(4, 13, 8, 3, 3); p.rect(5, 14, 6, 1, 2);
  });
  D('sofa', 32, 16, (p) => {
    p.rbox(0, 0, 32, 16, 1, 3); p.rect(3, 3, 26, 6, 2); p.rect(4, 4, 11, 5, 1); p.rect(17, 4, 11, 5, 1);
    p.rect(1, 9, 30, 1, 3); p.rect(3, 14, 2, 2, 3); p.rect(27, 14, 2, 2, 3);
  });
  // Title art
  D('padlock_big', 24, 28, (p) => {
    p.rect(5, 0, 14, 3, 3); p.rect(3, 2, 4, 12, 3); p.rect(17, 2, 4, 12, 3); p.rect(5, 2, 1, 10, 2); p.rect(19, 2, 1, 10, 2);
    p.rbox(0, 11, 24, 17, 1, 3); p.hline(2, 13, 20, 0); p.rect(10, 17, 4, 4, 3); p.rect(11, 20, 2, 5, 3);
  });
  D('key_big', 24, 12, (p) => {
    p.ring(5, 5, 5, 3); p.ring(5, 5, 4, 1); p.ring(5, 5, 3, 3); p.rect(10, 4, 13, 3, 3); p.hline(11, 5, 11, 1);
    p.rect(17, 7, 2, 4, 3); p.rect(21, 7, 2, 3, 3);
  });
  D('switch', 16, 16, (p) => { p.box(5, 3, 6, 9, 0, 3); p.rect(7, 5, 2, 3, 3); });
  D('switch_off', 16, 16, (p) => { p.box(5, 3, 6, 9, 0, 3); p.rect(7, 7, 2, 3, 3); });
})();
