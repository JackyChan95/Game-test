// DREAM HOTEL 3 - THE DEEPEST DREAM (two areas: the moon stairs, the roof)
// THE STAIRS: walking up loops you back to the bottom. The only other way is
// DOWN, to a "basement" no one trying to wake up would choose. Down leads up,
// onto a rooftop above the clouds.
// THE ROOF: wake yourself with a giant alarm clock. It has no bells and no
// winding key.
// - A wishing star dreams things up when you tell it their NAME, but only
//   things you've seen in this dream. A picture book (no words!) shows a
//   ladder, an umbrella, a kite and a boat. Name them yourself.
// - Only one wish at a time: a new wish makes the last one fade.
// - LADDER: climb the cloud tower and get the clock's bells.
// - UMBRELLA: walk through the downpour on the cloud bridge to the meadow.
// - Herd the three dream sheep into their pen (they step away from you as
//   you walk up behind them). When they're home, the winding key is revealed.
// - Bells + key on the alarm clock: BRRRRING. You wake up.
(function () {
  const { gfx, font, ui } = window.ER;
  const D = gfx.define;
  const DH = ER.dream;

  const WISHES = { LADDER: 'ladder', UMBRELLA: 'umbrella', BROLLY: 'umbrella', KITE: 'kite', BOAT: 'boat', SHIP: 'boat' };
  const WISH_ITEMS = ['ladder', 'umbrella', 'kite', 'boat'];
  const PEN = [[13, 1], [14, 1], [13, 2], [14, 2]];
  const SHEEP_START = [[11, 8], [13, 7], [11, 4]];
  const inPen = (x, y) => PEN.some(([a, b]) => a === x && b === y);
  const FENCE = [[12, 1], [12, 2], [12, 3], [13, 3]];
  const meadow = (x, y) => (x >= 10 && x <= 14 && y >= 1 && y <= 10 && !FENCE.some(([a, b]) => a === x && b === y));

  // ---------------------------------------------------------------- sprites
  D('moonstairs', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); for (let y = 0; y < 16; y += 4) { p.hline(0, y, 16, 0); p.hline(0, y + 3, 16, 2); } });
  D('downstairs', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); for (let y = 2; y < 16; y += 4) p.hline(2 + y / 4, y, 12 - y / 2, 2); });
  D('stairtop', 16, 16, (p) => { p.rect(0, 0, 16, 16, 0); p.dither(0, 8, 16, 8, 1); });
  D('starstand', 16, 16, (p) => {
    p.rect(6, 10, 4, 6, 3); p.rect(4, 14, 8, 2, 3);
    const S = [[8, 0], [10, 4], [15, 4], [11, 7], [13, 12], [8, 9], [3, 12], [5, 7], [1, 4], [6, 4]];
    for (let i = 0; i < S.length; i++) p.line(S[i][0], S[i][1], S[(i + 1) % S.length][0], S[(i + 1) % S.length][1], 3);
    p.rect(6, 5, 5, 4, 'G'); p.px(8, 3, 'G');
  });
  D('bookbench', 16, 16, (p) => { p.box(0, 6, 16, 5, 1, 3); p.rect(1, 11, 2, 5, 3); p.rect(13, 11, 2, 5, 3); p.box(4, 2, 9, 5, 0, 3); p.vline(8, 2, 5, 3); });
  D('cloudtower', 16, 32, (p) => {
    for (const [x, y, r] of [[8, 26, 7], [6, 18, 6], [10, 12, 5], [7, 7, 5]]) { p.circle(x, y, r, 3); p.circle(x, y, r - 1, 0); }
    p.dither(2, 20, 12, 10, 1);
  });
  D('bells', 16, 16, (p) => { p.circle(5, 7, 4, 3); p.circle(5, 7, 3, 'G'); p.circle(11, 7, 4, 3); p.circle(11, 7, 3, 'G'); p.rect(4, 1, 8, 2, 3); });
  D('ladderup', 16, 32, (p) => { p.vline(3, 0, 32, 3); p.vline(12, 0, 32, 3); for (let y = 3; y < 32; y += 5) p.hline(3, y, 10, 3); });
  D('bigclock', 32, 32, (p) => {
    p.circle(16, 15, 13, 3); p.circle(16, 15, 11, 0);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; p.px(Math.round(16 + Math.sin(a) * 9), Math.round(15 - Math.cos(a) * 9), 2); }
    p.rect(6, 27, 4, 5, 3); p.rect(22, 27, 4, 5, 3); p.rect(14, 0, 4, 3, 3);
  });
  D('raindrop', 16, 16, (p) => { for (const [x, y] of [[2, 1], [7, 5], [12, 2], [4, 10], [10, 12], [14, 8]]) p.vline(x, y, 3, 3); });
  D('raincloud', 32, 16, (p) => { for (const [x, y, r] of [[8, 9, 6], [16, 6, 7], [24, 9, 6]]) { p.circle(x, y, r, 3); p.circle(x, y, r - 1, 2); } });
  D('fence', 16, 16, (p) => { p.rect(2, 2, 2, 14, 3); p.rect(12, 2, 2, 14, 3); p.rect(0, 5, 16, 2, 3); p.rect(0, 11, 16, 2, 3); });
  D('penfloor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.px(4, 4, 2); p.px(11, 9, 2); p.px(7, 13, 2); });
  D('glint', 16, 16, (p) => { p.rect(3, 9, 10, 3, 3); p.circle(4, 10, 3, 3); p.circle(4, 10, 1, 'G'); p.rect(11, 12, 2, 3, 3); p.vline(8, 2, 4, 'G'); p.hline(6, 4, 5, 'G'); });

  // ---------------------------------------------------------------- the picture book
  function pictureBook(g, x, y) {
    const P = gfx.painter(g, 'light');
    font.draw(g, 'MY FIRST DREAMS', x + 27, y + 6, gfx.ui(3));
    const cells = [[x + 12, y + 20], [x + 76, y + 20], [x + 12, y + 70], [x + 76, y + 70]];
    cells.forEach(([cx, cy]) => P.box(cx, cy, 56, 44, 0, 3));
    // a ladder
    let [cx, cy] = cells[0]; P.vline(cx + 20, cy + 5, 34, 3); P.vline(cx + 35, cy + 5, 34, 3); for (let k = 0; k < 6; k++) P.hline(cx + 20, cy + 8 + k * 6, 16, 3);
    // an umbrella
    [cx, cy] = cells[1]; for (let r = 0; r < 14; r++) P.hline(cx + 28 - Math.round(Math.sqrt(196 - r * r) * 1.3), cy + 22 - r, Math.round(Math.sqrt(196 - r * r) * 2.6), r < 13 ? 2 : 3);
    P.hline(cx + 10, cy + 22, 37, 3); P.vline(cx + 28, cy + 8, 28, 3); P.line(cx + 28, cy + 36, cx + 24, cy + 38, 3); P.px(cx + 23, cy + 36, 3);
    // a kite
    [cx, cy] = cells[2]; P.line(cx + 28, cy + 4, cx + 40, cy + 16, 3); P.line(cx + 40, cy + 16, cx + 28, cy + 30, 3); P.line(cx + 28, cy + 30, cx + 16, cy + 16, 3); P.line(cx + 16, cy + 16, cx + 28, cy + 4, 3);
    P.line(cx + 28, cy + 4, cx + 28, cy + 30, 2); P.line(cx + 16, cy + 16, cx + 40, cy + 16, 2); P.line(cx + 28, cy + 30, cx + 22, cy + 40, 3); P.px(cx + 25, cy + 35, 3); P.px(cx + 23, cy + 38, 3);
    // a boat
    [cx, cy] = cells[3]; P.line(cx + 10, cy + 28, cx + 46, cy + 28, 3); P.line(cx + 14, cy + 34, cx + 42, cy + 34, 3); P.line(cx + 10, cy + 28, cx + 14, cy + 34, 3); P.line(cx + 46, cy + 28, cx + 42, cy + 34, 3);
    P.vline(cx + 28, cy + 6, 22, 3); for (let r = 0; r < 18; r++) P.hline(cx + 29, cy + 8 + r, Math.round(r * 0.8), 2);
    P.hline(cx + 4, cy + 38, 48, 2);
  }

  // ---------------------------------------------------------------- herding
  // After each of your steps: a sheep right in front of you steps away, the
  // same way you're walking (if it can). Every so often, loose sheep wander.
  const sheepIds = ['sh0', 'sh1', 'sh2'];
  const sheepAt = (ctx, x, y) => sheepIds.map((id) => ctx.obj(id)).find((o) => o.x === x && o.y === y);
  const freeForSheep = (ctx, x, y) => (meadow(x, y) || inPen(x, y)) && !sheepAt(ctx, x, y) && !(ctx.player.x === x && ctx.player.y === y) && !ctx.objectsAt(x, y).some((o) => o.id === 'glint' && ctx.game.visible(o));
  function moveSheep(ctx, o, dx, dy) {
    o.x += dx; o.y += dy; o.mx = -dx * 16; o.my = -dy * 16;
    ctx.game.tweens.push(() => { o.mx -= Math.sign(o.mx) * 2; o.my -= Math.sign(o.my) * 2; return !o.mx && !o.my; });
  }
  function settle(ctx, o) {
    if (o.penned || !inPen(o.x, o.y)) return;
    o.penned = true; ctx.sfx('blip');
    const spot = PEN.slice(0, 3).find(([a, b]) => !sheepAt(ctx, a, b));
    if (spot && !(spot[0] === o.x && spot[1] === o.y)) { o.x = spot[0]; o.y = spot[1]; }
    const n = sheepIds.filter((id) => ctx.obj(id).penned).length;
    ctx.set('penned', n);
    if (n === 3) ctx.game.run(async () => {
      ctx.set('allHome'); ctx.sfx('solve');
      await ctx.say('The third sheep trots into the pen, and the three of them flop down in a fluffy heap. "Baaa... zzz."', 'Where they were grazing, something glints in the cloud-grass.');
    });
  }

  async function wish(ctx) {
    if (!ctx.flag('metStar')) {
      ctx.set('metStar');
      await ctx.say('A star on a stand, humming softly. As you lean close, it whispers:', '"You know you\'re dreaming... so the dream will listen to you. Tell me what to dream up!"', '"But I can only dream up things you\'ve SEEN in here. I\'m a star, not a magician."');
    }
    const w = await ctx.nameEntry({ title: 'DREAM UP A...', initial: '', cancelable: true, max: 8 });
    if (!w) return;
    const word = w.toUpperCase().replace(/[^A-Z]/g, '');
    const id = WISHES[word];
    if (word === 'KEY' || word === 'KEYS') return ctx.say('The star giggles. "A KEY? Every lock in a dream can tell a dreamed-up key from a real one."');
    if (!id) return ctx.say(`The star flickers. "${word}? I don't think you've seen one of those in this dream."`);
    if (!ctx.flag('readBook')) return ctx.say(`The star flickers. "A ${word.toLowerCase()}? Hmm. Have you seen one of those in this dream yet?"`);
    const had = WISH_ITEMS.filter((k) => ctx.has(k) || (k === 'ladder' && ctx.flag('ladderUp')));
    WISH_ITEMS.forEach((k) => ctx.take(k)); ctx.set('ladderUp', false);
    if (had.length) await ctx.say(`Your ${ctx.game.items[had[0]].name.toLowerCase()} fades away like a soap bubble. The dream can only hold one wish at a time.`);
    ctx.sfx('solve'); ctx.flash();
    ctx.set('wished_' + id);
    await ctx.give(id);
  }

  ER.registerStage({
    story: 'dream',
    id: 'deepest',
    title: 'The Deepest Dream',
    short: 'Deepest Dream',
    blurb: 'A dream inside a dream. Now find the way all the way up.',
    music: 'title',
    start: { room: 'stairs', x: 2, y: 7, dir: 'up' },
    intro: [
      'Moonlit stairs stretch up into the dark. Somewhere far above, a giant clock is ticking. Slowly. Very slowly.',
      'Woolly is here, of course. "Deepest dream there is," he mumbles. "If you want to wake up, you have to go all the way UP."',
    ],
    tiles: {
      W: { sprite: 'wall_hotel', solid: true }, '.': { sprite: 'floor_cloud' }, s: { sprite: 'moonstairs' }, d: { sprite: 'downstairs' }, t: { sprite: 'stairtop' },
      S: { sprite: 'sky', solid: true, text: 'Nothing but sky, and the clouds far below.' }, p: { sprite: 'penfloor' },
    },

    items: {
      ladder: { name: 'Ladder', desc: 'A dreamed-up ladder. Light as a feather, and it smells of moonlight.', icon: ['.k........k.','.kkkkkkkkkk.','.k........k.','.k........k.','.kkkkkkkkkk.','.k........k.','.k........k.','.kkkkkkkkkk.','.k........k.','.k........k.','.kkkkkkkkkk.','.k........k.'] },
      umbrella: { name: 'Umbrella', desc: 'A dreamed-up umbrella with stars on it.', icon: ['....kkkk....','..kkbbbbkk..','.kbbbbbbbbk.','kbbbbbbbbbbk','kkkkkkkkkkkk','.....k......','.....k......','.....k......','.....k......','.....k..k...','......kk....','............'] },
      kite: { name: 'Kite', desc: 'A dreamed-up kite. It tugs gently, waiting for wind.', icon: ['.....k......','....krk.....','...krrrk....','..krrrrrk...','.krrrrrrrk..','..krrrrrk...','...krrrk....','....krk.....','.....k......','......k.....','.....k......','......k.....'] },
      boat: { name: 'Paper boat', desc: 'A dreamed-up paper boat.', icon: ['............','.....k......','.....kk.....','.....kwk....','.....kwwk...','.....kkkkk..','kkkkkkkkkkkk','.kwwwwwwwwk.','..kwwwwwwk..','...kkkkkk...','............','............'] },
      bells: { name: 'Clock bells', desc: 'Two shiny brass bells, the kind on top of an old alarm clock.', icon: ['............','.kk......kk.','kYYk....kYYk','kYYYk..kYYYk','kYYYk..kYYYk','kYYYk..kYYYk','kkkkk..kkkkk','..k......k..','............','............','............','............'] },
      windkey: { name: 'Winding key', desc: 'A big brass butterfly key, for winding a very big clock.', icon: ['............','.kkk...kkk..','kyyyk.kyyyk.','kyyyykyyyyk.','.kyyyyyyyk..','..kkkyykkk..','.....kk.....','.....ky.....','.....ky.....','....kkkk....','....kyyk....','....kkkk....'] },
    },

    // Herding and the glinting key are watched every frame.
    onFrame: (ctx) => {
      if (ctx.room !== 'roof') return;
      const p = ctx.player, last = ctx.game.lastPos;
      if (!last || last[2] !== 'roof') { ctx.game.lastPos = [p.x, p.y, 'roof']; return; }
      const dx = p.x - last[0], dy = p.y - last[1];
      if (dx || dy) {
        ctx.game.lastPos = [p.x, p.y, 'roof'];
        if (Math.abs(dx) + Math.abs(dy) === 1) {
          const o = sheepAt(ctx, p.x + dx, p.y + dy);
          if (o && !o.penned && !o.mx && !o.my && freeForSheep(ctx, o.x + dx, o.y + dy)) { moveSheep(ctx, o, dx, dy); settle(ctx, o); }
        }
      }
      if (ctx.frame % 150 === 0) {
        for (const id of sheepIds) {
          const o = ctx.obj(id);
          if (o.penned || o.mx || o.my || Math.abs(o.x - p.x) + Math.abs(o.y - p.y) <= 2) continue;
          const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => meadow(o.x + a, o.y + b) && freeForSheep(ctx, o.x + a, o.y + b) && !inPen(o.x + a, o.y + b));
          if (dirs.length && Math.random() < 0.5) { const [a, b] = dirs[Math.floor(Math.random() * dirs.length)]; moveSheep(ctx, o, a, b); }
        }
      }
    },

    rooms: {
      stairs: {
        map: [
          'WWWWW',
          'WtttW',
          'WsssW',
          'WsssW',
          'WsssW',
          'WsssW',
          'WsssW',
          'W...W',
          'W.d.W',
        ],
        objects: [
          ...[1, 2, 3].map((x) => ({
            id: 'top' + x, x, y: 1, layer: 'floor', solid: false,
            onEnter: async (ctx) => {
              const n = (ctx.flag('climbs') || 0) + 1; ctx.set('climbs', n);
              ctx.game.path = ctx.game.pathAction = null;
              await ctx.fadeOut(20);
              Object.assign(ctx.player, { x: 2, y: 7, dir: 'up', moving: false });
              await ctx.fadeIn(20);
              await ctx.say(['You climb... and climb... and climb... and step off the top stair onto... the bottom of the stairs.', 'Up and up and up... and here you are again. At the bottom.', 'Up, up, up. Bottom. Again. Your legs are getting tired.'][Math.min(2, n - 1)]);
            },
          })),
          {
            id: 'down', x: 2, y: 8, layer: 'floor', solid: false,
            onEnter: async (ctx) => {
              ctx.set('wentDown');
              await ctx.say('You step down into the dark... down... down...', '...and the stairs curl round, and up, and you step out into cool night air.');
              await ctx.warp('roof', 2, 10, 'up');
              await ctx.say('You\'re on a rooftop high above the clouds. In the middle stands a GIANT alarm clock, stopped.');
            },
          },
          { id: 'basement', x: 3, y: 8, sprite: 'devnote', text: 'A little sign with an arrow pointing down: "BASEMENT. Not much use to anyone trying to wake UP."' },
          { id: 'stairpic', x: 0, y: 4, sprite: 'frame_land', text: 'A painting of these very stairs, drawn as a square that goes round and round forever. Every stair goes up. Somehow.' },
          DH.woolly(1, 8, (ctx) => {
            if (!ctx.flag('climbs')) return '"Up is the way out. Everyone knows that. Off you go."';
            return ['"Round and round. I climbed these stairs all night once. Exactly where I started."', '"Funny place, a dream. Things work the wrong way round. Zzz..."'];
          }),
        ],
      },
      roof: {
        map: [
          'SSSSSSSSSSSSSSSS',
          'S.......SS...ppS',
          'S.......SS...ppS',
          'S.......SS.....S',
          'S.......SS.....S',
          'S..............S',
          'S.......SS.....S',
          'S.......SS.....S',
          'S.......SS.....S',
          'S.......SS.....S',
          'S.......SS.....S',
          'SSSSSSSSSSSSSSSS',
        ],
        objects: [
          {
            id: 'star', x: 4, y: 8, sprite: 'starstand', onInteract: wish,
          },
          {
            id: 'book', x: 1, y: 7, sprite: 'bookbench',
            onInteract: async (ctx) => {
              ctx.set('readBook');
              await ctx.say('A picture book, left on a bench. MY FIRST DREAMS. No words, just pictures.');
              await ctx.paper({ draw: pictureBook });
            },
          },
          {
            id: 'tower', x: 2, y: 1, h: 2, layer: 'normal',
            draw: (g, sx, sy, ctx) => { gfx.blit(g, 'cloudtower', sx, sy); if (!ctx.flag('gotBells')) gfx.blit(g, 'bells', sx, sy - 6); if (ctx.flag('ladderUp')) gfx.blit(g, 'ladderup', sx, sy + 2); },
            onInteract: async (ctx) => {
              if (ctx.flag('gotBells')) return ctx.say('A tall, fluffy tower of cloud.');
              if (ctx.flag('ladderUp')) { ctx.set('gotBells'); ctx.sfx('click'); await ctx.say('You climb the ladder, up and up the fluffy tower, and grab the bells from the top. DING!'); return ctx.give('bells'); }
              await ctx.say('A tall tower of cloud. Right at the very top sit two shiny brass bells.', 'You try to climb it, but your hands go straight through. Fluff.');
            },
            onUse: {
              ladder: async (ctx) => { ctx.take('ladder'); ctx.set('ladderUp'); ctx.sfx('push'); await ctx.say('You lean the ladder against the cloud tower. It stays, somehow. Dreams.'); },
              umbrella: async (ctx) => ctx.say('You poke the tower with the umbrella. A puff of cloud drifts off. The bells stay put.'),
              kite: async (ctx) => ctx.say('With no wind, the kite won\'t fly up there.'),
            },
          },
          {
            id: 'clock', x: 5, y: 3, w: 2, h: 2,
            draw: (g, sx, sy, ctx) => {
              gfx.blit(g, 'bigclock', sx, sy);
              const P = gfx.painter(g), a = ctx.flag('wound') ? ctx.frame / 40 : ((ctx.frame >> 6) * 2.1) % 6.28;
              P.line(sx + 16, sy + 15, Math.round(sx + 16 + Math.sin(a) * 8), Math.round(sy + 15 - Math.cos(a) * 8), 3);
              P.line(sx + 16, sy + 15, Math.round(sx + 16 + Math.sin(a * 3.7) * 6), Math.round(sy + 15 - Math.cos(a * 3.7) * 6), 3);
              if (ctx.flag('bellsOn')) { gfx.blit(g, 'bells', sx + 8, sy - 10); }
            },
            onInteract: async (ctx) => {
              const b = ctx.flag('bellsOn');
              await ctx.say('A GIANT alarm clock, as big as a wardrobe. Its hands jump to a new time whenever you blink.', b ? 'Its bells are back on top. On the back is a keyhole for winding it.' : 'Where its bells should be, there are just two empty brackets. On the back is a big keyhole for winding it.');
            },
            onUse: {
              bells: async (ctx) => { ctx.take('bells'); ctx.set('bellsOn'); ctx.sfx('click'); await ctx.say('You fit the bells onto the brackets. They wobble, then hold.'); },
              windkey: async (ctx) => {
                if (!ctx.flag('bellsOn')) return ctx.say('You give the key a turn... CLUNK. Something inside wants to ring, but it has nothing to ring with. You stop.');
                ctx.take('windkey'); ctx.set('wound'); ctx.music(null);
                await ctx.say('You wind the key. Crank... crank... crank... The hands begin to spin, faster and faster...');
                for (let k = 0; k < 8; k++) { ctx.tone(k % 2 ? 1568 : 1319, 0.12, { type: 'square', vol: 0.05 }); await ctx.wait(120); }
                ctx.shake(60); ctx.flash();
                await ctx.say('BRRRRRRRRING!!!');
                await ctx.win(['The rooftop shatters like glass. The stairs, the hallway, the lobby all fall away...', '...and you sit bolt upright in the hotel bed. Phew. Awake.', 'BRRRRING! You sit up AGAIN, in your own bed, at home. Your real alarm clock is ringing. And on your pillow, a single tuft of sheep\'s wool.']);
              },
            },
          },
          // the cloud bridge and its downpour
          ...[8, 9].map((x) => ({
            id: 'rain' + x, x, y: 5, layer: 'floor', solid: false,
            draw: (g, sx, sy, ctx) => { const k = Math.floor(ctx.frame / 5) % 16; g.save(); g.beginPath(); g.rect(sx, sy, 16, 16); g.clip(); gfx.blit(g, 'raindrop', sx, sy + k - 16); gfx.blit(g, 'raindrop', sx, sy + k); g.restore(); },
            onEnter: async (ctx) => {
              if (ctx.has('umbrella')) { if (!ctx.flag('crossed')) { ctx.set('crossed'); ctx.sfx('splash'); await ctx.say('The rain hammers on your umbrella, but you stay bone dry.'); } return; }
              const p = ctx.player, [dx, dy] = ER.DIRS[p.dir];
              ctx.game.path = ctx.game.pathAction = null;
              ctx.sfx('splash'); ctx.set('soaked');
              p.x -= dx; p.y -= dy;
              await ctx.say('SPLOOSH! The rain is so heavy it washes you right back off the bridge. You\'re soaked.');
            },
          })),
          { id: 'raincloud', x: 8, y: 4, w: 2, layer: 'top', frames: ['raincloud'], solid: false, oy: -2 },
          // the meadow
          ...FENCE.map(([x, y], i) => ({ id: 'fence' + i, x, y, sprite: 'fence', text: 'A little fence round the sheep pen.' })),
          ...SHEEP_START.map(([x, y], i) => ({ id: sheepIds[i], x, y, frames: ['sheep_0', 'sheep_1'], frameTime: 26 + i * 4, pushable: true,
            canPush: (ctx, dx, dy) => { const o = ctx.obj(sheepIds[i]); return !o.penned && freeForSheep(ctx, o.x + dx, o.y + dy); },
            onPushed: (ctx, o) => settle(ctx, o), text: (ctx) => (ctx.obj(sheepIds[i]).penned ? 'A sheep, snoozing happily in the pen.' : 'A dream sheep, nibbling cloud. It eyes you, ready to trot off.') })),
          { id: 'pensign', x: 11, y: 1, sprite: 'devnote', text: 'A sign: "SHEEP GO HOME AT BEDTIME." Under it, smaller: "They never do."' },
          {
            id: 'glint', x: 11, y: 7, sprite: 'glint', visible: (ctx) => ctx.flag('allHome') && !ctx.flag('gotKey'),
            onInteract: async (ctx) => { ctx.set('gotKey'); await ctx.say('In the trampled cloud-grass: a big brass winding key!'); await ctx.give('windkey'); },
          },
          DH.woolly(3, 10, (ctx) => {
            if (!ctx.flag('metStar')) return '"See that star? It\'s a wishing star. Well. A dreaming star. Close enough."';
            if (!ctx.flag('readBook')) return '"The star only knows what you know. What have you seen up here? Zzz..."';
            if (!ctx.flag('gotBells')) return '"Bells, up on that cloud. If only you were a bit taller."';
            if (!ctx.flag('crossed')) return '"The meadow\'s over the bridge. Shame about that rain cloud. It\'s been raining on that bridge for a hundred years."';
            if (!ctx.flag('allHome')) return '"Those sheep are my cousins. They never go to bed. Shy things. They always shuffle away from you."';
            return '"Bells... key... clock. Then it\'s time to wake up. I\'ll miss you. Zzz..."';
          }),
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('wentDown'), hints: ['The stairs keep bringing you back. Is there any other way to go?', 'Dreams work the wrong way round. Try going DOWN.'] },
      { done: (ctx) => ctx.flag('metStar'), hints: ['Talk to the star.'] },
      { done: (ctx) => ctx.flag('readBook'), hints: ['The star can only make things you\'ve seen in this dream. Look around the roof.', 'Look at the picture book on the bench.'] },
      { done: (ctx) => ctx.flag('gotBells'), hints: ['The alarm clock is missing its bells. They\'re up on the cloud tower.', 'Ask the star for one of the things in the picture book. Which would help you climb?', 'Ask the star for a LADDER, and use it on the cloud tower.'] },
      { done: (ctx) => ctx.flag('bellsOn'), hints: ['Put the bells on the clock.'] },
      { done: (ctx) => ctx.flag('crossed'), hints: ['The meadow is across the rainy bridge.', 'Which picture in the book keeps you dry?', 'Ask the star for an UMBRELLA. (The ladder will go, but you\'re done with it.)'] },
      { done: (ctx) => ctx.flag('allHome'), hints: ['Get all three sheep into the pen.', 'Sheep trot away from you when you walk up behind them, and you can nudge them too.', 'Steer each sheep in through the gap at the bottom right corner of the pen.'] },
      { done: (ctx) => ctx.flag('gotKey'), hints: ['Something is glinting in the meadow.'] },
      { done: (ctx) => ctx.flag('wound'), hints: ['Wind the clock with the key.'] },
    ],
  });
})();
