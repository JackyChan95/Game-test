// DREAM HOTEL 1 - THE LOBBY (two areas: lobby and a dark luggage room)
// Goal: take the elevator up to your room.
// - The leaflet on the rack teaches dream rules: text changes when you reread
//   it, light switches never work, clocks never show the same time twice. The
//   lobby clock proves it.
// - The guestbook shows a different room number every time. Read it lots:
//   each digit that turns up MOST of the time is real. Room 712.
// - A parcel on the luggage cart is taped shut: scissors from the desk's pen
//   pot open it. Inside: a flashlight, packed in an empty BOX.
// - A huge cat sleeps in front of the key cabinet and can't be moved... but
//   no cat can resist an empty box. Then the cabinet: enter 712, get a keycard.
// - The elevator's 7 button is missing. Lost and found says it rolled under a
//   big trunk in the luggage room, which is pitch black (and the switch, of
//   course, does nothing). The flashlight lights it up; push the trunk.
// - Fit the button, swipe the card, and pick a floor. Real-life rule: the
//   first digit of a hotel room number is its floor. Every other floor opens
//   onto a different silly dream.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;
  const DH = ER.dream;

  const ROOM = '712';

  // ---------------------------------------------------------------- sprites
  D('cat_sleep', 32, 16, (p) => {
    p.rbox(2, 4, 26, 11, 1, 3); p.rbox(3, 5, 24, 9, 2, 3);
    for (let x = 6; x < 26; x += 5) p.vline(x, 6, 4, 1);
    p.circle(25, 8, 4, 3); p.circle(25, 8, 3, 1); p.hline(23, 8, 2, 3); p.hline(26, 8, 2, 3);
    p.px(22, 4, 3); p.px(28, 4, 3); p.line(2, 12, 0, 8, 3);
    p.text('z', 28, -2, 3);
  });
  D('cat_box', 16, 16, (p) => {
    p.box(1, 7, 14, 9, 1, 3); p.hline(2, 8, 12, 2);
    p.circle(8, 6, 4, 3); p.circle(8, 6, 3, 1); p.px(6, 5, 3); p.px(10, 5, 3); p.px(5, 2, 3); p.px(11, 2, 3);
  });
  D('cabinet_keys', 32, 16, (p) => {
    p.box(0, 0, 32, 15, 1, 3);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const x = 3 + c * 4, y = 2 + r * 4; p.px(x, y, 3); p.rect(x, y + 1, 1, 2, 'G'); }
  });
  D('desk', 16, 16, (p) => { p.box(0, 3, 16, 13, 2, 3); p.hline(1, 4, 14, 0); p.rect(1, 9, 14, 1, 3); });
  D('desk_bell', 16, 16, (p) => { p.box(0, 3, 16, 13, 2, 3); p.hline(1, 4, 14, 0); p.rect(1, 9, 14, 1, 3); p.circle(8, 3, 3, 3); p.circle(8, 3, 2, 'G'); p.rect(5, 5, 7, 1, 3); p.px(8, -0, 3); });
  D('desk_book', 16, 16, (p) => { p.box(0, 3, 16, 13, 2, 3); p.hline(1, 4, 14, 0); p.rect(1, 9, 14, 1, 3); p.box(3, 0, 10, 6, 0, 3); p.vline(8, 0, 6, 3); p.hline(4, 2, 3, 2); p.hline(9, 2, 3, 2); });
  D('desk_pens', 16, 16, (p) => { p.box(0, 3, 16, 13, 2, 3); p.hline(1, 4, 14, 0); p.rect(1, 9, 14, 1, 3); p.box(5, 1, 6, 5, 1, 3); p.line(6, 1, 5, -2, 3); p.line(9, 1, 11, -2, 3); p.line(8, 1, 8, -3, 3); });
  D('rack', 16, 16, (p) => { p.box(2, 1, 12, 12, 1, 3); for (let y = 3; y < 12; y += 4) { p.rect(4, y, 3, 3, 0); p.rect(9, y, 3, 3, 0); } p.rect(6, 13, 4, 3, 3); });
  D('lobbyclock', 16, 16, (p) => { p.circle(8, 7, 6, 3); p.circle(8, 7, 5, 0); p.line(8, 7, 8, 3, 3); p.line(8, 7, 11, 9, 3); p.px(8, 2, 2); p.px(13, 7, 2); p.px(8, 12, 2); p.px(3, 7, 2); });
  D('cart', 16, 16, (p) => { p.rect(1, 2, 2, 12, 3); p.rect(13, 2, 2, 12, 3); p.hline(1, 2, 14, 3); p.rect(1, 12, 14, 2, 3); p.circle(3, 15, 1, 3); p.circle(13, 15, 1, 3); });
  D('cart_parcel', 16, 16, (p) => { p.rect(1, 2, 2, 12, 3); p.rect(13, 2, 2, 12, 3); p.hline(1, 2, 14, 3); p.rect(1, 12, 14, 2, 3); p.circle(3, 15, 1, 3); p.circle(13, 15, 1, 3); p.box(4, 5, 8, 7, 1, 3); p.vline(8, 5, 7, 2); p.hline(4, 8, 8, 2); });
  D('liftdoor', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(1, 1, 7, 15, 1); p.rect(8, 1, 7, 15, 1); p.vline(8, 1, 15, 3); p.rect(5, 0, 6, 1, 2); });
  D('liftdoor_open', 16, 16, (p) => { p.rect(0, 0, 16, 16, 3); p.rect(1, 1, 2, 15, 1); p.rect(13, 1, 2, 15, 1); p.rect(3, 1, 10, 15, 0); });
  D('liftpanel', 16, 16, (p) => { p.box(4, 2, 8, 12, 1, 3); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) p.px(6 + c * 3, 4 + r * 3, 3); p.rect(6, 12, 4, 1, 2); });
  D('trunk2', 16, 16, (p) => { p.box(0, 2, 16, 14, 2, 3); p.rect(1, 6, 14, 1, 3); p.rect(6, 5, 4, 4, 1); p.rect(3, 2, 2, 14, 3); p.rect(11, 2, 2, 14, 3); });
  D('suitcase', 16, 16, (p) => { p.rect(6, 2, 4, 3, 3); p.rbox(1, 4, 14, 11, 1, 3); p.rect(1, 9, 14, 1, 3); p.rect(10, 6, 3, 2, 0); });
  D('button7', 16, 16, (p) => { p.circle(8, 10, 4, 3); p.circle(8, 10, 3, 0); p.hline(6, 8, 4, 3); p.line(9, 8, 7, 12, 3); });
  D('lostbox', 16, 16, (p) => { p.box(1, 5, 14, 11, 1, 3); p.rect(3, 7, 10, 4, 0); p.hline(4, 9, 8, 2); p.line(3, 5, 6, 2, 2); p.rect(7, 2, 5, 3, 0); });
  D('lightswitch', 16, 16, (p) => { p.box(5, 4, 6, 8, 0, 3); p.rect(7, 5, 2, 3, 3); });

  // ---------------------------------------------------------------- the dark
  // In the luggage room you only see a circle around you: tiny without a
  // light, wide with the flashlight.
  function darkness(g, ctx, cx, cy) {
    if (ctx.room !== 'luggage') return;
    const [px, py] = ctx.game.playerPx(), ox = Math.round(px + 8 - cx), oy = Math.round(py + 6 - cy);
    const r = ctx.has('flashlight') ? 44 : 11;
    g.fillStyle = gfx.color(3);
    for (let y = 0; y < ER.H; y++) {
      const dy = y - oy;
      if (Math.abs(dy) >= r) { g.fillRect(0, y, ER.W, 1); continue; }
      const hw = Math.floor(Math.sqrt(r * r - dy * dy));
      g.fillRect(0, y, Math.max(0, ox - hw), 1); g.fillRect(ox + hw, y, ER.W, 1);
    }
  }
  const lit = (ctx) => ctx.has('flashlight');

  // ---------------------------------------------------------------- the guestbook
  // Each reading has one or two digits wrong. Per position, the majority wins.
  const READS = [
    ['715', 'GUEST'], ['312', 'GHOST'], ['782', 'GUEST'], ['719', 'GOOSE'], ['412', 'GUEST'], ['702', 'GUEST'],
  ];
  const guestbook = DH.unstable('bookReads', 'GUESTBOOK', READS.map(([room, who]) => (ctx) => [
    `${who}: ${ctx.name}`, '', `ROOM: ${room}`, '', 'Checked in: TONIGHT', 'Checking out: ????',
  ]));

  const FLOORS = {
    1: 'DING! The doors open onto... the lobby. You\'re already here.',
    2: 'DING! Floor 2 is the bottom of the ocean. A fish stares at you. You stare at the fish. The doors close.',
    3: 'DING! Floor 3 is your old classroom. There\'s a TEST today and you didn\'t study! The doors slam shut.',
    4: 'DING! Floor 4 is a giant birthday cake. Tempting, but no.',
    5: 'DING! Floor 5: a room full of identical hotel lobbies. Nope.',
    6: 'DING! Floor 6 is outer space. It\'s very quiet. The doors close politely.',
    8: 'DING! Floor 8: a corridor of doors that open onto more doors. Hmm, wrong one.',
    9: 'DING! Floor 9 is all upside down, and very sticky. NO thank you.',
    0: 'DING! Floor 0 goes down to the basement of the dream. Spooky. The doors close fast.',
  };

  ER.registerStage({
    story: 'dream',
    id: 'lobby',
    title: 'The Lobby',
    short: 'Lobby',
    blurb: 'A hotel you keep dreaming about. Go up to your room.',
    music: 'room',
    start: { room: 'lobby', x: 6, y: 8, dir: 'up' },
    intro: [
      'You\'re standing in a fancy hotel lobby. Soft music, red carpet, a fountain that gurgles in slow motion.',
      'You\'ve been here before... every night, in fact. A sheep is asleep on the carpet. That\'s... normal?',
    ],
    tiles: { W: { sprite: 'wall_hotel', solid: true }, '.': { sprite: 'floor_hotel' }, ',': { sprite: 'floor_tile' } },
    drawOverlay: darkness,

    items: {
      scissors: {
        name: 'Scissors', desc: 'A pair of shiny scissors from the pen pot.',
        icon: ['.k.......k..','kwk.....kwk.','kwk....kwk..','.kwk..kwk...','..kwkkwk....','...kwwk.....','...kwwk.....','..kk..kk....','.kwk..kwk...','kwwk..kwwk..','kwk....kwk..','.k......k...'],
      },
      flashlight: {
        name: 'Flashlight', desc: 'A big yellow flashlight. It\'s switched on, and it stays on.',
        icon: ['............','.......kk...','......kYYk..','.....kYYYYk.','....kyyYYk..','...kyyyk....','..kyyyk.....','.kyyyk......','kyyyk.......','kkkk........','............','............'],
      },
      box: {
        name: 'Empty box', desc: 'A plain, empty cardboard box. Perfectly box-shaped.',
        icon: ['............','............','.kkkkkkkkkk.','koooooooooo.','kkkkkkkkkkk.','kooooooooook','kooooooooook','kooooooooook','kooooooooook','kooooooooook','kkkkkkkkkkkk','............'],
      },
      keycard: {
        name: 'Keycard 712', desc: 'A plastic keycard with ROOM 712 printed on it, under a picture of a sleepy moon.',
        icon: ['............','............','kkkkkkkkkkkk','kbbbbbbbbbbk','kkkkkkkkkkkk','kwwwwwwwwwwk','kwkkkwwwwwwk','kwwwwwwwwwwk','kwwwwwkkwwwk','kkkkkkkkkkkk','............','............'],
      },
      button7: {
        name: 'Button "7"', desc: 'A round elevator button with a 7 on it. It must have popped out.',
        icon: ['............','....kkkk....','..kkwwwwkk..','.kwwwwwwwwk.','.kwkkkkkwwk.','kwwwwwwkwwwk','kwwwwwkwwwwk','.kwwwkwwwwk.','.kwwwkwwwwk.','..kkwwwwkk..','....kkkk....','............'],
      },
    },

    rooms: {
      lobby: {
        map: [
          'WWWWWWWWWWWWWW',
          '..............',
          '..............',
          '..............',
          '..............',
          '..............',
          '..............',
          '..............',
          '..............',
          '..............',
        ],
        objects: [
          {
            id: 'luggagedoor', x: 1, y: 0, sprite: 'hoteldoor',
            onInteract: async (ctx) => {
              if (!ctx.flag('sawLuggage')) { ctx.set('sawLuggage'); await ctx.say('A door marked LUGGAGE ROOM. It isn\'t locked.'); }
              await ctx.warp('luggage', 3, 5, 'up');
              if (!ctx.flag('inLuggage')) { ctx.set('inLuggage'); await ctx.say(lit(ctx) ? 'Your flashlight sweeps across piles of suitcases.' : 'It\'s pitch black in here. You can barely see your own feet.'); }
            },
          },
          {
            id: 'clock', x: 3, y: 0, sprite: 'lobbyclock',
            onInteract: async (ctx) => {
              const n = (ctx.flag('clockLooks') || 0) + 1; ctx.set('clockLooks', n);
              await ctx.say(`The lobby clock says ${DH.randomTime()}.`);
              if (n === 2) { ctx.set('lucid'); ctx.sfx('solve'); await ctx.say('Wait. You look again, and it says something totally different.', 'Clocks never show the same time twice in a dream... You\'re DREAMING! And you KNOW it!'); }
            },
          },
          {
            id: 'rack', x: 4, y: 0, sprite: 'rack',
            onInteract: async (ctx) => {
              ctx.set('readPamphlet');
              await ctx.paper({ title: 'ARE YOU DREAMING?', lines: ['Try these checks!', '', '1. Read something,', '  then read it again.', '  Dream text CHANGES.', '2. Flip a light', '  switch. In dreams,', '  they never work.', '3. Check a clock 2x.'] });
              await ctx.paper({ title: 'DREAM TEXT TIP', lines: ['Dream writing wobbles', 'every time you read', 'it. But dreams are', 'lazy: they never', 'change ALL of it at', 'once.'] });
            },
          },
          {
            id: 'cabinet', x: 7, y: 0, w: 2, sprite: 'cabinet_keys',
            onInteract: async (ctx) => {
              if (ctx.flag('gotCard')) return ctx.say('Rows and rows of keycards on little hooks.');
              await ctx.say('The key cabinet: a keycard on a hook for every room, and a keypad. A label says: ENTER YOUR ROOM NUMBER.');
              const v = await ctx.keypad({ title: 'KEY CABINET', max: 3, submit: 'OK', letters: false });
              if (v == null) return;
              if (v !== ROOM) { ctx.sfx('error'); return ctx.say(v.length === 3 ? `A hook marked ${v} lights up... and a voice whispers "That's not your room." It goes dark.` : 'The keypad wants a room number. Three digits.'); }
              ctx.set('gotCard'); ctx.sfx('unlock');
              await ctx.say(`Hook ${ROOM} glows, and its keycard drops into your hand.`);
              await ctx.give('keycard');
            },
          },
          {
            id: 'cat', x: 7, y: 1, w: 2, sprite: 'cat_sleep', visible: (ctx) => !ctx.flag('catMoved'),
            onInteract: async (ctx) => {
              ctx.set('metCat');
              await ctx.say('An ENORMOUS ginger cat, fast asleep, right in front of the key cabinet.', 'You try to slide it out of the way. It\'s like moving a sandbag that growls. It doesn\'t budge.');
            },
            onUse: {
              box: async (ctx) => {
                ctx.take('box'); ctx.set('catMoved'); ctx.sfx('rustle');
                await ctx.say('You set the empty box down on the carpet, a little way off.', 'One ear twitches. Then an eye opens. The cat stares at the box...', '...stretches, wobbles over, and squeezes itself into the box. Of course. No cat in the world can resist an empty box.');
              },
              '*': async (ctx) => ctx.say('The cat doesn\'t even open an eye.'),
            },
          },
          { id: 'catbox', x: 10, y: 1, sprite: 'cat_box', visible: (ctx) => ctx.flag('catMoved'), text: 'The cat, crammed into a box much too small for it, purring like an engine.' },
          { id: 'desk1', x: 6, y: 3, sprite: 'desk_bell', onInteract: async (ctx) => { ctx.tone(1760, 0.5, { type: 'triangle', vol: 0.06 }); await ctx.say('DING! You ring the bell.', 'Nobody comes. The cat snores a little louder.'); } },
          { id: 'desk2', x: 7, y: 3, sprite: 'desk_book', onInteract: guestbook },
          { id: 'desk3', x: 8, y: 3, sprite: 'desk', text: 'The reception desk. A little sign says: BACK IN 5 MINUTES. It looks like it\'s said that for years.' },
          {
            id: 'desk4', x: 9, y: 3, sprite: 'desk_pens',
            onInteract: async (ctx) => {
              if (ctx.flag('gotScissors')) return ctx.say('A pot of pens. All of them write in wiggly dream ink.');
              ctx.set('gotScissors'); await ctx.say('A pen pot. Among the pens there\'s a pair of scissors.'); await ctx.give('scissors');
            },
          },
          {
            id: 'cart', x: 2, y: 5, sprite: (ctx) => (ctx.flag('opened') ? 'cart' : 'cart_parcel'),
            onInteract: async (ctx) => {
              if (ctx.flag('opened')) return ctx.say('An empty luggage cart. One wheel squeaks a tune.');
              await ctx.say(`A luggage cart with a parcel on it. The label says: FOR ${ctx.name.toUpperCase()}. FRAGILE. THIS WAY UP.`, 'It\'s wrapped in about a hundred layers of tape. You can\'t tear it.');
            },
            onUse: {
              scissors: async (ctx) => {
                ctx.set('opened'); ctx.take('scissors'); ctx.sfx('rustle');
                await ctx.say('Snip, snip, snip... the tape gives way. Inside, packed in crumpled paper, is a flashlight!');
                await ctx.give('flashlight');
                await ctx.give('box');
              },
            },
          },
          { id: 'fountain', x: 5, y: 6, w: 2, draw: (g, sx, sy, ctx) => { const P = gfx.painter(g); P.rbox(sx, sy + 4, 32, 12, 0, 3); P.rect(sx + 3, sy + 7, 26, 6, 1); P.rect(sx + 14, sy - 2, 4, 9, 3); const k = Math.floor(ctx.frame / 40) % 3; P.rect(sx + 12 - k, sy - 4 + k, 2, 2, 0); P.rect(sx + 18 + k, sy - 4 + k, 2, 2, 0); }, text: 'A fountain. The water rises... very... slowly... and falls up.' },
          { id: 'plant1', x: 0, y: 9, sprite: 'bigplant', text: 'A potted palm. Its leaves wave even though there\'s no wind.' },
          { id: 'plant2', x: 13, y: 9, sprite: 'bigplant', text: 'A potted palm, humming to itself.' },
          { id: 'sofa', x: 9, y: 8, sprite: 'sofa', w: 2, text: 'A comfy sofa. You\'ve sat on it in about a hundred dreams.' },
          { id: 'painting', x: 5, y: 0, sprite: 'frame_land', text: 'A painting of mountains. Every time you look away, the mountains seem a tiny bit taller.' },
          // ---- the elevator
          {
            id: 'liftdoor', x: 11, y: 0, sprite: (ctx) => (ctx.flag('out') ? 'liftdoor_open' : 'liftdoor'),
            text: 'The elevator. Its doors are shut tight. There\'s a control panel next to it.',
          },
          {
            id: 'panel', x: 12, y: 0, sprite: 'liftpanel',
            onInteract: async (ctx) => {
              if (ctx.flag('out')) return;
              const card = ctx.flag('cardIn'), btn = ctx.flag('btnIn');
              if (!card || !btn) {
                await ctx.paper({ title: 'ELEVATOR', center: true, lines: ['[1] [2] [3]', '', '[4] [5] [6]', '', (btn ? '[7]' : '[ ]') + ' [8] [9]', '', '[0]', '', card ? 'CARD: OK' : 'SWIPE CARD: ____'] });
                return ctx.say(btn ? 'It needs a keycard swiped before it will go anywhere.' : 'One button is missing: there\'s just an empty hole where the 7 should be.' + (card ? '' : ' And it needs a keycard.'));
              }
              const v = await ctx.keypad({ title: 'WHICH FLOOR?', max: 1, submit: 'GO', letters: false });
              if (v == null) return;
              if (v !== '7') { ctx.sfx('door'); ctx.set('wrongFloors', (ctx.flag('wrongFloors') || 0) + 1); return ctx.say(FLOORS[v] || 'Nothing happens.', 'The elevator brings you back down to the lobby.'); }
              ctx.set('out'); ctx.sfx('unlock');
              await ctx.say('DING! "Going up," says a voice like warm milk. The doors slide open.');
              await ctx.win(['The elevator rises... and rises... and rises. The numbers count up past 7, past 70, past 700...', 'DING. FLOOR 7. The doors open onto a very, very long hallway.']);
            },
            onUse: {
              keycard: async (ctx) => { ctx.take('keycard'); ctx.set('cardIn'); ctx.sfx('beep'); await ctx.say('You swipe the keycard. BEEP! A little light turns green.'); },
              button7: async (ctx) => { ctx.take('button7'); ctx.set('btnIn'); ctx.sfx('click'); await ctx.say('You push the 7 button back into its hole. CLICK. A perfect fit.'); },
            },
          },
          DH.woolly(12, 6, (ctx) => {
            if (!ctx.flag('metWoolly')) { ctx.set('metWoolly'); return ['"Mmm? Oh, hello. I\'m Woolly. I\'m the sheep people count when they can\'t sleep."', '"I count myself sometimes. I always fall asleep at one."', '"You want to wake up? Then you need to know you\'re dreaming first. Try the leaflets."']; }
            if (!ctx.flag('lucid')) return '"Have you looked at that clock? I mean REALLY looked. More than once."';
            if (!ctx.flag('opened')) return '"Is that parcel for you? Somebody wrapped it like it was full of bees."';
            if (!ctx.flag('catMoved')) return '"That cat has been asleep since the dream started. My cousin had a cat. It only ever got up for one thing. Zzz..."';
            if (!ctx.flag('gotCard')) return '"The guestbook can\'t make up its mind. Dreams are like that. They forget what they said... but never all of it."';
            if (!ctx.flag('btnIn')) return '"Lost things in this hotel end up in the luggage room. It\'s very dark in there. Zzz..."';
            return '"Room 712... which floor do you think that\'s on?"';
          }),
        ],
      },
      luggage: {
        map: [
          'WWWWWWWW',
          '........',
          '........',
          '........',
          '........',
          '........',
          'WWWWWWWW',
        ],
        objects: [
          {
            id: 'exit', x: 3, y: 6, sprite: 'hoteldoor',
            onInteract: async (ctx) => ctx.warp('lobby', 1, 1, 'down'),
          },
          { id: 'switch', x: 1, y: 6, sprite: 'lightswitch', onInteract: async (ctx) => { ctx.sfx('switch'); ctx.set('triedSwitch'); await ctx.say('Click. Click. Click-click-click.', 'Nothing. Of course: light switches NEVER work in dreams.'); } },
          {
            id: 'lostbox', x: 0, y: 1, sprite: 'lostbox',
            onInteract: async (ctx) => {
              if (!lit(ctx)) return ctx.say('Something box-shaped. It\'s too dark to see what\'s written on it.');
              ctx.set('readLost');
              await ctx.paper({ title: 'LOST AND FOUND', lines: ['- 1 left sock', '- 3 umbrellas', '- a cloud (small)', '- the elevator\'s 7', '  button! Kicked by', '  a guest. It rolled', '  under something', '  BIG and heavy.'] });
            },
          },
          { id: 'bigtrunk', x: 5, y: 2, sprite: 'trunk2', pushable: true, text: (ctx) => (lit(ctx) ? 'A huge steamer trunk, covered in travel stickers from places that don\'t exist. Too heavy to lift, but you could push it.' : 'Something big and heavy. You can\'t see what.') },
          {
            id: 'button', x: 5, y: 2, sprite: 'button7',
            visible: (ctx) => !ctx.flag('gotButton') && !(ctx.obj('bigtrunk').x === 5 && ctx.obj('bigtrunk').y === 2),
            onInteract: async (ctx) => { ctx.set('gotButton'); await ctx.give('button7'); },
          },
          { id: 'case1', x: 1, y: 3, sprite: 'suitcase', text: (ctx) => (lit(ctx) ? 'A suitcase with a tag: "PROPERTY OF THE TOOTH FAIRY. DO NOT OPEN."' : 'Something lumpy.') },
          { id: 'case2', x: 6, y: 4, sprite: 'suitcase', text: (ctx) => (lit(ctx) ? 'A suitcase, gently snoring.' : 'Something lumpy... and snoring?') },
          { id: 'case3', x: 3, y: 1, sprite: 'trunk2', text: (ctx) => (lit(ctx) ? 'A trunk with a tag: "GRANDMA\'S KNITTING (ALL OF IT)". It\'s much too heavy to push.' : 'Something big.') },
          { id: 'case4', x: 7, y: 1, sprite: 'suitcase', text: (ctx) => (lit(ctx) ? 'A tiny suitcase labelled "MOUSE, ROOM 1/2".' : 'Something small.') },
        ],
      },
    },

    hints: [
      { done: (ctx) => ctx.flag('readPamphlet'), hints: ['Read the leaflet in the rack, next to the clock.'] },
      { done: (ctx) => ctx.flag('opened'), hints: ['There\'s a parcel for you on the luggage cart. It\'s taped up tight.', 'Look at the pen pot on the desk.', 'Use the scissors on the parcel.'] },
      { done: (ctx) => ctx.flag('catMoved'), hints: ['The cat is blocking the key cabinet. You can\'t move it. Can you make it WANT to move?', 'What can no cat ever resist?', 'An empty box! Use the box from the parcel on the cat.'] },
      {
        done: (ctx) => ctx.flag('gotCard'),
        hints: ['The key cabinet wants your room number. Check the guestbook on the desk.', 'Dream text changes every time. Read the guestbook lots of times and compare the room numbers.', 'For each digit, which number appears MOST? 7, then 1, then 2. Your room is 712.'],
      },
      {
        done: (ctx) => ctx.flag('gotButton') || ctx.flag('btnIn'),
        hints: ['The elevator\'s 7 button is missing. Lost things end up in the luggage room.', 'It\'s too dark in there, and the switch won\'t work in a dream. But the parcel had a flashlight in it.', 'Read the lost-and-found box, then push the big trunk off the button.'],
      },
      { done: (ctx) => ctx.flag('cardIn') && ctx.flag('btnIn'), hints: ['Use the keycard and the 7 button on the elevator panel.'] },
      { done: (ctx) => ctx.flag('out'), hints: ['Which floor is room 712 on?', 'In hotels, a room\'s first digit is its floor. Room 712 is on floor 7.'] },
    ],
  });
})();
