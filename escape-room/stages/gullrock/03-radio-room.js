// GULL ROCK 3 - THE RADIO ROOM (signals)
// - The window is fogged by steam from a whistling kettle. A poster explains
//   fog: warm wet air on cold glass. Turn the stove off and the fog clears.
// - Out at sea, Ada's lantern flashes Morse code: WHO (she can see someone
//   lit the lamp). A chart on the wall teaches Morse.
// - The radio's speaker is broken, but the telegraph key works once you
//   replace the blown fuse (the fuse box label explains fuses).
// - The answer is YOUR name, tapped out on the key: tap for a dot, hold
//   for a dash. Nothing in the room tells you the code; you already know it.
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;

  const MORSE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  };
  const DECODE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

  // ---------------------------------------------------------------- sprites
  D('fusebox', 16, 16, (p) => { p.box(2, 1, 12, 14, 1, 3); p.rect(4, 3, 8, 3, 0); p.line(5, 9, 10, 9, 3); p.rect(7, 11, 2, 2, 3); });
  D('fogposter', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); p.rect(3, 6, 4, 5, 2); p.line(5, 5, 4, 3, 1); p.line(5, 5, 7, 2, 1); p.rect(9, 3, 4, 8, 1); p.dither(9, 3, 4, 8, 0); });
  D('morsechart', 16, 16, (p) => { p.box(1, 1, 14, 12, 0, 3); for (let y = 3; y < 12; y += 2) { p.px(3, y, 3); p.hline(5, y, 2, 3); p.px(9, y, 3); p.hline(11, y, 3, 3); } });
  D('stove', 16, 16, (p) => {
    p.box(1, 6, 14, 10, 2, 3); p.rect(3, 9, 10, 5, 3); p.rect(4, 10, 8, 3, 1);
    p.rbox(4, 1, 8, 6, 1, 3); p.rect(12, 3, 3, 1, 3); p.rect(7, 0, 2, 1, 3);
  });
  D('steam_0', 16, 16, (p) => { p.px(9, 6, 0); p.px(10, 4, 0); p.px(9, 2, 0); p.px(11, 1, 0); });
  D('steam_1', 16, 16, (p) => { p.px(10, 6, 0); p.px(9, 4, 0); p.px(10, 2, 0); p.px(8, 0, 0); });
  D('radiodesk', 32, 16, (p) => {
    p.box(0, 4, 32, 8, 1, 3); p.rect(1, 12, 3, 4, 3); p.rect(28, 12, 3, 4, 3);
    p.box(2, 0, 16, 9, 2, 3); p.circle(6, 4, 2, 0); p.rect(10, 2, 6, 2, 0); p.rect(10, 5, 6, 2, 1);
    p.rect(21, 7, 9, 2, 3); p.line(22, 6, 29, 4, 3); p.rect(28, 3, 2, 2, 2);
  });
  D('radiodesk_on', 32, 16, (p) => {
    p.box(0, 4, 32, 8, 1, 3); p.rect(1, 12, 3, 4, 3); p.rect(28, 12, 3, 4, 3);
    p.box(2, 0, 16, 9, 2, 3); p.circle(6, 4, 2, 'G'); p.rect(10, 2, 6, 2, 'G'); p.rect(10, 5, 6, 2, 1);
    p.rect(21, 7, 9, 2, 3); p.line(22, 6, 29, 4, 3); p.rect(28, 3, 2, 2, 2);
  });

  // ---------------------------------------------------------------- the lantern
  // Morse timing in units: dot 1, dash 3, gap in a letter 1, between letters
  // 3, then a long pause before the message repeats.
  const U = 13;
  function timeline(msg) {
    const tl = []; // [on?, frames]
    msg.split('').forEach((ch, li) => {
      MORSE[ch].split('').forEach((s, si) => { if (si) tl.push([0, U]); tl.push([1, s === '.' ? U : U * 3]); });
      if (li < msg.length - 1) tl.push([0, U * 3]);
    });
    tl.push([0, U * 10]);
    return tl;
  }
  const WHO = timeline('WHO');
  const WHO_LEN = WHO.reduce((a, b) => a + b[1], 0);
  function lanternOn(f) { let t = f % WHO_LEN; for (const [on, d] of WHO) { if (t < d) return !!on; t -= d; } return false; }

  const fog = (ctx) => (ctx.flag('stoveOff') ? Math.max(0, 1 - (ctx.frame - ctx.flag('stoveOff')) / 240) : 1);

  function drawWindow(g, sx, sy, ctx) {
    const P = gfx.painter(g);
    P.rect(sx + 1, sy + 1, 30, 13, 3); P.rect(sx + 3, sy + 2, 26, 10, 3);
    P.hline(sx + 3, sy + 8, 26, 2);
    const f = fog(ctx);
    if (f < 0.5 && lanternOn(ctx.frame)) { P.rect(sx + 21, sy + 6, 2, 2, 'G'); P.px(sx + 21, sy + 5, 'G'); P.px(sx + 23, sy + 7, 'G'); }
    if (f > 0) for (let k = 0; k < 3; k++) if (f > k / 3) P.dither(sx + 3, sy + 2, 26, 10, k === 2 ? 0 : 1, k);
    P.vline(sx + 15, sy + 2, 10, 2); P.vline(sx + 16, sy + 2, 10, 2);
    P.rect(sx, sy + 12, 32, 3, 1); P.hline(sx, sy + 14, 32, 3);
  }

  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  // Close-up of the window: a big flashing lantern, with a paper tape of
  // what it has flashed so far (as dots and dashes, not letters).
  const windowView = (ctx) => {
    let lastOn = false;
    return (g, x, y, w, h, t) => {
      const P = gfx.painter(g, 'light');
      g.fillStyle = gfx.ui(3); g.fillRect(x, y, w, h);
      for (const [a, b] of [[14, 14], [120, 22], [60, 10], [100, 40], [30, 34]]) P.px(x + a, y + b, 1);
      P.hline(x, y + 70, w, 2); for (let k = 0; k < 6; k++) P.hline(x + 10 + k * 22, y + 76 + (k % 2) * 4, 12, 2);
      const f = ctx.frame + t, on = lanternOn(f);
      if (on && !lastOn) audio.tone('A5', 0.05, { type: 'sine', vol: 0.03 });
      lastOn = on;
      P.rect(x + 66, y + 58, 12, 6, 2); P.rect(x + 58, y + 64, 28, 4, 2);
      if (on) { P.circle(x + 72, y + 52, 6, 'G'); P.circle(x + 72, y + 52, 9, 'G'); }
      else P.circle(x + 72, y + 52, 3, 2);
      ink(g, "Ada's lantern, far out", x + 6, y + 92, 0);
      ink(g, 'at sea. Short and long', x + 6, y + 104, 0);
      ink(g, 'flashes, over and over.', x + 6, y + 116, 0);
    };
  };
  function morseChart(g, x, y) {
    ink(g, 'MORSE CODE', x + 42, y + 6);
    const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    L.forEach((ch, i) => {
      const col = Math.floor(i / 9), row = i % 9;
      const cx = x + 4 + col * 48, cy = y + 20 + row * 10;
      ink(g, ch, cx, cy);
      ink(g, MORSE[ch].replace(/\./g, '·').replace(/-/g, '—'), cx + 9, cy, 2);
    });
    ink(g, '· short   — long', x + 30, y + 112, 2);
  }

  // ---------------------------------------------------------------- telegraph key
  class Telegraph extends ui.Layer {
    constructor() { super(); this.text = ''; this.cur = ''; this.down = -1; this.idle = 0; this.stop = null; this.onKey = false; }
    keyDown(inp) {
      // The A press that opened this doesn't count: wait for it to be let go.
      if (!inp.held('A')) this.armed = true;
      return (this.armed && inp.held('A')) || (inp.held('TOUCH') && this.onKey);
    }
    press() { this.down = this.t; this.stop = audio.hold('A5', { vol: 0.07, force: true }); }
    release() {
      const d = this.t - this.down; this.down = -1;
      if (this.stop) { this.stop(); this.stop = null; }
      this.addSymbol(d < 14 ? '.' : '-');
    }
    addSymbol(s) { if (this.cur.length < 6) this.cur += s; this.idle = 0; }
    commit() { if (!this.cur) return; if (this.text.length < 10) this.text += DECODE[this.cur] || '?'; this.cur = ''; }
    update(inp) {
      if (!inp.held('TOUCH')) this.onKey = false;
      const k = this.keyDown(inp);
      if (k && this.down < 0) this.press();
      else if (!k && this.down >= 0) this.release();
      if (this.down < 0 && this.cur) { this.idle++; if (this.idle > 40) this.commit(); }
      if (inp.pressed('START') || this.sendNow) { this.sendNow = false; this.commit(); if (this.stop) this.stop(); audio.sfx('select'); this.done(this.text); return; }
      if (this.clearNow) { this.clearNow = false; this.text = ''; this.cur = ''; audio.sfx('cancel'); }
      if (inp.pressed('B')) { if (this.stop) this.stop(); audio.sfx('cancel'); this.done(null); }
    }
    click(x, y, inp) {
      if (y >= 112) {
        if (x < 56) this.sendNow = true; else if (x < 104) this.clearNow = true; else inp.pulse('B');
        return;
      }
      // A quick tap can be over before the next frame: count it as a dot.
      if (!inp.held('TOUCH')) { audio.tone('A5', 0.08, { type: 'sine', vol: 0.07, force: true }); this.addSymbol('.'); }
      else this.onKey = true;
    }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      ink(g, 'TELEGRAPH KEY', 41, 12);
      // The key: a brass lever that dips while pressed.
      const dn = this.down >= 0;
      P.rect(36, 72, 88, 8, 3); P.rect(38, 73, 84, 6, 1);
      P.rect(46, 62, 6, 10, 3);
      P.line(48, 62, 112, dn ? 66 : 54, 3); P.line(48, 61, 112, dn ? 65 : 53, 3);
      P.circle(114, dn ? 65 : 53, 5, 3); P.circle(114, dn ? 65 : 53, 4, dn ? 2 : 0);
      ink(g, 'tap = ·    hold = —', 22, 28, 2);
      ink(g, 'pause = next letter', 22, 38, 2);
      ink(g, 'SENDING:', 14, 88, 2);
      ink(g, this.text + (this.cur ? '_' : ''), 66, 88);
      ink(g, this.cur.replace(/\./g, '·').replace(/-/g, '—'), 66, 100, 2);
      ui.button(g, 'SEND', 14, 116); ui.button(g, 'CLEAR', 62, 116); ui.button(g, 'BACK', 112, 116);
    }
  }

  // ---------------------------------------------------------------- stage
  const nameCode = (ctx) => ctx.name.toUpperCase().replace(/[^A-Z0-9]/g, '');

  async function telegraph(ctx) {
    if (!ctx.flag('power')) return ctx.say('A radio set with a telegraph key. Every light on it is dark.', 'No power at all.');
    const sent = await ctx.open(new Telegraph());
    if (sent === null) return;
    if (!sent) return ctx.say('You didn\'t send anything.');
    ctx.set('sentSomething');
    if (sent === nameCode(ctx)) {
      ctx.set('answered'); ctx.sfx('solve');
      await ctx.wait(400);
      await ctx.say(`You tap out your name: ${sent}.`, 'A long pause... then the lantern flashes a new message, slow and steady. You don\'t even need the chart: H-I. And then: C-O-M-I-N-G  H-O-M-E.');
      ctx.sfx('win');
      await ctx.say(`An hour later the rowboat bumps against the rocks. Keeper Ada stomps in, soaked to the bone, grinning.`, `"So YOU'RE ${ctx.name}! Compass, lamp and telegraph, all on your first night. Put the kettle back on, apprentice."`);
      await ctx.win(['THE END of Gull Rock Light.', 'The fishing boat made it home safe, thanks to the lamp you lit.']);
      return;
    }
    if (sent === 'SOS') return ctx.say('You tap out SOS.', 'The lantern flashes back, a bit grumpily: I KNOW. THAT IS MY JOB.');
    if (sent === 'WHO') return ctx.say('You flash WHO right back at her.', 'The lantern flashes WHO again. Faster. She sounds annoyed.');
    ctx.sfx('error');
    await ctx.say(`You tap out: ${sent}.`, 'The lantern just keeps flashing the same question. That wasn\'t the answer she wanted.');
  }

  ER.registerStage({
    story: 'gullrock',
    id: 'radioroom',
    title: 'The Radio Room',
    short: 'Radio Room',
    blurb: "The lamp is lit. Out at sea, Ada's lantern is trying to tell you something.",
    music: 'room',
    start: { room: 'radio', x: 4, y: 7, dir: 'up' },
    intro: [
      'Down one floor is the radio room. A kettle on the stove is shrieking, and the whole room is full of steam.',
      'Through the window, somewhere out in the storm, a tiny light is blinking.',
    ],
    tiles: { W: { sprite: 'wall_stone', solid: true } },

    items: {
      fuse: {
        name: 'Spare fuse', desc: 'A small glass fuse with a thin wire inside.',
        icon: ['............','............','....kkkk....','...ksssskk..','..ksccccsk..','.kscykycsk..','.kscccccsk..','..kssssskk..','...kkkkk....','............','............','............'],
      },
    },

    rooms: {
      radio: {
        map: [
          'WWWWWWWWWW',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
        ],
        objects: [
          {
            id: 'fusebox', x: 1, y: 0, sprite: 'fusebox',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'FUSE BOX', lines: ['A FUSE is a thin wire', 'that melts if extra', 'power flows, to save', 'the radio. A melted', 'fuse must be swapped.', '', ctx.flag('power') ? 'All three fuses: OK.' : 'Fuse 1: OK', ctx.flag('power') ? '' : 'Fuse 2: wire MELTED', ctx.flag('power') ? '' : 'Fuse 3: OK'] });
              ctx.set('sawFuses');
            },
            onUse: {
              fuse: async (ctx) => {
                ctx.take('fuse'); ctx.set('power'); ctx.sfx('switch');
                await ctx.say('You pop out the melted fuse and click in the new one.', 'The radio on the desk hums to life! Its speaker just crackles, but the telegraph key lights up.');
              },
            },
          },
          { id: 'poster', x: 3, y: 0, sprite: 'fogposter', onInteract: async (ctx) => { await ctx.paper({ title: 'WHY WINDOWS FOG UP', lines: ['Warm, wet air, like', 'steam from a kettle,', 'touches cold glass,', 'and turns back into', 'tiny water droplets.', 'That is FOG.', '', 'No steam: no fog.'] }); ctx.set('readFog'); } },
          {
            id: 'window', x: 5, y: 0, w: 2, draw: drawWindow,
            onInteract: async (ctx) => {
              if (fog(ctx) > 0.5) return ctx.say('The window is completely fogged up with steam. You wipe it, and it fogs up again straight away.', 'There is a light out there, but you can\'t make it out.');
              ctx.set('sawLantern');
              await ctx.paper({ style: 'dark', draw: windowView(ctx) });
            },
          },
          { id: 'chart', x: 8, y: 0, sprite: 'morsechart', onInteract: async (ctx) => { await ctx.paper({ draw: morseChart }); ctx.set('readChart'); } },
          {
            id: 'stove', x: 9, y: 3, sprite: 'stove',
            onInteract: async (ctx) => {
              if (ctx.flag('stoveOff')) return ctx.say('The stove is off. The kettle is quiet.');
              ctx.set('stoveOff', ctx.frame); ctx.sfx('switch');
              await ctx.say('You turn off the stove. The kettle sighs and stops shrieking.', 'The steam starts to drift away.');
            },
          },
          { id: 'steam', x: 9, y: 2, solid: false, layer: 'top', frames: ['steam_0', 'steam_1'], frameTime: 12, visible: (ctx) => !ctx.flag('stoveOff') },
          {
            id: 'desk', x: 1, y: 4, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => {
              await ctx.paper({ title: "KEEPER'S LOG", lines: ['If the radio speaker', 'breaks, use the KEY.', 'A quick tap is a DOT,', 'a long press, a DASH.', 'Pause between letters', 'for the next one.', 'Lanterns talk like', 'this: short and long.', '              -Ada'] });
              ctx.set('readLog');
              if (!ctx.flag('gotFuse')) { ctx.set('gotFuse'); await ctx.say('In the desk drawer, a little box of spares...'); await ctx.give('fuse'); }
            },
          },
          {
            id: 'radio', x: 5, y: 3, w: 2, sprite: (ctx) => (ctx.flag('power') ? 'radiodesk_on' : 'radiodesk'),
            onInteract: telegraph,
          },
          { id: 'chair', x: 8, y: 7, sprite: 'plant', text: 'A spider plant. It seems to like the steam.' },
          { id: 'coats', x: 0, y: 7, sprite: 'oiltank', text: 'A barrel of spare oil for the lamp.' },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('stoveOff'),
        hints: ['You can\'t see through the fogged window. Read the poster about fog.', 'The steam is coming from the kettle. Turn off the stove.'],
      },
      { done: (ctx) => ctx.flag('sawLantern'), hints: ['Wait for the fog to clear, then look out of the window.'] },
      {
        done: (ctx) => ctx.flag('power'),
        hints: ['The radio has no power. Check the fuse box by the door.', 'One fuse is melted. There are spares in the desk drawer.'],
      },
      {
        done: (ctx) => ctx.flag('answered'),
        hints: [
          'The lantern flashes Morse code. Use the chart to work out the message.',
          "The message is WHO. Ada wants to know who lit the lamp. She's never met you.",
          'Tap out your own name on the telegraph key, then press SEND.',
        ],
      },
    ],
  });
})();
