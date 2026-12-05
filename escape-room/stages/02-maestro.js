// STAGE 2 - THE MAESTRO'S STUDY
// Tricks: an acrostic poem full of decoy numbers; a melody you must hear (or
// read off the music box's pin cylinder) and then play on a floor piano,
// where walking along the keys plays every key you cross, so you have to step
// *off* the keyboard to skip notes; mirror writing; and a voice lock that only
// opens for the Maestro, so you rename yourself from the START menu.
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
      P.text('A:REPLAY  B:CLOSE', 29, 118, 2);
    }
  }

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

  // ---------------------------------------------------------------- stage
  ER.registerStage({
    id: 'maestro',
    title: "The Maestro's Study",
    short: 'Study',
    blurb: 'You came for a piano lesson. The teacher stepped out... and the door sealed behind you.',
    music: null, // silence: you'll want to listen in here
    start: { room: 'study', x: 6, y: 9, dir: 'up' },
    onStart: async (ctx) => {
      played.length = 0;
      await ctx.say("You arrive for your piano lesson, but the Maestro isn't here.", 'Behind you, the study door slides shut with a heavy CLUNK.');
      await ctx.say('A crackly voice: "VOICE LOCK ENGAGED. Please wait for the Maestro."', "You are not waiting.");
    },

    items: {
      crank: { name: 'Winding crank', desc: 'A tiny brass crank, like the key of a wind-up toy.' },
      mirror: {
        name: 'Hand mirror', desc: 'A silver hand mirror.',
        examine: async (ctx) => {
          if (ctx.name.toLowerCase() === OWNER) await ctx.say('You gaze into the mirror. Maestro Eloise gazes back. Magnificent.');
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
              const i = await ctx.ask('Rows of books. Which one?', ['MUSIC THEORY', 'CLOCK POEMS', 'OWL GUIDE', 'CANCEL']);
              if (i === 0) await ctx.say('"Music Theory, Vol. 2."', '"A music box plays its tune with a comb of metal tines. Long tines ring LOW, short tines ring HIGH."', '"Pins on the turning cylinder pluck the tines, one note at a time."');
              if (i === 1) await ctx.paper({
                title: 'WHEN DOES IT WAKE?',
                lines: ['', 'Not at three or two.', 'Is it six? Not true.', 'Never twelve, nor one.', "Each answer's in here.", '', '', '- a riddle for clocks'],
                spacing: 12, center: true,
                draw: (g, x, y) => { g.fillStyle = gfx.ui(1); g.fillRect(x + 8, y + 18, 128, 1); },
              });
              if (i === 2) await ctx.say('"A Field Guide to Owls." Someone has doodled tiny top hats on all of them.');
            },
          },
          {
            id: 'portrait', x: 1, y: 0, w: 2, sprite: 'portrait',
            onInteract: async (ctx) => {
              await ctx.say('A portrait of a stern conductor, baton raised. The nameplate has been scratched off.', 'There is a signature in the corner, but the letters look... strange.');
              await ctx.paper({ draw: signature(true) });
            },
            onUse: {
              mirror: async (ctx) => {
                await ctx.say('You hold the hand mirror up to the signature...');
                await ctx.paper({ draw: signature(false) });
                ctx.set('readName');
                await ctx.say('In the mirror it reads clearly: Maestro Eloise.');
              },
            },
          },
          {
            id: 'piano', x: 3, y: 0, w: 2, h: 2, sprite: 'upright',
            text: ['An upright piano. Every single key has been glued down!', 'A card on the music rack: "STUDENTS: Practice on the FLOOR mat. This piano is for recitals. -The Maestro"'],
          },
          {
            id: 'bench', x: 3, y: 2, w: 2, sprite: (ctx) => (ctx.flag('benchOpen') ? 'bench_open' : 'bench'),
            onInteract: async (ctx) => {
              if (!ctx.flag('benchOpen')) return ctx.say("The piano bench. Its lid is locked, and there's no keyhole.", 'Inside, a tiny mechanism ticks, as if it is listening.');
              if (!ctx.has('mirror') && !ctx.flag('gotMirror')) { await ctx.say('The bench lid is open. Inside, wrapped in velvet...'); ctx.set('gotMirror'); await ctx.give('mirror'); }
              else await ctx.say('Empty, apart from some very old sheet music.');
            },
          },
          { id: 'benchMirror', x: 3, y: 2, w: 2, solid: false, layer: 'top', sprite: 'bench_mirror', visible: (ctx) => ctx.flag('benchOpen') && !ctx.flag('gotMirror') },
          {
            id: 'door', x: 6, y: 0, sprite: (ctx) => (ctx.flag('doorOpen') ? 'door_open' : 'door'),
            walkable: false,
            onInteract: voiceLock,
          },
          { id: 'panel', x: 7, y: 0, sprite: 'voicepanel', onInteract: voiceLock },
          { id: 'window', x: 9, y: 0, sprite: 'window', text: 'Rain streaks the glass. City lights blur far below.' },
          {
            id: 'clock', x: 11, y: 0, h: 2,
            sprite: (ctx) => `gclock_${ctx.flag('hour') || 4}_${ctx.flag('clockOpen') ? 1 : 0}_${ctx.flag('clockOpen') ? 0 : Math.floor(ctx.frame / 40) % 2}`,
            onInteract: async (ctx) => {
              if (ctx.flag('clockOpen')) return ctx.say('The clock case hangs open. It stopped ticking.');
              await ctx.say('A grandfather clock. Odd: it only has an HOUR hand.', 'The glass case is locked tight. Maybe the hand can be moved...');
              const h = await ctx.clock({ initial: ctx.flag('hour') || 4 });
              if (h === null) return;
              ctx.set('hour', h);
              if (h === 9) {
                for (let k = 0; k < 9; k++) { ctx.tone('G3', 0.5, { type: 'triangle', vol: 0.12, force: true }); ctx.tone('D4', 0.4, { type: 'sine', vol: 0.03, force: true }); await ctx.wait(330); }
                ctx.set('clockOpen'); ctx.sfx('unlock');
                await ctx.say('BONG... the ninth chime fades, and the glass case swings open!', 'Hanging inside on a hook...');
                await ctx.give('crank');
              } else { ctx.sfx('click'); await ctx.say(`The hand clicks onto the ${h}. The clock ticks on, unimpressed.`); }
            },
          },
          {
            id: 'musicbox', x: 9, y: 3, sprite: 'mbox_table',
            onInteract: async (ctx) => {
              if (!ctx.flag('cranked')) return ctx.say('A carved wooden music box. The winding crank is missing: there is just an empty little socket on its side.');
              await ctx.say('You wind the music box...');
              await ctx.open(new MusicBox());
            },
            onUse: {
              crank: async (ctx) => {
                ctx.take('crank'); ctx.set('cranked'); ctx.sfx('click');
                await ctx.say('The crank slots into the socket. You give it a few turns...');
                await ctx.open(new MusicBox());
              },
            },
          },
          { id: 'mcrank', x: 9, y: 3, solid: false, layer: 'top', sprite: 'mbox_crank', visible: (ctx) => ctx.flag('cranked') },
          { id: 'stand', x: 10, y: 5, sprite: 'stand', text: ['Sheet music titled "The Cylinder Waltz". The notes are all smudged.', 'Scribbled in the margin: "8 tines, 8 keys. Lowest on the left!"'] },
          { id: 'sofa', x: 0, y: 4, w: 2, sprite: 'sofa', text: ['A velvet sofa. Between the cushions: three coins and a guitar pick.', 'Neither seems useful. You leave them for the next student.'] },
          { id: 'lamp', x: 11, y: 4, sprite: 'lamp', text: 'A brass floor lamp. It hums faintly.' },
          { id: 'plant1', x: 0, y: 9, sprite: 'plant', text: 'A fern. Very musical-looking, for a fern.' },
          { id: 'plant2', x: 11, y: 9, sprite: 'plant', text: 'A rubber plant. Someone has hung a tiny conductor\'s baton on it.' },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('clockOpen'),
        hints: [
          "The music box is missing its crank. In a room of clocks and music, where could a crank hide?",
          'The grandfather clock only has an hour hand. Which hour wakes it? Check the bookshelf.',
          'Read CLOCK POEMS. Ignore the numbers in it, and look at the first letter of each line.',
          'Set the clock to 9.',
        ],
      },
      {
        done: (ctx) => ctx.flag('cranked'),
        hints: ['USE the winding crank on the music box on the little table.'],
      },
      {
        done: (ctx) => ctx.flag('benchOpen'),
        hints: [
          'Listen to the music box, and look closely at its cylinder: each pin is one note.',
          'The comb has 8 tines and the floor piano has 8 keys. The bottom pin row is the leftmost (lowest) key.',
          'Walking along the keys plays every key you cross. To skip notes, step OFF the keyboard and back on.',
          'Play keys 3, 5, 8, 7, 5, 6 counting from the left.',
        ],
      },
      { done: (ctx) => ctx.flag('gotMirror'), hints: ['Something clicked open when you played the tune. Check the piano bench.'] },
      {
        done: (ctx) => ctx.flag('readName'),
        hints: ["The portrait's signature is written backwards.", 'USE the hand mirror on the portrait.'],
      },
      {
        done: (ctx) => ctx.flag('doorOpen'),
        hints: [
          'The voice lock only opens for the Maestro, and it already knows YOUR name. Where did it learn that?',
          'You told the game your name at the very start. Could you be someone else now?',
          'Open the START menu, select your name, and RENAME yourself ELOISE. Then talk to the door.',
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
      font.draw(g, 'Maestro', x + 51, y + 44, c, { mirror: mirrored });
      font.draw(g, 'Eloise', x + 36, y + 60, c, { mirror: mirrored, scale: 2 });
      g.fillStyle = c;
      if (mirrored) { g.fillRect(x + 32, y + 80, 82, 1); g.fillRect(x + 108, y + 78, 6, 1); }
      else { g.fillRect(x + 30, y + 80, 82, 1); g.fillRect(x + 30, y + 78, 6, 1); }
    };
  }

  async function voiceLock(ctx) {
    if (ctx.flag('doorOpen')) return;
    await ctx.say('A brass grille crackles: "VOICE LOCK. State your name."');
    ctx.sfx('beep');
    await ctx.say(`"${ctx.name}!" you say.`);
    if (ctx.name.toLowerCase().replace(/[^a-z]/g, '') === OWNER) {
      ctx.sfx('unlock');
      await ctx.say('"...VOICE RECOGNIZED. Welcome home, Maestro Eloise."');
      ctx.set('doorOpen'); ctx.sfx('door');
      await ctx.wait(300);
      await ctx.win(['The study door swings open.', 'Lesson over. You let yourself out with a little bow.']);
      return;
    }
    ctx.sfx('error');
    if (!ctx.flag('deniedOnce')) {
      ctx.set('deniedOnce');
      await ctx.say(`"VOICE NOT RECOGNIZED: ${ctx.name.toUpperCase()}. This door opens only for the Maestro."`, '...How does a door know your name, anyway?');
    } else await ctx.say(`"ACCESS DENIED, ${ctx.name.toUpperCase()}. Only the Maestro may leave."`);
  }
})();
