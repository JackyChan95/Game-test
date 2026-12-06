// STORY: BETWEEN THE PAGES
// You opened Grandma's old storybook and fell right in. Everything here is
// made of paper and ink, and the puzzles use the rules of BOOKS:
// - If it's written down, it's true. Rub out letters and the world changes,
//   but only into real words that make sense in the sentence.
// - Small print matters: a star in the text points to a footnote.
// - Paper is paper. It can be folded, cut through, and sketched on.
// - Page numbers, and the words THE END, hold a book together.
// Dot is a runaway full stop who keeps you company. The last puzzle is
// putting Dot back where a full stop belongs.
(function () {
  const { gfx, audio, font } = window.ER;
  const D = gfx.define;
  const ui = ER.ui;

  ER.registerStory({
    id: 'book',
    title: 'Between the Pages',
    blurb: 'You opened Grandma\'s old storybook and fell right in!',
  });

  // ---------------------------------------------------------------- tiles
  D('floor_paper', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.px(3, 5, 1); p.px(12, 12, 1); });
  D('floor_ruled', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 7, 16, 1); p.hline(0, 15, 16, 1); });
  D('floor_boards', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 5, 16, 1); p.hline(0, 11, 16, 1); p.px(4, 2, 1); p.px(11, 8, 1); p.px(7, 14, 1); });
  D('grass_ink', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); for (const [x, y] of [[2, 4], [9, 2], [13, 9], [5, 12]]) { p.px(x, y, 2); p.px(x + 1, y - 1, 2); p.px(x + 2, y, 2); } });
  D('wall_ink', 16, 16, (p) => {
    // A pen-drawn hedge.
    p.rect(0, 0, 16, 16, 0);
    for (const [x, y] of [[4, 4], [12, 4], [8, 9], [3, 12], [13, 12]]) p.ring(x, y, 4, 3);
    p.dither(1, 1, 14, 14, 0, 1);
  });
  D('wall_cottage', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    for (let y = 1; y < 16; y += 5) { p.hline(0, y, 16, 3); for (let x = (y % 2) * 4; x < 16; x += 8) p.vline(x, y, 5, 3); }
    p.px(6, 8, 2); p.px(13, 13, 2);
  });
  D('margin', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 1, 16, 2); p.dither(0, 2, 16, 14, 1); });
  D('river_ink', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1);
    for (let y = 2; y < 16; y += 5) { p.line(1, y + 1, 4, y, 3); p.line(4, y, 8, y + 1, 3); p.line(8, y + 1, 12, y, 3); }
  });
  D('bramble', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0);
    p.line(0, 4, 8, 0, 2); p.line(8, 0, 16, 5, 2); p.line(0, 12, 6, 7, 2); p.line(6, 7, 16, 13, 2); p.line(3, 16, 10, 10, 2);
    for (const [x, y] of [[4, 2], [12, 2], [3, 9], [10, 10], [7, 13], [14, 7]]) { p.px(x, y - 1, 3); p.px(x - 1, y, 3); p.px(x + 1, y, 3); }
  });
  D('tower_wall', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2);
    for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 3); for (let x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) p.vline(x, y, 4, 3); }
  });
  D('floor_stone', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.box(0, 0, 8, 8, 1, 2); p.box(8, 8, 8, 8, 1, 2); });

  // ---------------------------------------------------------------- things
  D('dot_0', 16, 16, (p) => { p.circle(8, 9, 5, 3); p.px(6, 8, 0); p.px(10, 8, 0); p.hline(7, 11, 3, 1); });
  D('dot_1', 16, 16, (p) => { p.circle(8, 10, 5, 3); p.px(6, 9, 0); p.px(10, 9, 0); p.hline(7, 12, 3, 1); });
  D('signpost', 16, 16, (p) => { p.rect(7, 9, 2, 7, 3); p.box(1, 2, 14, 8, 0, 3); p.hline(3, 4, 10, 2); p.hline(3, 6, 7, 2); });
  D('banner', 16, 16, (p) => {
    // A strip of printed paper pinned to the wall.
    p.box(1, 4, 14, 8, 0, 3); p.px(2, 5, 3); p.px(13, 5, 3);
    p.hline(3, 7, 4, 2); p.hline(8, 7, 5, 3); p.hline(3, 9, 9, 2);
  });
  D('footnote', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 1, 16, 2); p.px(2, 6, 3); p.px(1, 7, 3); p.px(3, 7, 3); p.px(2, 8, 3); for (let x = 5; x < 15; x += 2) p.px(x, 7, 2); p.hline(5, 10, 7, 2); });
  D('cdoor', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 1); p.vline(8, 1, 15, 2); p.rect(11, 8, 2, 2, 3); p.px(5, 4, 3); p.px(4, 5, 3); p.px(6, 5, 3); p.px(5, 6, 3); });
  D('cdoor_open', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 0); p.rect(2, 1, 3, 15, 1); });
  D('bed_ink', 16, 16, (p) => { p.box(1, 3, 14, 12, 0, 3); p.rect(2, 4, 12, 3, 1); p.hline(2, 9, 12, 2); p.hline(2, 12, 12, 2); });
  D('fireplace', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.box(1, 2, 14, 14, 1, 3); p.rect(4, 7, 8, 9, 3); p.line(6, 15, 8, 9, 0); p.line(8, 9, 10, 15, 0); p.line(7, 15, 8, 12, 1); });
  D('desk_ink', 16, 16, (p) => { p.box(0, 5, 16, 6, 0, 3); p.rect(1, 11, 2, 5, 3); p.rect(13, 11, 2, 5, 3); });
  D('pencil_on', 16, 16, (p) => { p.box(0, 5, 16, 6, 0, 3); p.rect(1, 11, 2, 5, 3); p.rect(13, 11, 2, 5, 3); p.line(4, 4, 11, 2, 3); p.rect(10, 1, 3, 2, 2); });
  D('shelf_ink', 16, 16, (p) => { p.box(1, 1, 14, 15, 0, 3); p.hline(2, 8, 12, 3); for (let x = 3; x < 13; x += 3) { p.rect(x, 3, 2, 5, x % 2 ? 2 : 1); p.rect(x, 10, 2, 5, x % 2 ? 1 : 2); } });
  D('window_ink', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.box(3, 3, 10, 9, 0, 3); p.vline(8, 3, 9, 3); p.hline(3, 7, 10, 3); p.px(5, 5, 2); p.px(11, 9, 2); });
  D('crow', 16, 16, (p) => { p.rect(3, 6, 8, 5, 3); p.circle(11, 6, 2, 3); p.px(12, 5, 0); p.line(13, 6, 15, 7, 3); p.line(3, 7, 0, 9, 3); p.vline(6, 11, 3, 3); p.vline(8, 11, 3, 3); });
  D('cow', 16, 16, (p) => { p.box(1, 4, 11, 7, 0, 3); p.rect(3, 6, 3, 2, 3); p.rect(8, 8, 2, 2, 3); p.box(11, 2, 5, 5, 0, 3); p.px(13, 4, 3); p.vline(2, 11, 4, 3); p.vline(10, 11, 4, 3); });
  D('troll', 16, 16, (p) => {
    p.circle(8, 5, 4, 3); p.circle(8, 5, 3, 1); p.px(6, 4, 3); p.px(10, 4, 3); p.hline(6, 7, 5, 3);
    p.px(3, 3, 3); p.px(13, 3, 3); p.rbox(3, 9, 10, 7, 2, 3); p.rect(5, 10, 6, 5, 2);
  });
  D('roll', 16, 16, (p) => { p.rbox(3, 7, 10, 7, 3, 3); p.rect(5, 9, 6, 3, 1); p.line(6, 8, 7, 12, 3); p.line(9, 8, 10, 12, 3); });
  D('tollbooth', 16, 16, (p) => { p.box(2, 2, 7, 14, 0, 3); p.rect(3, 4, 5, 4, 1); p.rect(9, 9, 7, 2, 3); p.dither(10, 9, 5, 2, 0); });
  D('tollup', 16, 16, (p) => { p.box(2, 2, 7, 14, 0, 3); p.rect(3, 4, 5, 4, 1); p.rect(9, 0, 2, 10, 3); });
  D('tree_ink', 16, 16, (p) => { p.rect(7, 10, 2, 6, 3); p.circle(8, 6, 6, 3); p.circle(8, 6, 5, 0); p.px(5, 5, 3); p.px(10, 7, 3); p.px(8, 3, 3); });
  D('appletree', 16, 16, (p) => { p.rect(7, 10, 2, 6, 3); p.circle(8, 6, 6, 3); p.circle(8, 6, 5, 0); for (const [x, y] of [[5, 5], [10, 4], [8, 8]]) p.circle(x, y, 1, 2); });
  D('monkey', 16, 16, (p) => { p.circle(8, 6, 4, 3); p.circle(8, 7, 2, 0); p.px(7, 5, 3); p.px(9, 5, 3); p.px(3, 5, 3); p.px(13, 5, 3); p.rect(6, 10, 4, 5, 3); p.line(10, 13, 14, 10, 3); });
  D('coins', 16, 16, (p) => { for (const [x, y] of [[5, 6], [10, 4], [8, 10]]) { p.circle(x, y, 2, 3); p.circle(x, y, 1, 'G'); } });
  D('stone', 16, 16, (p) => { p.rbox(1, 5, 14, 10, 2, 3); p.rect(3, 7, 10, 6, 2); p.px(5, 8, 1); p.px(9, 11, 1); });
  D('note_ink', 16, 16, (p) => { p.circle(6, 11, 2, 3); p.vline(8, 2, 9, 3); p.line(8, 2, 12, 5, 3); });
  D('flame_0', 16, 16, (p) => { p.rect(2, 13, 12, 3, 3); p.circle(8, 10, 5, 3); p.line(8, 1, 4, 9, 3); p.line(8, 1, 12, 9, 3); p.circle(8, 11, 3, 'G'); p.px(5, 4, 3); p.px(12, 5, 3); });
  D('flame_1', 16, 16, (p) => { p.rect(2, 13, 12, 3, 3); p.circle(8, 10, 5, 3); p.line(7, 2, 3, 9, 3); p.line(9, 0, 12, 9, 3); p.circle(8, 11, 3, 'G'); p.px(4, 6, 3); p.px(11, 3, 3); });
  D('horse', 16, 16, (p) => {
    p.rbox(2, 6, 10, 5, 1, 3); p.line(11, 6, 13, 2, 3); p.rbox(11, 1, 5, 4, 1, 3); p.px(13, 2, 3);
    p.vline(3, 11, 5, 3); p.vline(5, 11, 5, 3); p.vline(9, 11, 5, 3); p.vline(11, 11, 5, 3); p.line(2, 7, 0, 11, 3);
  });
  D('hose', 16, 16, (p) => { p.ring(8, 9, 5, 3); p.ring(8, 9, 3, 2); p.line(13, 9, 15, 6, 3); p.rect(14, 4, 2, 3, 2); p.line(3, 9, 0, 9, 3); });
  D('trough', 16, 16, (p) => { p.box(1, 6, 14, 7, 1, 3); p.rect(2, 7, 12, 2, 2); p.hline(3, 8, 3, 0); p.vline(2, 13, 3, 3); p.vline(13, 13, 3, 3); });
  D('pagecorner', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.line(15, 2, 2, 15, 3); for (let k = 3; k < 16; k++) p.hline(16 - k + 2, k, k - 2, k % 2 ? 1 : 2); });
  D('stump', 16, 16, (p) => { p.rbox(2, 8, 12, 8, 2, 3); p.ring(8, 8, 5, 3); p.circle(8, 8, 4, 1); p.ring(8, 8, 2, 2); });
  D('stump_sc', 16, 16, (p) => { p.rbox(2, 8, 12, 8, 2, 3); p.ring(8, 8, 5, 3); p.circle(8, 8, 4, 1); p.line(5, 1, 9, 8, 3); p.line(11, 1, 7, 8, 3); p.ring(5, 2, 2, 3); p.ring(11, 2, 2, 3); });
  D('poster', 16, 16, (p) => { p.box(3, 1, 10, 12, 0, 3); p.px(8, 1, 3); p.hline(5, 4, 6, 3); p.hline(5, 7, 6, 2); p.hline(5, 9, 4, 2); p.rect(7, 13, 2, 3, 3); });
  D('postbare', 16, 16, (p) => { p.rect(7, 5, 2, 11, 3); p.px(8, 4, 3); });
  D('boat_ink', 16, 16, (p) => { p.line(1, 8, 15, 8, 3); p.line(1, 8, 4, 13, 3); p.line(15, 8, 12, 13, 3); p.hline(4, 13, 9, 3); p.line(8, 2, 4, 8, 3); p.line(8, 2, 12, 8, 3); p.dither(5, 9, 7, 3, 1); });
  D('flap', 16, 16, (p) => { p.rect(2, 2, 12, 12, 3); p.rect(3, 3, 10, 10, 2); p.line(2, 2, 13, 13, 1); p.dither(3, 3, 10, 10, 2, 3); p.hline(2, 13, 12, 1); });
  D('chest_ink', 16, 16, (p) => { p.box(1, 5, 14, 10, 1, 3); p.hline(1, 8, 14, 3); p.rect(7, 9, 2, 3, 3); });
  D('chest_open', 16, 16, (p) => { p.box(1, 8, 14, 7, 1, 3); p.box(1, 2, 14, 5, 0, 3); p.rect(2, 9, 12, 2, 3); });
  D('notepad', 16, 16, (p) => { p.box(3, 3, 10, 12, 0, 3); for (let x = 4; x < 13; x += 2) p.px(x, 2, 3); p.px(10, 12, 3); p.hline(4, 14, 9, 2); });
  D('sketchdoor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); for (let y = 1; y < 16; y += 2) { p.px(2, y, 1); p.px(13, y, 1); } for (let x = 2; x < 14; x += 2) p.px(x, 1, 1); p.px(10, 9, 1); });
  D('realdoor', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 2); p.rect(3, 2, 10, 13, 1); p.rect(10, 8, 2, 2, 3); });
  D('locker', 16, 16, (p) => { p.box(2, 0, 12, 16, 1, 3); p.vline(8, 0, 16, 3); p.hline(4, 3, 3, 3); p.hline(10, 3, 3, 3); p.rect(9, 7, 3, 3, 3); p.px(10, 8, 0); });
  D('locker_open', 16, 16, (p) => { p.box(2, 0, 12, 16, 3, 3); p.box(8, 0, 6, 16, 1, 3); p.hline(4, 10, 3, 1); });
  D('sign_deadend', 16, 16, (p) => { p.rect(7, 10, 2, 6, 3); p.box(0, 1, 16, 9, 0, 3); p.hline(2, 4, 5, 3); p.hline(9, 4, 5, 3); p.hline(2, 6, 12, 2); });
  D('sign_dead', 16, 16, (p) => { p.rect(7, 10, 2, 6, 3); p.box(0, 1, 16, 9, 0, 3); p.hline(2, 4, 5, 3); p.rect(9, 3, 5, 3, 1); p.px(9, 3, 3); p.px(13, 5, 3); });
  D('shop', 16, 16, (p) => { p.box(1, 4, 14, 12, 0, 3); p.rect(1, 1, 14, 4, 3); p.hline(3, 2, 10, 0); p.box(5, 9, 6, 7, 1, 3); p.rect(2, 7, 2, 2, 2); p.rect(12, 7, 2, 2, 2); });
  D('shop_bare', 16, 16, (p) => { p.box(1, 4, 14, 12, 0, 3); p.rect(1, 1, 14, 4, 3); p.rect(4, 2, 8, 2, 1); p.box(5, 9, 6, 7, 1, 3); p.rect(2, 7, 2, 2, 2); p.rect(12, 7, 2, 2, 2); });
  D('worm_0', 16, 16, (p) => { for (const [x, y] of [[3, 12], [6, 11], [9, 12], [12, 10]]) p.circle(x, y, 2, 3); p.circle(12, 8, 3, 3); p.px(11, 7, 0); p.px(13, 7, 0); p.rect(12, 3, 1, 3, 3); });
  D('worm_1', 16, 16, (p) => { for (const [x, y] of [[3, 11], [6, 12], [9, 11], [12, 10]]) p.circle(x, y, 2, 3); p.circle(12, 8, 3, 3); p.px(11, 7, 0); p.px(13, 7, 0); p.rect(12, 3, 1, 3, 3); });
  D('worm_sleep', 16, 16, (p) => { p.ring(8, 10, 5, 3); p.ring(8, 10, 2, 3); p.circle(13, 8, 2, 3); p.hline(12, 8, 2, 0); });
  D('theend', 16, 16, (p) => { p.box(0, 3, 16, 10, 0, 3); p.hline(2, 7, 5, 3); p.hline(2, 9, 5, 3); p.rect(9, 5, 5, 6, 1); p.px(9, 5, 0); p.px(13, 10, 0); p.px(11, 5, 0); });
  D('theend_ok', 16, 16, (p) => { p.box(0, 3, 16, 10, 0, 3); p.hline(2, 7, 5, 3); p.hline(2, 9, 5, 3); p.hline(9, 7, 5, 3); p.hline(9, 9, 5, 3); });
  D('strip', 16, 16, (p) => { p.box(0, 4, 16, 8, 0, 3); for (let x = 2; x < 15; x += 4) p.hline(x, 7, 3, 2); for (let x = 1; x < 15; x += 5) p.hline(x, 9, 3, 2); });
  D('strip_done', 16, 16, (p) => { p.box(0, 4, 16, 8, 0, 3); p.hline(2, 7, 9, 2); p.hline(2, 9, 6, 2); p.circle(10, 9, 1, 3); });
  const dragon = (p, j) => {
    // A scribbly pencil doodle of a dragon, wobbling as if freshly drawn.
    p.ring(7, 10, 4, 2); p.ring(7, 10, 3, 1);                         // body
    p.line(9, 7, 12, 3, 2); p.ring(13, 3, 2, 2); p.px(14, 2, 3);      // neck, head, eye
    p.line(15, 4, 16, 6, 2); p.line(13, 5, 16, 6, 2);                 // open jaws
    p.line(5, 7, 2, 1 + j, 2); p.line(2, 1 + j, 8, 5, 2); p.line(4, 3 + j, 6, 6, 1); // wing
    p.line(3, 11, 0, 8 + j, 2); p.px(0, 7 + j, 2);                    // tail
    p.line(5, 13, 4, 15, 2); p.line(9, 13, 10, 15, 2);               // legs
    p.px(16 - 1, 8 + j, 1); p.px(14, 9 - j, 1);                       // smoke puffs
  };
  D('doodle_0', 16, 16, (p) => dragon(p, 0));
  D('doodle_1', 16, 16, (p) => dragon(p, 1));
  D('pagenum', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 1, 16, 2); p.dither(0, 2, 16, 14, 1); });
  D('bitten', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 1, 16, 2); p.circle(9, 9, 4, 2); p.circle(12, 6, 2, 2); for (const [x, y] of [[5, 7], [7, 13], [13, 10]]) p.px(x, y, 3); });

  // ---------------------------------------------------------------- music
  // A music-box waltz, like a bedtime story.
  audio.tracks.storybook = {
    bpm: 108,
    voices: [
      { type: 'triangle', vol: 0.06, notes: `
        E5:1 G5:1 C6:1 | B5:2 G5:1 | A5:1 F5:1 A5:1 | G5:3
        E5:1 D5:1 C5:1 | D5:1 E5:1 G5:1 | F5:1 E5:1 D5:1 | C5:3
        E5:1 G5:1 C6:1 | B5:2 D6:1 | C6:1 A5:1 F5:1 | E5:3
        F5:1 D5:1 B4:1 | C5:1 E5:1 G5:1 | D5:1 B4:1 G4:1 | C5:3` },
      { type: 'sine', vol: 0.07, notes: `
        C3:1 G3:1 G3:1 | G2:1 G3:1 G3:1 | F2:1 C3:1 C3:1 | C3:1 G3:1 G3:1
        A2:1 E3:1 E3:1 | G2:1 D3:1 D3:1 | G2:1 B2:1 B2:1 | C3:1 G3:1 G3:1
        C3:1 G3:1 G3:1 | G2:1 G3:1 G3:1 | F2:1 C3:1 C3:1 | A2:1 E3:1 E3:1
        D3:1 A3:1 A3:1 | C3:1 G3:1 G3:1 | G2:1 D3:1 D3:1 | C3:1 G3:1 C4:1` },
    ],
  };

  // ---------------------------------------------------------------- helpers
  const BK = (ER.book = {});
  BK.tiny = (g, x, y, str, shade) => ER.dream.tiny(g, x, y, str, shade);

  // Dot, the runaway full stop. `lines(ctx)` says what Dot says right now.
  BK.dot = (x, y, lines, extra) => Object.assign({
    id: 'dot', x, y, frames: ['dot_0', 'dot_1'], frameTime: 40,
    onInteract: async (ctx) => { ctx.sfx('blip'); await ctx.say(...[].concat(lines(ctx))); },
  }, extra || {});

  // ---------------------------------------------------------- word erasing
  // A sentence with one word in CAPITALS. With the pencil's eraser you can rub
  // out letters of that word, or trace faint rubbed-out letters back in.
  // The page only keeps a change if the result is a real word that makes
  // sense in the sentence ("ok"). Real words that make no sense ("silly")
  // and non-words creep back at once.
  const txt = (g, s, x, y, shade) => font.draw(g, s, x, y, gfx.ui(shade == null ? 3 : shade));
  class EraseLayer extends ui.Layer {
    constructor(o) {
      super();
      this.o = o; this.word = o.word; this.gone = o.gone ? o.gone.slice() : o.word.split('').map(() => false);
      this.i = 0; this.msg = o.prompt || 'Rub out a letter, or trace one back.';
    }
    current() { return this.word.split('').filter((c, k) => !this.gone[k]).join(''); }
    toggle(k) {
      this.gone[k] = !this.gone[k];
      const w = this.current();
      const r = this.o.check(w);
      if (r.ok) { audio.sfx(this.gone[k] ? 'cancel' : 'blip'); this.msg = r.msg || ''; if (r.close) { this.t = 0; this.closing = 40; } }
      else { this.gone[k] = !this.gone[k]; audio.sfx('error'); this.msg = r.msg; }
    }
    update(inp) {
      if (this.closing) { if (--this.closing <= 0) this.done(this.result()); return; }
      const n = this.word.length;
      if (inp.repeat('left')) { this.i = (this.i + n - 1) % n; audio.sfx('move'); }
      if (inp.repeat('right')) { this.i = (this.i + 1) % n; audio.sfx('move'); }
      if (inp.pressed('A')) this.toggle(this.i);
      else if (inp.pressed('B') || inp.pressed('START')) { audio.sfx('cancel'); this.done(this.result()); }
    }
    result() { return { word: this.current(), gone: this.gone.slice() }; }
    letterX(k) { const n = this.word.length; return Math.round(80 - (n * 16) / 2) + k * 16; }
    click(x, y, inp) {
      if (this.closing) return;
      if (y >= 46 && y < 70) { for (let k = 0; k < this.word.length; k++) if (x >= this.letterX(k) && x < this.letterX(k) + 16) { this.i = k; this.toggle(k); return; } }
      if (y >= 122) inp.pulse('B');
    }
    draw(g) {
      ui.frame(g, 4, 4, 152, 136);
      const lines = font.wrap(this.o.before + this.current() + this.o.after, 23);
      lines.slice(0, 3).forEach((l, k) => txt(g, l, 11, 12 + k * 10));
      // The word, big, with faint rubbed-out letters.
      for (let k = 0; k < this.word.length; k++) {
        const x = this.letterX(k), ch = this.word[k];
        g.save(); g.translate(x + 2, 50); g.scale(2, 2);
        txt(g, ch, 0, 0, this.gone[k] ? 1 : 3);
        g.restore();
        if (k === this.i && !this.closing && (this.t >> 4) % 2 === 0) { g.fillStyle = gfx.ui(3); g.fillRect(x + 2, 68, 11, 2); }
      }
      font.wrap(this.msg, 23).slice(0, 4).forEach((l, k) => txt(g, l, 11, 78 + k * 10, 2));
      if (!this.closing) ui.button(g, 'DONE', 116, 124);
    }
  }
  BK.EraseLayer = EraseLayer;

  // An erasable sentence. o: { key, before, word, after, ok: {WORD: {msg,
  // close}}, silly: [...], onChange(ctx, word), locked(ctx) }.
  // Returns an onInteract handler. The current word is ctx.flag('w_'+key).
  BK.word = (ctx, key, def) => ctx.flag('w_' + key) || def;
  BK.sentence = (o) => async (ctx) => {
    const word = BK.word(ctx, o.key, o.word);
    const text = o.before + word + o.after;
    if (!ctx.has('pencil') || (o.locked && o.locked(ctx))) {
      await ctx.paper({ lines: font.wrap(text, 21), center: false });
      if (o.locked && o.locked(ctx) && ctx.has('pencil')) await ctx.say('The new word has soaked right into the page. The ink is dry. It won\'t rub out now.');
      return;
    }
    const r = await ctx.open(new EraseLayer({
      word: o.word, gone: ctx.flag('g_' + o.key), before: o.before, after: o.after,
      check: (w) => {
        if (w === o.word) return { ok: true, msg: 'Back the way it was.' };
        if (o.ok[w]) return { ok: true, msg: o.ok[w].msg, close: o.ok[w].close };
        if (!w) return { ok: false, msg: 'A sentence with a hole in it? Never. The letter creeps back.' };
        if ((o.silly || []).includes(w)) return { ok: false, msg: `"${w}" is a real word, but it makes no sense there. The letter creeps back.` };
        return { ok: false, msg: `"${w}" isn't a word at all. The letter creeps back.` };
      },
    }));
    if (!r) return;
    ctx.set('w_' + o.key, r.word); ctx.set('g_' + o.key, r.gone);
    if (o.onChange) await o.onChange(ctx, r.word);
  };
})();
