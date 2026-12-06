// CHAPTER 2 - THE MUSIC ROOM (music)
// - Sheet music shows four notes on a staff; a theory book teaches how lines
//   and spaces are named. The notes spell the birdcage combination (B-E-A-D).
// - The cage holds the music box's winding key. The music box's pin cylinder
//   shows a tune (low pins at the bottom); play it on the floor piano. Walking
//   along the keys plays every key you cross, so you step OFF to skip notes.
// - The piano bench opens: a mirror, to read Aunt Wren's mirror-writing
//   signature. The voice lock only opens for "the lady of the house", so you
//   rename yourself Eloise from the menu.
(function () {
  const { gfx, ui, font, audio } = window.ER;
  const D = gfx.define;

  const NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
  const MELODY = [2, 4, 7, 6, 4, 5]; // E G C B G A
  const OWNER = 'eloise';

  // ---------------------------------------------------------------- sprites
  D('portrait', 32, 16, (p) => {
    p.rect(3, 0, 26, 15, 3); p.rect(4, 1, 24, 13, 1); p.dither(4, 1, 24, 13, 2);
    p.rect(11, 9, 10, 5, 2); p.rect(12, 9, 8, 5, 3);
    p.circle(16, 6, 3, 0); p.circle(16, 2, 2, 3); p.px(15, 6, 3); p.px(17, 6, 3);
    p.line(21, 12, 25, 5, 0);
    p.hline(22, 12, 4, 3); p.px(23, 11, 3); p.px(25, 11, 3);
    p.rect(12, 15, 8, 1, 2);
  });
  D('upright', 32, 32, (p) => {
    p.box(0, 0, 32, 30, 2, 3); p.rect(1, 1, 30, 4, 3);
    p.rect(3, 7, 26, 8, 1); p.box(10, 8, 12, 6, 0, 3); p.hline(12, 10, 8, 2); p.hline(12, 12, 6, 2);
    p.rect(1, 17, 30, 6, 0); for (let x = 1; x < 31; x += 3) p.vline(x, 17, 6, 3);
    for (const x of [3, 6, 12, 15, 18, 24, 27]) p.rect(x, 17, 2, 3, 3);
    p.rect(1, 23, 30, 2, 3); p.rect(2, 30, 3, 2, 3); p.rect(27, 30, 3, 2, 3);
    p.rect(25, 0, 4, 1, 3); p.line(26, 0, 28, -3, 3);
  });
  D('bench', 32, 16, (p) => { p.box(1, 2, 30, 9, 1, 3); p.hline(2, 3, 28, 0); p.rect(3, 11, 2, 5, 3); p.rect(27, 11, 2, 5, 3); p.dither(2, 5, 28, 5, 2); });
  D('bench_open', 32, 16, (p) => { p.box(1, 4, 30, 8, 3, 3); p.rect(1, 0, 30, 4, 1); p.hline(1, 0, 30, 3); p.rect(3, 12, 2, 4, 3); p.rect(27, 12, 2, 4, 3); });
  D('bench_mirror', 32, 16, (p) => { p.circle(16, 8, 2, 0); p.px(15, 7, 'G'); p.rect(18, 8, 5, 1, 1); });
  D('voicepanel', 16, 16, (p) => {
    p.rbox(3, 2, 10, 12, 1, 3);
    for (let y = 4; y < 10; y += 2) for (let x = 5; x < 12; x += 2) p.px(x, y, 3);
    p.rect(7, 11, 2, 1, 0);
  });
  D('stand', 16, 16, (p) => {
    p.rect(3, 1, 10, 7, 3); p.rect(4, 2, 8, 5, 0); p.hline(5, 3, 6, 2); p.hline(5, 5, 5, 2);
    p.vline(7, 8, 6, 3); p.vline(8, 8, 6, 3); p.line(4, 15, 7, 13, 3); p.line(11, 15, 8, 13, 3);
  });
  D('bigrug', 64, 32, (p) => {
    p.rbox(0, 0, 64, 32, 1, 2); p.rbox(3, 3, 58, 26, 0, 2); p.rbox(6, 6, 52, 20, 1, 2);
    for (let x = 10; x < 56; x += 8) { p.px(x, 16, 2); p.px(x + 1, 15, 2); p.px(x + 1, 17, 2); p.px(x + 2, 16, 2); }
  });
  D('mbox_table', 16, 16, (p) => {
    p.box(1, 6, 14, 6, 1, 3); p.rect(2, 12, 2, 4, 3); p.rect(12, 12, 2, 4, 3);
    p.box(3, 1, 10, 7, 2, 3); p.hline(4, 2, 8, 1); p.px(8, 5, 0);
  });
  D('mbox_crank', 16, 16, (p) => { p.hline(13, 4, 2, 3); p.vline(15, 2, 3, 3); });

  // Floor piano keys, with black key stubs at the top.
  const HAS_R = [1, 1, 0, 1, 1, 1, 0, 0], HAS_L = [0, 1, 1, 0, 1, 1, 1, 0];
  NOTES.forEach((n, i) => [0, 1].forEach((down) => D(`pk_${i}_${down}`, 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3);
    p.rect(1, 0, 14, 15, down ? 1 : 0);
    p.hline(1, 14, 14, down ? 2 : 1);
    if (HAS_R[i]) p.rect(11, 0, 5, 9, 3);
    if (HAS_L[i]) p.rect(0, 0, 4, 9, 3);
  })));

  // Grandfather clock: one sprite per (hour, open, pendulum frame).
  function drawClock(p, hour, open, k) {
    p.rect(1, 0, 14, 32, 3); p.rect(2, 1, 12, 30, 2); p.rect(0, 0, 16, 3, 3);
    p.circle(8, 8, 5, 3); p.circle(8, 8, 4, 0);
    const a = (hour / 12) * Math.PI * 2 - Math.PI / 2;
    p.line(8, 8, Math.round(8 + Math.cos(a) * 3.4), Math.round(8 + Math.sin(a) * 3.4), 3);
    p.rect(4, 15, 8, 14, open ? 3 : 1);
    if (!open) {
      p.dither(4, 15, 8, 14, 0);
      const sx = k ? 2 : -2;
      p.line(8, 16, 8 + sx, 24, 3); p.circle(8 + sx, 25, 1, 3);
    } else {
      p.rect(12, 15, 2, 14, 1);
    }
    p.rect(3, 29, 10, 3, 3);
  }
  for (let h = 1; h <= 12; h++) for (const o of [0, 1]) for (const k of [0, 1]) D(`gclock_${h}_${o}_${k}`, 16, 32, (p) => drawClock(p, h, o, k));
  D('crank_in_clock', 16, 32, (p) => { p.vline(8, 18, 6, 0); p.hline(8, 18, 3, 0); p.circle(8, 24, 1, 0); });

  // ---------------------------------------------------------------- music box view
  // Shows the pin cylinder: one row per note (low at the bottom), one column
  // per beat. A playhead sweeps across and plays each pin.
  class MusicBox extends ui.Layer {
    constructor() { super(); this.start = 20; audio.duck(true); }
    update(inp) {
      const f = this.t - this.start;
      MELODY.forEach((row, i) => {
        if (f === i * 26) {
          audio.tone(NOTES[row], 0.6, { type: 'triangle', vol: 0.12, force: true });
          audio.tone(audio.freq(NOTES[row]) * 2, 0.35, { type: 'sine', vol: 0.03, force: true });
        }
      });
      if (inp.pressed('A') && f > MELODY.length * 26) this.start = this.t + 10;
      if (inp.pressed('B')) { audio.duck(false); this.done(); }
    }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 8, 152, 128);
      P.text('MUSIC BOX', 53, 16, 3);
      const x0 = 46, y0 = 32, cw = 16, rh = 9;
      // Comb: long tines play low notes (bottom), short tines play high (top).
      for (let r = 0; r < 8; r++) {
        const y = y0 + (7 - r) * rh + 3;
        const len = 10 + r * 3;
        P.rect(x0 - 4 - (34 - len), y, 34 - len, 3, 2);
      }
      P.rect(x0 - 6, y0 - 2, 3, 8 * rh + 4, 3);
      // Cylinder
      P.rect(x0, y0 - 2, cw * 6 + 8, 8 * rh + 4, 3);
      P.rect(x0 + 1, y0 - 1, cw * 6 + 6, 8 * rh + 2, 1);
      P.hline(x0 + 1, y0, cw * 6 + 6, 0); P.hline(x0 + 1, y0 + 8 * rh, cw * 6 + 6, 2);
      for (let r = 0; r < 8; r++) P.dither(x0 + 2, y0 + r * rh + 4, cw * 6 + 4, 1, 2);
      const f = this.t - this.start;
      MELODY.forEach((row, i) => {
        const x = x0 + 8 + i * cw, y = y0 + (7 - row) * rh + 4;
        const hit = f >= i * 26 && f < i * 26 + 14;
        P.rect(x - 2, y - 2, 5, 5, 3); P.rect(x - 1, y - 1, 3, 3, hit ? 0 : 2);
      });
      if (f >= 0 && f <= (MELODY.length - 1) * 26 + 20) {
        const px = x0 + 8 + (f / 26) * cw;
        P.vline(Math.round(px), y0 - 4, 8 * rh + 8, 3);
      }
      ui.button(g, 'REPLAY', 30, 116); ui.button(g, 'CLOSE', 92, 116);
    }
  }

  MusicBox.prototype.click = function (x, y, inp) { if (y >= 112 && x >= 84) inp.pulse('B'); else inp.pulse('A'); };

  // ---------------------------------------------------------------- floor piano
  const played = [];
  function keyObj(i) {
    return {
      id: 'key' + i, x: 2 + i, y: 7, walkable: true, layer: 'floor', note: i,
      sprite: (ctx, o) => `pk_${i}_${ctx.player.x === o.x && ctx.player.y === o.y && !ctx.player.moving ? 1 : 0}`,
      text: "A giant floor piano mat. Step on a key to play it.",
      onEnter: async (ctx) => {
        audio.tone(NOTES[i], 0.35, { type: 'square', vol: 0.06, force: true });
        played.push(i); if (played.length > 16) played.shift();
        const tail = played.slice(-MELODY.length);
        if (!ctx.flag('benchOpen') && tail.join() === MELODY.join()) {
          ctx.set('benchOpen');
          await ctx.wait(400);
          ctx.sfx('unlock');
          await ctx.say('Somewhere across the room, something clicks open!');
        }
      },
    };
  }

  // ---------------------------------------------------------------- birdcage & staff
  D('birdcage', 16, 32, (p) => {
    p.vline(8, 0, 3, 3); p.ring(8, 6, 3, 3);
    p.rbox(1, 8, 14, 15, 0, 3);
    for (let x = 3; x < 14; x += 2) p.vline(x, 9, 13, 2);
    p.rect(5, 15, 6, 4, 1); p.px(10, 15, 3); p.px(6, 16, 3); p.line(4, 19, 11, 19, 3);
    p.rect(6, 20, 4, 2, 1); p.rect(1, 22, 14, 2, 3);
    p.vline(7, 24, 6, 3); p.vline(8, 24, 6, 3); p.rect(4, 30, 8, 2, 3);
  });
  D('birdcage_open', 16, 32, (p) => {
    p.vline(8, 0, 3, 3); p.ring(8, 6, 3, 3);
    p.rbox(1, 8, 14, 15, 0, 3);
    for (let x = 3; x < 14; x += 2) p.vline(x, 9, 13, 2);
    p.rect(4, 11, 8, 10, 0); p.rect(5, 15, 6, 4, 1); p.px(10, 15, 3); p.px(6, 16, 3);
    p.rect(1, 22, 14, 2, 3);
    p.vline(7, 24, 6, 3); p.vline(8, 24, 6, 3); p.rect(4, 30, 8, 2, 3);
  });
  // Treble staff positions, counted in half-steps of the staff from the bottom
  // line: E=0 (line 1), F=1, G=2 (line 2), A=3, B=4 (line 3), C=5, D=6 (line 4), E=7, F=8 (line 5).
  const SONG = ['B', 'E', 'A', 'D'];
  const POS = { E: 0, F: 1, G: 2, A: 3, B: 4, C: 5, D: 6 };
  function staffSheet(g, x, y) {
    const P = gfx.painter(g, 'light');
    font.draw(g, 'FOR MY LITTLE BIRD', x + 18, y + 10, gfx.ui(3));
    const top = y + 40, gap = 8;
    for (let l = 0; l < 5; l++) P.hline(x + 10, top + l * gap, 124, 3);
    // a simple treble-clef squiggle
    P.line(x + 16, top + 36, x + 16, top - 6, 3); P.ring(x + 18, top + 22, 5, 3); P.ring(x + 18, top + 4, 3, 3);
    SONG.forEach((n, i) => {
      const cx = x + 44 + i * 24, cy = top + 4 * gap - POS[n] * (gap / 2);
      for (let dy = -2; dy <= 2; dy++) P.hline(cx - 4 + Math.abs(dy) / 2, cy + dy, 9 - Math.abs(dy), 3);
      P.vline(cx + 4, cy - 18, 18, 3);
    });
    font.draw(g, '"Sing it to the cage."', x + 4, y + 96, gfx.ui(2));
    font.draw(g, '-E.W.', x + 104, y + 108, gfx.ui(2));
  }
  function theoryBook(g, x, y) {
    const P = gfx.painter(g, 'light');
    font.draw(g, 'MUSIC THEORY, VOL. 1', x + 12, y + 8, gfx.ui(3));
    const top = y + 30, gap = 10;
    for (let l = 0; l < 5; l++) P.hline(x + 14, top + l * gap, 66, 3);
    ['F', 'D', 'B', 'G', 'E'].forEach((n, i) => font.draw(g, n, x + 84, top + i * gap - 3, gfx.ui(3)));
    ['E', 'C', 'A', 'F'].forEach((n, i) => font.draw(g, n, x + 100, top + i * gap + 2, gfx.ui(2)));
    font.draw(g, 'line', x + 78, top + 46, gfx.ui(3)); font.draw(g, 'space', x + 104, top + 46, gfx.ui(2));
    const lines = ['Lines, bottom to top:', '  E G B D F', 'Spaces, bottom to top:', '  F A C E ("FACE")'];
    lines.forEach((l, i) => font.draw(g, l, x + 6, y + 84 + i * 10, gfx.ui(3)));
  }

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    story: 'wren',
    id: 'musicroom',
    title: 'The Music Room',
    short: 'Music Room',
    blurb: "You climbed in through the music room window. Aunt Wren's door here only opens for one voice.",
    music: null, // silence: you'll want to listen in here
    start: { room: 'study', x: 6, y: 9, dir: 'up' },
    onStart: async (ctx) => {
      played.length = 0;
      await ctx.say('You drop in through the window of the music room. The piano music has stopped. Nobody here.');
      await ctx.say('A brass grille by the door crackles: "VOICE LOCK. Only the lady of the house may pass."');
    },

    items: {
      windkey: { icon: ['............', '.kkk..kkk...', 'kyyykkkyyyk.', 'kyYyykyyYyk.', 'kyyyyyyyyk..', '.kkkyyykk...', '....kyk.....', '....kyk.....', '....kyykk...', '....kyk.....', '....kyykk...', '....kkk.....'], name: 'Winding key', desc: 'A tiny brass winding key, from a songbird cage.' },
      mirror: {
        icon: ['...kkkkk....', '..ksssssk...', '.kscwcccsk..', '.kscwcccsk..', '.ksccccccsk.', '.ksccccccsk.', '..ksccccsk..', '...ksssskk..', '.....kpk....', '.....kpk....', '.....kpk....', '......k.....'], name: 'Hand mirror', desc: 'A silver hand mirror.',
        examine: async (ctx) => {
          if (ctx.name.toLowerCase().startsWith(OWNER)) await ctx.say('You gaze into the mirror. "Eloise" gazes back. Very convincing.');
          else await ctx.say(`You look into the mirror. ${ctx.name} looks back.`, 'Everything in it is flipped left to right, of course.');
        },
      },
    },

    rooms: {
      study: {
        map: [
          '############',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
          '............',
        ],
        objects: [
          { id: 'rug', x: 4, y: 4, w: 4, h: 2, sprite: 'bigrug', solid: false, layer: 'floor' },
          ...NOTES.map((n, i) => keyObj(i)),
          {
            id: 'shelf', x: 0, y: 0, h: 2, sprite: 'bookshelf',
            onInteract: async (ctx) => {
              const i = await ctx.ask('Rows of music books. Which one?', ['THEORY', 'MUSIC BOXES', 'BIRDSONG', 'CANCEL']);
              if (i === 0) { await ctx.paper({ draw: theoryBook }); ctx.set('readTheory'); }
              if (i === 1) await ctx.say('"How Music Boxes Work."', '"A comb of metal tines plays the tune. Long tines ring LOW, short tines ring HIGH."', '"Pins on the turning cylinder pluck one tine at a time. Read the pins left to right, and you can read the tune."');
              if (i === 2) await ctx.say('"Birdsong for Beginners." Margin note: "My clockwork bird sings a tune too. -E.W."');
            },
          },
          {
            id: 'portrait', x: 1, y: 0, w: 2, sprite: 'portrait',
            onInteract: async (ctx) => {
              await ctx.say('A portrait of Great-Aunt Wren, conducting an orchestra. The nameplate has been scratched off.', 'Her signature is in the corner, but the letters look... strange.');
              await ctx.paper({ draw: signature(true) });
            },
            onUse: {
              mirror: async (ctx) => {
                await ctx.say('You hold the hand mirror up to the signature...');
                await ctx.paper({ draw: signature(false) });
                ctx.set('readName');
                await ctx.say('In the mirror it reads clearly: Eloise Wren. You never knew her first name!');
              },
            },
          },
          {
            id: 'piano', x: 3, y: 0, w: 2, h: 2, sprite: 'upright',
            text: ['An upright piano. Every single key has been glued down!', 'A card on the music rack: "GUESTS: Practice on the FLOOR piano. This one is for my recitals. -E.W."'],
          },
          {
            id: 'bench', x: 3, y: 2, w: 2, sprite: (ctx) => (ctx.flag('benchOpen') ? 'bench_open' : 'bench'),
            onInteract: async (ctx) => {
              if (!ctx.flag('benchOpen')) return ctx.say("The piano bench. Its lid is locked, and there's no keyhole.", 'Inside, a tiny mechanism ticks, as if it is listening for something.');
              if (!ctx.flag('gotMirror')) { await ctx.say('The bench lid is open. Inside, wrapped in velvet...'); ctx.set('gotMirror'); await ctx.give('mirror'); }
              else await ctx.say('Empty, apart from some very old sheet music.');
            },
          },
          { id: 'benchMirror', x: 3, y: 2, w: 2, solid: false, layer: 'top', sprite: 'bench_mirror', visible: (ctx) => ctx.flag('benchOpen') && !ctx.flag('gotMirror') },
          { id: 'door', x: 6, y: 0, sprite: (ctx) => (ctx.flag('doorOpen') ? 'door_open' : 'door'), onInteract: voiceLock },
          { id: 'panel', x: 7, y: 0, sprite: 'voicepanel', onInteract: voiceLock },
          { id: 'window', x: 9, y: 0, sprite: 'window', text: 'The window you climbed in through. The roof is slippery; no going back.' },
          { id: 'clock', x: 11, y: 0, h: 2, sprite: (ctx) => `gclock_12_0_${Math.floor(ctx.frame / 40) % 2}`, text: 'A grandfather clock, ticking along in perfect tempo.' },
          {
            id: 'cage', x: 11, y: 6, h: 2, sprite: (ctx) => (ctx.flag('cageOpen') ? 'birdcage_open' : 'birdcage'),
            onInteract: async (ctx) => {
              if (ctx.flag('cageOpen')) return ctx.say('The clockwork songbird tilts its head at you.');
              await ctx.say('A brass birdcage with a clockwork songbird inside. A tiny winding key hangs from its perch.', 'The cage door has a lock with four letter wheels. They only go from A to G: the musical alphabet.');
              const v = await ctx.dial({ title: 'CAGE LOCK', wheels: [0, 1, 2, 3].map(() => 'ABCDEFG'.split('')) });
              if (v === null) return;
              if (v === SONG.join('')) {
                ctx.set('cageOpen'); ctx.sfx('unlock');
                await ctx.play([['B4', 0.18], ['E4', 0.18], ['A4', 0.18], ['D5', 0.4]], { type: 'square', vol: 0.05, force: true });
                await ctx.say('B-E-A-D. The songbird chirps those four notes, and the cage door springs open!');
                await ctx.give('windkey');
              } else { ctx.sfx('error'); await ctx.say('The songbird lets out a sour squawk. Wrong notes.'); }
            },
          },
          {
            id: 'musicbox', x: 9, y: 3, sprite: 'mbox_table',
            onInteract: async (ctx) => {
              if (!ctx.flag('cranked')) return ctx.say('A carved wooden music box. It needs winding, but its key is missing: just an empty little socket.');
              await ctx.say('You wind the music box...');
              await ctx.open(new MusicBox());
            },
            onUse: {
              windkey: async (ctx) => {
                ctx.take('windkey'); ctx.set('cranked'); ctx.sfx('click');
                await ctx.say('The winding key fits the music box! You give it a few turns...');
                await ctx.open(new MusicBox());
              },
            },
          },
          { id: 'mcrank', x: 9, y: 3, solid: false, layer: 'top', sprite: 'mbox_crank', visible: (ctx) => ctx.flag('cranked') },
          {
            id: 'stand', x: 10, y: 5, sprite: 'stand',
            onInteract: async (ctx) => {
              await ctx.paper({ draw: staffSheet });
              ctx.set('readSheet');
            },
          },
          { id: 'sofa', x: 0, y: 4, w: 2, sprite: 'sofa', text: ['A velvet sofa. Between the cushions: three coins and a guitar pick.', 'You leave them for the next guest.'] },
          { id: 'lamp', x: 11, y: 4, sprite: 'lamp', text: 'A brass floor lamp. It hums a perfect A.' },
          { id: 'plant1', x: 0, y: 9, sprite: 'plant', text: 'A fern. Aunt Wren says plants grow better with music.' },
          { id: 'plant2', x: 11, y: 9, sprite: 'plant', text: "A rubber plant wearing a tiny conductor's bow tie." },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('cageOpen'),
        hints: [
          "The music box needs a winding key. There's one in the birdcage, behind a lock of musical letters.",
          'The sheet music on the stand shows four notes. The THEORY book on the shelf tells you how to name them.',
          'Lines from the bottom are E G B D F; spaces are F A C E. Read the four notes left to right.',
          'The notes spell B-E-A-D.',
        ],
      },
      { done: (ctx) => ctx.flag('cranked'), hints: ['USE the winding key on the music box on the little table.'] },
      {
        done: (ctx) => ctx.flag('benchOpen'),
        hints: [
          'Listen to the music box, and look at its cylinder: each pin is one note, low at the bottom, high at the top.',
          'The comb has 8 tines and the floor piano has 8 keys. The bottom pin row is the leftmost (lowest) key.',
          'Walking along the keys plays every key you cross. To skip notes, step OFF the keyboard and back on.',
          'Play keys 3, 5, 8, 7, 5, 6 counting from the left.',
        ],
      },
      { done: (ctx) => ctx.flag('gotMirror'), hints: ['Something clicked open when you played the tune. Check the piano bench.'] },
      { done: (ctx) => ctx.flag('readName'), hints: ["The portrait's signature is written backwards.", 'USE the hand mirror on the portrait.'] },
      {
        done: (ctx) => ctx.flag('doorOpen'),
        hints: [
          'The voice lock only opens for the lady of the house, and it already knows YOUR name. Where did it learn that?',
          'You told the game your name at the very start. Could you become someone else?',
          'Open the MENU, select your name, and RENAME yourself ELOISE. Then talk to the door.',
        ],
      },
    ],
  });

  function signature(mirrored) {
    return (g, x, y) => {
      const c = gfx.ui(3);
      g.fillStyle = gfx.ui(1); g.fillRect(x + 6, y + 6, 132, 116);
      g.fillStyle = gfx.ui(0); g.fillRect(x + 8, y + 8, 128, 112);
      font.draw(g, mirrored ? 'SIGNATURE' : 'IN THE MIRROR', x + (mirrored ? 45 : 33), y + 14, gfx.ui(2));
      font.draw(g, 'Eloise', x + 36, y + 44, c, { mirror: mirrored, scale: 2 });
      font.draw(g, 'Wren', x + 60, y + 66, c, { mirror: mirrored });
      g.fillStyle = c;
      if (mirrored) { g.fillRect(x + 32, y + 80, 82, 1); g.fillRect(x + 108, y + 78, 6, 1); }
      else { g.fillRect(x + 30, y + 80, 82, 1); g.fillRect(x + 30, y + 78, 6, 1); }
    };
  }

  async function voiceLock(ctx) {
    if (ctx.flag('doorOpen')) return;
    await ctx.say('A brass grille crackles: "VOICE LOCK. Only the lady of the house may pass. First name, please."');
    ctx.sfx('beep');
    await ctx.say(`"${ctx.name}!" you say.`);
    if (ctx.name.toLowerCase().replace(/[^a-z]/g, '').startsWith(OWNER)) {
      ctx.sfx('unlock');
      await ctx.say('"...VOICE RECOGNIZED. Welcome home, Eloise. You sound younger today."');
      ctx.set('doorOpen'); ctx.sfx('door');
      await ctx.wait(300);
      await ctx.win(['The door swings open onto a corridor that smells of soil and flowers.', "Aunt Wren's greenhouse is just ahead."]);
      return;
    }
    ctx.sfx('error');
    if (!ctx.flag('deniedOnce')) {
      ctx.set('deniedOnce');
      await ctx.say(`"VOICE NOT RECOGNIZED: ${ctx.name.toUpperCase()}. Only the lady of the house may pass."`, '...How does a door know your name, anyway?');
    } else await ctx.say(`"ACCESS DENIED, ${ctx.name.toUpperCase()}. Only the lady of the house, by first name."`);
  }
})();
