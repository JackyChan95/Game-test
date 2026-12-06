// MUSEUM 2 - THE PORTRAIT GALLERY
// - Four portraits. As you walk around, their eyes follow you (drawn live).
//   A plaque explains the "following eyes" trick, and that a portrait whose
//   eyes DON'T follow you is looking at something.
// - The Lady in Blue always looks down and to the left. Follow her gaze
//   diagonally and it lands on one of four identical marble busts. Push it
//   aside: underneath is a page of the museum's Leonardo puzzle.
// - The page is in MIRROR WRITING (Leonardo wrote backwards, and a plaque
//   says his friends read it with a mirror; a pocket mirror is in the lost
//   property box). It says Leonardo drew HALF a face and let a mirror finish
//   it, and to do the same to the sketch on the easel.
// - The easel sketch is a column of HALF letters, cut down one line. Stand
//   the mirror on the line and the whole letters appear: M O U T H, the
//   word for the door's five letter wheels. (A smile study, so SMILE is a
//   tempting wrong guess: S, L and E can't be made from halves.)
(function () {
  const { gfx, font } = window.ER;
  const D = gfx.define;

  const PORTRAITS = [
    { id: 'p1', x: 2, name: "THE BAKER'S WIFE", fixed: null },
    { id: 'p2', x: 4, name: 'SIR GRUMBLETON', fixed: null },
    { id: 'p3', x: 7, name: 'THE LADY IN BLUE', fixed: [-1, 1] },
    { id: 'p4', x: 9, name: 'BOY WITH A KITE', fixed: null },
  ];
  const GAZE_BUST = 'b1';
  const BUSTS = [{ id: 'b1', x: 4, y: 3 }, { id: 'b2', x: 8, y: 3 }, { id: 'b3', x: 3, y: 6 }, { id: 'b4', x: 8, y: 6 }];
  const PAGE_LINES = ['Leonardo drew HALF a', 'face, then let a', 'MIRROR finish it,', 'because faces match', 'side to side.', '', 'Do the same to the', 'sketch on the easel!', '   - The Curator'];
  const WORD = 'MOUTH';

  const look = (ctx, p) => p.fixed || [Math.sign(ctx.player.x - p.x), ctx.player.y > 2 ? 1 : 0];

  // ---------------------------------------------------------------- sprites
  D('bust', 16, 16, (p) => {
    p.box(3, 10, 10, 6, 0, 3); p.rect(4, 12, 8, 1, 1);
    p.circle(8, 4, 3, 3); p.circle(8, 4, 2, 0); p.rect(5, 7, 6, 3, 3); p.rect(6, 7, 4, 3, 0);
  });
  D('lostbox', 16, 16, (p) => { p.box(1, 5, 14, 11, 1, 3); p.rect(2, 3, 5, 3, 2); p.line(9, 2, 13, 5, 3); p.box(4, 8, 8, 4, 0, 3); });
  D('flyer', 16, 16, (p) => {
    p.box(2, 11, 12, 5, 0, 3);
    p.line(1, 6, 8, 2, 3); p.line(8, 2, 15, 6, 3); p.line(1, 6, 8, 8, 2); p.line(8, 8, 15, 6, 2);
    for (const x of [3, 5, 11, 13]) p.line(x, 5, 8, 8, 2);
    p.vline(8, 2, 8, 3);
  });
  D('easel', 16, 16, (p) => { p.line(3, 15, 7, 1, 3); p.line(13, 15, 9, 1, 3); p.box(2, 2, 12, 9, 0, 3); p.vline(8, 3, 7, 2); p.hline(4, 5, 3, 3); p.hline(4, 8, 3, 3); });
  D('pagefloor', 16, 16, (p) => { p.box(3, 4, 10, 9, 0, 3); for (let y = 6; y < 12; y += 2) p.hline(5, y, 6, 2); });

  // A portrait whose pupils point (dx, dy).
  function face(P, x, y, s, dx, dy, k) {
    const hair = [3, 2, 1, 3][k], dress = [1, 3, 2, 1][k];
    P.rect(x, y, 16 * s, 16 * s, 3); P.rect(x + s, y + s, 14 * s, 14 * s, 1);
    P.circle(x + 8 * s, y + 7 * s, 5 * s, 0);
    P.rect(x + 3 * s, y + s, 10 * s, 2 * s, hair);
    P.rect(x + 7 * s, y + 10 * s, 2 * s, s, 2);
    P.rect(x + 3 * s, y + 13 * s, 10 * s, 2 * s, dress);
    if (k === 1) P.rect(x + 6 * s, y + 9 * s, 4 * s, s, 3); // a grumpy moustache
    for (const ex of [5, 11]) {
      P.rect(x + (ex - 1) * s, y + 5 * s, 3 * s, s, 2);
      P.rect(x + (ex - 1) * s, y + 6 * s, 3 * s, 2 * s, 0);
      P.rect(x + (ex + dx) * s, y + (6 + (dy > 0 ? 1 : 0)) * s, s, s, 3);
    }
  }
  function drawPortrait(p, k) {
    return (g, sx, sy, ctx) => { const [dx, dy] = look(ctx, p); face(gfx.painter(g), sx, sy, 1, dx, dy, k); };
  }
  function portraitView(ctx, p, k) {
    return (g, x, y, w) => {
      const P = gfx.painter(g, 'light');
      const [dx, dy] = look(ctx, p);
      face(P, x + w / 2 - 40, y + 14, 5, dx, dy, k);
      font.draw(g, p.name, x + Math.round((w - p.name.length * 6) / 2), y + 4, gfx.ui(3));
      const say = p.fixed ? ['Her eyes do NOT look', 'at you. She stares', 'down and to the left.'] : ['Wherever you stand,', 'the eyes seem to look', 'straight at you!'];
      say.forEach((l, i) => font.draw(g, l, x + 10, y + 95 + i * 10, gfx.ui(3)));
    };
  }

  const bustMoved = (ctx) => { const b = ctx.obj(GAZE_BUST), s = BUSTS[0]; return b.x !== s.x || b.y !== s.y; };

  // The easel sketch: half of each letter, all cut down the same line.
  function easelView(full) {
    return (g, x, y, w) => {
      const P = gfx.painter(g, 'light'), cx = x + w / 2;
      P.box(cx - 30, y + 14, 60, 82, 0, 2);
      font.draw(g, 'STUDY OF A SMILE', x + 24, y + 3, gfx.ui(3));
      // Letters at 3x2 pixels. Columns 0-2 sit left of the line, and the
      // mirror supplies columns 3-4 (every letter of MOUTH is symmetric).
      const lineX = Math.round(cx) + 1, gx = lineX - 9;
      if (full) P.rect(lineX, y + 16, 1, 78, 1);
      else for (let k = y + 16; k < y + 94; k += 4) P.rect(lineX, k, 1, 2, 2);
      const half = (ch, ly, mirror) => {
        g.save(); g.beginPath();
        if (mirror) g.rect(lineX, ly, 20, 14); else g.rect(gx - 2, ly, lineX - gx + 2, 14);
        g.clip(); g.translate(gx, ly); g.scale(3, 2);
        font.draw(g, ch, 0, 0, gfx.ui(mirror ? 2 : 3), { mirror }); g.restore();
      };
      [...WORD].forEach((ch, i) => { half(ch, y + 18 + i * 15, false); if (full) half(ch, y + 18 + i * 15, true); });
      const say = full ? ['The mirror finishes', 'each letter. Read', 'from top to bottom!'] : ['Half of every letter', 'is missing, cut down', 'one dotted line.'];
      say.forEach((l, i) => font.draw(g, l, x + 10, y + 97 + i * 10, gfx.ui(3)));
    };
  }

  async function readPage(ctx) {
    if (ctx.has('mirror') && (await ctx.yes('Hold the page up to your pocket mirror?'))) {
      ctx.set('readPage'); ctx.sfx('select');
      return ctx.paper({ title: 'IN THE MIRROR', lines: PAGE_LINES });
    }
    await ctx.paper({ title: 'A PUZZLE PAGE', lines: PAGE_LINES, mirror: true });
    ctx.set('sawMirrorWriting');
  }

  ER.registerStage({
    story: 'museum',
    id: 'gallery',
    title: 'The Portrait Gallery',
    short: 'Gallery',
    blurb: 'A long, dim gallery, full of painted faces.',
    music: 'room',
    start: { room: 'gallery', x: 1, y: 8, dir: 'up' },
    intro: [
      'A long gallery, lined with old paintings. Your footsteps echo.',
      'You get the funny feeling that somebody is watching you...',
    ],
    tiles: { W: { sprite: 'wall_museum', solid: true }, m: { sprite: 'floor_marble' } },

    items: {
      page: {
        name: 'Puzzle page', desc: 'A page with very strange writing on it.', examine: readPage,
        icon: ['............','..kkkkkkk...','..kwwwwwkk..','..kwkkwwwk..','..kwwwwwwk..','..kwwkkkwk..','..kwwwwwwk..','..kwkkkwwk..','..kwwwwwwk..','..kwwkkwwk..','..kkkkkkkk..','............'],
      },
      mirror: {
        name: 'Pocket mirror', desc: 'A little round pocket mirror. Someone left it behind.',
        examine: (ctx) => ctx.say('You flip it open. Your reflection waves back. Everything in it is back to front.'),
        icon: ['............','...kkkkkk...','..kccccwck..','.kcccwccck..','.kccwcccck..','.kcwccccck..','.kcccccwck..','..kccccwk...','...kkkkk....','..kpppppk...','..kkkkkkk...','............'],
      },
    },
    combine: { 'page+mirror': readPage },

    rooms: {
      gallery: {
        map: [
          'WWWWWWWWWWWW',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
          'mmmmmmmmmmmm',
        ],
        objects: [
          ...PORTRAITS.map((p, k) => ({
            id: p.id, x: p.x, y: 0, draw: drawPortrait(p, k),
            onInteract: async (ctx) => { if (p.fixed) ctx.set('sawLady'); await ctx.paper({ draw: portraitView(ctx, p, k) }); },
          })),
          {
            id: 'eyesplaque', x: 5, y: 0, sprite: 'plaque',
            onInteract: async (ctx) => {
              await ctx.paper({ title: 'FOLLOWING EYES', lines: ['When a painter makes', 'eyes look straight', 'out, they seem to', 'follow you all round', 'the room. Spooky!', '', "If a face's eyes do", 'NOT follow you, they', 'are looking at THINGS.'] });
              ctx.set('readEyes');
            },
          },
          {
            id: 'door', x: 11, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'door_open' : 'museumdoor'),
            onInteract: async (ctx) => {
              if (ctx.flag('out')) return;
              await ctx.say('A door to the next hall, with a lock of FIVE letter wheels.');
              const v = await ctx.dial({ title: 'DOOR WORD', wheels: [0, 1, 2, 3, 4].map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')) });
              if (v === null) return;
              if (v !== WORD) { ctx.sfx('error'); return ctx.say(v === 'SMILE' ? 'A good guess... but no. The wheels won\'t budge.' : 'The wheels won\'t budge.'); }
              ctx.set('out'); ctx.sfx('door');
              await ctx.say('Beep beep! The door clicks open.');
              await ctx.win(['Beyond the door is a huge dark hall. Something enormous looms over you...', 'A dinosaur skeleton! And beyond it: the museum\'s front doors.']);
            },
          },
          {
            id: 'flyer', x: 1, y: 2, sprite: 'flyer',
            onInteract: async (ctx) => {
              await ctx.say("A wooden model of Leonardo da Vinci's flying machine, built from his drawings.");
              await ctx.paper({ title: "LEONARDO'S NOTES", lines: ['Leonardo filled', 'notebooks with ideas,', 'written BACKWARDS,', 'right to left!', '', 'To read them, his', 'friends held them up', 'to a MIRROR, which', 'flips writing back.'] });
              ctx.set('readLeo');
            },
          },
          ...BUSTS.map((b) => ({
            id: b.id, x: b.x, y: b.y, sprite: 'bust', pushable: true,
            text: 'A marble bust of somebody important. It sits on little felt pads, so it slides when you push it.',
          })),
          {
            id: 'page', x: BUSTS[0].x, y: BUSTS[0].y, sprite: 'pagefloor', layer: 'floor',
            visible: (ctx) => bustMoved(ctx) && !ctx.flag('gotPage'),
            onInteract: async (ctx) => {
              ctx.set('gotPage');
              await ctx.say('Where the bust was sitting, there\'s a folded page!');
              await ctx.give('page');
              await readPage(ctx);
            },
          },
          {
            id: 'easel', x: 10, y: 3, sprite: 'easel',
            onInteract: async (ctx) => {
              await ctx.say('An easel with a copy of a Leonardo sketch: "Study of a Smile". It looks... unfinished.');
              await ctx.paper({ draw: easelView(false) });
            },
            onUse: {
              mirror: async (ctx) => {
                ctx.set('sawWhole'); ctx.sfx('select');
                await ctx.say('You stand the pocket mirror upright on the dotted line, and peek in...');
                await ctx.paper({ draw: easelView(true) });
              },
            },
          },
          {
            id: 'lostbox', x: 10, y: 7, sprite: 'lostbox',
            onInteract: async (ctx) => {
              if (ctx.flag('gotMirror')) return ctx.say('LOST PROPERTY: one glove, a sticky lollipop, and a sock. Ew.');
              await ctx.say('LOST PROPERTY. One glove, a sticky lollipop, a sock... and a pocket mirror.');
              ctx.set('gotMirror'); await ctx.give('mirror');
            },
          },
          { id: 'bench', x: 6, y: 8, sprite: 'bench', text: 'A gallery bench. From here you can see all four paintings.' },
        ],
      },
    },
    onPush(ctx, o) {
      if (o.id === GAZE_BUST && !ctx.flag('foundPage')) { ctx.set('foundPage'); ctx.toast('Something under it!'); }
      else if (o.id !== GAZE_BUST && !ctx.flag('foundPage')) ctx.toast('Nothing under this one.');
    },

    hints: [
      { done: (ctx) => ctx.flag('readEyes') || ctx.flag('gotPage'), hints: ['Look at the paintings, and read the plaque between them.'] },
      {
        done: (ctx) => ctx.flag('gotPage'),
        hints: [
          'Walk around and watch the paintings. Whose eyes stay put?',
          'The Lady in Blue looks down and to the left. Follow that line, step by step, out across the floor.',
          'From her frame, go one step left and one step down, again and again. Push the first bust you reach.',
        ],
      },
      { done: (ctx) => ctx.flag('readPage'), hints: ['The page is written backwards. Read about Leonardo by the flying machine.', 'You need a mirror. Check the lost property box.', 'Hold the page up to the mirror: tap the page, then COMBINE it with the mirror.'] },
      {
        done: (ctx) => ctx.flag('sawWhole'),
        hints: ['The page says to finish the easel sketch with a mirror.', 'Use the pocket mirror on the easel: hold it, then tap the easel.'],
      },
      { done: (ctx) => ctx.flag('out'), hints: ['Read the whole letters from top to bottom: M O U T H. Set the door wheels to MOUTH.'] },
    ],
  });
})();
