// PRESS REWIND, stage 4: The Platform (the finale)
// SPOILERS:
// - Out in the wind, the cold kills the remote. The note on the station radio
//   said: warm the batteries up and it comes back. COMBINE it with the warm
//   candle jar.
// - The cable car is snowed on, iced up and locked. REWIND it, one step at a
//   time, and its doors open. The checklist in the hut lists what happened.
// - A rope ties the car to a post. REWIND unties it, FAST-FORWARD rots it away
//   (or thaw the frozen knot with the candle jar and untie it by hand). While
//   it's tied, the car can't go anywhere.
// - The car was brought back UP from the village at 5:20. Get in and REWIND it
//   once more: it slides back down the wire to where it was before. Home!
//   (REWIND it from outside and it goes down without you: point the remote at
//   its little light far down the wire and FAST-FORWARD it back up.)
// - Another way: REWIND the generator, and the car's AUTO START works. Left
//   alone, the car would set off by itself at 8:00, so FAST-FORWARD it from
//   inside (it replays being locked, iced and snowed on first), and away you go.
(function () {
  const RW = ER.rewind;
  const { gfx, font, ui } = ER;
  const D = gfx.define, A = gfx.art;

  // ---------------------------------------------------------------- sprites
  // ---- the platform
  D('rw_cable', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.vline(7, 0, 16, 1); p.vline(8, 0, 16, 2); p.px(3, 5, 1); p.px(12, 11, 'G'); });
  D('rw_bay', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.px(4, 9, 1); p.px(11, 3, 'G'); p.px(13, 13, 2); });
  D('rw_deck_snow', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); for (let y = 0; y < 16; y += 4) p.hline(0, y, 16, 2);
    p.dither(0, 12, 16, 4, 0); p.rect(3, 6, 5, 2, 0); p.px(12, 2, 0); p.px(13, 9, 0);
  });
  function cabin(p, mode) {
    // The grip on the cable, and the arm down to the roof.
    p.rbox(19, 0, 10, 4, 2, 3); p.px(21, 1, 1); p.px(26, 1, 1);
    p.rect(23, 4, 2, 4, 3);
    p.rbox(7, 7, 34, 4, 2, 3);
    p.rbox(3, 10, 42, 21, 1, 3);
    p.rect(6, 13, 36, 8, 3); // windows all the way round
    p.vline(12, 13, 8, 1); p.vline(35, 13, 8, 1);
    p.line(7, 19, 10, 14, 2); p.line(37, 19, 40, 14, 2);
    p.vline(9, 23, 5, 3); p.px(8, 24, 3); p.hline(8, 27, 3, 3); // CAR 1
    p.hline(4, 29, 40, 2);
    if (mode === 'open') {
      p.rect(17, 12, 14, 18, 3); // the doorway
      p.rect(19, 22, 10, 2, 2); p.rect(19, 24, 2, 4, 2); p.rect(27, 24, 2, 4, 2); // a bench inside
      p.vline(16, 12, 18, 2); p.vline(31, 12, 18, 2); // the doors, slid aside
    } else {
      p.rect(17, 12, 14, 18, 2);
      p.vline(23, 12, 18, 3); p.vline(24, 12, 18, 1); // where the doors meet
      p.rect(18, 14, 4, 6, 3); p.rect(26, 14, 4, 6, 3);
    }
    if (mode === 'locked') { p.rect(22, 23, 4, 4, 3); p.px(22, 22, 3); p.px(25, 22, 3); p.hline(23, 21, 2, 3); p.px(24, 24, 1); }
    if (mode === 'iced' || mode === 'snowy') {
      p.dither(4, 11, 40, 19, 0);
      for (const x of [5, 9, 14, 20, 27, 32, 38, 42]) p.vline(x, 29, 3, 0);
      p.dither(6, 13, 36, 8, 1, 1);
    }
    if (mode === 'snowy') {
      // A thick cap of snow on the roof, and a drift right up to the windows.
      p.rbox(5, 4, 38, 8, 0, 2); p.circle(13, 5, 3, 0); p.circle(33, 5, 3, 0); p.circle(18, 4, 2, 0); p.circle(29, 4, 2, 0);
      p.rbox(19, 0, 10, 4, 2, 3); p.rect(23, 4, 2, 2, 3);
      p.rect(3, 23, 42, 8, 0); for (const x of [6, 12, 19, 26, 33, 40]) p.circle(x, 23, 2, 0);
      p.hline(3, 31, 42, 2); p.px(10, 26, 1); p.px(30, 28, 1); p.px(38, 25, 1);
    }
  }
  for (const m of ['open', 'locked', 'iced', 'snowy']) D('rw_car_' + m, 48, 32, (p) => cabin(p, m));
  // The mooring post (bottom half) and its rope up to the car (top half).
  const post = (p) => { p.rect(6, 19, 4, 13, 2); p.vline(6, 19, 13, 3); p.vline(9, 19, 13, 3); p.box(5, 17, 6, 3, 1, 3); p.rect(5, 16, 6, 1, 0); p.hline(5, 31, 6, 3); };
  D('rw_moor_tied', 32, 32, (p) => {
    post(p);
    p.line(9, 19, 21, 12, 3); p.line(9, 20, 21, 13, 3); p.line(10, 20, 22, 13, 2);
    p.circle(8, 19, 2, 3); p.px(8, 19, 0); p.px(7, 18, 0); // the frozen knot
    p.circle(22, 12, 1, 3);
  });
  D('rw_moor_coil', 32, 32, (p) => { post(p); p.ring(8, 28, 4, 3); p.ring(8, 28, 2, 3); p.px(12, 25, 3); p.px(13, 24, 3); });
  D('rw_moor_snapped', 32, 32, (p) => { post(p); p.line(9, 19, 11, 24, 3); p.px(12, 25, 2); p.px(11, 26, 2); p.px(3, 30, 2); p.px(13, 30, 3); p.px(15, 29, 2); });
  const gen = (p, on, f) => {
    p.rect(25, 0, 3, 9, 3); p.px(26, 1, 2); // the exhaust pipe
    p.rbox(1, 7, 30, 13, 2, 3);
    p.box(3, 9, 13, 8, 1, 3); for (let x = 5; x < 15; x += 2) p.vline(x, 10, 6, 2);
    p.box(19, 9, 9, 6, 0, 3); p.px(21, 11, on ? 'G' : 3); p.rect(24, 11, 2, 2, 3);
    p.hline(1, 20, 30, 3); p.rect(3, 21, 3, 2, 3); p.rect(26, 21, 3, 2, 3);
    if (on) { p.circle(27 + f, 0, 1, 1); p.px(28 - f, 3, 0); }
  };
  D('rw_gen', 32, 24, (p) => gen(p, false, 0));
  D('rw_gen_on1', 32, 24, (p) => gen(p, true, 0));
  D('rw_gen_on2', 32, 24, (p) => gen(p, true, 1));
  const cbox = (p, on) => {
    p.rect(7, 10, 2, 6, 3); p.hline(5, 15, 6, 3);
    p.box(2, 1, 12, 10, 1, 3); p.rect(2, 0, 12, 1, 0);
    p.rect(4, 3, 8, 4, on ? 'G' : 3);
    if (on) { p.hline(5, 4, 4, 3); p.hline(5, 6, 6, 2); }
    p.px(5, 8, on ? 'G' : 3); p.px(8, 8, 2); p.px(11, 8, 2);
  };
  D('rw_cbox', 16, 16, (p) => cbox(p, false));
  D('rw_cbox_on', 16, 16, (p) => cbox(p, true));
  D('rw_lamppost_lit', 16, 32, (p) => {
    p.rect(7, 8, 2, 23, 3); p.hline(5, 31, 6, 3); p.box(4, 2, 8, 7, 'G', 3); p.rect(4, 0, 8, 2, 0);
    p.px(2, 5, 'G'); p.px(13, 5, 'G'); p.px(3, 10, 'G'); p.px(12, 10, 'G'); p.px(7, 11, 'G');
  });
  D('rw_viewer', 16, 16, (p) => {
    p.rect(7, 9, 2, 6, 3); p.hline(4, 15, 8, 3);
    p.rbox(3, 3, 10, 6, 2, 3); p.rect(1, 4, 3, 4, 3); p.rect(12, 4, 3, 4, 3); p.px(2, 5, 1); p.px(13, 5, 1);
    p.rect(6, 6, 4, 1, 3); p.rect(3, 2, 10, 1, 0);
  });
  D('rw_fuelcan', 16, 16, (p) => { p.rbox(3, 5, 10, 10, 2, 3); p.line(5, 7, 10, 13, 3); p.line(10, 7, 5, 13, 3); p.rect(4, 3, 4, 2, 3); p.rect(10, 2, 2, 3, 3); });
  D('rw_torch_hook', 16, 16, (p) => { p.rect(7, 1, 2, 3, 3); p.rbox(6, 4, 4, 9, 2, 3); p.rbox(5, 11, 6, 4, 3, 3); p.px(7, 13, 1); p.px(8, 13, 1); });

  // ---- inside the cable car
  const frame = (p) => { p.rect(0, 0, 16, 16, 2); p.rect(0, 12, 16, 4, 1); p.hline(0, 11, 16, 3); p.hline(0, 15, 16, 3); };
  D('rw_carwall', 16, 16, (p) => { frame(p); p.rect(1, 1, 14, 10, 3); p.px(4, 3, 1); p.px(11, 6, 0); p.px(7, 8, 1); });
  D('rw_carfloor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); for (let y = 1; y < 16; y += 3) p.hline(0, y, 16, 2); });
  D('rw_cwin', 16, 16, (p) => { frame(p); p.rect(1, 1, 14, 10, 3); p.px(3, 3, 0); p.px(10, 2, 1); p.px(13, 6, 0); p.px(6, 7, 'G'); p.px(9, 9, 'G'); p.px(12, 9, 'G'); });
  D('rw_cwin_frost', 16, 16, (p) => { frame(p); p.rect(1, 1, 14, 10, 1); p.dither(1, 1, 14, 10, 0); p.line(3, 9, 6, 3, 2); p.line(6, 3, 8, 6, 2); p.line(10, 10, 12, 4, 2); p.line(12, 4, 14, 6, 2); });
  D('rw_cwin_snow', 16, 16, (p) => { frame(p); p.rect(1, 1, 14, 10, 3); p.rect(1, 5, 14, 6, 0); p.circle(4, 5, 2, 0); p.circle(10, 4, 3, 0); p.px(13, 2, 1); p.px(2, 2, 1); });
  const cdoor = (p, mode) => {
    p.rect(0, 0, 32, 16, 2); p.vline(0, 0, 16, 3); p.vline(31, 0, 16, 3);
    if (mode === 'open') {
      // Out through the doorway: the snowy platform.
      p.rect(3, 0, 26, 16, 1); for (let y = 2; y < 16; y += 4) p.hline(3, y, 26, 2); p.dither(3, 9, 26, 7, 0);
      p.vline(2, 0, 16, 3); p.vline(29, 0, 16, 3);
      return;
    }
    p.vline(15, 0, 16, 3); p.vline(16, 0, 16, 1);
    p.rect(4, 2, 9, 7, 3); p.rect(19, 2, 9, 7, 3);
    if (mode === 'ice') p.dither(2, 0, 28, 16, 0);
    if (mode === 'snow') { p.rect(4, 4, 9, 5, 0); p.rect(19, 3, 9, 6, 0); p.dither(2, 10, 28, 6, 0); }
  };
  D('rw_cdoor_open', 32, 16, (p) => cdoor(p, 'open'));
  D('rw_cdoor_shut', 32, 16, (p) => cdoor(p, 'shut'));
  D('rw_cdoor_ice', 32, 16, (p) => cdoor(p, 'ice'));
  D('rw_cdoor_snow', 32, 16, (p) => cdoor(p, 'snow'));
  const cbench = (p) => { p.rect(2, 1, 12, 46, 3); p.rect(3, 2, 10, 44, 1); for (let y = 9; y < 46; y += 9) p.hline(3, y, 10, 2); p.rect(3, 2, 2, 44, 2); };
  D('rw_cbench', 16, 48, (p) => cbench(p));
  D('rw_cbench_mitt', 16, 48, (p) => { cbench(p); p.rbox(7, 14, 5, 6, 3, 3); p.rect(6, 16, 2, 3, 3); p.rect(8, 15, 3, 4, 2); });
  D('rw_csign', 16, 16, (p) => { p.box(3, 2, 10, 7, 0, 3); p.hline(5, 4, 6, 2); p.hline(5, 6, 4, 2); });

  // ---- the bottom station, down in the village
  D('rw_vwall', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2); p.hline(0, 7, 16, 3); p.hline(0, 15, 16, 3); p.vline(2, 8, 7, 3); p.vline(13, 8, 7, 3);
    p.box(4, 3, 8, 9, 'G', 3); p.vline(8, 3, 9, 3); p.hline(4, 7, 8, 3);
    p.rect(0, 0, 16, 1, 0); for (let x = 1; x < 16; x += 3) p.px(x, 1, x % 2 ? 'G' : 0);
  });
  D('rw_vbay', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.hline(0, 15, 16, 2); });
  D('rw_vcable', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.vline(7, 0, 16, 1); p.vline(8, 0, 16, 2); p.hline(0, 15, 16, 2); });
  const vtree = (p, k) => {
    for (let y = 3; y < 26; y++) { const w = Math.floor((y - 3) * 0.28) + 1; p.hline(8 - w, y, w * 2 + 1, 3); }
    p.rect(7, 26, 2, 3, 3); p.rect(5, 28, 6, 4, 2); p.hline(5, 28, 6, 3);
    p.px(8, 0, 'G'); p.hline(7, 1, 3, 'G'); p.px(8, 2, 'G');
    [[8, 7], [7, 10], [10, 12], [6, 15], [9, 16], [11, 19], [5, 20], [8, 21], [3, 24], [12, 24], [7, 24]].forEach(([x, y], i) => p.px(x, y, (i + k) % 3 ? 'G' : 0));
  };
  D('rw_vtree_a', 16, 32, (p) => vtree(p, 0));
  D('rw_vtree_b', 16, 32, (p) => vtree(p, 1));
  // Your family. Dad has his flask of cocoa.
  const DAD = [
    '.......33.......',
    '......3003......',
    '....33333333....',
    '...3222222223...',
    '...3333333333...',
    '..300000000003..',
    '..300300003003..',
    '..300300003003..',
    '..333000000333..',
    '...3333333333...',
    '...3111111113...',
    '..311113311113..',
    '..311113311113..',
    '..301113311103..',
    '...3333333333...',
    '...3113..3113...',
  ];
  D('rw_dad', 16, 16, (p) => { p.art(DAD); p.rect(13, 10, 3, 5, 3); p.px(14, 11, 1); p.rect(13, 9, 3, 1, 2); });
  D('rw_dad_laugh', 16, 16, (p) => {
    p.art(DAD);
    p.rect(3, 6, 10, 2, 0); p.hline(4, 7, 2, 3); p.hline(10, 7, 2, 3); // eyes screwed up
    p.rect(6, 9, 4, 1, 0); // mouth wide open
    p.px(1, 9, 0); p.px(14, 9, 0); p.px(2, 10, 3); p.px(13, 10, 3); // hands in the air
  });
  A('rw_mum', [
    '....33333333....',
    '...3333333333...',
    '..333333333333..',
    '..333000000333..',
    '..330000000033..',
    '..330300003033..',
    '..330300003033..',
    '..330000000033..',
    '..333000000333..',
    '..333333333333..',
    '..322222222223..',
    '..311111111113..',
    '..311113311113..',
    '..301113311103..',
    '...3333333333...',
    '...3113..3113...',
  ]);
  A('rw_sis', [
    '................',
    '.......33.......',
    '......3113......',
    '....33333333....',
    '...3222222223...',
    '...3333333333.3.',
    '...3000000003.33',
    '...3030000303.33',
    '...3030000303.3.',
    '....30000003....',
    '....33333333....',
    '...3333223333...',
    '..333332233333..',
    '..303332233303..',
    '...3333333333...',
    '...3113..3113...',
  ]);
  D('rw_flask_spilt', 16, 16, (p) => {
    p.dither(2, 9, 13, 5, 2); p.rect(5, 10, 9, 3, 2); p.circle(11, 11, 2, 2);
    p.rbox(1, 6, 9, 4, 3, 3); p.rect(10, 6, 2, 4, 2); p.px(3, 7, 1);
  });

  // ---------------------------------------------------------------- text
  const LIST = {
    title: 'CLOSING UP',
    lines: ['✓Car 1 back up from', ' the village. Park.', '✓Tie it to the post.', '✓Lock its doors.', '✓Generator OFF.', '✓Lock platform door.', '✓Bins. Candle out.', ' MERRY XMAS! -Stan'],
  };
  const VOID = 'A long, long way down. Far below, the lights of the village are twinkling. Somewhere down there are Mum and Dad.';
  const VOID_PLACE = 'You point the remote out into the dark and press the buttons. Nothing happens. It only works on THINGS.';

  // ---------------------------------------------------------------- helpers
  const car = (ctx) => ctx.obj('car');
  const docked = (ctx) => !RW.is(car(ctx), 'bottom', 'departed');
  const power = (ctx) => RW.is(ctx.obj('gen'), 'running');
  const ropeTied = (ctx) => RW.is(ctx.obj('rope'), 'tied');
  const inside = (ctx) => ctx.room === 'car';
  const jarPos = (ctx) => (ctx.flag('jarPos') == null ? 1 : ctx.flag('jarPos'));
  const lanternLit = (ctx) => ctx.has('lantern') && jarPos(ctx) === 1;
  // Different words for the same thing, seen from inside the car or out.
  const seen = (out, inn) => async (ctx) => { await ctx.say(...(inside(ctx) ? inn : out)); };

  async function setJar(ctx, pos, text) { ctx.set('jarPos', pos); await ctx.say(text); }

  async function warmRemote(ctx) {
    if (!ctx.flag('remoteDead')) { await RW.zapItem(ctx, 'lantern'); return; }
    if (!lanternLit(ctx)) { await ctx.say('The jar is as cold as the remote. The candle isn\'t lit.'); return; }
    await ctx.say('You wrap both hands round the warm jar, with the remote squashed up against the glass. And you wait...', '...and wait...');
    ctx.set('remoteDead', false);
    ctx.sfx('solve');
    await ctx.say('The little red light flickers... and comes back on! The remote works again!', 'From now on, you\'ll keep it tucked inside your coat, right next to the warm jar.');
  }

  async function board(ctx) { await ctx.warp('car', 3, 4, 'up'); }
  async function alight(ctx) { await ctx.warp('platform', 13, 3, 'down'); }

  // ---------------------------------------------------------------- the ride
  const RIDE_T = 330;
  class Ride extends ui.Layer {
    constructor(how) { super(); this.how = how; }
    update(inp) { if (this.t >= RIDE_T || (this.t > 60 && (inp.pressed('A') || inp.pressed('B')))) this.done(); }
    click() { if (this.t > 60) this.done(); }
    draw(g) {
      const P = gfx.painter(g, 'light'), t = this.t;
      P.rect(0, 0, 160, 144, 3);
      for (let i = 0; i < 40; i++) { const x = (i * 71 + 13) % 160, y = (i * 37 + 5) % 88; if ((i + (t >> 4)) % 9) P.px(x, y, i % 3 ? 2 : 1); }
      P.circle(138, 16, 7, 0); P.px(135, 14, 1); P.px(140, 19, 1); P.px(141, 13, 1);
      // Far-off mountains, then ours, sloping down to the village.
      for (let x = 0; x < 160; x++) { const y = 66 + Math.round(Math.abs(((x * 1.3 + 20) % 70) - 35) * 0.6); P.vline(x, y, 144 - y, 2); }
      const slope = (x) => Math.min(120, Math.round(30 + x * 0.66 + Math.sin(x / 6) * 1.5));
      for (let x = 0; x < 160; x++) { const y = slope(x); P.vline(x, y, 144 - y, 1); if (x % 2 === 0) P.px(x, y, 0); }
      for (const tx of [26, 37, 49, 58, 70, 81, 90, 101]) { const ty = slope(tx) + 2; for (let k = 0; k < 7; k++) P.hline(tx - (k >> 1), ty - 7 + k, (k >> 1) * 2 + 1, 3); }
      P.rect(3, 19, 20, 10, 2); P.rect(2, 16, 22, 3, 3); P.rect(8, 23, 4, 6, 3); // the top station, dark
      for (const [hx, w] of [[108, 10], [121, 8], [131, 11], [146, 12]]) { P.rect(hx, 112, w, 9, 2); P.rect(hx - 1, 109, w + 2, 3, 3); P.px(hx + 2, 115, 'G'); P.px(hx + w - 3, 115, 'G'); }
      P.rect(140, 100, 18, 10, 2); P.rect(139, 98, 20, 2, 3); P.rect(143, 103, 3, 3, 'G'); P.rect(151, 103, 3, 3, 'G'); // the bottom station, lit up
      // The cable, and the car on it.
      const x0 = 20, y0 = 17, x1 = 149, y1 = 98;
      P.line(x0, y0, x1, y1, 0); P.line(x0, y0 + 2, x1, y1 + 2, 2);
      const u = Math.min(1, t / (RIDE_T - 40)), e = u * u * (3 - 2 * u);
      const cx = Math.round(x0 + (x1 - x0) * e), cy = Math.round(y0 + (y1 - y0) * e);
      P.vline(cx, cy, 4, 3); P.rbox(cx - 5, cy + 4, 11, 8, 1, 3); P.rect(cx - 3, cy + 6, 7, 3, 'G'); P.vline(cx, cy + 6, 3, 3);
      for (let i = 0; i < 30; i++) { const x = (i * 53 + t * (1 + (i % 3)) * 0.5) % 160, y = (i * 29 + t * (0.5 + (i % 4) * 0.2)) % 144; P.px(Math.round(x), Math.round(y), 0); }
      // The VCR look, like every time you press a button.
      if (t < 24) {
        for (let k = 0; k < 3; k++) {
          const y = ((t * (5 + k * 3) + k * 47) % 150) - 4;
          g.fillStyle = gfx.ui(k % 2 ? 0 : 3);
          for (let x = (t + k) % 3; x < 160; x += 3) g.fillRect(x, y, 2, 1 + (k === 1 ? 1 : 0));
        }
      }
      if ((t >> 3) % 2 === 0 || t > 24) {
        const label = this.how === 'rew' ? '◀◀ REW' : '▶▶ FF';
        font.draw(g, label, 7, 7, gfx.ui(3)); font.draw(g, label, 6, 6, gfx.ui(0));
      }
    }
  }

  async function ride(ctx, how) {
    ctx.set('rode', how);
    if (how === 'rew') await ctx.say('The doors slide shut. The car shudders... and starts to slide BACKWARDS, out of the dock!', 'You grab hold of the bench. Backwards down the wire you go, out into the dark...');
    else await ctx.say('For the cable car, it\'s suddenly eight o\'clock in the morning. The motor hums, and the car shakes off its snow...', '...and glides out of the dock and down the wire, with you inside!');
    ctx.music('homecoming');
    await ctx.open(new Ride(how));
    await ctx.say(how === 'rew'
      ? 'Down, down, down the mountain... all the way back to the bottom station. Right where the car was before it was brought back up at 5:20.'
      : 'Down, down, down the mountain... all the way to the bottom station.');
    await ending(ctx, how);
  }

  async function ending(ctx, how) {
    await ctx.warp('village', 4, 2, 'down');
    await ctx.say('The doors slide open. Fairy lights! Music from the village hall! The smell of hot chestnuts!',
      'And there, under the lamp posts, stamping their feet in the snow: Mum, Dad and your big sister. Their mouths are hanging open.');
    await ctx.say('"{name}?!"');
    const fam = ['sis', 'mum', 'dad'].map((id) => ctx.obj(id));
    const out = ctx.walk('down', 1);
    await Promise.all(fam.map((o) => ctx.slide(o, 0, -1, 2)));
    await out;
    await ctx.say('Mum: "{name}! We thought you were with your SISTER!"', 'Your sister: "I thought you were with MUM AND DAD!"',
      'Dad: "We were going to wait right here all night, for the first car up! How on earth did you get down?"');
    await ctx.say(`You hold up the remote. "I pressed ${how === 'rew' ? 'REWIND' : 'FAST-FORWARD'}."`, 'Mum: "You pressed WHAT?"',
      'Dad: "Where did you even get that thing?"', '"At the car-boot sale," you say. "It only cost 10p."');
    const dad = ctx.obj('dad');
    dad.sprite = 'rw_dad_laugh'; ctx.show('flask'); ctx.sfx('splash');
    await ctx.say('Dad laughs so hard that he drops his flask. SPLOSH! Hot cocoa, all over the snow.');
    await ctx.say('You point the remote at the flask, and press REWIND.');
    await RW.play(ctx, 'rew');
    ctx.hide('flask'); dad.sprite = 'rw_dad'; ctx.sfx('item');
    await ctx.say('The cocoa leaps up off the snow, back into the flask, and the flask hops back up into Dad\'s hand. Not one drop spilt.');
    await ctx.say('Dad looks at the flask. Then at you. Then at the remote.', 'Your sister: "Can I have a go?"', 'Mum and Dad: "NO!"');
    await ctx.say('Then Mum hugs you so tight that your feet come right off the ground.', '"Merry Christmas, {name}."');
    await ctx.win(['THE END of Press Rewind.', 'The remote lives on top of the fridge now, with its batteries out. Just in case.']);
  }

  // ---------------------------------------------------------------- items
  const items = {
    remote: Object.assign({}, RW.remoteItem, {
      // Inside the cable car, everything you point at is the cable car.
      onUse: async (ctx, target) => { await RW.zap(ctx, inside(ctx) ? car(ctx) : target); },
    }),
    lantern: {
      name: 'Candle jar',
      icon: ['............', '....kkkk....', '...kSSSSk...', '...kwwwwk...', '..kw.yy.wk..', '..kw.oy.wk..', '..kw.ww.wk..', '..kw.ww.wk..', '..kw.ww.wk..', '..kwwwwwwk..', '...kkkkkk...', '............'],
      examine: async (ctx) => {
        const p = jarPos(ctx);
        if (p === 1) await ctx.say('A candle in a jam jar, burning away. The glass is lovely and warm in your frozen hands.');
        else if (p === 0) await ctx.say('A brand new candle in a jam jar. It\'s never been lit. The glass is freezing.');
        else await ctx.say('A candle in a jam jar. It\'s been blown out, and the glass is going cold.');
      },
      rew: async (ctx) => {
        const p = jarPos(ctx);
        if (p === 2) await setJar(ctx, 1, 'A little flame flickers back to life on the wick, as if nobody had ever blown it out.');
        else if (p === 1) await setJar(ctx, 0, 'The candle grows taller and taller, and the flame shrinks to nothing. A brand new candle, never lit.');
        else await ctx.say('Nothing changes. That\'s as far back as it goes.');
      },
      ff: async (ctx) => {
        const p = jarPos(ctx);
        if (p === 0) await setJar(ctx, 1, 'The wick catches light, just like when the stationmaster lit it this morning.');
        else if (p === 1) await setJar(ctx, 2, 'Puff! The flame goes out, just like when the stationmaster blew it out.');
        else await ctx.say('Nothing changes. A blown-out candle stays blown out.');
      },
    },
  };

  // ---------------------------------------------------------------- the stage
  ER.registerStage({
    story: 'rewind',
    id: 'platform',
    title: 'The Platform',
    short: 'Platform',
    blurb: 'One cable car left, and it isn\'t going anywhere.',
    music: 'gondola',
    start: { room: 'platform', x: 10, y: 8, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.give('remote', { silent: true });
      await ctx.give('lantern', { silent: true });
      ctx.set('jarPos', 1);
      ctx.set('remoteDead');
      await ctx.say(
        'You step out onto the platform. WHOOSH! An icy wind nearly blows you right off your feet.',
        'And there, at the end of the platform, hanging from its wire: a cable car. Your way home!',
        'You take out the remote... but it\'s so cold it hurts to hold. Its little red light flickers... and goes out.',
      );
    },
    tiles: {
      n: { sprite: 'night_sky', solid: true, text: VOID, place: VOID_PLACE },
      v: { sprite: 'valley', solid: true, text: VOID, place: VOID_PLACE },
      b: { sprite: 'rw_bay', solid: true, text: VOID, place: VOID_PLACE },
      c: { sprite: 'rw_cable', solid: true, text: 'The cable stretches away into the dark, all the way down to the village.', place: 'That\'s the cable. It\'s part of the cable car line, not a thing you can rewind.' },
      r: { sprite: 'rail', solid: true, text: 'A railing, to stop you falling off the mountain. Far below, the lights of the village twinkle.', place: 'That\'s part of the platform. The remote only works on THINGS.' },
      '.': { sprite: 'deck' },
      ':': { sprite: 'rw_deck_snow' },
      H: { sprite: 'shed_wall', solid: true, text: 'The wooden wall of the generator hut.', place: 'That\'s part of the hut. The remote only works on THINGS.' },
      f: { sprite: 'shed_floor' },
      '#': { sprite: 'station_ext', solid: true, text: 'The back wall of the station.' },
      Q: { sprite: 'rw_pdoor', solid: true, text: 'The door back into the dark station. Your way home is out here.' },
      D: { sprite: 'snow_drift', solid: true, text: 'A big drift of snow.', place: 'That\'s just a heap of snow on the ground.' },
      K: { sprite: 'rw_carwall', solid: true, text: 'The cable car\'s walls are mostly windows.' },
      k: { sprite: 'rw_carfloor' },
      d: { sprite: 'rw_carfloor', solid: true },
      V: { sprite: 'rw_vwall', solid: true },
      B: { sprite: 'rw_vbay', solid: true },
      C: { sprite: 'rw_vcable', solid: true },
      s: { sprite: 'snow' },
    },
    items,
    combine: RW.combos(items, { 'remote+lantern': warmRemote }),
    drawOverlay: (g, ctx) => {
      // Snow, blowing across the platform in the wind, and falling softly in the village.
      const f = ctx.frame;
      if (ctx.room !== 'car') {
        g.fillStyle = gfx.color(0);
        const windy = ctx.room === 'platform';
        for (let i = 0; i < 24; i++) {
          const sp = 0.8 + (i % 4) * 0.45;
          const x = windy ? ((i * 47 + f * sp * 1.6) % 176) - 8 : ((i * 47 + Math.sin((f + i * 30) / 40) * 6) % 170) - 5;
          const y = ((i * 31 + f * sp * (windy ? 0.4 : 0.5) + (windy ? Math.sin((f + i * 17) / 18) * 3 : 0)) % 150) - 3;
          g.fillRect(Math.round(x), Math.round(y), windy && i % 5 === 0 ? 2 : 1, 1);
        }
      }
      RW.drawOverlay(g, ctx);
    },
    rooms: {
      platform: {
        map: [
          'nnnnnnnnnnnnncnnnnnnnnnn',
          'vvvvvvvvvvvvbcbvvvvvvvvv',
          'rrrrrrrrrrrrbcbrrrrrrrrr',
          'HHHHHH..:...........:...',
          'HffffH.....:.....:......',
          'HffffH..:.......:.....DD',
          'Hfffff......:.........:D',
          'HffffH.:........:......D',
          'HHHHHH....:.....:...DDDD',
          '##########QQ############',
        ],
        objects: [
          // ---- the cable car, and its rope
          RW.thing({
            id: 'car', x: 12, y: 1, w: 3, h: 2, name: 'cable car', tape: ['bottom', 'open', 'locked', 'iced', 'snowy'],
            states: {
              bottom: { hidden: true }, departed: { hidden: true },
              open: { sprite: 'rw_car_open' }, locked: { sprite: 'rw_car_locked' }, iced: { sprite: 'rw_car_iced' }, snowy: { sprite: 'rw_car_snowy' },
            },
            look: async (ctx, o) => {
              const s = RW.cur(o);
              if (s === 'open') {
                await ctx.say('Cable car number 1, with its doors wide open. Inside, there are benches and big windows.');
                if (await ctx.yes('Get in?')) await board(ctx);
                return;
              }
              await ctx.say({
                snowy: 'A cable car, parked for the night. CAR 1, it says on the side. Snow is piled up against it, right up to the windows. You\'d never get its doors open.',
                iced: 'Cable car number 1. It\'s coated all over in thick, glassy ice, and its doors are frozen shut.',
                locked: 'Cable car number 1. Its doors are shut, and there\'s a big padlock on them. A sign in the window says: PARKED FOR THE NIGHT.',
              }[s]);
            },
            onBump: async (ctx, o) => { if (RW.is(o, 'open') && ctx.player.x === 13) await board(ctx); },
            onUse: {
              lantern: async (ctx, id, o) => {
                if (RW.is(o, 'iced', 'snowy')) await ctx.say('You hold up the candle jar. One little candle against all that snow and ice? It would take all week.');
                else await ctx.say('You don\'t need to warm the cable car up.');
              },
            },
            // While the rope is tied, the car can't leave the dock.
            hold: (ctx, o, dir) => {
              if (!ropeTied(ctx)) return null;
              if (dir === 'rew' && RW.is(o, 'open')) {
                return inside(ctx)
                  ? ['The doors slide shut. The car shudders, and starts to slide backwards, out of the dock...', 'TWANG! It stops with a jerk, and you fall off the bench. The car swings back into the dock, and its doors slide open again.', 'Something outside is holding it back.']
                  : ['The doors slide shut. The car shudders, and starts to slide backwards, out of the dock and back down the wire...', 'TWANG! The rope snaps tight and yanks it back. The car swings into the dock again, and its doors slide open.'];
              }
              // Setting off at 8:00: in its future (with the power on), or replayed off its tape.
              const leaving = o.pos < o.tape.length - 1 ? o.tape[o.pos + 1] === 'departed' : power(ctx);
              if (dir === 'ff' && RW.is(o, 'snowy') && leaving) {
                return ['For the cable car, it\'s suddenly eight o\'clock in the morning. The motor hums, and the car jolts forward...', 'TWANG! The rope holds it fast. The motor gives up with a sad little whine, and everything is just as it was.'];
              }
              return null;
            },
            // Left alone with the power on, the car sets off by itself at 8:00.
            future: (ctx, o, s) => (s === 'snowy' && power(ctx) && !ropeTied(ctx) ? 'departed' : null),
            on: {
              'snowy>iced': seen(
                ['The snow lifts off the cable car, swirls up into the sky, and is gone. Underneath, it\'s covered in ice.'],
                ['The snow slides up off the windows and flies away into the sky. Moonlight again! But the windows are all frosted over.']),
              'iced>locked': seen(
                ['The ice turns back into water, and the drops leap up off the car and drift away as mist. Its doors are shut, with a big padlock on them.'],
                ['The frost on the windows melts away.']),
              'locked>open': seen(
                ['Click-clack! The padlock unlocks itself and drops off, and the doors slide open, just like when the car first arrived.'],
                ['Click-clack! The lock opens, and the doors slide open again. Phew.']),
              'open>locked': seen(
                ['The doors slide shut, and the padlock snaps shut on them, just like when the stationmaster locked them.'],
                ['The doors slide shut by themselves, and outside, a padlock goes CLICK. You\'re locked in!']),
              'locked>iced': seen(
                ['An icy mist swirls round the car and freezes all over it, in a thick, glassy coat. Just like before.'],
                ['Frost creeps across the windows. Crackle, crackle. The doors freeze shut.']),
              'iced>snowy': seen(
                ['Snow comes swirling down out of nowhere, and piles up all over the car. Just like before.'],
                ['Snow piles up against the windows, higher and higher. It\'s getting very dark in here.']),
              'open>bottom': async (ctx) => {
                if (inside(ctx)) { await ride(ctx, 'rew'); return; }
                await ctx.say('The doors slide shut. The car shudders, slides backwards out of the dock... and away down the wire into the dark!',
                  'Down and down it goes, all the way back to the bottom station. Right where it was before it was brought back up at 5:20.', 'Without you.');
              },
              'snowy>departed': async (ctx) => {
                if (inside(ctx)) { await ride(ctx, 'ff'); return; }
                await ctx.say('For the cable car, it\'s suddenly eight o\'clock in the morning. The motor hums, and the car shakes off its snow...',
                  '...and glides out of the dock and away down the wire, all the way to the bottom station.', 'Without you.');
              },
              'bottom>open': ['Far below, the little light starts to move. Up and up the wire it climbs, out of the dark...', 'The cable car glides back into the dock, just like at 5:20, and its doors slide open.'],
              'departed>snowy': ['Far below, the little light starts to move. Up and up the wire it climbs, out of the dark...', 'The cable car glides backwards into the dock, snow and all, just like it was before.'],
            },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: (ctx, o) => {
              if (RW.is(o, 'departed')) return 'Nothing changes. Left alone, it will stay down at the bottom station.';
              if (!power(ctx)) {
                return inside(ctx)
                  ? 'Nothing changes. With no power, the car can\'t go anywhere. Left alone, it will hang here all night. With you in it!'
                  : 'Nothing changes. With no power, the car can\'t go anywhere. Left alone, it will just hang here all night, getting snowier and snowier.';
              }
              return 'Nothing changes.';
            },
          }),
          {
            // When the car has gone down the mountain: its light, far down the wire.
            id: 'carLight', x: 12, y: 1, w: 3, h: 2, name: 'cable car',
            visible: (ctx) => !docked(ctx),
            draw: (g, sx, sy, ctx) => { if ((ctx.frame >> 4) % 4) { g.fillStyle = gfx.color('G'); g.fillRect(sx + 23, sy - 13, 2, 2); } },
            text: 'The dock is empty! Far, far down the wire, right at the bottom of the mountain, a tiny light is glowing: the cable car.',
            rew: async (ctx) => { await RW.back(ctx, car(ctx)); },
            ff: async (ctx) => { await RW.fwd(ctx, car(ctx)); },
          },
          RW.thing({
            id: 'rope', x: 11, y: 3, oy: -16, name: 'rope', tape: ['untied', 'tied'],
            states: { tied: { sprite: 'rw_moor_tied' }, untied: { sprite: 'rw_moor_coil' }, snapped: { sprite: 'rw_moor_snapped' } },
            look: async (ctx, o) => {
              await ctx.say({
                tied: ['A thick rope ties the cable car to this post, so that it can\'t swing about in the wind.', 'The knot is frozen rock hard. Your cold fingers can\'t even make it wiggle.'],
                untied: 'The rope is coiled up neatly at the foot of the post.',
                snapped: 'All that\'s left of the rope: a few grey, rotten scraps.',
              }[RW.cur(o)]);
            },
            future: (ctx, o, s) => (s === 'tied' ? 'snapped' : null),
            guard: (ctx, o, dir) => {
              const next = dir === 'rew' ? o.tape[o.pos - 1] : o.tape[o.pos + 1];
              if (next === 'tied' && !docked(ctx)) return 'Better not. The rope would only try to tie itself round a cable car that isn\'t there.';
              return null;
            },
            on: {
              'tied>untied': 'The frozen knot wriggles... loosens... and unties itself! The rope slithers off the cable car and coils up neatly at the foot of the post, just like before the stationmaster tied it.',
              'untied>tied': 'The rope uncoils, snakes up, and ties itself round the cable car again, in a big tight knot. Just like before.',
              'tied>snapped': 'Years and years flash by in a blink. The rope fades... frays... goes grey and rotten... SNAP! It falls to bits.',
              'snapped>tied': 'The rotten scraps leap back together, and the rope is strong and new again, tied tight to the cable car.',
            },
            noPast: 'Nothing changes. Before that, it was just a rope, coiled at the foot of the post.',
            noFuture: (ctx, o) => (RW.is(o, 'snapped') ? 'Nothing changes. There\'s hardly anything left of it to happen to.' : 'Nothing changes. Left alone, a coiled-up rope just stays coiled up.'),
            onUse: {
              lantern: async (ctx, id, o) => {
                if (!RW.is(o, 'tied')) { await ctx.say('The rope isn\'t tied to anything now.'); return; }
                if (!lanternLit(ctx)) { await ctx.say('The jar is cold. The candle isn\'t lit.'); return; }
                await ctx.say('You hold the warm jar against the frozen knot. Drip... drip... The ice melts out of it, and your fingers can just about pick it loose.', 'The rope drops free. You coil it up at the foot of the post.');
                RW.record(o, 'untied'); ctx.sfx('click');
              },
            },
          }),
          {
            id: 'cbox', x: 15, y: 3, name: 'control box',
            sprite: (ctx) => (power(ctx) ? 'rw_cbox_on' : 'rw_cbox'),
            text: (ctx) => (power(ctx)
              ? ['The cable-car controls. The little screen glows: CAR 1 READY. AUTO START 08:00, CHRISTMAS DAY.', 'At eight o\'clock, the cable car will set off down the mountain all by itself.']
              : ['The cable-car controls. The little screen is dead.', 'A label underneath says: NO POWER? CHECK THE GENERATOR.']),
            rewText: 'Nothing changes. The control box has just been sitting here all night.',
            ffText: 'Nothing changes. It just tells the cable car what to do.',
          },
          { id: 'sign', x: 17, y: 3, sprite: 'sign_post', name: 'sign', text: 'SNOWCAP TOP STATION, 2,412 m. CABLE CAR TO THE VILLAGE. Please mind the gap!' },
          {
            id: 'viewer', x: 21, y: 3, sprite: 'rw_viewer', name: 'telescope',
            text: ['A coin telescope: 10p A LOOK.', 'You spent your last 10p on the remote. Worth it, though.'],
            rewText: 'Nothing changes. Nobody has paid 10p for a look since the summer.',
            ffText: 'Nothing changes. Nobody is going to pay 10p for a look tonight.',
          },
          { id: 'bench', x: 19, y: 6, w: 2, sprite: 'rw_bench', name: 'bench', text: 'A bench, buried in snow.' },
          ...[[8, 4], [16, 7]].map(([x, y], i) => ({
            id: 'lamp' + i, x, y, oy: -16, name: 'lamp post',
            sprite: (ctx) => (power(ctx) ? 'rw_lamppost_lit' : 'rw_lamppost'),
            text: (ctx) => (power(ctx) ? 'A lamp post, shining away.' : 'A lamp post. The bulb is off.'),
            rewText: 'Nothing changes. The lamps are wired up to the generator.',
            ffText: 'Nothing changes. The lamps are wired up to the generator.',
          })),
          { id: 'notice', x: 8, y: 9, sprite: 'note_wall', name: 'notice', text: 'STAFF NOTICE: Radios, torches and phones die fast up here in the cold! Keep the batteries WARM.' },

          // ---- the generator hut
          RW.thing({
            id: 'gen', x: 1, y: 4, w: 2, oy: -8, name: 'generator', tape: ['running', 'stopped'],
            states: { running: { sprite: (ctx) => ((ctx.frame >> 3) % 2 ? 'rw_gen_on1' : 'rw_gen_on2') }, stopped: { sprite: 'rw_gen' } },
            look: async (ctx, o) => {
              if (RW.is(o, 'running')) { await ctx.say('The generator is chugging away, nice and warm. STATION POWER, says the sign on it.'); return; }
              if (ctx.flag('triedGen')) { await ctx.say('The generator: STATION POWER. It\'s switched off, and much too cold to start.'); return; }
              ctx.set('triedGen');
              await ctx.say('A big generator. A sign on it says STATION POWER. It\'s switched off.', 'You flick the big switch to ON. The generator coughs once... and dies. It\'s far too cold to start.');
            },
            on: {
              'stopped>running': ['The generator coughs... splutters... and roars back to life, just like before the stationmaster switched it off!', 'Out on the platform, the lamps flicker on.'],
              'running>stopped': 'The generator splutters and stops, just like when the stationmaster switched it off. The lamps go out.',
            },
            noPast: 'Nothing changes. Before that, it had been running all day.',
            noFuture: 'Nothing changes. Left alone, it will stay switched off.',
            onUse: { lantern: async (ctx) => { await ctx.say('It\'s a great big lump of cold metal. One little candle won\'t warm that up.'); } },
          }),
          { id: 'fuel', x: 4, y: 4, sprite: 'rw_fuelcan', name: 'fuel can', text: 'A big can of diesel for the generator. There\'s still plenty in it.' },
          {
            id: 'list', x: 3, y: 3, sprite: 'note_wall', name: 'checklist',
            onInteract: async (ctx) => { ctx.set('readList'); await ctx.say('A checklist is pinned to the wall.'); await ctx.paper(LIST); },
          },
          { id: 'torch', x: 2, y: 8, sprite: 'rw_torch_hook', name: 'torch', text: 'A torch, hanging on a hook. You click it on and off. Nothing. The cold has killed its batteries.' },
        ],
      },

      car: {
        map: [
          'KKKKKKKK',
          'KkkkkkkK',
          'KkkkkkkK',
          'KkkkkkkK',
          'KkkkkkkK',
          'KKKddKKK',
        ],
        onEnter: async (ctx) => {
          if (ctx.flag('beenIn')) return;
          ctx.set('beenIn');
          await ctx.say('You climb in. It\'s a little bit warmer in here, out of the wind.');
        },
        objects: [
          {
            // Every window in the car: clear, frosted or snowed up.
            id: 'cwin', x: 1, y: 0, w: 6, name: 'windows', layer: 'floor',
            draw: (g, sx, sy, ctx) => {
              const s = RW.cur(car(ctx)), spr = s === 'snowy' ? 'rw_cwin_snow' : s === 'iced' ? 'rw_cwin_frost' : 'rw_cwin';
              const at = (x, y) => gfx.blit(g, spr, sx + (x - 1) * 16, sy + y * 16);
              for (let x = 0; x < 8; x++) at(x, 0);
              for (let y = 1; y < 5; y++) { at(0, y); at(7, y); }
              for (const x of [0, 1, 2, 5, 6, 7]) at(x, 5);
            },
            text: (ctx) => ({
              snowy: 'Snow is piled up against the windows. It\'s like being inside a snowman.',
              iced: 'The windows are frosted over. You can\'t see a thing.',
            })[RW.cur(car(ctx))] || 'Out of the windows: the dark, the stars, and far, far below, the twinkling lights of the village. Somewhere down there are Mum and Dad.',
          },
          {
            id: 'cdoors', x: 3, y: 5, w: 2, name: 'doors',
            sprite: (ctx) => ({ open: 'rw_cdoor_open', iced: 'rw_cdoor_ice', snowy: 'rw_cdoor_snow' })[RW.cur(car(ctx))] || 'rw_cdoor_shut',
            onInteract: async (ctx) => {
              const s = RW.cur(car(ctx));
              if (s === 'open') { if (await ctx.yes('Get out?')) await alight(ctx); return; }
              await ctx.say({
                locked: 'The doors are shut, and padlocked on the outside. You\'re stuck in here!',
                iced: 'The doors are shut tight, and frozen solid.',
                snowy: 'The doors are shut tight, and there\'s snow piled up against them outside.',
              }[s]);
            },
            onBump: async (ctx) => { if (RW.is(car(ctx), 'open')) await alight(ctx); },
          },
          { id: 'benchL', x: 1, y: 1, h: 3, sprite: 'rw_cbench_mitt', name: 'bench', text: 'A bench. Somebody has left a red mitten on it. It matches the one in the station\'s lost property!' },
          { id: 'benchR', x: 6, y: 1, h: 3, sprite: 'rw_cbench', flip: true, name: 'bench', text: 'A long bench, with room for four skiers and their skis. Tonight, there\'s only you.' },
          { id: 'csign', x: 6, y: 5, sprite: 'rw_csign', name: 'sign', text: 'CAR 1. TOP STATION - VILLAGE. PLEASE HOLD ON TIGHT!' },
        ],
      },

      village: {
        map: [
          'VVVBCBVVVV',
          'VVVBBBVVVV',
          'ssssssssss',
          'ssssssssss',
          'ssssssssss',
          'ssssssssss',
          'ssssssssss',
          'ssssssssss',
          'ssssssssss',
        ],
        objects: [
          { id: 'vcar', x: 3, y: 0, w: 3, h: 2, sprite: 'rw_car_open', name: 'cable car' },
          { id: 'vlamp', x: 1, y: 3, oy: -16, sprite: 'rw_lamppost_lit', name: 'lamp post' },
          { id: 'vtree', x: 8, y: 3, oy: -16, frames: ['rw_vtree_a', 'rw_vtree_b'], frameTime: 24, name: 'Christmas tree' },
          { id: 'vsign', x: 1, y: 7, sprite: 'sign_post', name: 'sign', text: 'SNOWCAP VILLAGE. Cable car to the top.' },
          { id: 'sis', x: 3, y: 5, sprite: 'rw_sis', name: 'your sister', person: true },
          { id: 'mum', x: 4, y: 5, sprite: 'rw_mum', name: 'Mum', person: true },
          { id: 'dad', x: 5, y: 5, sprite: 'rw_dad', name: 'Dad', person: true },
          { id: 'flask', x: 6, y: 4, sprite: 'rw_flask_spilt', name: 'flask', layer: 'floor', solid: false, hidden: true },
        ],
      },
    },
    hints: [
      { done: (ctx) => !ctx.flag('remoteDead'), hints: [
        'The cold has killed the remote. The note on the station radio said something about that.',
        'The batteries are ice cold. Is anything you\'re carrying nice and warm?',
        'COMBINE the remote with the lit candle jar, to warm its batteries up.'] },
      { done: (ctx) => !RW.is(car(ctx), 'bottom'), hints: [
        'Oops! The cable car has gone back down the mountain without you. Can you bring it back up?',
        'Point the remote at the empty dock (at the little light far down the wire), and FAST-FORWARD it.'] },
      { done: (ctx) => !RW.is(car(ctx), 'departed'), hints: [
        'Oops! The cable car has set off down the mountain without you. Can you bring it back?',
        'Point the remote at the empty dock (at the little light far down the wire), and REWIND it.'] },
      { done: (ctx) => RW.is(car(ctx), 'open'), hints: [
        'The cable car\'s doors are shut. What was it like before it was locked, iced up and snowed on?',
        'The checklist in the hut tells you what happened to the cable car tonight.',
        'Point the remote at the cable car and REWIND it, again and again, until its doors open.'] },
      { done: (ctx) => !ropeTied(ctx), hints: [
        'Something is holding the cable car in the dock. Have a look at the post next to it.',
        'The knot is frozen solid. What was the rope like before it was tied? What will it be like in a hundred years?',
        'Point the remote at the rope: REWIND unties it, FAST-FORWARD rots it away. (Or warm the knot with the candle jar.)'] },
      { done: (ctx) => inside(ctx), hints: ['The doors are open. Have a look inside the cable car.'] },
      { done: () => false, hints: [
        'The checklist says the cable car was brought back up from the village. Where was it before that?',
        'From inside the cable car, point the remote at it and REWIND it once more. Hold on tight!'] },
    ],
  });
})();
