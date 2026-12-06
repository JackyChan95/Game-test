// MUSEUM 3 - THE DINOSAUR HALL (sound)
// - The front doors are locked. The night guard who has the keys is asleep
//   at his desk, in SUPER-HUSH headphones. The headphone box says they block
//   squeaks and high noises; only very DEEP sounds get through.
// - The Parasaurolophus exhibit: its hollow crest worked like a trumpet.
//   A replica crest lets you blow through it and HONK, but its mouthpiece is
//   missing (a kid buried it in the dig pit; dig with the brush from the
//   Junior Paleontologist kit, not your hands).
// - The crest is a board of tube pieces: tap to turn them and connect the
//   mouthpiece to the nose. The easy short route gives a high PEEP, which
//   the headphones block. The Sound Lab pan pipes teach that a LONGER tube
//   makes a DEEPER sound. Route the air the long way round the crest for a
//   deep BWOOOM that wakes the guard.
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;

  // ---------------------------------------------------------------- the crest
  // Piece types: S straight, L elbow. Cells left blank are filler.
  const GW = 5, GH = 4;
  const TYPES = ['LSLLS', 'LLSLL', 'LLSLL', 'LSLLL'];
  const INLET = [0, 3], OUTLET = [4, 0];
  const DV = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const opens = (t, r) => (t === 'S' ? (r % 2 ? ['N', 'S'] : ['W', 'E']) : [['N', 'E'], ['E', 'S'], ['S', 'W'], ['W', 'N']][r % 4]);
  const DEEP = 15;

  // Follow the air from the mouthpiece. Returns the cells it passes and how it ends.
  function blow(rot) {
    let [x, y] = INLET, entry = 'W';
    const cells = [];
    for (let n = 0; n < GW * GH + 1; n++) {
      const o = opens(TYPES[y][x], rot[y][x]);
      if (!o.includes(entry)) return { cells, end: 'leak', at: [x, y] };
      cells.push([x, y]);
      const ex = o.find((d) => d !== entry);
      if (x === OUTLET[0] && y === OUTLET[1] && ex === 'E') return { cells, end: 'out' };
      const nx = x + DV[ex][0], ny = y + DV[ex][1];
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || cells.some(([a, b]) => a === nx && b === ny)) return { cells, end: 'leak', at: [x, y] };
      x = nx; y = ny; entry = OPP[ex];
    }
    return { cells, end: 'leak' };
  }

  const CS = 20, OX = 30, OY = 20;
  class Crest extends ui.Layer {
    constructor(rot) { super(); this.rot = rot; this.sel = 0; this.anim = 0; this.res = null; this.msg = 'Tap a tube to turn it.'; }
    turn(i) { if (this.anim) return; const x = i % GW, y = Math.floor(i / GW); this.rot[y][x] = (this.rot[y][x] + 1) % 4; audio.sfx('click'); this.msg = ''; }
    go() {
      if (this.anim) return;
      this.res = blow(this.rot); this.anim = 12 + this.res.cells.length * 4; audio.noise(0.3, 0.05);
      this.msg = '';
    }
    update(inp) {
      const n = GW * GH + 2;
      if (inp.repeat('right')) { this.sel = (this.sel + 1) % n; audio.sfx('move'); }
      if (inp.repeat('left')) { this.sel = (this.sel + n - 1) % n; audio.sfx('move'); }
      if (inp.repeat('down') && this.sel < GW * GH) { this.sel = Math.min(this.sel + GW, GW * GH); audio.sfx('move'); }
      if (inp.repeat('up')) { this.sel = this.sel >= GW * GH ? GW * (GH - 1) : Math.max(0, this.sel - GW); audio.sfx('move'); }
      if (inp.pressed('A')) { if (this.sel < GW * GH) this.turn(this.sel); else if (this.sel === GW * GH) this.go(); else { audio.sfx('cancel'); return this.done(null); } }
      if (inp.pressed('B')) { audio.sfx('cancel'); return this.done(null); }
      if (this.anim && --this.anim === 0) {
        const r = this.res;
        if (r.end === 'leak') { audio.sfx('error'); this.msg = 'Pffft! Air leaks out.'; }
        else this.done(r.cells.length);
      }
    }
    click(x, y) {
      if (y >= 116) { if (x < 60) this.go(); else if (x >= 104) { audio.sfx('cancel'); this.done(null); } return; }
      const cx = Math.floor((x - OX) / CS), cy = Math.floor((y - OY) / CS);
      if (cx >= 0 && cy >= 0 && cx < GW && cy < GH) { this.sel = cy * GW + cx; this.turn(this.sel); }
    }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      font.draw(g, 'THE HONKING CREST', 29, 8, gfx.ui(3));
      // The crest's outline, sweeping back from the head.
      P.rbox(OX - 4, OY - 4, GW * CS + 8, GH * CS + 8, 1, 3);
      const air = new Set();
      if (this.res && this.anim) { const k = Math.min(this.res.cells.length, Math.floor((12 + this.res.cells.length * 4 - this.anim) / 4) + 1); this.res.cells.slice(0, k).forEach(([a, b]) => air.add(a + ',' + b)); }
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const sx = OX + x * CS, sy = OY + y * CS, cx = sx + CS / 2, cy = sy + CS / 2;
        P.rect(sx + 1, sy + 1, CS - 2, CS - 2, 0);
        const sh = air.has(x + ',' + y) ? 'G' : 3;
        for (const d of opens(TYPES[y][x], this.rot[y][x])) {
          const [dx, dy] = DV[d];
          if (dx) P.rect(dx > 0 ? cx : sx, cy - 3, CS / 2 + 1, 7, sh); else P.rect(cx - 3, dy > 0 ? cy : sy, 7, CS / 2 + 1, sh);
        }
        P.rect(cx - 3, cy - 3, 7, 7, sh);
        for (const d of opens(TYPES[y][x], this.rot[y][x])) {
          const [dx, dy] = DV[d];
          if (dx) P.rect(dx > 0 ? cx : sx, cy - 1, CS / 2 + 1, 3, 1); else P.rect(cx - 1, dy > 0 ? cy : sy, 3, CS / 2 + 1, 1);
        }
        if (this.sel === y * GW + x && (this.t >> 4) % 2) { P.rect(sx, sy, CS, 1, 3); P.rect(sx, sy + CS - 1, CS, 1, 3); P.rect(sx, sy, 1, CS, 3); P.rect(sx + CS - 1, sy, 1, CS, 3); }
      }
      // Mouthpiece in, nose out.
      const my = OY + INLET[1] * CS + CS / 2, ny = OY + OUTLET[1] * CS + CS / 2;
      P.rect(OX - 14, my - 3, 14, 7, 3); P.rect(OX - 18, my - 5, 4, 11, 2);
      P.rect(OX + GW * CS, ny - 3, 12, 7, 3); P.circle(OX + GW * CS + 14, ny, 4, 3);
      font.draw(g, 'IN', 10, my + 8, gfx.ui(2)); font.draw(g, 'OUT', 135, ny + 8, gfx.ui(2));
      if (this.msg) font.draw(g, this.msg, 80 - this.msg.length * 3, 108, gfx.ui(3));
      const bs = this.sel === GW * GH, ks = this.sel === GW * GH + 1;
      ui.button(g, (bs ? '▶' : '') + 'BLOW', 8, 120); ui.button(g, (ks ? '▶' : '') + 'BACK', 106, 120);
    }
  }

  // ---------------------------------------------------------------- sprites
  D('para', 32, 32, (p) => {
    p.box(0, 26, 32, 6, 1, 3);
    p.rect(6, 12, 14, 8, 3); p.rect(7, 13, 12, 6, 2);
    p.line(0, 18, 6, 15, 3); p.line(0, 19, 6, 16, 3);
    p.rect(19, 8, 4, 6, 3); p.rect(21, 4, 8, 5, 3); p.px(26, 5, 0);
    p.line(22, 4, 12, 1, 3); p.line(22, 5, 12, 2, 3); p.line(12, 1, 12, 3, 3);
    for (const x of [9, 16]) { p.rect(x, 20, 2, 6, 3); }
  });
  D('creststand', 16, 16, (p) => {
    p.rect(7, 10, 2, 5, 3); p.rect(4, 14, 8, 2, 3);
    p.rbox(1, 1, 14, 9, 1, 3); p.line(3, 7, 7, 3, 2); p.line(7, 3, 13, 3, 2); p.rect(0, 6, 3, 2, 3);
  });
  D('panpipes', 16, 16, (p) => {
    p.box(0, 11, 16, 5, 1, 3);
    for (let i = 0; i < 5; i++) { const h = 3 + i * 2; p.box(2 + i * 2 + i, 11 - h, 3, h, 0, 3); }
  });
  D('digpit', 48, 16, (p) => {
    p.box(0, 1, 48, 14, 2, 3); p.dither(1, 2, 46, 12, 1);
    p.line(8, 6, 14, 8, 0); p.circle(30, 9, 2, 0); p.line(38, 5, 41, 10, 0);
  });
  D('kittable', 16, 16, (p) => { p.box(0, 4, 16, 8, 1, 3); p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3); p.rect(3, 5, 7, 4, 0); p.line(11, 9, 14, 5, 3); });
  D('kittable_empty', 16, 16, (p) => { p.box(0, 4, 16, 8, 1, 3); p.rect(1, 12, 2, 4, 3); p.rect(13, 12, 2, 4, 3); p.rect(3, 5, 7, 4, 0); });
  D('skeleton', 32, 32, (p) => {
    p.box(0, 26, 32, 6, 1, 3);
    p.line(2, 14, 12, 10, 3); p.line(12, 10, 20, 10, 3);
    for (let x = 12; x < 21; x += 2) p.vline(x, 10, 5, 3);
    p.rect(20, 3, 10, 6, 3); p.rect(21, 4, 8, 4, 0); p.px(26, 5, 3); for (let x = 22; x < 30; x += 2) p.px(x, 8, 3);
    p.line(14, 15, 13, 26, 3); p.line(18, 15, 19, 26, 3); p.line(20, 12, 22, 14, 3);
  });
  D('guarddesk', 32, 16, (p) => {
    p.box(0, 6, 32, 7, 1, 3); p.rect(1, 13, 3, 3, 3); p.rect(28, 13, 3, 3, 3);
    p.circle(16, 5, 4, 3); p.circle(16, 5, 3, 1); p.rect(12, 1, 8, 2, 3); p.rect(11, 3, 2, 4, 2); p.rect(19, 3, 2, 4, 2);
    p.rect(8, 7, 16, 3, 2); p.rect(25, 3, 4, 3, 0);
  });
  D('guarddesk_awake', 32, 16, (p) => {
    p.box(0, 6, 32, 7, 1, 3); p.rect(1, 13, 3, 3, 3); p.rect(28, 13, 3, 3, 3);
    p.circle(16, 3, 4, 3); p.circle(16, 3, 3, 0); p.px(15, 2, 3); p.px(18, 2, 3); p.rect(25, 3, 4, 3, 0);
  });

  const PIPES = [['SHORT', 'C6', 'peep'], ['MEDIUM', 'G4', 'toot'], ['LONG', 'C3', 'hoooo']];

  // Scrambled so nothing connects at first.
  const startRot = () => [[1, 0, 0, 2, 1], [2, 3, 0, 1, 0], [1, 0, 1, 2, 3], [0, 1, 3, 0, 2]];

  async function honk(ctx, len) {
    const f = Math.round(1800 / len);
    if (len < DEEP) {
      ctx.tone(f * 1.0, 0.5, { type: 'square', vol: 0.06 });
      await ctx.say(len < 10 ? `PEEEEP! A high little squeak comes out of the crest's nose.` : 'HONK! A middling honk. Not bad... but not very deep.');
      await ctx.say('The guard just bops his head along to his music. The headphones blocked it.');
      ctx.set('squeaked');
      return;
    }
    ctx.set('honked'); ctx.shake(40);
    ctx.tone(f, 1.6, { type: 'sawtooth', slide: f * 0.7, vol: 0.14 });
    await ctx.say('The air goes all the way round the crest, and out comes a deep, rumbling... BWOOOOOOOOMMM!');
    ctx.sfx('solve');
    await ctx.say('"WAAH!" The guard leaps out of his chair, headphones flying. "Was that a DINOSAUR?! Oh... it\'s a kid?"');
    ctx.sfx('win');
    await ctx.say(`"You got locked in? And you solved your way through the whole museum?" He jingles his keys and unlocks the doors. "Wait till your teacher hears about this, ${ctx.name}!"`);
    await ctx.win(['THE END of the Midnight Museum.', 'The guard calls your family, and makes you hot chocolate while you wait.']);
  }

  ER.registerStage({
    story: 'museum',
    id: 'dinohall',
    title: 'The Dinosaur Hall',
    short: 'Dino Hall',
    blurb: 'The way out is right there... and so is a snoring guard.',
    music: 'room',
    start: { room: 'hall', x: 6, y: 8, dir: 'up' },
    intro: [
      'The great Dinosaur Hall. A T. rex skeleton towers over you, and past it, the museum\'s front doors!',
      'And next to the doors, slumped over a desk... the night guard. Snoring, with enormous headphones on.',
    ],
    tiles: { W: { sprite: 'wall_museum', solid: true }, m: { sprite: 'floor_marble' } },

    items: {
      brush: {
        name: 'Fossil brush', desc: 'A soft paintbrush, for gently sweeping sand off fossils.',
        icon: ['..........kk','.........kbk','........kbk.','.......kbk..','......kbk...','.....kbk....','....kssk....','...kwwk.....','..kwwk......','.kwwk.......','.kkk........','............'],
      },
      mouthpiece: {
        name: 'Mouthpiece', desc: 'A round plastic mouthpiece, a bit sandy. It says HONK on the side.',
        icon: ['............','............','...kkkkkk...','..kyyyyyyk..','..kyykkyyk..','..kyykkyyk..','..kyyyyyyk..','...kkkkkk...','....kyyk....','....kkkk....','............','............'],
      },
    },

    rooms: {
      hall: {
        map: [
          'WWWWWWWWWWWWWW',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
          'mmmmmmmmmmmmmm',
        ],
        objects: [
          { id: 'para', x: 1, y: 1, w: 2, h: 2, sprite: 'para', text: 'A model Parasaurolophus: a duck-billed dinosaur with a long, curved crest sweeping back from its head.' },
          {
            id: 'paraplaque', x: 3, y: 0, sprite: 'plaque',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'PARASAUROLOPHUS', lines: ['Its long crest was a', 'HOLLOW TUBE. Air from', 'its nose went up and', 'round inside it, and', 'out came a HONK!', '', 'Try our crest: blow', 'in the mouthpiece and', 'make air go round!'] });
              ctx.set('readPara');
            },
          },
          {
            id: 'crest', x: 3, y: 3, sprite: 'creststand',
            onInteract: async (ctx) => {
              if (ctx.flag('honked')) return;
              if (!ctx.flag('mouthOn')) {
                return ctx.say('A replica of the Parasaurolophus crest, full of tubes. A sign says BLOW HERE...', 'But the mouthpiece is missing! Just an empty hole. A sticker says: "Mouthpiece gone AGAIN? Check the dig pit! -Staff"');
              }
              if (!ctx.flag('rot')) ctx.set('rot', startRot());
              const len = await ctx.open(new Crest(ctx.flag('rot')));
              if (len) await honk(ctx, len);
            },
            onUse: {
              mouthpiece: async (ctx) => { ctx.take('mouthpiece'); ctx.set('mouthOn'); ctx.sfx('click'); await ctx.say('The mouthpiece clicks into place. Ready to honk!'); },
            },
          },
          { id: 'skeleton', x: 6, y: 1, w: 2, h: 2, sprite: 'skeleton', text: 'A real T. rex skeleton! Its teeth are as long as bananas.' },
          {
            id: 'door', x: 12, y: 0, sprite: (ctx) => (ctx.flag('honked') ? 'door_open' : 'museumdoor'),
            text: ["The museum's front doors. Locked tight.", "The keys are clipped to the guard's belt."],
          },
          {
            id: 'guard', x: 11, y: 2, w: 2, sprite: (ctx) => (ctx.flag('honked') ? 'guarddesk_awake' : 'guarddesk'),
            onInteract: async (ctx) => {
              if (ctx.flag('honked')) return;
              await ctx.say('The night guard, fast asleep, with huge headphones on. Tinny music leaks out. "Snnnrrrk... zzzz..."');
              const i = await ctx.ask('What now?', ['SHAKE HIM', 'SHOUT', 'LOOK AT DESK', 'LEAVE']);
              if (i === 0) { ctx.set('triedWake'); await ctx.say('You shake his arm. "Mmf... five more minutes..." He rolls over and snores louder.'); }
              else if (i === 1) { ctx.set('triedWake'); ctx.tone(660, 0.3, { type: 'square', vol: 0.05 }); await ctx.say('"HELLO! WAKE UP!" Nothing. Not even a twitch. Those headphones must be good.'); }
              else if (i === 2) {
                ctx.set('readBox');
                await ctx.say('On the desk: a mug of cold cocoa, and the box his headphones came in.');
                await ctx.paper({ title: 'SUPER-HUSH 3000', lines: ['Blocks out squeaks,', 'chatter, and all HIGH', 'noises, for perfect', 'peace and quiet!', '', 'Note: very DEEP', 'rumbles can still get', 'through. Sorry!'] });
              }
            },
          },
          {
            id: 'pipes', x: 9, y: 5, sprite: 'panpipes',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'SOUND LAB: PAN PIPES', lines: ['Blow across a tube,', 'and the air inside', 'wobbles to make a', 'sound.', '', 'SHORT tube: HIGH.', 'LONG tube: DEEP.', '', 'Try them!'] });
              ctx.set('readPipes');
              for (;;) {
                const i = await ctx.ask('Which pipe?', PIPES.map((p) => p[0]).concat(['DONE']));
                if (i < 0 || i >= PIPES.length) break;
                ctx.tone(PIPES[i][1], 0.6, { type: 'triangle', vol: 0.08 });
                await ctx.say(`The ${PIPES[i][0].toLowerCase()} pipe goes: "${PIPES[i][2]}"`);
              }
            },
          },
          {
            id: 'kit', x: 7, y: 7, sprite: (ctx) => (ctx.flag('gotBrush') ? 'kittable_empty' : 'kittable'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotBrush')) return ctx.say('JUNIOR PALEONTOLOGIST KIT: a magnifying glass and some stickers.');
              ctx.set('gotBrush');
              await ctx.say('JUNIOR PALEONTOLOGIST KIT. Inside: stickers, a magnifying glass, and a soft fossil brush.');
              await ctx.give('brush');
            },
          },
          {
            id: 'dig', x: 2, y: 7, w: 3, sprite: 'digpit',
            onInteract: async (ctx) => {
              if (ctx.flag('gotMouth')) return ctx.say('The dig pit, swept clean around a plastic dinosaur bone.');
              await ctx.say('THE DIG PIT. A sign says: "Real paleontologists dig with BRUSHES, not hands. Fossils are fragile!"');
              await ctx.say(ctx.flag('mouthOn') ? 'Plastic bones peek out of the sand.' : 'Something round and yellow peeks out of the sand... but it\'s stuck fast.');
            },
            onUse: {
              brush: async (ctx) => {
                if (ctx.flag('gotMouth')) return ctx.say('Nothing else down there but plastic bones.');
                ctx.set('gotMouth'); ctx.sfx('rustle');
                await ctx.say('Swish, swish. You gently brush the sand away, like a real paleontologist... and out comes the crest\'s mouthpiece!');
                await ctx.give('mouthpiece');
              },
            },
          },
          { id: 'plant', x: 13, y: 9, sprite: 'plant', text: 'A big fern, the kind dinosaurs used to munch.' },
          { id: 'bench', x: 10, y: 8, sprite: 'bench', text: 'A bench facing the T. rex. Perfect for being scared in comfort.' },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('triedWake') || ctx.flag('readBox'), hints: ['The guard has the keys. Try to wake him.'] },
      { done: (ctx) => ctx.flag('readBox'), hints: ['Shouting won\'t work. Look at what\'s on his desk.'] },
      {
        done: (ctx) => ctx.flag('mouthOn'),
        hints: ['Something LOUD and DEEP... read about the Parasaurolophus.', 'The crest\'s mouthpiece is missing. Check the dig pit.', 'Dig with the brush from the Junior Paleontologist kit.'],
      },
      {
        done: (ctx) => ctx.flag('squeaked') || ctx.flag('honked'),
        hints: ['Turn the tube pieces so the air goes from the mouthpiece to the nose, then BLOW.'],
      },
      {
        done: (ctx) => ctx.flag('honked'),
        hints: [
          'A short route only squeaks. Try the pan pipes in the Sound Lab.',
          'A longer tube makes a deeper sound. Make the air go the LONG way round the crest.',
          'The short route turns right in the second row. Turn LEFT there instead, up into the top corner, then snake down the middle and back up the right side to the nose.',
        ],
      },
    ],
  });
})();
