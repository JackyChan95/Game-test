// STORY: THE FRIENDLY GHOST
// You're a ghost. A hundred years ago you hid a birthday present for your
// little sister Rose, and never got to give it to her. Now Rose's
// great-great-granddaughter Nell lives in the house, and it's her birthday.
// The puzzles use GHOST rules (mostly from old folklore):
// 1. Walls are no trouble. Floors are.
// 2. Salt and running water stop a ghost. You can't cross them.
// 3. Your hands go right through things, but you can climb inside anything
//    HOLLOW and work it like a puppet. Inside it you can carry things and
//    cross salt, but you can't float through walls any more.
// 4. The living can't see or hear you. Animals can.
// 5. Ghosts are cold. Very, very cold.
// Squeak, a ghost mouse, hangs around the house giving advice.
(function () {
  const { gfx, audio } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'ghost',
    title: 'The Friendly Ghost',
    blurb: 'You\'re a ghost with one last job: deliver a 100-year-old present!',
  });

  // ---------------------------------------------------------------- tiles
  D('wall_house', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3);
    for (let x = 2; x < 16; x += 4) p.vline(x, 3, 9, 1);
    p.rect(0, 12, 16, 1, 3); p.rect(0, 13, 16, 3, 1); p.hline(0, 15, 16, 3);
  });
  D('wall_attic', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3);
    for (let y = 0; y < 16; y += 4) p.rect(0, y, 16, 3, 2);
    p.vline(5, 0, 3, 3); p.vline(11, 4, 3, 3); p.vline(3, 8, 3, 3); p.vline(13, 12, 3, 3);
    p.px(8, 1, 1); p.px(2, 5, 1); p.px(9, 9, 1); p.px(6, 13, 1);
  });
  D('floor_wood', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.hline(0, 0, 16, 2); p.hline(0, 8, 16, 2); p.vline(6, 1, 7, 2); p.vline(12, 9, 7, 2); p.px(3, 4, 2); p.px(10, 12, 2); });
  D('floor_tiles', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.hline(0, 0, 16, 1); p.vline(0, 0, 16, 1); p.hline(0, 8, 16, 1); p.vline(8, 0, 16, 1); p.px(4, 4, 1); p.px(12, 12, 1); });
  D('floor_cellar', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.box(0, 0, 8, 8, 2, 1); p.box(8, 8, 8, 8, 2, 1); p.px(4, 11, 1); p.px(12, 3, 1); });
  D('floor_carpet', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.dither(0, 0, 16, 16, 0); p.px(4, 4, 2); p.px(12, 12, 2); });
  D('salt_line', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); for (let k = 0; k < 40; k++) p.px((k * 7) % 16, 5 + ((k * 5) % 6), 0); });
  D('salt_carpet', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.dither(0, 0, 16, 16, 0); for (let k = 0; k < 40; k++) p.px((k * 7) % 16, 5 + ((k * 5) % 6), 3); p.hline(0, 4, 16, 0); p.hline(0, 11, 16, 0); });
  D('water_run', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(2, 0, 12, 16, 2);
    for (let y = 1; y < 16; y += 5) { p.line(3, y, 6, y + 2, 0); p.line(9, y + 1, 12, y + 3, 0); }
  });
  D('water_ice', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(2, 0, 12, 16, 0); p.line(4, 2, 9, 7, 1); p.line(9, 7, 7, 13, 1); p.line(9, 7, 13, 6, 1); });

  // ---------------------------------------------------------------- you
  D('ghost_0', 16, 16, (p) => {
    p.rbox(3, 1, 10, 13, 0, 3); p.rect(4, 2, 8, 12, 0);
    p.rect(3, 13, 2, 3, 3); p.rect(7, 13, 2, 3, 3); p.rect(11, 13, 2, 3, 3); p.px(4, 14, 0); p.px(8, 14, 0); p.px(12, 14, 0);
    p.rect(5, 5, 2, 3, 3); p.rect(9, 5, 2, 3, 3); p.hline(7, 10, 2, 2);
  });
  D('ghost_up', 16, 16, (p) => {
    p.rbox(3, 1, 10, 13, 0, 3); p.rect(4, 2, 8, 12, 0);
    p.rect(3, 13, 2, 3, 3); p.rect(7, 13, 2, 3, 3); p.rect(11, 13, 2, 3, 3); p.px(4, 14, 0); p.px(8, 14, 0); p.px(12, 14, 0);
  });
  D('ghost_side', 16, 16, (p) => {
    p.rbox(3, 1, 10, 13, 0, 3); p.rect(4, 2, 8, 12, 0);
    p.rect(3, 13, 2, 3, 3); p.rect(7, 13, 2, 3, 3); p.rect(11, 13, 2, 3, 3); p.px(4, 14, 0); p.px(8, 14, 0); p.px(12, 14, 0);
    p.rect(4, 5, 2, 3, 3); p.rect(8, 5, 2, 3, 3);
  });

  // ---------------------------------------------------------------- vessels
  D('armour', 16, 16, (p) => {
    p.rbox(5, 0, 6, 6, 1, 3); p.hline(6, 3, 4, 3); p.px(8, 4, 3);
    p.rbox(3, 6, 10, 6, 1, 3); p.vline(8, 7, 4, 2);
    p.rect(4, 12, 3, 4, 3); p.rect(9, 12, 3, 4, 3); p.rect(5, 12, 1, 3, 1); p.rect(10, 12, 1, 3, 1);
  });
  D('toymouse', 16, 16, (p) => {
    p.rbox(3, 8, 9, 6, 1, 3); p.circle(12, 10, 2, 3); p.circle(12, 10, 1, 1); p.px(13, 11, 3);
    p.circle(9, 7, 2, 3); p.circle(9, 7, 1, 2); p.line(3, 11, 0, 13, 3);
    p.rect(6, 5, 1, 3, 3); p.rect(5, 4, 3, 1, 3); // the wind-up key
    p.px(5, 14, 3); p.px(10, 14, 3);
  });
  D('puppet', 16, 16, (p) => {
    p.vline(4, 0, 6, 2); p.vline(11, 0, 6, 2); p.vline(8, 0, 2, 2);
    p.circle(8, 4, 2, 3); p.circle(8, 4, 1, 0);
    p.rect(6, 7, 4, 5, 3); p.rect(7, 8, 2, 3, 1);
    p.line(6, 7, 4, 6, 3); p.line(10, 7, 11, 6, 3);
    p.line(7, 12, 6, 15, 3); p.line(9, 12, 10, 15, 3);
  });
  D('teddy', 16, 16, (p) => {
    p.circle(4, 3, 2, 3); p.circle(12, 3, 2, 3); p.circle(8, 6, 4, 3); p.circle(8, 6, 3, 1);
    p.px(6, 5, 3); p.px(10, 5, 3); p.rect(7, 7, 2, 1, 3);
    p.circle(8, 12, 4, 3); p.circle(8, 12, 3, 1); p.circle(8, 12, 1, 0);
    p.line(12, 12, 15, 9, 2); p.px(15, 8, 3); // the pull string
  });

  // ---------------------------------------------------------------- people & pets
  D('squeak_0', 16, 16, (p) => { p.circle(8, 10, 4, 3); p.circle(8, 10, 3, 0); p.circle(5, 6, 2, 3); p.circle(11, 6, 2, 3); p.px(6, 9, 3); p.px(10, 9, 3); p.line(12, 12, 15, 9, 3); });
  D('squeak_1', 16, 16, (p) => { p.circle(8, 9, 4, 3); p.circle(8, 9, 3, 0); p.circle(5, 5, 2, 3); p.circle(11, 5, 2, 3); p.px(6, 8, 3); p.px(10, 8, 3); p.line(12, 11, 15, 12, 3); });
  D('cat_sleep', 16, 16, (p) => { p.rbox(2, 8, 12, 7, 2, 3); p.circle(4, 9, 3, 3); p.circle(4, 9, 2, 2); p.px(2, 6, 3); p.px(6, 6, 3); p.hline(3, 9, 2, 3); p.line(13, 12, 15, 9, 3); });
  D('cat_sit', 16, 16, (p) => {
    p.circle(8, 5, 4, 3); p.circle(8, 5, 3, 2); p.line(4, 3, 5, 0, 3); p.line(12, 3, 11, 0, 3);
    p.rect(6, 4, 1, 2, 0); p.rect(10, 4, 1, 2, 0); p.px(8, 7, 3);
    p.rbox(4, 9, 8, 7, 2, 3); p.line(12, 14, 15, 10, 3);
  });
  D('basket', 16, 16, (p) => { p.rbox(1, 9, 14, 7, 1, 3); for (let x = 3; x < 14; x += 3) p.vline(x, 10, 5, 2); });
  D('dad_0', 16, 16, (p) => {
    p.circle(8, 4, 3, 3); p.circle(8, 4, 2, 1); p.hline(5, 1, 7, 3); p.px(7, 4, 3); p.px(9, 4, 3);
    p.rbox(4, 8, 8, 8, 0, 3); p.rect(5, 9, 6, 6, 0); p.hline(5, 11, 6, 2); // apron
  });
  D('dad_1', 16, 16, (p) => {
    p.circle(8, 4, 3, 3); p.circle(8, 4, 2, 1); p.hline(5, 1, 7, 3); p.px(7, 4, 3); p.px(9, 4, 3);
    p.rbox(4, 8, 8, 8, 0, 3); p.rect(5, 9, 6, 6, 0); p.hline(5, 11, 6, 2); p.line(11, 9, 14, 7, 3);
  });
  D('bed', 16, 16, (p) => { p.box(0, 1, 16, 15, 1, 3); p.rect(1, 2, 14, 4, 0); p.dither(1, 7, 14, 8, 2); });
  D('bed_nell', 16, 16, (p) => { p.box(0, 1, 16, 15, 1, 3); p.rect(1, 2, 14, 4, 0); p.circle(8, 5, 3, 3); p.circle(8, 5, 2, 2); p.rbox(1, 7, 14, 8, 2, 3); p.dither(2, 8, 12, 6, 1); });

  // ---------------------------------------------------------------- house things
  D('hatch_shut', 16, 16, (p) => { p.box(1, 1, 14, 14, 1, 3); p.hline(2, 5, 12, 2); p.hline(2, 10, 12, 2); p.ring(8, 8, 2, 3); });
  D('hatch_open', 16, 16, (p) => { p.box(1, 1, 14, 14, 3, 3); p.rect(5, 2, 1, 13, 1); p.rect(10, 2, 1, 13, 1); for (let y = 4; y < 15; y += 4) p.hline(5, y, 6, 1); });
  D('cupboard', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 2); p.vline(8, 1, 15, 3); p.rect(9, 7, 2, 2, 1); });
  D('cupboard_open', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 3); p.rect(2, 1, 3, 15, 1); });
  D('box_junk', 16, 16, (p) => { p.box(1, 5, 14, 11, 1, 3); p.hline(1, 8, 14, 3); p.vline(8, 5, 3, 3); });
  D('rocking', 16, 16, (p) => { p.line(1, 13, 8, 15, 3); p.line(8, 15, 15, 13, 3); p.rbox(3, 6, 9, 5, 1, 3); p.circle(12, 5, 2, 3); p.vline(5, 11, 3, 3); p.vline(10, 11, 3, 3); });
  D('pamphlet', 16, 16, (p) => { p.box(4, 5, 9, 8, 0, 3); p.hline(6, 7, 5, 2); p.hline(6, 9, 4, 2); p.px(9, 11, 3); });
  D('roundwin', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.circle(8, 7, 5, 3); p.circle(8, 7, 4, 2); p.px(6, 5, 0); p.px(10, 6, 0); p.vline(8, 3, 9, 3); p.hline(4, 7, 9, 3); });
  D('dresser', 16, 16, (p) => { p.box(1, 2, 14, 14, 1, 3); p.hline(2, 7, 12, 3); p.hline(2, 11, 12, 3); p.px(8, 9, 3); p.px(8, 13, 3); });
  D('tin', 16, 16, (p) => { p.box(4, 6, 8, 6, 2, 3); p.hline(4, 8, 8, 1); });
  D('fridge', 16, 16, (p) => { p.box(1, 0, 14, 16, 0, 3); p.hline(1, 6, 14, 3); p.vline(12, 2, 3, 3); p.vline(12, 8, 4, 3); p.rect(2, 14, 12, 2, 3); });
  D('oven', 16, 16, (p) => { p.box(1, 2, 14, 14, 1, 3); p.box(3, 7, 10, 7, 3, 3); p.rect(4, 8, 8, 1, 2); for (let x = 3; x < 14; x += 3) p.px(x, 4, 3); });
  D('table', 16, 16, (p) => { p.box(0, 4, 16, 8, 0, 3); p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3); });
  D('table_cake', 16, 16, (p) => { p.box(0, 4, 16, 8, 0, 3); p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3); p.box(4, 0, 8, 7, 0, 3); p.hline(5, 3, 6, 2); p.vline(8, -2, 2, 3); });
  D('door_cellar', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 2); p.rect(10, 8, 2, 2, 0); p.rect(10, 10, 1, 2, 3); });
  D('door_cellar_open', 16, 16, (p) => { p.rect(1, 0, 14, 16, 3); p.rect(2, 1, 12, 15, 3); for (let y = 4; y < 16; y += 4) p.hline(3, y, 10, 1); });
  D('mat', 16, 16, (p) => { p.box(1, 4, 14, 9, 2, 3); p.dither(2, 5, 12, 7, 1); });
  D('keyhook', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.box(3, 5, 10, 4, 1, 3); p.px(6, 9, 3); p.px(10, 9, 3); });
  D('key_small', 16, 16, (p) => { p.ring(5, 8, 2, 3); p.hline(7, 8, 7, 3); p.vline(12, 8, 3, 3); p.vline(10, 8, 2, 3); });
  D('toybox', 16, 16, (p) => { p.box(1, 6, 14, 10, 1, 3); p.circle(5, 5, 2, 3); p.rect(9, 2, 4, 4, 2); });
  D('pipe_wall', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.rect(6, 0, 4, 16, 1); p.vline(6, 0, 16, 3); p.vline(9, 0, 16, 3); p.rect(5, 6, 6, 2, 3); p.px(8, 15, 0); });
  D('pipe_ice', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.rect(6, 0, 4, 16, 0); p.vline(6, 0, 16, 3); p.vline(9, 0, 16, 3); p.rect(5, 6, 6, 2, 3); p.px(5, 10, 0); p.px(10, 12, 0); p.px(4, 3, 0); });
  D('boiler', 16, 16, (p) => { p.box(2, 0, 12, 16, 1, 3); p.box(5, 8, 6, 5, 3, 3); p.rect(6, 10, 4, 2, 'G'); p.ring(8, 4, 2, 3); });
  D('trunk', 16, 16, (p) => { p.box(1, 5, 14, 10, 1, 3); p.hline(1, 8, 14, 3); p.rect(7, 8, 3, 4, 'G'); p.vline(4, 5, 10, 3); p.vline(12, 5, 10, 3); });
  D('trunk_open', 16, 16, (p) => { p.box(1, 9, 14, 6, 3, 3); p.box(1, 1, 14, 7, 1, 3); p.vline(4, 1, 7, 3); p.vline(12, 1, 7, 3); });
  D('crate', 16, 16, (p) => { p.box(1, 3, 14, 13, 1, 3); p.line(2, 4, 13, 14, 2); p.line(13, 4, 2, 14, 2); });
  D('stairs_up', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); for (let k = 0; k < 4; k++) p.rect(0, k * 4, 16 - k * 3, 3, 1 + (k % 2)); });
  D('cellwin', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.box(3, 4, 10, 7, 3, 1); p.vline(8, 4, 7, 1); });
  D('cellwin_frost', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.box(3, 4, 10, 7, 0, 1); p.vline(8, 4, 7, 1); p.px(5, 6, 2); p.px(6, 7, 2); p.px(10, 6, 2); p.px(11, 8, 2); });
  D('hook_empty', 16, 16, (p) => { p.rect(7, 2, 2, 3, 3); p.line(8, 5, 8, 8, 3); p.line(8, 8, 10, 7, 3); });
  D('shelf', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.rect(1, 10, 14, 2, 3); p.rect(3, 5, 2, 5, 1); p.rect(6, 6, 3, 4, 0); p.rect(11, 4, 2, 6, 1); });
  D('door_ajar', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.dither(0, 0, 16, 16, 0); p.rect(0, 0, 3, 16, 3); p.rect(13, 0, 3, 16, 3); p.rect(3, 0, 7, 16, 2); p.vline(10, 0, 16, 3); p.rect(0, 13, 16, 3, 1); for (let x = 0; x < 16; x++) p.px(x, 13 + (x * 5) % 3, 0); });
  D('moonwin', 16, 16, (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 0, 16, 2, 3); p.box(2, 3, 12, 10, 3, 1); p.vline(8, 3, 10, 1); p.circle(11, 6, 2, 0); p.circle(12, 5, 1, 3); });
  D('nightlight', 16, 16, (p) => { p.rect(5, 12, 6, 3, 3); p.circle(8, 8, 4, 3); p.circle(8, 8, 3, 'G'); });
  D('musicbox', 16, 16, (p) => { p.box(2, 6, 12, 8, 1, 3); p.box(2, 3, 12, 4, 0, 3); p.rect(7, 9, 2, 2, 'G'); p.line(14, 9, 16, 7, 3); });

  // ---------------------------------------------------------------- music
  audio.tracks.haunt = {
    bpm: 72,
    voices: [
      { type: 'triangle', vol: 0.06, notes: `
        E4:1 G4:1 B4:2 | A4:1 F#4:1 D#4:2 | E4:1 G4:1 B4:1 E5:1 | D#5:4
        C5:1 B4:1 A4:2 | G4:1 F#4:1 E4:2 | F#4:1 G4:1 A4:1 B4:1 | E4:4` },
      { type: 'sine', vol: 0.06, notes: `E2:4 | B1:4 | E2:4 | B1:4 | A1:4 | E2:4 | B1:4 | E2:4` },
    ],
  };
  // Rose's lullaby, from the music box.
  audio.tracks.lullaby = {
    bpm: 84,
    voices: [
      { type: 'triangle', vol: 0.07, notes: `
        G5:1 E5:1 C5:1 | E5:1 G5:1 C6:1 | B5:1 A5:1 G5:1 | E5:3
        F5:1 A5:1 F5:1 | E5:1 G5:1 E5:1 | D5:1 E5:1 D5:1 | C5:3` },
      { type: 'sine', vol: 0.05, notes: `C3:3 | C3:3 | G2:3 | C3:3 | F2:3 | C3:3 | G2:3 | C3:3` },
    ],
  };

  // ---------------------------------------------------------------- helpers
  const GH = (ER.ghost = {});
  GH.isGhost = (ctx) => !ctx.flag('vessel');
  GH.vessel = (ctx) => ctx.flag('vessel');

  // Draw the player as a bobbing see-through ghost, or as the thing you're in.
  GH.drawPlayer = (g, x, y, ctx, p) => {
    const v = ctx.flag('vessel');
    if (v) { gfx.blit(g, GH.sprites[v], x, y - 2, p.dir === 'left'); return true; }
    const bob = Math.round(Math.sin(ctx.frame / 14) * 1.5);
    const s = p.dir === 'up' ? 'ghost_up' : p.dir === 'down' ? 'ghost_0' : 'ghost_side';
    g.save(); g.globalAlpha = 0.85; gfx.blit(g, s, x, y - 4 + bob, p.dir === 'right'); g.restore();
    return true;
  };
  GH.sprites = { armour: 'armour', mouse: 'toymouse', puppet: 'puppet', teddy: 'teddy' };

  // Ghost walls ('w' tiles) only stop you when you're inside something solid.
  // Salt tiles ('s' and 'S') only stop ghosts. Call on each room's objects.
  GH.prepare = (room) => {
    room.map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === 'w') room.objects.push({ id: `wall_${x}_${y}`, x, y, draw: () => {}, visible: (ctx) => !!ctx.flag('vessel') });
      if (ch === 's' || ch === 'S') room.objects.push({ id: `salt_${x}_${y}`, x, y, draw: () => {}, visible: (ctx) => !ctx.flag('vessel') });
    }));
    return room;
  };
  GH.tiles = (extra) => Object.assign({
    w: { sprite: 'wall_house', text: (ctx) => (ctx.flag('vessel') ? 'A wall. Solid, from in here.' : 'A wall. It looks a lot less solid than it used to.') },
    s: { sprite: 'salt_line', text: (ctx) => (ctx.flag('vessel') ? 'A line of salt. Just salt, from in here.' : 'A line of salt across the floor. Your ghostly toes curl up just looking at it. You can\'t cross it.') },
    S: { sprite: 'salt_carpet', text: (ctx) => (ctx.flag('vessel') ? 'A line of salt. Just salt, from in here.' : 'A line of salt across the carpet. You can\'t cross it.') },
  }, extra || {});

  // A hollow thing you can climb inside. o: { vid, name, x, y, small, inside,
  // text }. Anything you carry stays with the vessel when you float out.
  GH.vesselObj = (o) => Object.assign({
    id: 'v_' + o.vid, x: o.x, y: o.y, sprite: GH.sprites[o.vid], items: o.items || [], vname: o.name,
    visible: (ctx) => ctx.flag('vessel') !== o.vid,
    onInteract: async (ctx, obj) => {
      if (!GH.isGhost(ctx)) { await ctx.say(o.text || `A ${o.name}.`, 'You\'d have to float out of this one first.'); return; }
      if (!await ctx.yes(`${o.text || `A ${o.name}.`} It's hollow inside... Climb in?`)) return;
      GH.enter(ctx, o.vid, obj);
      ctx.sfx('door');
      await ctx.say(o.inside);
    },
  }, o.extra || {});
  GH.enter = (ctx, vid, obj) => {
    const p = ctx.player;
    p.x = obj.x; p.y = obj.y;
    ctx.set('vessel', vid);
    const inv = ctx.game.inv; inv.length = 0;
    for (const id of obj.items) inv.push(id);
    inv.push('out');
  };
  GH.leave = async (ctx) => {
    const vid = ctx.flag('vessel'), p = ctx.player;
    const obj = ctx.obj('v_' + vid);
    const ch = ctx.game.room.def.map[p.y][p.x];
    if (ch === 's' || ch === 'S') { await ctx.say('Not here! You\'d float out right into the salt.'); return; }
    obj.x = p.x; obj.y = p.y;
    obj.items = ctx.game.inv.filter((i) => i !== 'out');
    ctx.game.inv.length = 0;
    ctx.set('vessel', null);
    ctx.sfx('cancel');
    await ctx.say(`You float up out of the ${obj.vname}. Ahh, that's better. Nice and see-through again.`);
  };
  GH.outItem = {
    name: 'Float out', desc: 'Leave the thing you\'re inside, and go back to being a ghost. Anything you\'re carrying stays with it.',
    useOnGround: true,
    icon: ['....kkkk....','...kwwwwk...','..kwwwwwwk..','..kwkwwkwk..','..kwkwwkwk..','..kwwwwwwk..','..kwwkkwwk..','..kwwwwwwk..','..kwwwwwwk..','..kwkwwkwk..','..kk.kk.kk..','............'],
    examine: async (ctx) => { if (await ctx.yes('Float out, and go back to being a ghost?')) await GH.leave(ctx); },
    onUse: async (ctx) => { await GH.leave(ctx); },
  };

  // Is the player a ghost right next to (x, y)?
  GH.near = (ctx, x, y) => Math.abs(ctx.player.x - x) + Math.abs(ctx.player.y - y) <= 1;

  // Squeak, the ghost mouse.
  GH.squeak = (x, y, lines, extra) => Object.assign({
    id: 'squeak', x, y, frames: ['squeak_0', 'squeak_1'], frameTime: 36, solid: false,
    draw: (g, sx, sy, ctx) => { g.save(); g.globalAlpha = 0.8; gfx.blit(g, (ctx.frame >> 5) % 2 ? 'squeak_1' : 'squeak_0', sx, sy + Math.round(Math.sin(ctx.frame / 18))); g.restore(); },
    onInteract: async (ctx) => { ctx.sfx('blip'); await ctx.say(...[].concat(lines(ctx))); },
  }, extra || {});

  // The rules, as Squeak tells them.
  GH.rulesPaper = (ctx) => ctx.paper({ title: 'SO YOU\'RE A GHOST!', lines: ['1. Walls: no bother.', '   Floors: bother.', '2. Never cross salt', '   or running water.', '3. Hands go through.', '   Hollow things can', '   be climbed inside.', '4. Animals see you.', '5. You are COLD.'] });
})();
