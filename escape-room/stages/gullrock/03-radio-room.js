// GULL ROCK 3 - THE RADIO ROOM (signals)
// - Out at sea, Ada's lantern flashes Morse code: PASSWORD. A chart on the
//   wall teaches Morse, and the window close-up keeps a tape of the flashes.
// - Ada's note: answer on the telegraph key; the secret word is "where only
//   steam can show it". The fog poster: finger writing on glass comes back
//   when it fogs up again. Ada wrote PUFFIN on the window.
// - There's only ONE good fuse. In the STOVE slot (the stove's knob is
//   snapped off, so power = on) the kettle steams up the window and shows the
//   word, but the fog hides the lantern. In the RADIO slot (after pulling out
//   the melted one) the telegraph works, and the fog slowly clears.
// - Send PUFFIN on the key: tap for a dot, hold for a dash.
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
  const MSG = 'PASSWORD';
  const TL = timeline(MSG);
  const TL_LEN = TL.reduce((a, b) => a + b[1], 0);
  function lanternOn(f) { let t = f % TL_LEN; for (const [on, d] of TL) { if (t < d) return !!on; t -= d; } return false; }
  // The flashes seen so far this time round, as dots and dashes per letter.
  function tape(f) {
    let t = f % TL_LEN; const out = [''];
    for (const [on, d] of TL) {
      if (t <= 0) break;
      if (on) out[out.length - 1] += d > U ? '—' : '·';
      else if (d === U * 3 && t >= d) out.push('');
      t -= d;
    }
    return out.filter(Boolean);
  }

  const fog = (ctx) => ctx.flag('fog') || 0;

  function drawWindow(g, sx, sy, ctx) {
    const P = gfx.painter(g);
    P.rect(sx + 1, sy + 1, 30, 13, 3); P.rect(sx + 3, sy + 2, 26, 10, 3);
    P.hline(sx + 3, sy + 8, 26, 2);
    const f = fog(ctx);
    if (f < 0.4 && lanternOn(ctx.frame)) { P.rect(sx + 21, sy + 6, 2, 2, 'G'); P.px(sx + 21, sy + 5, 'G'); P.px(sx + 23, sy + 7, 'G'); }
    for (let k = 0; k < 3; k++) if (f > (k + 0.5) / 3.5) P.dither(sx + 3, sy + 2, 26, 10, k === 2 ? 0 : 1, k);
    P.vline(sx + 15, sy + 2, 10, 2); P.vline(sx + 16, sy + 2, 10, 2);
    P.rect(sx, sy + 12, 32, 3, 1); P.hline(sx, sy + 14, 32, 3);
  }

  const ink = (g, s, x, y, sh) => font.draw(g, s, x, y, gfx.ui(sh == null ? 3 : sh));
  // Close-up of the window: a big flashing lantern, with a paper tape of
  // what it has flashed so far (as dots and dashes, not letters).
  // Close-up of the window. Clear: a big flashing lantern, with a paper tape
  // of what it has flashed so far. Fogged: the lantern is lost, but the
  // word Ada once wrote with her finger shows up in the fog.
  const windowView = (ctx) => {
    let lastOn = false;
    return (g, x, y, w, h, t) => {
      const P = gfx.painter(g, 'light');
      g.fillStyle = gfx.ui(3); g.fillRect(x, y, w, h);
      for (const [a, b] of [[14, 14], [120, 22], [60, 10], [100, 40], [30, 34]]) P.px(x + a, y + b, 1);
      P.hline(x, y + 70, w, 2); for (let k = 0; k < 6; k++) P.hline(x + 10 + k * 22, y + 76 + (k % 2) * 4, 12, 2);
      const fr = ctx.frame + t, f = fog(ctx), on = lanternOn(fr);
      const clear = f < 0.4;
      if (clear && on && !lastOn) audio.tone('A5', 0.05, { type: 'sine', vol: 0.03 });
      lastOn = on;
      P.rect(x + 66, y + 58, 12, 6, 2); P.rect(x + 58, y + 64, 28, 4, 2);
      if (on) { P.circle(x + 72, y + 52, 6, 'G'); P.circle(x + 72, y + 52, 9, 'G'); }
      else P.circle(x + 72, y + 52, 3, 2);
      // Fog, thicker the more steam there is.
      for (let k = 0; k < 3; k++) if (f > (k + 0.5) / 3.5) P.dither(x, y, w, 88, k === 2 ? 0 : 1, k);
      if (f > 0.6) {
        // Finger writing stays clear of fog: dark letters with drips.
        const word = 'PUFFIN', wx = x + 36;
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) font.draw(g, word, wx + dx, y + 34 + dy, gfx.ui(3));
        for (const k of [2, 14, 27, 40, 51, 63]) P.vline(wx + k, y + 44, 4 + (k % 3) * 2, 3);
        ink(g, 'Steam fogs the glass.', x + 6, y + 92, 0);
        ink(g, 'Letters show up in it,', x + 6, y + 104, 0);
        ink(g, 'written by a finger!', x + 6, y + 116, 0);
      } else if (clear) {
        const tp = tape(fr);
        ink(g, tp.slice(0, 4).join(' '), x + 6, y + 84, 1);
        ink(g, tp.slice(4).join(' '), x + 6, y + 94, 1);
        ink(g, "Ada's lantern flashes", x + 6, y + 106, 0);
        ink(g, 'short and long, again.', x + 6, y + 116, 0);
      } else {
        ink(g, 'Half fogged. You can', x + 6, y + 92, 0);
        ink(g, "barely see a thing.", x + 6, y + 104, 0);
      }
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
  const SECRET = 'PUFFIN';

  // Fuse slots: 'good', 'melted' or null (empty). There is one good fuse.
  const slots = (ctx) => ctx.flag('slots') || (ctx.set('slots', { radio: 'melted', stove: null }), ctx.flag('slots'));
  const radioOn = (ctx) => slots(ctx).radio === 'good';
  const stoveOn = (ctx) => slots(ctx).stove === 'good';

  async function telegraph(ctx) {
    if (!radioOn(ctx)) return ctx.say('A radio set with a telegraph key. Every light on it is dark.', 'No power at all.');
    const sent = await ctx.open(new Telegraph());
    if (sent === null) return;
    if (!sent) return ctx.say("You didn't send anything.");
    ctx.set('sentSomething');
    if (sent === SECRET) {
      ctx.set('answered'); ctx.sfx('solve');
      await ctx.wait(400);
      await ctx.say(`You tap out the secret word: ${sent}.`, "A long pause... then the lantern flashes a new message, slow and steady. You don't even need the chart: H-I. And then: C-O-M-I-N-G  H-O-M-E.");
      ctx.sfx('win');
      await ctx.say('An hour later the rowboat bumps against the rocks. Keeper Ada stomps in, soaked to the bone, grinning.', `"So YOU'RE ${ctx.name}! Tides, lamp and telegraph, all on your first night. Put the kettle back on, apprentice."`);
      await ctx.win(['THE END of Gull Rock Light.', 'The fishing boat made it home safe, thanks to the lamp you lit.']);
      return;
    }
    if (sent === 'SOS') return ctx.say('You tap out SOS.', 'The lantern flashes back, a bit grumpily: I KNOW. THAT IS MY JOB.');
    if (sent === 'PASSWORD') return ctx.say('You flash PASSWORD right back at her.', "The lantern flashes PASSWORD again, slower. As if to say: yes... and WHAT is it?");
    if (sent === ctx.name.toUpperCase().replace(/[^A-Z0-9]/g, '')) return ctx.say(`You tap out your name: ${sent}.`, "The lantern blinks HI... then goes right back to asking for the PASSWORD. Anyone could say they're you!");
    ctx.sfx('error');
    await ctx.say(`You tap out: ${sent}.`, "The lantern just keeps flashing the same thing. That wasn't the word she wanted.");
  }

  const SLOT_NAMES = ['LAMP', 'RADIO', 'STOVE'];
  async function fuseBox(ctx) {
    const s = slots(ctx);
    const label = (v) => (v === 'good' ? 'good fuse' : v === 'melted' ? 'MELTED' : 'empty');
    await ctx.paper({ title: 'FUSE BOX', lines: ['A FUSE is a thin wire', 'that melts to protect', 'a machine. No fuse,', 'or a melted one: no', 'power gets through.', '', 'LAMP:  good fuse', `RADIO: ${label(s.radio)}`, `STOVE: ${label(s.stove)}`] });
    ctx.set('sawFuses');
    const i = await ctx.ask('Which slot?', ['LAMP', 'RADIO', 'STOVE', 'CLOSE']);
    if (i === 0) return ctx.say("That one powers the great lamp upstairs, and a ship needs it tonight. Best not touch it!");
    if (i !== 1 && i !== 2) return;
    const k = i === 1 ? 'radio' : 'stove', name = SLOT_NAMES[i];
    if (s[k] === 'melted') {
      s[k] = null; ctx.sfx('click');
      return ctx.say(`You pull the melted fuse out of the ${name} slot. Its little wire is snapped. Into the bin it goes.`);
    }
    if (s[k] === 'good') {
      s[k] = null; ctx.sfx('switch'); await ctx.give('fuse', { silent: true });
      return ctx.say(`You pull the good fuse out of the ${name} slot and pocket it.`, k === 'stove' ? 'The stove clicks off. The kettle starts to go quiet.' : 'The radio goes dark.');
    }
    if (!ctx.has('fuse')) return ctx.say(`The ${name} slot is empty. It needs a fuse.`);
    s[k] = 'good'; ctx.take('fuse'); ctx.sfx('switch');
    if (k === 'stove') await ctx.say('You click the fuse into the STOVE slot. The stove hums, and the kettle on top starts to rumble...');
    else await ctx.say('You click the fuse into the RADIO slot. The radio hums to life! The speaker only crackles, but the telegraph key lights up.');
  }

  ER.registerStage({
    story: 'gullrock',
    id: 'radioroom',
    title: 'The Radio Room',
    short: 'Radio Room',
    blurb: "The lamp is lit. Out at sea, Ada's lantern is asking you something.",
    music: 'room',
    start: { room: 'radio', x: 4, y: 7, dir: 'up' },
    intro: [
      'Down one floor is the radio room. It is cold and quiet, and the radio is dead.',
      'Through the window, somewhere out in the storm, a tiny light is blinking.',
    ],
    tiles: { W: { sprite: 'wall_stone', solid: true } },

    onFrame(ctx) {
      const f = fog(ctx), nf = stoveOn(ctx) ? Math.min(1, f + 1 / 300) : Math.max(0, f - 1 / 300);
      if (nf !== f) ctx.set('fog', nf);
      if (nf >= 1 && !ctx.flag('fogged')) { ctx.set('fogged'); ctx.toast('The kettle whistles!'); }
    },

    // Steam drifting through the room.
    drawOverlay(g, ctx) {
      const f = fog(ctx);
      if (f < 0.2) return;
      g.fillStyle = gfx.color(0);
      const step = f > 0.7 ? 3 : 5, drift = Math.floor(ctx.frame / 8);
      for (let y = (drift % step); y < 144; y += step) for (let x = (y * 7 + drift) % step; x < 160; x += step * 2) g.fillRect(x, y, 1, 1);
    },

    items: {
      fuse: {
        name: 'Fuse', desc: 'A small glass fuse with a thin, unbroken wire inside.',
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
          { id: 'fusebox', x: 1, y: 0, sprite: 'fusebox', onInteract: fuseBox, onUse: { fuse: fuseBox } },
          {
            id: 'poster', x: 3, y: 0, sprite: 'fogposter',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'WHY WINDOWS FOG UP', lines: ['Steam touching cold', 'glass turns into tiny', 'drops of water: FOG.', '', 'Draw on foggy glass', 'with a finger and it', 'dries. But next time', 'it fogs up, your', 'drawing comes BACK!'] });
              ctx.set('readFog');
            },
          },
          {
            id: 'window', x: 5, y: 0, w: 2, draw: drawWindow,
            onInteract: async (ctx) => {
              const f = fog(ctx);
              if (f > 0.6) ctx.set('sawSecret');
              if (f < 0.4) ctx.set('sawLantern');
              await ctx.paper({ style: 'dark', draw: windowView(ctx) });
            },
          },
          { id: 'chart', x: 8, y: 0, sprite: 'morsechart', onInteract: async (ctx) => { await ctx.paper({ draw: morseChart }); ctx.set('readChart'); } },
          {
            id: 'stove', x: 9, y: 3, sprite: 'stove',
            text: (ctx) => [stoveOn(ctx) ? (fog(ctx) >= 1 ? 'The kettle is whistling away, puffing out clouds of steam.' : 'The stove is warming up. The kettle rumbles.') : 'An electric stove with a full kettle on top. It is stone cold.', 'Its knob snapped off long ago. Looks like it runs whenever it has power.'],
          },
          { id: 'steam', x: 9, y: 2, solid: false, layer: 'top', frames: ['steam_0', 'steam_1'], frameTime: 12, visible: (ctx) => fog(ctx) > 0.3 && stoveOn(ctx) },
          {
            id: 'desk', x: 1, y: 4, w: 2, sprite: 'logdesk',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'FOR MY APPRENTICE', lines: ["If I'm out at sea, I", 'may ask things by', 'lantern. Answer on', 'the radio KEY: a tap', 'is a dot, hold for a', 'dash.', 'Our SECRET WORD is', 'where only steam can', 'show it.      -Ada'] });
              ctx.set('readLog');
              if (!ctx.flag('gotFuse')) { ctx.set('gotFuse'); await ctx.say('In the desk drawer: a single fuse, and nothing else.'); await ctx.give('fuse'); }
            },
          },
          {
            id: 'radio', x: 5, y: 3, w: 2, sprite: (ctx) => (radioOn(ctx) ? 'radiodesk_on' : 'radiodesk'),
            onInteract: telegraph,
          },
          { id: 'chair', x: 8, y: 7, sprite: 'plant', text: 'A spider plant. It looks thirsty for steam.' },
          { id: 'coats', x: 0, y: 7, sprite: 'oiltank', text: 'A barrel of spare oil for the lamp.' },
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('sawLantern'),
        hints: ['Look out of the window.'],
      },
      {
        done: (ctx) => ctx.flag('readChart') && ctx.flag('readLog'),
        hints: ['The lantern flashes short and long. Read the chart on the wall, and the note on the desk.'],
      },
      {
        done: (ctx) => ctx.flag('sawSecret'),
        hints: [
          'The lantern spells PASSWORD. Ada says the secret word is where only steam can show it. Read the fog poster.',
          'You need steam. The stove has no knob, so it only runs when it has power. Check the fuse box.',
          'Put the fuse from the desk into the STOVE slot, wait for the steam, then look at the window.',
        ],
      },
      {
        done: (ctx) => radioOn(ctx) || ctx.flag('answered'),
        hints: ['The radio needs power too, but you only have one fuse.', 'Take the melted fuse out of the RADIO slot, then move the good fuse from STOVE to RADIO.'],
      },
      {
        done: (ctx) => ctx.flag('answered'),
        hints: ['Tap the secret word from the window on the telegraph key, then press SEND.', 'P U F F I N, using the Morse chart.'],
      },
    ],
  });
})();
