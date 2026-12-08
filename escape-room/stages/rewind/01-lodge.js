// PRESS REWIND, stage 1: The Lodge
// SPOILERS:
// - The wobbly bookcase fell across the games-room door. REWIND it and it
//   stands back up. (FAST-FORWARD it and it falls again, just like before.)
// - Bruno the St Bernard is asleep against the front door, which opens
//   inwards. Noise doesn't wake him (the desk bell, the cuckoo clock), and the
//   remote never works on animals. But he never misses his dinner: his
//   automatic feeder in the kitchen is set for six. FAST-FORWARD the feeder
//   and he trots off to the kitchen to eat.
// - Mrs. Berg changed the door code today and left Hans a note: learn it, then
//   burn it. The burnt scrap is in the fireplace. REWIND it and it turns back
//   into the note... and burns all over again, because the fire is still lit.
//   Put the fire out first: REWIND it (back to unlit logs), FAST-FORWARD it
//   (it burns itself out), or pour water on it. The kitchen tap only drips:
//   stand the bucket under it and FAST-FORWARD the bucket. Then REWIND the
//   scrap and take the note.
// - Type 4719 on the keypad. With Bruno gone, the door opens.
(function () {
  const RW = ER.rewind;
  const { gfx } = ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  // Games room.
  const tvCase = (p) => { p.box(1, 1, 14, 11, 2, 3); p.rect(2, 12, 12, 4, 3); p.rect(3, 13, 10, 2, 1); p.px(12, 10, 0); p.px(13, 10, 1); };
  D('rw_tv_off', 16, 16, (p) => { tvCase(p); p.rect(3, 3, 9, 7, 3); p.px(4, 4, 2); p.px(5, 4, 2); p.px(4, 5, 2); });
  D('rw_tv_on', 16, 16, (p) => {
    tvCase(p); p.rect(3, 3, 9, 7, 0);
    p.rect(4, 5, 5, 2, 1); p.rect(5, 4, 3, 1, 1); // a cloud
    p.px(5, 8, 2); p.px(8, 8, 2); p.px(10, 6, 2); p.px(10, 4, 2); // snowflakes
  });
  D('rw_tv_on2', 16, 16, (p) => {
    tvCase(p); p.rect(3, 3, 9, 7, 0);
    p.rect(4, 5, 5, 2, 1); p.rect(5, 4, 3, 1, 1);
    p.px(6, 9, 2); p.px(9, 7, 2); p.px(10, 8, 2); p.px(11, 5, 2);
  });
  D('rw_sofa', 32, 16, (p) => {
    p.rbox(0, 4, 32, 11, 2, 3); p.rbox(2, 1, 28, 7, 1, 3);
    p.rect(3, 8, 12, 5, 1); p.rect(17, 8, 12, 5, 1); p.vline(16, 8, 5, 2);
    p.rect(1, 14, 2, 2, 3); p.rect(29, 14, 2, 2, 3);
  });
  D('rw_pool', 32, 16, (p) => {
    p.rbox(0, 1, 32, 13, 3, 3); p.rect(2, 3, 28, 9, 2);
    for (const [x, y] of [[2, 3], [29, 3], [2, 11], [29, 11], [15, 3], [16, 11]]) p.px(x, y, 3);
    p.circle(9, 7, 1, 0); p.circle(21, 6, 1, 1); p.px(24, 9, 0);
    p.rect(2, 14, 2, 2, 3); p.rect(28, 14, 2, 2, 3);
  });
  D('rw_board_wiped', 16, 16, (p) => {
    p.box(1, 2, 14, 10, 0, 3); p.dither(3, 4, 7, 1, 1); p.dither(3, 6, 9, 1, 1, 1); p.dither(3, 8, 6, 1, 1);
    p.hline(2, 12, 12, 3); p.rect(10, 11, 3, 1, 2);
  });
  D('rw_board_written', 16, 16, (p) => {
    p.box(1, 2, 14, 10, 0, 3); p.hline(3, 4, 6, 3); p.hline(3, 6, 5, 3); p.hline(3, 8, 6, 3);
    p.line(10, 9, 13, 4, 3); p.px(12, 4, 3); p.px(13, 5, 3); p.px(11, 5, 3); // a leaning tree
    p.hline(9, 9, 5, 2);
    p.hline(2, 12, 12, 3); p.rect(10, 11, 3, 1, 2);
  });
  const sideTable = (p) => { p.rbox(1, 8, 14, 5, 2, 3); p.rect(2, 13, 2, 3, 3); p.rect(12, 13, 2, 3, 3); };
  const mug = (p) => { p.box(5, 4, 5, 5, 0, 3); p.hline(6, 5, 3, 2); p.px(10, 5, 3); p.px(11, 6, 3); p.px(10, 7, 3); };
  D('rw_mug_hot', 16, 16, (p) => { sideTable(p); mug(p); p.hline(6, 5, 3, 2); p.px(6, 2, 1); p.px(7, 1, 1); p.px(8, 2, 1); p.px(7, 3, 1); p.px(9, 0, 1); });
  D('rw_mug_cold', 16, 16, (p) => { sideTable(p); mug(p); p.hline(6, 5, 3, 1); p.px(7, 5, 3); });
  D('rw_shelf_up', 16, 32, (p) => {
    p.box(1, 0, 14, 32, 2, 3);
    const rows = [[2, 7], [10, 15], [18, 23], [26, 30]];
    for (const [a, b] of rows) {
      p.rect(2, a, 12, b - a + 1, 3);
      let x = 3;
      for (const [w, s, dh] of [[2, 0, 0], [1, 1, 1], [2, 0, 2], [1, 2, 0], [2, 1, 1], [1, 0, 0], [2, 1, 2]]) {
        if (x + w > 13) break;
        p.rect(x, a + dh, w, b - a + 1 - dh, s); x += w + (s === 2 ? 1 : 0);
      }
    }
    for (const y of [8, 16, 24]) p.hline(2, y, 12, 1);
    p.hline(2, 31, 12, 3);
  });
  D('rw_shelf_down', 48, 16, (p) => {
    p.box(3, 3, 38, 10, 2, 3); p.hline(4, 6, 36, 1); p.hline(4, 9, 36, 1); p.vline(16, 4, 8, 3); p.vline(29, 4, 8, 3);
    // books everywhere
    for (const [x, y, w, h, s] of [[0, 12, 4, 3, 1], [42, 1, 3, 5, 0], [44, 10, 4, 3, 1], [6, 0, 5, 3, 0], [33, 13, 5, 3, 0], [20, 13, 3, 3, 1], [12, 13, 4, 2, 0], [26, 0, 4, 3, 1]]) p.box(x, y, w, h, s, 3);
  });
  D('rw_games', 16, 16, (p) => {
    p.box(1, 1, 14, 15, 2, 3); p.hline(2, 8, 12, 3);
    p.box(3, 2, 10, 3, 0, 3); p.box(2, 5, 11, 3, 1, 3); p.box(3, 9, 9, 3, 0, 3); p.box(2, 12, 12, 3, 1, 3);
    p.px(7, 3, 2); p.px(6, 6, 3); p.px(8, 10, 2);
  });

  // The fireplace, in the wall. The fire sits in its left half, the scrap of
  // paper in its right half.
  D('rw_hearth', 32, 16, (p) => {
    p.rect(0, 0, 32, 16, 1);
    for (let y = 1; y < 16; y += 4) for (let x = (y % 8 === 1 ? 0 : 4); x < 32; x += 8) p.rect(x, y, 7, 3, 2);
    p.rect(0, 0, 32, 3, 3); p.hline(0, 3, 32, 2); // the mantelpiece
    p.rect(4, 6, 24, 10, 3); p.hline(4, 15, 24, 2);
    p.px(9, 1, 0); p.px(10, 1, 0); p.px(22, 1, 1); p.px(23, 1, 1); // ornaments
  });
  const logs = (p, s) => { p.rect(4, 12, 11, 2, s); p.line(5, 14, 13, 10, s); p.px(4, 12, 3); p.px(14, 12, 3); };
  D('rw_fire_unlit', 16, 16, (p) => { logs(p, 2); p.line(6, 10, 12, 14, 1); p.hline(4, 11, 3, 1); });
  D('rw_fire_a', 16, 16, (p) => {
    logs(p, 2);
    p.rect(6, 8, 6, 4, 'G'); p.rect(7, 6, 3, 2, 'G'); p.px(8, 5, 'G'); p.px(11, 7, 'G'); p.px(5, 10, 'G');
    p.rect(7, 9, 4, 3, 0); p.px(8, 8, 0);
  });
  D('rw_fire_b', 16, 16, (p) => {
    logs(p, 2);
    p.rect(5, 8, 7, 4, 'G'); p.rect(8, 6, 3, 2, 'G'); p.px(9, 4, 'G'); p.px(6, 7, 'G'); p.px(12, 10, 'G');
    p.rect(7, 9, 3, 3, 0); p.px(9, 8, 0);
  });
  D('rw_fire_ash', 16, 16, (p) => {
    p.rect(4, 13, 11, 2, 2); p.dither(5, 12, 9, 2, 1); p.px(8, 11, 1); p.px(10, 11, 2);
    p.px(9, 9, 2); p.px(10, 8, 2); p.px(9, 7, 2); // a wisp of smoke
  });
  D('rw_fire_wet', 16, 16, (p) => {
    logs(p, 3); p.rect(4, 15, 12, 1, 1); p.dither(4, 14, 12, 1, 1); p.px(6, 12, 0); p.px(11, 11, 0);
    p.px(7, 9, 1); p.px(10, 8, 1); // steam
  });
  D('rw_scrap_note', 16, 16, (p) => { p.box(2, 11, 8, 5, 0, 1); p.hline(3, 12, 5, 2); p.hline(3, 14, 4, 2); p.px(9, 11, 2); p.px(2, 15, 2); });
  D('rw_scrap_ash', 16, 16, (p) => { p.rect(2, 13, 7, 2, 2); p.px(3, 12, 2); p.px(5, 12, 1); p.px(8, 12, 2); p.px(9, 14, 1); p.px(4, 14, 1); });

  // Lobby.
  D('rw_armchair', 16, 16, (p) => {
    p.rbox(1, 1, 14, 8, 1, 3); p.rbox(0, 6, 16, 9, 2, 3); p.rect(3, 7, 10, 5, 1); p.hline(3, 7, 10, 0);
    p.rect(1, 14, 2, 2, 3); p.rect(13, 14, 2, 2, 3);
  });
  D('rw_cuckoo', 16, 16, (p) => {
    p.line(8, 0, 1, 5, 3); p.line(8, 0, 15, 5, 3);
    for (let y = 1; y < 5; y++) p.hline(9 - y * 1.5 | 0, y, (y * 3) | 0, 2);
    p.box(3, 5, 10, 8, 1, 3); p.circle(8, 9, 2, 0); p.px(8, 8, 3); p.px(9, 9, 3); p.px(8, 9, 3);
    p.box(7, 2, 3, 3, 3, 3);
    p.vline(6, 13, 2, 3); p.vline(10, 13, 3, 3); p.rect(5, 15, 3, 1, 2); p.rect(9, 15, 3, 1, 2);
  });
  D('rw_xmastree', 16, 32, (p) => {
    for (let y = 2; y < 26; y++) { const w = Math.min(7, 1 + Math.floor(((y - 2) % 8) * 0.6 + (y - 2) / 4)); p.hline(8 - w, y, w * 2, 2); }
    p.line(1, 25, 14, 25, 3);
    for (const [x, y] of [[7, 6], [10, 10], [5, 12], [9, 15], [4, 19], [11, 20], [7, 22], [13, 24]]) p.px(x, y, 'G');
    p.hline(5, 9, 6, 0); p.hline(3, 17, 9, 0); // tinsel
    p.px(8, 0, 0); p.rect(7, 1, 3, 1, 0); p.px(8, 2, 0); // the star
    p.box(5, 26, 6, 6, 1, 3); p.hline(5, 28, 6, 3);
  });
  D('rw_coatstand', 16, 16, (p) => {
    p.vline(8, 0, 15, 3); p.hline(5, 15, 7, 3); p.line(8, 1, 4, 3, 3); p.line(8, 1, 12, 3, 3);
    p.rbox(9, 3, 6, 9, 1, 3); p.hline(10, 5, 4, 2); // your coat
    p.box(4, 1, 4, 3, 2, 3); // woolly hat
  });
  D('rw_poster', 16, 16, (p) => {
    p.box(1, 2, 14, 11, 0, 3); p.line(2, 11, 7, 4, 2); p.line(7, 4, 13, 11, 2); p.px(6, 5, 3); // mountain, lodge
    p.line(9, 6, 12, 10, 3); p.px(12, 11, 3); // the cable
  });
  D('rw_keypad', 16, 16, (p) => {
    p.box(4, 2, 8, 11, 1, 3); p.rect(5, 3, 6, 2, 3);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) p.px(6 + i * 2, 6 + j * 2, 3);
    p.px(10, 3, 'G');
  });
  D('rw_keypad_ok', 16, 16, (p) => {
    p.box(4, 2, 8, 11, 1, 3); p.rect(5, 3, 6, 2, 3);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) p.px(6 + i * 2, 6 + j * 2, 3);
    p.px(10, 3, 0); p.px(9, 3, 0);
  });
  D('rw_door2', 32, 16, (p) => {
    p.rect(0, 0, 32, 16, 3); p.box(1, 1, 15, 15, 2, 3); p.box(16, 1, 15, 15, 2, 3);
    p.rect(4, 3, 9, 5, 1); p.rect(19, 3, 9, 5, 1); p.px(13, 10, 0); p.px(18, 10, 0);
  });
  const dog = (p, t, eat) => {
    p.rbox(9, t, 21, 15 - t, 0, 3); p.rect(13, t + 1, 7, 4, 2); p.rect(22, t + 2, 5, 3, 2);
    p.rect(11, 14, 4, 2, 3); p.rect(23, 14, 4, 2, 3); p.line(29, t + 3, 31, t + 1, 3);
    if (eat) {
      p.rbox(0, 8, 11, 8, 0, 3); p.rect(5, 8, 4, 5, 2); p.rect(0, 13, 3, 2, 3); p.px(3, 10, 3);
    } else {
      p.rbox(1, 5, 10, 10, 0, 3); p.rect(2, 5, 3, 6, 2); p.rect(7, 5, 3, 5, 2);
      p.hline(4, 10, 2, 3); p.hline(7, 10, 2, 3); p.rect(1, 12, 2, 2, 3);
    }
  };
  D('rw_bruno_1', 32, 16, (p) => dog(p, 5));
  D('rw_bruno_2', 32, 16, (p) => dog(p, 4));
  D('rw_bruno_eat1', 32, 16, (p) => dog(p, 5, true));
  D('rw_bruno_eat2', 32, 16, (p) => { dog(p, 5, true); p.px(31, 3, 3); p.px(30, 4, 3); });
  D('rw_desk', 48, 16, (p) => {
    p.rect(0, 4, 48, 12, 3); p.rect(1, 5, 46, 10, 2); p.hline(1, 8, 46, 1);
    for (let x = 6; x < 46; x += 8) p.vline(x, 9, 6, 3);
    p.rbox(1, 1, 46, 5, 1, 3);
    p.rect(8, 1, 5, 2, 'G'); p.px(10, 0, 3); // the bell
    p.box(30, 1, 8, 3, 0, 3); p.vline(34, 1, 3, 2); // a list
  });
  D('rw_globe', 16, 16, (p) => {
    p.rbox(3, 12, 10, 4, 2, 3); p.circle(8, 7, 5, 3); p.circle(8, 7, 4, 0);
    p.rect(6, 7, 4, 3, 2); p.px(8, 6, 2); p.px(7, 6, 2); p.px(9, 6, 2); p.hline(4, 10, 9, 1);
  });
  D('rw_globe_shaken', 16, 16, (p) => {
    p.rbox(3, 12, 10, 4, 2, 3); p.circle(8, 7, 5, 3); p.circle(8, 7, 4, 1);
    p.rect(6, 7, 4, 3, 2); p.px(8, 6, 2); p.px(7, 6, 2); p.px(9, 6, 2);
    for (const [x, y] of [[5, 5], [10, 4], [7, 3], [11, 8], [5, 9], [9, 5]]) p.px(x, y, 0);
  });
  D('rw_globe_shaken2', 16, 16, (p) => {
    p.rbox(3, 12, 10, 4, 2, 3); p.circle(8, 7, 5, 3); p.circle(8, 7, 4, 1);
    p.rect(6, 7, 4, 3, 2); p.px(8, 6, 2); p.px(7, 6, 2); p.px(9, 6, 2);
    for (const [x, y] of [[6, 4], [10, 6], [8, 4], [11, 9], [4, 7], [9, 10]]) p.px(x, y, 0);
  });

  // Kitchen.
  D('rw_oven', 16, 16, (p) => { p.box(0, 0, 16, 16, 1, 3); p.rect(1, 1, 14, 3, 2); p.px(4, 2, 0); p.px(8, 2, 0); p.px(12, 2, 0); p.box(3, 6, 10, 8, 3, 3); p.hline(4, 7, 8, 2); });
  D('rw_counter', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(0, 1, 16, 4, 1); p.rect(0, 6, 16, 10, 2); p.vline(8, 6, 10, 3); p.px(6, 10, 0); p.px(10, 10, 0); });
  const sink = (p) => { p.rect(0, 0, 16, 16, 3); p.rect(0, 1, 16, 4, 1); p.rect(0, 6, 16, 10, 2); p.rect(3, 2, 10, 4, 3); p.vline(8, 0, 3, 0); p.hline(6, 0, 4, 0); p.px(8, 4, 0); };
  D('rw_sink', 16, 16, sink);
  D('rw_sink_bucket', 16, 16, (p) => { sink(p); p.box(5, 2, 7, 5, 1, 3); p.hline(6, 3, 5, 2); p.px(8, 1, 0); });
  D('rw_sink_bucket_full', 16, 16, (p) => { sink(p); p.box(5, 2, 7, 5, 1, 3); p.hline(6, 3, 5, 0); p.px(8, 1, 0); p.px(4, 6, 0); });
  D('rw_fridge', 16, 16, (p) => { p.box(1, 0, 14, 16, 0, 3); p.hline(2, 5, 12, 3); p.vline(12, 2, 2, 2); p.vline(12, 7, 4, 2); p.box(4, 8, 5, 5, 0, 2); p.hline(5, 10, 3, 2); });
  D('rw_bucket', 16, 16, (p) => { p.ring(8, 6, 4, 3); p.rect(4, 6, 8, 2, 0); p.box(4, 7, 8, 8, 1, 3); p.hline(5, 9, 6, 2); p.hline(5, 8, 6, 3); });
  const feederBox = (p, six) => {
    p.rbox(4, 0, 8, 3, 3, 3); p.box(4, 2, 8, 7, 0, 3); // lid, see-through hopper
    p.box(3, 9, 10, 6, 2, 3); p.circle(8, 12, 2, 0); p.px(8, 12, 3); // base, dial
    if (six) p.px(8, 13, 3); else p.px(9, 11, 3);
    p.rect(6, 15, 4, 1, 3);
  };
  D('rw_feeder', 16, 16, (p) => { feederBox(p); p.rect(5, 4, 6, 4, 2); p.hline(5, 3, 6, 1); for (const [x, y] of [[6, 5], [9, 4], [7, 7], [10, 6], [5, 6]]) p.px(x, y, 3); });
  D('rw_feeder_empty', 16, 16, (p) => { feederBox(p); });
  D('rw_feeder_served', 16, 16, (p) => { feederBox(p, true); p.px(6, 7, 2); p.px(9, 7, 2); });
  D('rw_bowl', 16, 16, (p) => { p.rbox(3, 7, 10, 5, 1, 3); p.hline(4, 8, 8, 3); p.px(10, 12, 3); });
  D('rw_bowl_full', 16, 16, (p) => { p.rbox(3, 7, 10, 5, 1, 3); p.rect(4, 6, 8, 3, 2); p.px(5, 5, 2); p.px(8, 5, 2); p.px(6, 7, 3); p.px(9, 6, 3); p.px(10, 12, 3); });
  D('rw_ktable', 32, 16, (p) => { p.rbox(0, 2, 32, 9, 1, 3); p.hline(1, 3, 30, 0); p.rect(2, 11, 2, 5, 3); p.rect(28, 11, 2, 5, 3); p.box(12, 3, 7, 4, 0, 2); });
  D('rw_backdoor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.box(2, 0, 12, 16, 2, 3); p.rect(5, 2, 6, 5, 0); p.px(11, 9, 0); p.dither(3, 12, 10, 4, 0); });

  // ---------------------------------------------------------------- text
  const NOTE = {
    title: 'STAFF ONLY',
    lines: ['Hans,', 'The new code for', 'the front door is', '', '    4  7  1  9', '', 'Learn it, then BURN', 'THIS NOTE!', '      - Mrs. Berg'],
  };
  const TODO = {
    title: 'TO DO: 24 DEC',
    lines: ['✓ New door code', '  (leave Hans a', '  note!)', '✓ Fill Bruno\'s', '  feeder. Set it', '  for 6 o\'clock.', '  He never misses', '  his dinner!', '✓ 4:30 car down'],
  };
  const BOARD = {
    title: 'SKI SCHOOL',
    lines: ['Trees growing at the', 'edge of a drop lean', 'out, toward the', 'light. When they', 'fall, they fall the', 'way they lean!', '', 'NEVER stand under a', 'leaning tree.'],
  };
  const FORECAST = [
    'A weatherman is pointing at a map covered in snowflakes. "...so the cable car closes early today, at five o\'clock."',
    '"The blizzard on the mountain should stop by six. Then a clear, frosty night, and a bright, sunny Christmas Day!"',
    '"The cable car opens again at eight on Christmas morning. Have a merry..." The rest is crackle.',
  ];

  const fire = (ctx) => ctx.obj('fire');
  const burning = (ctx) => RW.is(fire(ctx), 'burning');

  // The note is lying in the grate. If the fire is lit, it burns again.
  async function burnNote(ctx, text) {
    const s = ctx.obj('scrap');
    if (!RW.is(s, 'note') || !burning(ctx)) return;
    ctx.sfx('rustle');
    await ctx.say(text || 'Oh no! The note was still lying in the grate. WHOOSH! It curls up and burns all over again.');
    RW.record(s, 'ash');
  }

  // Six o'clock: dinner. Bruno never misses it.
  async function dinner(ctx) {
    if (ctx.flag('brunoMoved')) { await ctx.say('Bruno lifts his head out of the bowl, licks his lips, and gets stuck in again.'); return; }
    await ctx.say('Out in the lobby, a big black nose twitches. Sniff. Sniff sniff.', 'A jingle of collar. The thump of enormous paws...');
    ctx.hide('bruno'); ctx.show('brunoK'); ctx.set('brunoMoved'); ctx.sfx('push');
    await ctx.say('Bruno lumbers into the kitchen, gives your hand a big slobbery lick on the way past, and starts crunching.', 'The front door is clear!');
  }

  // The cuckoo clock just tells the time. FAST-FORWARD and it runs on to the
  // next hour; REWIND and it runs back to the last one.
  const hourName = (m) => { const h = Math.floor(m / 60) % 12 || 12; return ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][h]; };
  async function cuckoo(ctx, n) {
    for (let i = 0; i < n; i++) { ctx.tone('G5', 0.12, { type: 'triangle', vol: 0.06 }); setTimeout(() => ctx.tone('E5', 0.16, { type: 'triangle', vol: 0.06 }), 170); await ctx.wait(380); }
  }

  const items = {
    remote: RW.remoteItem,
    note: {
      name: 'Note',
      icon: ['............', '.wwwwwwwwk..', '.wSSSSwwwk..', '.wwwwwwwwwk.', '.wSSSSSSwwk.', '.wwwwwwwwwk.', '.wSSSwSSwwk.', '.wwwwwwwwwk.', '.wSSSSSwwwk.', '.wwwwwwwwkk.', '..kSkwkkSk..', '............'],
      examine: async (ctx) => { await ctx.paper(NOTE); },
      rew: 'You\'d better not. The last time this note was any different, it was a pile of ash.',
      ff: 'Nothing changes. Left alone in your bag, it\'ll stay just like this.',
    },
    bucket: {
      name: 'Bucket',
      icon: ['............', '...kkkkkk...', '..k......k..', '.k........k.', '.kkkkkkkkkk.', '.kssssssssk.', '..ksSssssk..', '..ksSssssk..', '..ksSssssk..', '...ksssssk..', '...kkkkkkk..', '............'],
      desc: 'An empty metal bucket.',
      rew: 'Nothing changes. It\'s been an empty bucket for ages.',
      ff: 'Nothing changes. Left alone in your bag, an empty bucket stays empty.',
    },
    bucketFull: {
      name: 'Full bucket',
      icon: ['............', '...kkkkkk...', '..k......k..', '.k........k.', '.kkkkkkkkkk.', '.kccuucccck.', '..kuuuuuuk..', '..ksSssssk..', '..ksSssssk..', '...ksssssk..', '...kkkkkkk..', '............'],
      desc: 'A bucket of icy water, right up to the brim. Heavy!',
      rew: async (ctx) => { ctx.swap('bucketFull', 'bucket'); ctx.sfx('splash'); await ctx.say('The water wobbles... then leaps up out of the bucket, drop by drop, and vanishes into thin air. The bucket is empty again.'); },
      ff: 'Nothing changes. Left alone, a bucket of water just sits there being wet.',
    },
  };

  ER.registerStage({
    story: 'rewind',
    id: 'lodge',
    title: 'The Lodge',
    short: 'Lodge',
    blurb: 'Left behind! And the front door is locked.',
    music: 'snowfall',
    start: { room: 'lodge', x: 1, y: 4, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.give('remote', { silent: true });
      await ctx.say(
        'Christmas Eve, at Snowcap Lodge, right at the very top of the mountain.',
        'You spent all afternoon in the games room with the remote control you got at the car-boot sale. Only 10p! It says UNIVERSAL on the back.',
        'It doesn\'t work on the telly. But when you pointed it at your cold cocoa and pressed REWIND... the cocoa went HOT again.',
        'It\'s very quiet now. Through the window, the lights of the last cable car slide away down the mountain. Without you.',
        'Mum and Dad must think you\'re on it with your big sister. She must think you went down with them. You\'ll have to get down by yourself.',
        'The remote is in your bag. Tap it once to hold it, then tap a thing to point it at. Tap it again to read the back.',
      );
    },
    tiles: {
      '#': { sprite: 'lodge_wall', solid: true },
      W: { sprite: 'lodge_window', solid: true, text: 'Snow whirls past the window in the dark. Far, far below, the lights of the village twinkle.', place: 'That\'s a window, part of the building. The remote only works on THINGS.' },
      '.': { sprite: 'lodge_floor' },
      ',': { sprite: 'kitchen_floor' },
      r: { sprite: 'lodge_rug' },
      d: { sprite: 'doorway' },
    },
    items,
    combine: RW.combos(items),
    drawOverlay: RW.drawOverlay,
    onStep: (ctx, x, y) => { if (y >= 7) ctx.set('outGames'); },
    rooms: {
      lodge: {
        map: [
          '###W######W####W####W###',
          '#.......#........#,,,,,#',
          '#.......#..rrrr..#,,,,,#',
          '#.......#..rrrr..#,,,,,#',
          '#.......#..rrrr..#,,,,,#',
          '#.......#........#,,,,,#',
          '#.......#........#,,,,,#',
          '####d####........###d###',
          '#......................#',
          '#......................#',
          '#......................#',
          '#......................#',
          '#......................#',
          '###W################W###',
        ],
        objects: [
          // ---- the games room
          RW.thing({
            id: 'mug', x: 1, y: 3, name: 'cocoa', tape: ['hot', 'cold'], pos: 0,
            states: {
              hot: { sprite: 'rw_mug_hot', text: 'Your mug of cocoa, on the little table. Steaming hot again, thanks to the remote. You\'ve rewound it four times now.' },
              cold: { sprite: 'rw_mug_cold', text: 'Your cocoa has gone stone cold. It has a wrinkly skin on top. Yuck.' },
            },
            on: {
              'hot>cold': 'The steam curls away... the cocoa cools down, just like before, and grows a wrinkly skin on top. Yuck.',
              'cold>hot': 'The wrinkly skin melts away, and steam curls up out of the mug. Hot cocoa again!',
            },
            noPast: 'Nothing changes. That\'s as far back as it goes. Any further, and it wouldn\'t even be cocoa yet.',
            noFuture: 'Nothing changes. Left alone, cold cocoa just stays cold. And skinny.',
          }),
          RW.thing({
            id: 'tv', x: 2, y: 1, name: 'telly', tape: ['on', 'off'],
            states: {
              on: { sprite: (ctx) => (ctx.frame % 40 < 20 ? 'rw_tv_on' : 'rw_tv_on2') },
              off: { sprite: 'rw_tv_off' },
            },
            look: async (ctx, o) => {
              if (RW.is(o, 'off')) { await ctx.say('The telly. Switched off. Your remote doesn\'t work on it, which is a bit rubbish for a UNIVERSAL remote.'); return; }
              await ctx.say(...FORECAST);
            },
            on: {
              'off>on': async (ctx) => { await ctx.say('The telly flickers back on! Not because the remote switched it on: you rewound it to before someone switched it off.'); await ctx.say(...FORECAST); },
              'on>off': 'The picture shrinks to a little white dot and goes out, just like it did when somebody switched it off.',
            },
            noPast: 'Nothing changes. It was on all afternoon.',
            noFuture: 'Nothing changes. A switched-off telly stays switched off.',
          }),
          { id: 'sofa', x: 2, y: 3, w: 2, sprite: 'rw_sofa', name: 'sofa', text: 'The big saggy sofa where you sat all afternoon, pressing buttons on the remote.' },
          RW.thing({
            id: 'board', x: 5, y: 0, name: 'whiteboard', tape: ['written', 'wiped'],
            states: { written: { sprite: 'rw_board_written' }, wiped: { sprite: 'rw_board_wiped' } },
            look: async (ctx, o) => {
              if (RW.is(o, 'wiped')) { await ctx.say('A whiteboard. Somebody wiped it clean, but you can still see grey smudges where the writing was.'); return; }
              await ctx.paper(BOARD);
            },
            on: {
              'wiped>written': async (ctx) => { await ctx.say('The grey smudges darken... and squiggle back into writing!'); await ctx.paper(BOARD); },
              'written>wiped': 'The writing wipes itself away in big swooshes, just like before.',
            },
            noPast: 'Nothing changes. Before that, the board was blank.',
            noFuture: 'Nothing changes. Left alone, a clean whiteboard stays clean.',
          }),
          { id: 'pool', x: 5, y: 3, w: 2, sprite: 'rw_pool', name: 'pool table', text: 'A pool table. Somebody left the white ball right on the edge of a pocket.' },
          { id: 'games', x: 7, y: 1, sprite: 'rw_games', name: 'cupboard', text: 'A cupboard of board games. Every single one has pieces missing.' },
          RW.thing({
            id: 'shelf', x: 3, y: 6, name: 'bookcase', tape: ['up', 'fallen'],
            states: {
              up: { sprite: 'rw_shelf_up', x: 5, w: 1, oy: -16 },
              fallen: { sprite: 'rw_shelf_down', x: 3, w: 3 },
            },
            look: async (ctx, o) => {
              if (RW.is(o, 'up')) { await ctx.say('A tall bookcase, full of paperbacks and jigsaws. It\'s always been a bit wobbly.'); return; }
              if (!ctx.flag('sawShelf')) {
                ctx.set('sawShelf');
                await ctx.say('The big bookcase has fallen flat on its face, right across the doorway. Books everywhere!', 'So THAT was the crash you heard a little while ago. You thought it was the wind.');
              }
              await ctx.say('It\'s much too heavy to lift. You can\'t get out.');
            },
            guard: (ctx, o, dir) => (dir === 'ff' && RW.is(o, 'up') && ctx.player.y === 6 && ctx.player.x >= 3 && ctx.player.x <= 5
              ? 'You\'d better not. Last time it fell, it landed right where you\'re standing.' : null),
            on: {
              'fallen>up': 'The books leap up off the floor and fly back onto the shelves. The bookcase swings itself up off the floor... and stands back against the wall, as if nothing ever happened.',
            },
            after: async (ctx, o, from, to) => {
              if (to !== 'fallen') return;
              ctx.shake(12); ctx.sfx('push');
              await ctx.say('The bookcase wobbles... wobbles... and CRASHES down across the doorway again, just like before. Books everywhere.');
            },
            noPast: 'Nothing changes. It\'s been standing there for years. Wobbling.',
            noFuture: 'Nothing changes. Left alone, it\'ll lie there until somebody strong comes to lift it.',
          }),

          // ---- the fireplace and the upper lobby
          RW.thing({
            id: 'fire', x: 12, y: 0, name: 'fire', tape: ['unlit', 'burning'],
            states: {
              unlit: { sprite: 'rw_fire_unlit', text: 'Logs, stacked in the grate. Not lit.' },
              burning: { sprite: (ctx) => (ctx.frame % 16 < 8 ? 'rw_fire_a' : 'rw_fire_b'), text: 'A big log fire, crackling away in the stone fireplace. Lovely and warm. Too hot to touch anything in there.' },
              ash: { sprite: 'rw_fire_ash', text: 'The fire has burnt right down to grey ash. The grate is stone cold.' },
              wet: { sprite: 'rw_fire_wet', text: 'Soggy black logs in a puddle. The fire is well and truly out.' },
            },
            future: (ctx, o, s) => (s === 'burning' ? 'ash' : null),
            noPast: 'Nothing changes. Before that, these logs were in the woodshed.',
            noFuture: (ctx, o) => ({ unlit: 'Nothing changes. Logs don\'t light themselves.', ash: 'Nothing changes. It\'s burnt out. There\'s nothing left to burn.', wet: 'Nothing changes. Soggy logs don\'t light themselves.' })[RW.cur(o)],
            on: {
              'burning>unlit': 'The flames shrink, smaller and smaller, and suck themselves back into the logs. A match leaps up out of the grate and is gone. The logs sit there, cold and unlit, like they did this morning.',
              'unlit>burning': 'A lit match drops out of nowhere into the grate. WHOOMPH! The logs catch, just like this morning.',
              'burning>ash': 'The flames flicker faster and faster... the logs glow red, crumble... and the fire burns itself right out. Just cold grey ash.',
              'ash>burning': 'The grey ash glows, grows back into logs, and bursts into flame again. Crackle, crackle.',
              'wet>burning': 'The puddle dries up in a flash, the steam whooshes back into the logs... and the fire roars back to life.',
            },
            after: async (ctx, o, from, to) => { if (to === 'burning') await burnNote(ctx); },
            onUse: {
              bucketFull: async (ctx, id, o) => {
                if (!RW.is(o, 'burning')) { await ctx.say('The fire isn\'t even lit. No need to flood the place.'); return; }
                ctx.swap('bucketFull', 'bucket'); ctx.sfx('splash'); ctx.shake(6);
                RW.record(o, 'wet');
                await ctx.say('You heave up the bucket and slosh the lot over the fire. HISSSSSS! A huge cloud of steam.', 'The fire is out.');
              },
              bucket: async (ctx) => { await ctx.say('It\'s empty. You\'d need water in it first.'); },
              note: async (ctx) => { await ctx.say('No way. You only just got it back!'); },
            },
          }),
          RW.thing({
            id: 'scrap', x: 13, y: 0, name: 'burnt paper', tape: ['note', 'ash'],
            states: { note: { sprite: 'rw_scrap_note' }, ash: { sprite: 'rw_scrap_ash' }, gone: { sprite: 'rw_scrap_ash', hidden: true } },
            look: async (ctx, o) => {
              if (RW.is(o, 'ash')) {
                await ctx.say(burning(ctx) ? 'At the edge of the fire, a scrap of paper has burnt to a black, curly crisp. You can\'t read a thing.' : 'A scrap of paper in the grate, burnt to a black, curly crisp. You can\'t read a thing.');
                return;
              }
              await ctx.say(RW.is(fire(ctx), 'wet') ? 'A scrap of paper in the soggy grate. It\'s a bit wet, but you can still read it.' : 'A scrap of paper, lying in the cold grate. It\'s singed round the edges, but you can read it.');
              await ctx.paper(NOTE);
              RW.record(o, 'gone');
              await ctx.give('note');
            },
            on: {
              'ash>note': async (ctx) => {
                await ctx.say('The black flakes flutter together and flatten out into a scrap of paper. There\'s writing on it!');
                if (burning(ctx)) { await burnNote(ctx, 'You catch the words THE NEW CODE FOR... and then a flame licks at the corner. WHOOSH! It curls up and burns all over again.'); return; }
                await ctx.say('And with the fire out, it stays that way.');
              },
              'note>ash': 'The paper curls, blackens and crumbles into ash, just like before.',
            },
            noPast: 'Nothing changes. Before that, it was a page in Mrs. Berg\'s notepad.',
            noFuture: 'Nothing changes. It\'s already burnt to a crisp.',
          }),
          { id: 'hearth', x: 12, y: 0, w: 2, sprite: 'rw_hearth', solid: false, layer: 'floor', name: 'fireplace', text: 'The big stone fireplace.', place: 'The fireplace is part of the building. Point it at what\'s IN the fireplace.' },
          {
            id: 'clock', x: 9, y: 0, sprite: 'rw_cuckoo', name: 'cuckoo clock', mins: 17 * 60 + 5,
            onInteract: async (ctx, o) => {
              const m = o.mins % 60;
              await ctx.say(`A cuckoo clock. It says ${m ? 'five past ' : ''}${hourName(o.mins)}${m ? '' : ' o\'clock'}.` + (o.mins !== 17 * 60 + 5 ? ' (It isn\'t really. You made it wrong.)' : ''));
            },
            rew: async (ctx, o) => {
              o.mins = o.mins % 60 ? o.mins - (o.mins % 60) : o.mins - 60;
              await ctx.say(`The hands whizz backwards round the dial, and stop at ${hourName(o.mins)} o'clock.`);
            },
            ff: async (ctx, o) => {
              o.mins = o.mins - (o.mins % 60) + 60;
              const n = Math.floor(o.mins / 60) % 12 || 12;
              await ctx.say(`The hands whizz round to ${hourName(o.mins)} o'clock. The little door pops open...`);
              await cuckoo(ctx, n);
              const t = ['CUCKOO! '.repeat(n).trim()];
              if (!ctx.flag('brunoMoved')) t.push('Bruno doesn\'t even twitch.');
              if (o.mins >= 18 * 60 && ctx.flag('sawFeeder') && !ctx.flag('brunoMoved')) t.push('In the kitchen, Bruno\'s feeder doesn\'t make a sound. It must keep its own time.');
              await ctx.say(...t);
            },
          },
          { id: 'chairL', x: 10, y: 2, sprite: 'rw_armchair', name: 'armchair', text: 'A squashy armchair, pulled up close to the fire.' },
          { id: 'chairR', x: 15, y: 2, sprite: 'rw_armchair', name: 'armchair', text: 'Another squashy armchair. It\'s covered in long white dog hairs.' },

          // ---- the lobby
          { id: 'coats', x: 1, y: 8, sprite: 'rw_coatstand', name: 'coat stand', text: 'The coat stand. Your coat and woolly hat are the only things left on it. Everyone else\'s have gone down the mountain.' },
          {
            id: 'tree', x: 2, y: 11, oy: -16, sprite: 'rw_xmastree', name: 'Christmas tree', text: 'A huge Christmas tree, covered in tinsel and twinkly lights. It smells lovely.',
            guard: (ctx, o, dir) => (dir === 'rew'
              ? 'You hover your thumb over REWIND... and stop. Rewind it far enough and Mrs. Berg\'s lovely tree would turn back into a pine cone, decorations and all. Better not.'
              : 'You hover your thumb over FAST-FORWARD... and stop. Left alone, a cut tree only goes one way: brown, then bald. Better not.'),
          },
          { id: 'poster', x: 6, y: 13, sprite: 'rw_poster', name: 'map', text: 'A map of Snowcap Mountain. The lodge is at the very top. A footbridge crosses a deep ravine to the cable-car station, and the cable car goes all the way down to the village.' },
          {
            id: 'keypad', x: 10, y: 13, name: 'keypad', sprite: (ctx) => (ctx.flag('codeOK') ? 'rw_keypad_ok' : 'rw_keypad'),
            place: 'The keypad is screwed into the wall. And rewinding it won\'t tell you the code.',
            onInteract: async (ctx) => {
              if (ctx.flag('codeOK')) { await ctx.say('The little light is green. The door is unlocked.'); return; }
              if (!ctx.flag('sawKeypad')) {
                ctx.set('sawKeypad');
                await ctx.say('The front door has a keypad on the inside, too. Mrs. Berg had it put in to stop Bruno letting himself out. He\'s very clever with door handles.', 'A sticker on it says: NEW CODE FROM 24 DEC!');
              }
              const code = await ctx.keypad({ title: 'DOOR CODE', max: 4 });
              if (code == null) return;
              if (code !== '4719') { ctx.sfx('error'); await ctx.say('BZZZT. The little light flashes red.'); return; }
              ctx.set('codeOK'); ctx.sfx('unlock');
              await ctx.say('Beep-beep! The light turns green, and the lock goes CLUNK.');
              if (!ctx.flag('brunoMoved')) await ctx.say('But the door opens inwards, and Bruno is lying right up against it. It won\'t budge an inch.');
              else await openDoor(ctx);
            },
          },
          {
            id: 'door', x: 11, y: 13, w: 2, sprite: 'rw_door2', name: 'front door', place: true,
            onInteract: async (ctx) => {
              if (!ctx.flag('codeOK')) { await ctx.say('The front door. Locked. There\'s a keypad on the wall beside it.'); return; }
              await openDoor(ctx);
            },
          },
          {
            id: 'bruno', x: 11, y: 12, w: 2, frames: ['rw_bruno_1', 'rw_bruno_2'], frameTime: 50, name: 'Bruno', animal: true,
            animalText: 'Point it at BRUNO? It says NEVER AT ANIMALS on the back, in big letters. You imagine him rewound into a puppy... or fast-forwarded into a very, very old dog. No way.',
            onInteract: async (ctx) => {
              if (!ctx.flag('sawBruno')) {
                ctx.set('sawBruno');
                await ctx.say('Bruno, Mrs. Berg\'s enormous old St Bernard, is fast asleep, flat out against the front door. And the door opens inwards.', 'You push him. You pull him. You might as well try to push a sofa.', '"BRUNO! WAKE UP!" One ear twitches. He snores on.');
                return;
              }
              await ctx.say('ZZZZ. Bruno\'s lips flap every time he snores. He isn\'t going anywhere.');
            },
            onUse: {
              bucketFull: async (ctx) => { await ctx.say('Throw icy water on a sleeping dog? That would be mean. And then he\'d be a wet dog, still lying against the door.'); },
              note: async (ctx) => { await ctx.say('Bruno can\'t read. He\'s asleep, anyway.'); },
            },
          },
          {
            id: 'desk', x: 15, y: 10, w: 3, sprite: 'rw_desk', name: 'desk',
            onInteract: async (ctx) => {
              ctx.sfx('beep');
              await ctx.say('The reception desk. You give the little bell a ding. DING!' + (ctx.flag('brunoMoved') ? '' : ' Bruno snores on.'), 'There\'s a list on the desk, in Mrs. Berg\'s curly writing.');
              await ctx.paper(TODO);
            },
          },
          RW.thing({
            id: 'globe', x: 21, y: 11, name: 'snow globe', tape: ['shaken', 'still'],
            states: {
              shaken: { sprite: (ctx) => (ctx.frame % 30 < 15 ? 'rw_globe_shaken' : 'rw_globe_shaken2'), text: 'Snow whirls round and round a tiny lodge, with a tiny dog outside.' },
              still: { sprite: 'rw_globe', text: 'A snow globe on a little table. Inside, a tiny lodge, with a tiny dog outside. The snow has all settled.' },
            },
            on: { 'still>shaken': 'The snow swirls back up inside the globe, as if somebody had just given it a shake.', 'shaken>still': 'The snow drifts down and settles, just like before.' },
            noPast: 'Nothing changes. It\'s been shaken more times than you can count.',
            noFuture: 'Nothing changes. The snow has all settled. It\'ll stay that way until somebody shakes it.',
          }),

          // ---- the kitchen
          { id: 'oven', x: 18, y: 1, sprite: 'rw_oven', name: 'oven', text: 'The oven. Stone cold. Christmas dinner is happening somewhere else this year.' },
          { id: 'counter1', x: 19, y: 1, sprite: 'rw_counter', name: 'worktop', text: 'A worktop, wiped clean.' },
          RW.thing({
            id: 'sinkbucket', x: 20, y: 1, z: 1, name: 'bucket', tape: ['empty'],
            visible: (ctx) => ctx.flag('bucketInSink'),
            states: {
              empty: { sprite: 'rw_sink_bucket', text: 'The bucket, under the dripping tap. Plip... plip... There\'s about a spoonful of water in the bottom.' },
              full: { sprite: 'rw_sink_bucket_full', text: 'The bucket, full to the brim.' },
            },
            look: async (ctx, o) => {
              if (RW.is(o, 'full')) {
                await ctx.say('The bucket is full to the brim. You heave it out of the sink. Oof!');
                ctx.set('bucketInSink', false); o.tape = ['empty']; o.pos = 0; RW.apply(o);
                await ctx.give('bucketFull');
                return;
              }
              await ctx.say('The bucket, under the dripping tap. Plip... plip... There\'s about a spoonful of water in the bottom. This is going to take forever.');
              if (await ctx.yes('Take the bucket back?')) { ctx.set('bucketInSink', false); o.tape = ['empty']; o.pos = 0; RW.apply(o); await ctx.give('bucket'); }
            },
            future: (ctx, o, s) => (s === 'empty' ? 'full' : null),
            on: {
              'empty>full': 'Plip... plip-plip-plipplipplip... Hours whizz by in a second, and the bucket fills right up to the brim.',
              'full>empty': 'The water drips back UP into the tap, drop by drop, until the bucket is empty again.',
            },
            noPast: 'Nothing changes. You only just put it there.',
            noFuture: 'Nothing changes. It\'s full. The rest of the drips will just run over the side.',
          }),
          {
            id: 'sink', x: 20, y: 1, sprite: 'rw_sink', name: 'tap',
            text: 'The kitchen sink. The cold tap is dripping. Plip... plip... plip. You try to turn it, but it\'s stuck fast.',
            rewText: 'Nothing changes. That tap has been dripping for weeks.',
            ffText: 'Nothing changes. Left alone, it\'ll just keep dripping. Plip... plip...',
            onUse: {
              bucket: async (ctx) => {
                ctx.take('bucket'); ctx.set('bucketInSink'); ctx.sfx('click');
                await ctx.say('You stand the bucket in the sink, right under the dripping tap. Plip... plip... plip.', 'This is going to take forever.');
              },
              bucketFull: async (ctx) => { await ctx.say('It\'s already full.'); },
            },
          },
          { id: 'counter2', x: 21, y: 1, sprite: 'rw_counter', name: 'worktop', text: 'More worktop. A calendar hangs above it, with every day crossed off up to today: 24 DECEMBER.' },
          { id: 'fridge', x: 22, y: 1, sprite: 'rw_fridge', name: 'fridge', text: 'The fridge. A note on it says: GONE TO MY SISTER\'S FOR CHRISTMAS. BACK ON THE 27TH! - Mrs. B' },
          { id: 'backdoor', x: 23, y: 5, sprite: 'rw_backdoor', name: 'back door', place: true, text: 'The back door. Snow is piled up on the other side, right up to the handle. It won\'t budge.' },
          { id: 'ktable', x: 21, y: 3, w: 2, sprite: 'rw_ktable', name: 'table', text: 'The kitchen table. There\'s a box of crackers on it, still in the wrapper.' },
          RW.thing({
            id: 'feeder', x: 18, y: 4, name: 'feeder', tape: ['empty', 'full'],
            states: {
              empty: { sprite: 'rw_feeder_empty', text: 'Bruno\'s automatic feeder. The hopper is empty.' },
              full: { sprite: 'rw_feeder', text: 'Bruno\'s automatic feeder, full of dog biscuits. A little dial on the front says: DINNER 6:00.' },
              served: { sprite: 'rw_feeder_served', text: 'Bruno\'s automatic feeder. The hopper is empty now. The biscuits are all in his bowl.' },
            },
            look: async (ctx, o) => { ctx.set('sawFeeder'); await ctx.say(RW.state(o).text); },
            future: (ctx, o, s) => (s === 'full' ? 'served' : null),
            on: {
              'full>served': 'The little dial spins round to six o\'clock. Whirr... CLUNK! A big heap of biscuits rattles down the chute into the bowl.',
              'served>full': async (ctx) => {
                await ctx.say('The biscuits leap up out of the bowl and rattle back up the chute into the hopper.');
                if (ctx.flag('brunoMoved')) await ctx.say('Bruno looks at the empty bowl. Then at you. He sighs a huge sigh, and flops down beside it to wait.');
              },
              'full>empty': 'The biscuits pour back up out of the hopper and vanish. It\'s empty, like it was before Mrs. Berg filled it this morning.',
              'empty>full': 'Biscuits pour into the hopper out of nowhere, just like when Mrs. Berg filled it this morning.',
            },
            after: async (ctx, o, from, to) => { if (to === 'served') await dinner(ctx); },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: 'Nothing changes. It\'s empty now, and nobody\'s going to fill it until Mrs. Berg gets back.',
          }),
          { id: 'bowl', x: 18, y: 5, name: 'dog bowl', sprite: (ctx) => (RW.is(ctx.obj('feeder'), 'served') ? 'rw_bowl_full' : 'rw_bowl'),
            text: (ctx) => (RW.is(ctx.obj('feeder'), 'served') ? 'Bruno\'s bowl, piled high with biscuits.' : 'Bruno\'s bowl. It says BRUNO on the side. It\'s empty.'),
            rewText: 'Nothing changes. The bowl itself hasn\'t changed in years. It\'s the feeder that fills it.',
            ffText: 'Nothing changes. The bowl itself won\'t do anything. It\'s the feeder that fills it.' },
          {
            id: 'brunoK', x: 19, y: 5, w: 2, hidden: true, frames: ['rw_bruno_eat1', 'rw_bruno_eat2'], frameTime: 20, name: 'Bruno', animal: true,
            animalText: 'Not at Bruno. NEVER AT ANIMALS.',
            text: (ctx) => (RW.is(ctx.obj('feeder'), 'served') ? 'Bruno is crunching his dinner. His tail thumps the floor. Thump, thump.' : 'Bruno is lying by his empty bowl, looking at you with big sad eyes.'),
          },
          {
            id: 'bucket', x: 22, y: 6, sprite: 'rw_bucket', name: 'bucket',
            rewText: 'Nothing changes. It\'s been an empty bucket for ages.',
            ffText: 'Nothing changes. Left alone right here, an empty bucket stays empty.',
            onInteract: async (ctx) => { ctx.hide('bucket'); await ctx.say('An empty metal bucket.'); await ctx.give('bucket'); },
          },
        ],
      },
    },
    hints: [
      { done: (ctx) => ctx.flag('outGames'), hints: [
        'The bookcase is blocking the door, and it\'s much too heavy to lift. But it wasn\'t lying there a little while ago.',
        'Remember what the remote did to your cold cocoa?',
        'Hold the remote, tap the bookcase, and choose REWIND.'] },
      { done: (ctx) => ctx.flag('brunoMoved'), hints: [
        'Bruno is asleep against the front door, and it opens inwards. Noise won\'t wake him.',
        'Mrs. Berg\'s list is on the reception desk. What does Bruno never miss?',
        'Bruno\'s feeder is in the kitchen, and dinner is at six. FAST-FORWARD the feeder.'] },
      { done: (ctx) => ctx.has('note') || ctx.flag('codeOK'), hints: [
        'The door has a new code. Mrs. Berg\'s list says she left Hans a note. What did the note say to do?',
        'Have a good look at the fireplace.',
        'REWIND the burnt paper in the fireplace. If it burns again, the fire is the problem.',
        'Put the fire out first: REWIND the fire, or FAST-FORWARD it, or pour water on it. Then REWIND the burnt paper.'] },
      { done: (ctx) => ctx.flag('codeOK'), hints: ['The note has the new door code on it.', 'Type 4719 on the keypad beside the front door.'] },
      { done: () => false, hints: ['Open the front door.'] },
    ],
  });

  async function openDoor(ctx) {
    if (!ctx.flag('brunoMoved')) { await ctx.say('It\'s unlocked now, but the door opens inwards, and Bruno is lying right up against it.'); return; }
    ctx.sfx('door');
    await ctx.win([
      'You haul the heavy front door open. A blast of icy air... but no snow. The blizzard has stopped.',
      'The stars are out. Across the courtyard, past the pine trees, is the cable-car station. Every window is dark.',
    ]);
  }
})();
