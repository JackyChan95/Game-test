// PRESS REWIND, stage 3: The Station
// SPOILERS:
// - It's pitch dark, apart from moonlight from the window you climbed in by.
//   The candle in a jam jar on the desk was blown out ("LAST ONE OUT, BLOW ME
//   OUT!"). REWIND it and it's burning again. Carry it to see.
// - The logbook says: car 1 was brought back up empty and parked; the
//   platform key fell through the grate AGAIN; the bins were emptied at 5:30.
// - The turnstile wants a ticket. REWIND the bin: the rubbish comes back, with
//   a used ticket in it. The turnstile says TICKET ALREADY USED. Point the
//   remote at the ticket (COMBINE them) and REWIND: the hole un-punches.
// - Through the turnstile, the key glints at the bottom of the pit under the
//   grate. REWIND it and it zips back up through the bars. Open the platform
//   door with it.
// - The radio is flat. REWIND it to hear Dad's call from an hour ago. A note on
//   it says the cold kills its batteries, and warming them brings it back:
//   that's for the next stage. (Holding the warm jar to it works, too.)
(function () {
  const RW = ER.rewind;
  const { gfx } = ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- sprites
  D('rw_moonwin', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 2); p.rect(0, 12, 16, 4, 3); p.hline(0, 11, 16, 1); p.vline(7, 0, 11, 3);
    p.box(3, 1, 10, 9, 0, 3); p.rect(4, 2, 8, 7, 1); p.rect(9, 2, 3, 7, 0); p.px(5, 3, 0); p.px(7, 6, 0);
  });
  D('rw_doors_in', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.box(1, 0, 14, 16, 2, 3); p.rect(3, 2, 10, 7, 1); p.dither(3, 2, 10, 7, 0);
    p.hline(3, 11, 10, 3); p.px(13, 12, 0);
  });
  D('rw_pdoor', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.box(1, 1, 14, 15, 1, 3); p.hline(2, 5, 12, 2); p.hline(2, 10, 12, 2); p.px(12, 8, 3); p.px(3, 8, 3);
  });
  D('rw_grate', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.box(1, 1, 14, 14, 3, 2);
    for (let x = 3; x < 14; x += 3) p.vline(x, 2, 12, 2);
    p.hline(2, 8, 12, 2);
  });
  D('rw_key_pit', 16, 16, (p) => { p.px(9, 11, 'G'); p.px(10, 11, 0); });
  D('rw_key_grate', 16, 16, (p) => { p.ring(5, 7, 2, 0); p.rect(7, 7, 6, 1, 0); p.px(11, 8, 0); p.px(12, 8, 0); p.ring(5, 7, 2, 0); p.px(5, 6, 3); });
  D('rw_odesk', 32, 16, (p) => { p.rbox(0, 3, 32, 8, 2, 3); p.hline(1, 4, 30, 1); p.rect(1, 11, 3, 5, 3); p.rect(28, 11, 3, 5, 3); p.rect(20, 11, 10, 4, 3); p.hline(21, 13, 8, 2); });
  D('rw_logbook', 16, 16, (p) => { p.rect(2, 4, 12, 7, 0); p.vline(8, 4, 7, 2); p.hline(3, 6, 4, 2); p.hline(9, 6, 4, 2); p.hline(3, 8, 3, 2); p.hline(9, 8, 4, 2); p.hline(2, 11, 12, 3); });
  const radio = (p, on) => {
    p.rect(0, 12, 16, 2, 2); p.hline(0, 14, 16, 3); // a shelf
    p.box(2, 3, 12, 9, 2, 3); p.rect(3, 4, 6, 4, on ? 'G' : 3); p.circle(11, 6, 1, 1); p.circle(11, 9, 1, 1);
    p.vline(12, 0, 3, 3); p.px(5, 9, 1); p.px(7, 9, 1);
    if (on) { p.px(4, 5, 3); p.px(6, 6, 3); p.px(8, 5, 3); }
  };
  D('rw_radio', 16, 16, (p) => { radio(p); p.box(4, 0, 5, 3, 0, 2); });
  D('rw_radio_on', 16, 16, (p) => { radio(p, true); p.box(4, 0, 5, 3, 0, 2); });
  D('rw_cabinet', 16, 16, (p) => { p.box(2, 0, 12, 16, 1, 3); p.hline(3, 5, 10, 3); p.hline(3, 10, 10, 3); p.rect(7, 2, 2, 1, 3); p.rect(7, 7, 2, 1, 3); p.rect(7, 12, 2, 1, 3); });
  D('rw_chair', 16, 16, (p) => { p.rbox(4, 1, 8, 7, 2, 3); p.rbox(3, 7, 10, 4, 1, 3); p.vline(5, 11, 4, 3); p.vline(10, 11, 4, 3); });
  D('rw_bin', 16, 16, (p) => { p.rbox(3, 3, 10, 12, 1, 3); p.hline(2, 3, 12, 3); p.vline(6, 5, 8, 2); p.vline(9, 5, 8, 2); });
  D('rw_bin_full', 16, 16, (p) => {
    p.rbox(3, 3, 10, 12, 1, 3); p.hline(2, 3, 12, 3); p.vline(6, 5, 8, 2); p.vline(9, 5, 8, 2);
    p.rect(4, 1, 3, 2, 0); p.rect(8, 0, 3, 3, 2); p.px(11, 2, 'G'); p.px(5, 0, 2); // rubbish poking out
  });
  D('rw_turnstile', 16, 16, (p) => {
    p.rect(0, 0, 3, 16, 2); p.vline(0, 0, 16, 3); p.vline(2, 0, 16, 3); p.rect(13, 0, 3, 16, 2); p.vline(13, 0, 16, 3); p.vline(15, 0, 16, 3);
    p.circle(8, 8, 2, 3); p.line(3, 6, 13, 6, 1); p.line(8, 8, 4, 12, 1); p.line(8, 8, 12, 12, 1);
    p.px(1, 3, 'G');
  });
  D('rw_bench_in', 32, 16, (p) => { p.rect(1, 6, 30, 3, 2); p.hline(1, 6, 30, 3); p.rect(1, 2, 30, 3, 1); p.hline(1, 2, 30, 3); p.rect(3, 9, 2, 6, 3); p.rect(27, 9, 2, 6, 3); });
  D('rw_timetable', 16, 16, (p) => { p.box(2, 2, 12, 11, 0, 3); for (let y = 4; y < 12; y += 2) { p.hline(4, y, 4, 2); p.hline(9, y, 3, 2); } });
  D('rw_bullwheel', 32, 32, (p) => {
    p.circle(16, 16, 14, 3); p.circle(16, 16, 12, 2); p.circle(16, 16, 9, 3); p.circle(16, 16, 3, 1);
    for (const [x, y] of [[16, 4], [16, 28], [4, 16], [28, 16], [8, 8], [24, 24], [24, 8], [8, 24]]) p.line(16, 16, x, y, 1);
    p.ring(16, 16, 13, 1);
  });
  D('rw_panel', 16, 16, (p) => { p.box(1, 2, 14, 14, 1, 3); p.rect(3, 4, 10, 4, 3); p.circle(5, 11, 1, 2); p.circle(10, 11, 1, 2); p.rect(3, 14, 10, 1, 2); });
  D('rw_keybox', 16, 16, (p) => { p.box(3, 2, 10, 11, 1, 3); for (let i = 0; i < 3; i++) { p.px(5 + i * 3, 5, 3); p.px(5 + i * 3, 9, 3); } p.vline(5, 6, 2, 0); p.vline(11, 6, 2, 0); p.vline(8, 10, 2, 0); });
  D('rw_toolboard', 16, 16, (p) => {
    p.box(1, 1, 14, 12, 2, 3); p.line(3, 3, 3, 10, 0); p.line(6, 3, 8, 6, 0); p.rect(5, 3, 2, 2, 0); p.vline(11, 3, 8, 0); p.px(12, 3, 0);
  });

  // ---------------------------------------------------------------- the dark
  // Light sources in pixels: the moon through the window and the frosty
  // door glass, and the candle jar if you're carrying it lit.
  const JAR = ['new', 'burning', 'out'];
  const jarPos = (ctx) => (ctx.flag('jarPos') == null ? 2 : ctx.flag('jarPos'));
  const lanternLit = (ctx) => ctx.has('lantern') && jarPos(ctx) === 1;
  const MOON = [[3 * 16 + 8, 10 * 16 + 14, 30], [9 * 16, 11 * 16 + 12, 14]];
  function lights(ctx) {
    const L = MOON.slice();
    const desk = ctx.obj('jar');
    if (desk && !desk.hidden && RW.is(desk, 'burning')) L.push([desk.x * 16 + 8, desk.y * 16 + 6, 34]);
    if (lanternLit(ctx)) { const [px, py] = ctx.game.playerPx(); L.push([px + 8, py + 6, 42 + ((ctx.frame >> 4) % 3 === 0 ? 1 : 0)]); }
    return L;
  }
  const litTile = (ctx, x, y) => lights(ctx).some(([lx, ly, r]) => (lx - (x * 16 + 8)) ** 2 + (ly - (y * 16 + 8)) ** 2 <= (r + 4) * (r + 4));
  const isDark = (ctx, o) => { for (let i = 0; i < (o.w || 1); i++) if (litTile(ctx, o.x + i, o.y)) return false; return true; };
  const DARK = 'It\'s too dark to see what that is.';
  // Wrap an object so it can't be looked at, or pointed at, in the dark.
  function dim(o) {
    const inter = o.onInteract, text = o.text;
    o.dark = isDark;
    o.onInteract = async (ctx, ob) => {
      if (isDark(ctx, ob)) { await ctx.say(DARK); return; }
      if (inter) { await inter(ctx, ob); return; }
      const t = typeof text === 'function' ? text(ctx, ob) : text;
      await ctx.say(...(Array.isArray(t) ? t : [t]));
    };
    if (o.onUse && typeof o.onUse === 'object') {
      for (const k in o.onUse) { const h = o.onUse[k]; o.onUse[k] = async (ctx, id, ob) => { if (isDark(ctx, ob)) { await ctx.say(DARK); return; } await h(ctx, id, ob); }; }
    }
    return o;
  }

  let mask = null, mg = null;
  const holes = {};
  function hole(r) {
    if (holes[r]) return holes[r];
    const R = r + 8, c = document.createElement('canvas');
    c.width = c.height = R * 2 + 1;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d <= r || (d <= r + 4 && ((x + y) & 1) === 0) || (d <= r + 8 && (x & 1) === 0 && (y & 1) === 0)) g.fillRect(x + R, y + R, 1, 1);
    }
    return (holes[r] = c);
  }
  function drawDark(g, ctx, cx, cy) {
    if (!mask) { mask = document.createElement('canvas'); mask.width = 160; mask.height = 144; mg = mask.getContext('2d'); }
    mg.globalCompositeOperation = 'source-over';
    mg.fillStyle = gfx.color(3);
    mg.fillRect(0, 0, 160, 144);
    mg.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of lights(ctx)) { const h = hole(r), R = (h.width - 1) / 2; mg.drawImage(h, Math.round(x - cx - R), Math.round(y - cy - R)); }
    mg.globalCompositeOperation = 'source-over';
    g.drawImage(mask, 0, 0);
  }

  // ---------------------------------------------------------------- text
  const LOG = {
    title: 'STATION LOG 24 DEC',
    lines: ['4:55 Last car down.', '  All aboard!', '5:20 Brought car 1', '  back up, to park.', '5:25 Dropped the', '  platform key down', '  the grate AGAIN!', '5:30 Bins emptied.', '  Candle out. Home!'],
  };
  const DAD = [
    'The radio crackles... and a voice comes out of it!',
    '"Hello? Top station? Is anybody still up there? It\'s {name}\'s dad. {name} missed the last car!"',
    '"The engineers say they can\'t run the cable car until the morning. {name}, if you can hear this: stay somewhere warm. We\'ll come up and get you first thing."',
    '"We love you. Over."',
    'You grab the microphone. "DAD! I\'m HERE!"',
    'Nothing. Of course not. You only rewound the radio. As far as it\'s concerned, it\'s an hour ago. Dad said all that an hour ago.',
  ];

  const jarText = (s) => ({
    burning: 'A candle in a jam jar, burning away, bright and warm.',
    out: 'A candle in a jam jar. It\'s been blown out.',
    new: 'A brand new candle in a jam jar. It\'s never been lit.',
  })[s];
  const LABEL = 'A label on the jar says: LAST ONE OUT, BLOW ME OUT!';

  async function setJar(ctx, pos, text) { ctx.set('jarPos', pos); await ctx.say(text); }

  const items = {
    remote: RW.remoteItem,
    lantern: {
      name: 'Candle jar',
      icon: ['............', '....kkkk....', '...kSSSSk...', '...kwwwwk...', '..kw.yy.wk..', '..kw.oy.wk..', '..kw.ww.wk..', '..kw.ww.wk..', '..kw.ww.wk..', '..kwwwwwwk..', '...kkkkkk...', '............'],
      examine: async (ctx) => { await ctx.say(jarText(JAR[jarPos(ctx)]), LABEL); },
      rew: async (ctx) => {
        const p = jarPos(ctx);
        if (p === 2) await setJar(ctx, 1, 'A little flame flickers back to life on the wick, as if nobody had ever blown it out. Light!');
        else if (p === 1) await setJar(ctx, 0, 'The candle grows taller and taller, and the flame shrinks to nothing. A brand new candle, never lit. It\'s dark again!');
        else await ctx.say('Nothing changes. That\'s as far back as it goes.');
      },
      ff: async (ctx) => {
        const p = jarPos(ctx);
        if (p === 0) await setJar(ctx, 1, 'The wick catches light, just like when the stationmaster lit it this morning.');
        else if (p === 1) await setJar(ctx, 2, 'Puff! The flame goes out, just like when the stationmaster blew it out. It\'s dark again!');
        else await ctx.say('Nothing changes. A blown-out candle stays blown out.');
      },
    },
    oldTicket: {
      name: 'Used ticket',
      icon: ['............', '............', '.kkkkkkkkkk.', '.kttttttttk.', '.ktrrrrttkk.', '.kttttttk.k.', '.ktrrrttkkk.', '.kttttttttk.', '.kkkkkkkkkk.', '............', '............', '............'],
      examine: 'A cable-car ticket: SNOWCAP CABLE CAR, 24 DEC. There\'s a hole punched right through it. USED.',
      rew: async (ctx) => { ctx.swap('oldTicket', 'ticket'); ctx.sfx('solve'); await ctx.say('The little punched-out hole fills itself in, like it was never there. A brand new ticket!'); },
      ff: 'Nothing changes. Left alone, a used ticket stays used.',
    },
    ticket: {
      name: 'Ticket',
      icon: ['............', '............', '.kkkkkkkkkk.', '.kttttttttk.', '.ktrrrrtttk.', '.kttttttttk.', '.ktrrrttttk.', '.kttttttttk.', '.kkkkkkkkkk.', '............', '............', '............'],
      examine: 'A cable-car ticket: SNOWCAP CABLE CAR, 24 DEC. Not a mark on it.',
      rew: 'Nothing changes. Before that, it was paper on a roll in a ticket machine, all the way down at the bottom station.',
      ff: async (ctx) => { ctx.swap('ticket', 'oldTicket'); await ctx.say('Clack! A hole punches itself right through it, just like before. USED.'); },
    },
    platKey: {
      name: 'Platform key',
      icon: ['............', '............', '..kkk.......', '.kyyyk......', '.ky.ykkkkkk.', '.kyyykyyyyyk', '..kkk.kkyky.', '.......kkk..', '............', '............', '............', '............'],
      desc: 'A big brass key. The tag says PLATFORM.',
      rew: 'Nothing changes. Before that, it was in the stationmaster\'s pocket.',
      ff: 'Better not! What happened next, last time, was it slipping down the grate.',
    },
  };

  // The turnstile only lets you out for free.
  async function turnstile(ctx) {
    if (ctx.player.y < 5) {
      ctx.sfx('click');
      await ctx.say('The way out turns freely. Clunk.');
      await ctx.walk('down', 2);
      return;
    }
    await ctx.say('The turnstile won\'t turn. A little screen on it says: TICKETS PLEASE.');
  }

  ER.registerStage({
    story: 'rewind',
    id: 'station',
    title: 'The Station',
    short: 'Station',
    blurb: 'Dark, empty, and locked up for Christmas.',
    music: 'snowfall',
    start: { room: 'station', x: 3, y: 11, dir: 'up' },
    onStart: async (ctx) => {
      await ctx.give('remote', { silent: true });
      await ctx.say(
        'Ow. You pick yourself up off the cold floor.',
        'A little moonlight comes in through the window behind you. Everything else is pitch black.',
      );
    },
    tiles: {
      '#': { sprite: 'station_wall', solid: true },
      '.': { sprite: 'station_floor' },
      d: { sprite: 'station_floor' },
      t: { sprite: 'station_floor' },
      W: { sprite: 'rw_moonwin', solid: true, text: 'The little window you climbed in through. Moonlight, and stars.', place: 'That\'s a window, part of the building.' },
      E: { sprite: 'rw_doors_in', solid: true, text: 'The station\'s front doors. They\'re frozen solid. Frost is growing on the glass in little ferns.' },
      Q: { sprite: 'rw_pdoor', solid: true },
      g: { sprite: 'rw_grate', solid: true, text: 'A big metal grate in the floor, over a pit.' },
    },
    items,
    combine: RW.combos(items),
    drawOverlay: (g, ctx, cx, cy) => { drawDark(g, ctx, cx, cy); RW.drawOverlay(g, ctx); },
    rooms: {
      station: {
        map: [
          '##########QQ##########',
          '#....................#',
          '#....g...............#',
          '#....................#',
          '#....................#',
          '#########t############',
          '#......#.............#',
          '#......#.............#',
          '#......d.............#',
          '#......#.............#',
          '#......#.............#',
          '#......#.............#',
          '###W####EE############',
        ],
        objects: [
          // ---- the office
          dim(RW.thing({
            id: 'jar', x: 3, y: 9, z: 1, name: 'candle', tape: JAR,
            states: { new: { sprite: 'lantern_new' }, burning: { sprite: 'lantern_lit' }, out: { sprite: 'lantern_out' }, gone: { sprite: 'lantern_out', hidden: true } },
            look: async (ctx, o) => {
              const s = RW.cur(o);
              await ctx.say(jarText(s) + (s === 'out' ? ' The wick is black.' : ''), LABEL);
              ctx.set('jarPos', o.pos); RW.record(o, 'gone');
              await ctx.give('lantern');
              if (s !== 'burning') await ctx.say('Not much use while it isn\'t lit, though.');
            },
            on: {
              'out>burning': 'A little flame flickers back to life on the wick, as if nobody had ever blown it out. Light!',
              'burning>new': 'The candle grows taller and taller, and the flame shrinks to nothing. A brand new candle, never lit.',
              'new>burning': 'The wick catches light, just like when the stationmaster lit it this morning.',
              'burning>out': 'Puff! The flame goes out, just like when the stationmaster blew it out.',
            },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: 'Nothing changes. A blown-out candle stays blown out.',
          })),
          dim({
            id: 'log', x: 2, y: 9, z: 1, sprite: 'rw_logbook', name: 'logbook',
            onInteract: async (ctx) => {
              if (!lanternLit(ctx) && !RW.is(ctx.obj('jar'), 'burning')) { await ctx.say('A logbook, lying open on the desk. The writing is much too small to read by moonlight.'); return; }
              ctx.set('readLog');
              await ctx.say('The station logbook, open at today.');
              await ctx.paper(LOG);
            },
          }),
          dim({ id: 'desk', x: 2, y: 9, w: 2, sprite: 'rw_odesk', name: 'desk', text: 'The stationmaster\'s desk.' }),
          dim({ id: 'chair', x: 2, y: 8, sprite: 'rw_chair', name: 'chair', text: 'A creaky office chair.' }),
          dim(RW.thing({
            id: 'radio', x: 5, y: 5, name: 'radio', tape: ['working', 'flat'],
            states: { working: { sprite: 'rw_radio_on' }, flat: { sprite: 'rw_radio' }, static: { sprite: 'rw_radio_on' } },
            look: async (ctx, o) => {
              const s = RW.cur(o);
              if (s === 'working') { await ctx.say(...DAD.slice(1, 4)); return; }
              if (s === 'static') { await ctx.say('The radio hisses. Just static. Nobody is on it now.'); return; }
              await ctx.say('A big old two-way radio on a shelf. It\'s completely dead.', 'A note is taped to it: THIS RADIO DIES IN THE COLD! Warm the batteries up in your hands and it will come back for a bit.');
            },
            future: (ctx, o, s) => (s === 'static' ? 'flat' : null),
            on: {
              'flat>working': async (ctx) => { await ctx.say(...DAD); },
              'working>flat': 'The radio crackles, fades... and dies in the cold again.',
              'static>flat': 'The radio crackles, fades... and dies in the cold again.',
              'flat>static': 'The radio hisses quietly. Just static.',
            },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: 'Nothing changes. Left alone in the cold, a flat radio stays flat.',
            onUse: {
              lantern: async (ctx, id, o) => {
                if (!lanternLit(ctx)) { await ctx.say('The jar is cold. It isn\'t lit.'); return; }
                if (!RW.is(o, 'flat')) { await ctx.say('It\'s already on.'); return; }
                RW.record(o, 'static'); ctx.sfx('beep');
                await ctx.say('You hold the warm jar against the radio\'s battery box for a while...', 'Crackle! The radio comes back on! But there\'s nobody on it now. Just static.');
              },
            },
          })),
          dim({ id: 'cabinet', x: 6, y: 6, sprite: 'rw_cabinet', name: 'filing cabinet', text: 'A filing cabinet. The top drawer is labelled LOST PROPERTY. Inside: one mitten.' }),

          // ---- the ticket hall
          dim(RW.thing({
            id: 'bin', x: 11, y: 6, name: 'bin', tape: ['full', 'empty'],
            states: { full: { sprite: 'rw_bin_full' }, empty: { sprite: 'rw_bin' } },
            look: async (ctx, o) => {
              if (RW.is(o, 'empty')) { await ctx.say('A rubbish bin. Empty.'); return; }
              if (ctx.flag('gotTicket')) { await ctx.say('Crisp packets, a banana skin, a soggy paper cup. Nothing else.'); return; }
              ctx.set('gotTicket');
              await ctx.say('You rummage through the rubbish. Eww! Crisp packets, a banana skin, a soggy paper cup... and a cable-car ticket!');
              await ctx.give('oldTicket');
            },
            on: {
              'empty>full': 'Rubbish flies back into the bin out of nowhere: crisp packets, a banana skin, a paper cup... It\'s full again, like before somebody emptied it.',
              'full>empty': 'The rubbish leaps out of the bin and vanishes, just like when somebody emptied it.',
            },
            noPast: 'Nothing changes. That\'s as far back as it goes.',
            noFuture: 'Nothing changes. Nobody\'s going to put anything in it tonight.',
          })),
          dim({
            id: 'turnstile', x: 9, y: 5, sprite: 'rw_turnstile', name: 'turnstile',
            rewText: 'The turnstile clicks round backwards: once, twice, three times, counting people back out. It\'s still locked.',
            ffText: 'Nothing changes. Left alone, it\'ll stay locked until the morning.',
            onBump: turnstile,
            onInteract: turnstile,
            onUse: {
              oldTicket: async (ctx) => { ctx.sfx('error'); await ctx.say('You feed the ticket in. BEEP-BEEP. It spits it back out. The little screen says: TICKET ALREADY USED.'); },
              ticket: async (ctx) => {
                if (ctx.player.y < 5) { await turnstile(ctx); return; }
                ctx.swap('ticket', 'oldTicket'); ctx.set('through'); ctx.sfx('beep');
                await ctx.say('You feed the ticket in. BING! It punches a hole in it, spits it back out, and the turnstile clicks round.');
                await ctx.walk('up', 2);
              },
            },
          }),
          dim({ id: 'timetable', x: 16, y: 5, sprite: 'rw_timetable', name: 'timetable', text: 'TIMETABLE. Last car down: 4:55 PM. Christmas Day: first car 8:00 AM.' }),
          dim({ id: 'bench1', x: 13, y: 9, w: 2, sprite: 'rw_bench_in', name: 'bench', text: 'A bench for people waiting for the cable car.' }),
          dim({ id: 'bench2', x: 17, y: 9, w: 2, sprite: 'rw_bench_in', name: 'bench', text: 'Somebody has carved KAT + JO into the bench.' }),

          // ---- the machine room, behind the turnstile
          dim(RW.thing({
            id: 'key', x: 5, y: 2, name: 'key', tape: ['onGrate', 'inPit'],
            states: { onGrate: { sprite: 'rw_key_grate' }, inPit: { sprite: 'rw_key_pit' }, gone: { sprite: 'rw_key_pit', hidden: true } },
            look: async (ctx, o) => {
              if (RW.is(o, 'inPit')) { await ctx.say('A big metal grate in the floor, over a deep, dark pit. Right at the bottom, something glints in the candlelight.', 'A key! It\'s much too far down to reach.'); return; }
              await ctx.say('The key is lying on top of the grate. You grab it before it can slip through again.');
              RW.record(o, 'gone');
              await ctx.give('platKey');
            },
            on: {
              'inPit>onGrate': 'The key zips up out of the dark... slips up through the bars of the grate... and lands on top with a CLINK!',
              'onGrate>inPit': 'The key wobbles... slides... and slips through the grate again. Clink... clink... clonk. Just like before.',
            },
            noPast: 'Nothing changes. Before that, it was in the stationmaster\'s pocket.',
            noFuture: 'Nothing changes. Left alone, it\'ll lie down there until somebody fishes it out.',
          })),
          dim({ id: 'tools', x: 2, y: 0, sprite: 'rw_toolboard', name: 'tool board', text: 'Tools on a board: spanners, a hammer, and a long pole labelled KEY FISHER. Its hook has snapped off.' }),
          dim({ id: 'keybox', x: 13, y: 0, sprite: 'rw_keybox', name: 'key cabinet', text: 'A key cabinet. Every hook has a label. The one marked PLATFORM is empty.' }),
          dim({
            id: 'pdoor', x: 10, y: 0, w: 2, sprite: null, name: 'platform door', place: true,
            text: 'The door out to the platform. Locked. There\'s a big keyhole.',
            onUse: {
              platKey: async (ctx) => {
                ctx.take('platKey'); ctx.sfx('unlock');
                await ctx.win([
                  'The key turns with a CLUNK. You push the heavy door open, and an icy wind whips in.',
                  'Out on the platform, in the moonlight, a cable car is hanging from the wire. Waiting.',
                ]);
              },
            },
          }),
          dim({
            id: 'wheel', x: 15, y: 1, w: 2, h: 2, sprite: 'rw_bullwheel', name: 'big wheel', text: 'The huge wheel that pulls the cable. It\'s taller than you are. A brake is clamped on it for the night.',
            rewText: 'The great wheel shudders, but it doesn\'t budge. The brake is clamped on tight.',
            ffText: 'Nothing changes. With the brake on and no power, it won\'t turn.',
          }),
          dim({
            id: 'panel', x: 18, y: 1, sprite: 'rw_panel', name: 'control panel',
            text: ['The cable-car controls. A sign says: AUTO START 08:00, CHRISTMAS DAY.', 'The little screen is dead. A label underneath says: NO POWER? CHECK THE GENERATOR ON THE PLATFORM.'],
            rewText: 'Nothing happens. The screen stays dead. There\'s no power.',
            ffText: 'Nothing happens. It won\'t do anything without power.',
          }),
        ],
      },
    },
    hints: [
      { done: (ctx) => lanternLit(ctx) || RW.is(ctx.obj('jar'), 'burning'), hints: [
        'It\'s too dark to see. What can you see in the moonlight?',
        'Somebody blew out the candle on the desk before they went home.',
        'REWIND the candle jar, then carry it. (If it\'s already in your bag, COMBINE the remote with it.)'] },
      { done: (ctx) => ctx.flag('readLog'), hints: ['Now you can see, have a good look round the office.', 'Read the logbook on the desk.'] },
      { done: (ctx) => ctx.flag('gotTicket'), hints: [
        'The turnstile wants a ticket. What does the logbook say happened at 5:30?',
        'REWIND the bin in the ticket hall, then search it.'] },
      { done: (ctx) => ctx.has('ticket') || ctx.flag('through'), hints: [
        'TICKET ALREADY USED, the turnstile says. What was the ticket like before it was used?',
        'COMBINE the remote with the used ticket, and REWIND it.'] },
      { done: (ctx) => ctx.flag('through'), hints: ['Use the ticket on the turnstile.'] },
      { done: (ctx) => ctx.has('platKey'), hints: [
        'The platform door is locked. The logbook says what happened to the key.',
        'Look at the grate in the floor, by candlelight.',
        'REWIND the key at the bottom of the pit. Then pick it up.'] },
      { done: () => false, hints: ['Use the platform key on the platform door.'] },
    ],
  });
})();
