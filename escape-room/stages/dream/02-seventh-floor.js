// DREAM HOTEL 2 - THE SEVENTH FLOOR (two areas: the endless hall, room 712)
// THE HALL repeats. Each time you walk off the far end you start again at the
// near end. Walk it right and the door numbers creep up by two (701-705,
// 703-707...). Sometimes something in the hall is WRONG: a painting upside
// down, a lamp out, a fish where the fire extinguisher should be, an extra
// door... The sign hints that you shouldn't keep walking into a wrong hall:
// turn back instead (walk off the near end). Get it wrong and the numbers
// fall back to 701. Four right in a row and door 712 appears.
// ROOM 712: to fall asleep (and dream deeper) you need silence. Four noises:
// - The alarm clock TICKS: take its batteries out. They power the TV remote.
// - The TV guide's sheep channel number wobbles (dream text): most readings
//   agree on 38. Sheep TV shows four rounds of sheep jumping a fence:
//   3, 1, 4, 2. The safe's sticker says to count sheep: code 3142.
// - The safe holds a spanner to tighten the DRIPPING tap.
// - The guest next door SNORES through the wall. Ring the room next door
//   (711, from the hall's door numbers) on the phone and he wakes up.
// - Turn the TV off again, then go to bed.
(function () {
  const { gfx, font, ui, audio } = window.ER;
  const D = gfx.define;
  const DH = ER.dream;

  const DOORS = [2, 5, 8, 11, 14];
  const ANOMS = ['flip', 'lamp', 'fish', 'extra', 'plant', 'eyes', 'swap', 'sheep'];
  const GOAL = 4;
  const SHEEP = [3, 1, 4, 2], SAFE = SHEEP.join(''), CHANNEL = '38', NEIGHBOUR = '711';

  // ---------------------------------------------------------------- sprites
  D('portrait_sleep', 16, 16, (p) => { p.box(1, 1, 14, 13, 0, 3); p.rect(2, 2, 12, 11, 1); p.circle(8, 7, 4, 0); p.rect(4, 2, 8, 3, 3); p.hline(6, 7, 2, 3); p.hline(9, 7, 2, 3); p.hline(7, 9, 2, 2); p.rect(5, 12, 6, 1, 2); });
  D('portrait_awake', 16, 16, (p) => { p.box(1, 1, 14, 13, 0, 3); p.rect(2, 2, 12, 11, 1); p.circle(8, 7, 4, 0); p.rect(4, 2, 8, 3, 3); p.rect(6, 6, 2, 2, 3); p.rect(9, 6, 2, 2, 3); p.px(6, 6, 0); p.px(9, 6, 0); p.hline(7, 9, 2, 2); p.rect(5, 12, 6, 1, 2); });
  D('extinguisher', 16, 16, (p) => { p.rbox(5, 3, 6, 11, 2, 3); p.rect(6, 1, 4, 3, 3); p.line(10, 2, 13, 5, 3); p.rect(6, 7, 4, 3, 0); });
  D('wallfish', 16, 16, (p) => { p.rbox(2, 5, 10, 6, 1, 3); p.line(12, 8, 15, 5, 3); p.line(12, 8, 15, 11, 3); p.vline(15, 5, 7, 3); p.px(4, 7, 3); p.line(6, 6, 6, 10, 2); });
  D('hallend', 16, 16, (p) => { for (let x = 0; x < 16; x++) { const s = x < 5 ? 1 : x < 10 ? 2 : 3; p.vline(x, 0, 16, s); } });
  D('bed2', 32, 32, (p) => {
    p.box(0, 0, 32, 32, 2, 3); p.rect(1, 1, 30, 4, 3);
    p.rbox(3, 6, 12, 7, 0, 3); p.rbox(17, 6, 12, 7, 0, 3);
    p.box(1, 14, 30, 17, 1, 3); for (let y = 17; y < 30; y += 4) p.dither(2, y, 28, 1, 0); p.hline(1, 14, 30, 0);
  });
  D('nightstand', 16, 16, (p) => { p.box(1, 6, 14, 10, 1, 3); p.hline(2, 10, 12, 3); p.rect(7, 12, 2, 1, 3); p.rbox(3, 0, 10, 7, 0, 3); p.rect(5, 2, 6, 3, 2); p.px(6, 3, 0); p.px(9, 3, 0); });
  D('nightstand_dead', 16, 16, (p) => { p.box(1, 6, 14, 10, 1, 3); p.hline(2, 10, 12, 3); p.rect(7, 12, 2, 1, 3); p.rbox(3, 0, 10, 7, 0, 3); p.rect(5, 2, 6, 3, 1); });
  D('tv_off', 16, 16, (p) => { p.box(0, 1, 16, 12, 3, 3); p.rect(2, 3, 12, 8, 2); p.rect(6, 13, 4, 3, 3); });
  D('tv_on', 16, 16, (p) => { p.box(0, 1, 16, 12, 3, 3); p.rect(2, 3, 12, 8, 0); p.dither(2, 3, 12, 8, 1); p.rect(6, 13, 4, 3, 3); });
  D('armchair', 16, 16, (p) => { p.rbox(0, 2, 16, 14, 1, 3); p.rect(3, 4, 10, 6, 2); p.rect(3, 10, 10, 3, 0); p.rect(5, 10, 6, 2, 3); });
  D('armchair_empty', 16, 16, (p) => { p.rbox(0, 2, 16, 14, 1, 3); p.rect(3, 4, 10, 6, 2); p.rect(3, 10, 10, 3, 0); });
  D('safe', 16, 16, (p) => { p.box(1, 2, 14, 14, 2, 3); p.box(3, 4, 10, 10, 1, 3); p.circle(8, 9, 2, 3); p.px(8, 9, 0); p.rect(12, 8, 1, 3, 3); });
  D('safe_open', 16, 16, (p) => { p.box(1, 2, 14, 14, 3, 3); p.rect(3, 4, 10, 10, 3); p.rect(1, 2, 3, 14, 1); });
  D('sink2', 16, 16, (p) => { p.box(1, 4, 14, 9, 0, 3); p.rbox(3, 6, 10, 5, 1, 3); p.rect(7, 1, 2, 5, 3); p.rect(7, 1, 5, 1, 3); p.rect(3, 13, 2, 3, 3); p.rect(11, 13, 2, 3, 3); });
  D('tub', 32, 16, (p) => { p.rbox(0, 2, 32, 14, 0, 3); p.rbox(2, 4, 28, 9, 1, 3); p.rect(26, 0, 2, 4, 3); });
  D('towelrail', 16, 16, (p) => { p.hline(2, 4, 12, 3); p.rect(2, 3, 1, 3, 3); p.rect(13, 3, 1, 3, 3); });
  D('deskphone', 16, 16, (p) => { p.box(0, 6, 16, 10, 1, 3); p.hline(1, 7, 14, 0); p.rbox(3, 1, 10, 6, 2, 3); p.rect(2, 0, 12, 2, 3); p.rect(6, 3, 4, 2, 0); p.box(10, 8, 5, 4, 0, 3); });
  D('window_moon', 16, 16, (p) => { p.rect(1, 1, 14, 12, 3); p.rect(2, 2, 12, 10, 2); p.circle(10, 5, 2, 0); p.px(4, 4, 0); p.px(6, 9, 1); p.vline(8, 2, 10, 3); p.rect(0, 12, 16, 2, 1); });

  // A hall door with its number plate.
  function hallDoor(g, sx, sy, n) {
    gfx.blit(g, 'hoteldoor', sx, sy);
    gfx.painter(g).rect(sx + 2, sy + 2, 13, 7, 0);
    DH.tiny(g, sx + 3, sy + 3, n, 3);
  }

  // ---------------------------------------------------------------- the hall loop
  const lapNum = (ctx) => 701 + 2 * Math.min(GOAL, ctx.flag('lap') || 0);
  const anom = (ctx) => ctx.flag('anom') || null;
  async function newLap(ctx, wentForward) {
    const a = anom(ctx), right = wentForward ? !a : !!a;
    const done = (ctx.flag('lap') || 0) >= GOAL;
    if (!done) ctx.set('lap', right ? (ctx.flag('lap') || 0) + 1 : 0);
    if (!right && !done) ctx.set('slips', (ctx.flag('slips') || 0) + 1);
    ctx.set('laps', (ctx.flag('laps') || 0) + 1);
    // The next hall: normal half the time (always normal once you've arrived).
    const nowDone = (ctx.flag('lap') || 0) >= GOAL;
    const pick = ctx.game.forceAnom !== undefined ? ctx.game.forceAnom : (Math.random() < 0.5 ? ANOMS[Math.floor(Math.random() * ANOMS.length)] : null);
    ctx.set('anom', nowDone ? null : pick);
    const p = ctx.player, game = ctx.game;
    game.path = game.pathAction = game.queuedTap = null;
    await ctx.fadeOut(10);
    Object.assign(p, { x: 1, y: 2, dir: 'right', moving: false, wasMoving: false });
    await ctx.fadeIn(10);
    audio.tone(right ? 660 : 220, 0.15, { type: 'triangle', vol: 0.05 });
    if (nowDone && !ctx.flag('sawGoal')) { ctx.set('sawGoal'); await ctx.say('This time the hall feels... finished. Calm. As if it\'s been waiting for you.'); }
  }
  const hallObjs = [];
  DOORS.forEach((x, i) => hallObjs.push({
    id: 'hd' + i, x, y: 0,
    draw: (g, sx, sy, ctx) => {
      let k = i;
      if (anom(ctx) === 'swap' && (i === 1 || i === 2)) k = 3 - i;
      hallDoor(g, sx, sy, lapNum(ctx) + k);
    },
    onInteract: async (ctx) => {
      let k = i; if (anom(ctx) === 'swap' && (i === 1 || i === 2)) k = 3 - i;
      const n = lapNum(ctx) + k;
      if (String(n) === '712') {
        if (!ctx.flag('inRoom')) { ctx.set('inRoom'); ctx.sfx('unlock'); await ctx.say('Room 712. Your room! You tap your... wait, the elevator kept your keycard. The door swings open anyway. Dreams.'); }
        return ctx.warp('room', 8, 7, 'up');
      }
      if (String(n) === NEIGHBOUR) return ctx.say(`Room ${n}. From behind the door: SNNNNRRRRK... ZZZZ... SNNNRRK.`);
      await ctx.say(`Room ${n}. Locked. Not your room.`);
    },
  }));
  hallObjs.push(
    { id: 'hdx', x: 9, y: 0, visible: (ctx) => anom(ctx) === 'extra', draw: (g, sx, sy) => hallDoor(g, sx, sy, 700), text: 'Room 700? That door wasn\'t... was it?' },
    { id: 'lamp1', x: 4, y: 0, sprite: 'sconce', text: 'A wall lamp, glowing warmly.' },
    { id: 'lamp2', x: 10, y: 0, sprite: (ctx) => (anom(ctx) === 'lamp' ? 'sconce_off' : 'sconce'), text: (ctx) => (anom(ctx) === 'lamp' ? 'A wall lamp. It\'s dark.' : 'A wall lamp, glowing warmly.') },
    { id: 'paint', x: 6, y: 0, sprite: (ctx) => (anom(ctx) === 'flip' ? 'frame_land_flip' : 'frame_land'), text: 'A painting of mountains.' },
    { id: 'ext', x: 7, y: 0, sprite: (ctx) => (anom(ctx) === 'fish' ? 'wallfish' : 'extinguisher'), text: (ctx) => (anom(ctx) === 'fish' ? 'A fish, hanging on the wall. It blinks at you.' : 'A fire extinguisher.') },
    { id: 'portrait', x: 12, y: 0, sprite: (ctx) => (anom(ctx) === 'eyes' ? 'portrait_awake' : 'portrait_sleep'), text: (ctx) => (anom(ctx) === 'eyes' ? 'A portrait of a lady. She is staring right at you.' : 'A portrait of a lady, peacefully asleep.') },
    { id: 'plant', x: 13, y: 3, sprite: 'bigplant', visible: (ctx) => anom(ctx) !== 'plant', text: 'A potted palm.' },
    { id: 'hsheep', x: 9, y: 2, frames: ['sheep_0', 'sheep_1'], frameTime: 30, visible: (ctx) => anom(ctx) === 'sheep', text: 'A sheep. In the hallway. It stares at you without blinking.' },
    { id: 'sign', x: 1, y: 0, sprite: 'wallnote', onInteract: (ctx) => ctx.paper({ title: 'FLOOR 7', lines: ['Room 712 is just', 'down the hall.', '', 'The hall is VERY', 'long. If anything in', 'it ever looks wrong,', 'we suggest you do', 'not keep walking', 'into it.'] }) },
    { id: 'lift', x: 0, y: 0, sprite: 'liftdoor', text: 'The elevator. Its doors are shut, and there are no buttons on this side.' },
    // The ends of the hall.
    ...[1, 2, 3].map((y) => ({ id: 'endR' + y, x: 15, y, layer: 'floor', solid: false, sprite: 'hallend', onEnter: (ctx) => newLap(ctx, true) })),
    ...[1, 2, 3].map((y) => ({ id: 'endL' + y, x: 0, y, layer: 'floor', solid: false, onEnter: (ctx) => newLap(ctx, false) })),
  );

  // ---------------------------------------------------------------- sheep TV
  class SheepTV extends ui.Layer {
    constructor() { super(); this.t0 = 0; }
    update(inp) { if (this.t > 10 && (inp.pressed('A') || inp.pressed('B'))) { audio.sfx('cancel'); this.done(); } }
    click() { if (this.t > 10) this.done(); }
    draw(g) {
      const P = gfx.painter(g, 'light');
      ui.frame(g, 4, 4, 152, 136);
      P.rect(10, 10, 140, 100, 3); P.rect(12, 12, 136, 96, 1);
      font.draw(g, 'SHEEP TV', 56, 16, gfx.ui(3));
      P.rect(12, 92, 136, 16, 2); // grass
      P.circle(126, 34, 6, 0); // moon
      // fence
      for (let x = 70; x <= 90; x += 10) P.rect(x, 74, 2, 18, 3);
      P.rect(68, 78, 26, 2, 3); P.rect(68, 85, 26, 2, 3);
      // Rounds: each sheep crosses in 70 frames, 24 frames apart; 80 frames rest.
      const GAP = 24, CROSS = 70, REST = 90;
      const lens = SHEEP.map((n) => (n - 1) * GAP + CROSS + REST), cycle = lens.reduce((a, b) => a + b, 0);
      let t = this.t % cycle, r = 0;
      while (t >= lens[r]) { t -= lens[r]; r++; }
      font.draw(g, 'ROUND ' + (r + 1), 18, 28, gfx.ui(3));
      for (let k = 0; k < SHEEP[r]; k++) {
        const u = (t - k * GAP) / CROSS;
        if (u < 0 || u > 1) continue;
        const x = Math.round(14 + u * 120), y = Math.round(78 - Math.max(0, Math.sin((u - 0.3) / 0.4 * Math.PI)) * 22 * (u > 0.3 && u < 0.7 ? 1 : 0));
        gfx.blit(g, 'sheep_' + (Math.floor(this.t / 8) % 2), x, y, false, 'light');
      }
      ['Can\'t sleep?', 'Count along!'].forEach((l, i) => font.draw(g, l, 18, 114 + i * 11, gfx.ui(3)));
    }
  }

  const TV_JOKES = {
    4: ['CHANNEL 4: THE NEWS.', '"Tonight: local person dreams they forgot their shoes. Again."'],
    9: ['CHANNEL 9: COOKING.', '"Today we\'re making cloud soup. First, catch your cloud..."'],
    12: ['CHANNEL 12: WEATHER.', '"Tomorrow: cloudy, with a chance of marshmallows."'],
  };
  const noises = (ctx) => [
    !ctx.flag('battOut') && 'TICK... TOCK... The alarm clock ticks like a hammer.',
    !ctx.flag('tapFixed') && 'DRIP... DRIP... The bathroom tap.',
    !ctx.flag('called') && 'SNNNRRRK! Snoring, through the wall.',
    ctx.flag('tvOn') && 'The TV is still on, fizzing.',
  ].filter(Boolean);

  ER.registerStage({
    story: 'dream',
    id: 'seventh',
    title: 'The Seventh Floor',
    short: 'Seventh Floor',
    blurb: 'A hallway that goes on forever, and a room you can\'t sleep in.',
    music: 'room',
    start: { room: 'hall', x: 1, y: 2, dir: 'right' },
    intro: [
      'The elevator doors open onto a long, quiet hallway. Very long. Very quiet.',
      'Woolly yawns from inside the elevator. "Room 712, was it? Good luck with the hall. Zzz..." The doors close.',
    ],
    tiles: { W: { sprite: 'wall_hotel', solid: true }, '.': { sprite: 'floor_hotel' }, ',': { sprite: 'floor_tile' } },

    items: {
      batteries: {
        name: 'Batteries', desc: 'Two batteries from the alarm clock.',
        icon: ['............','.kk....kk...','kGGk..kGGk..','kwwk..kwwk..','kwwk..kwwk..','kwwk..kwwk..','kwwk..kwwk..','kwwk..kwwk..','kwwk..kwwk..','kkkk..kkkk..','............','............'],
      },
      remote: {
        name: 'TV remote', desc: 'The TV remote. The battery flap is open and it\'s empty.',
        icon: ['....kkkk....','...kSSSSk...','...kSrrSk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','....kkkk....','............'],
      },
      remoteok: {
        name: 'TV remote', desc: 'The TV remote, with batteries in. Ready to go.',
        icon: ['....kkkk....','...kSSSSk...','...kSGGSk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','...kSwSwk...','...kSSSSk...','....kkkk....','............'],
      },
      spanner: {
        name: 'Spanner', desc: 'A heavy spanner. Who keeps a spanner in a hotel safe? Dreams, that\'s who.',
        icon: ['.kk.........','kSSk........','kSkSk.......','.kSSSk......','..kSSSk.....','...kSSSk....','....kSSSk...','.....kSSSk..','......kSSSk.','.......kSkSk','........kSSk','.........kk.'],
      },
    },
    combine: {
      'batteries+remote': { result: 'remoteok', text: 'You click the batteries into the remote. A little red light blinks.' },
    },

    rooms: {
      hall: {
        map: [
          'WWWWWWWWWWWWWWWW',
          '................',
          '................',
          '................',
          'WWWWWWWWWWWWWWWW',
        ],
        objects: hallObjs,
      },
      room: {
        map: [
          'WWWWWWWWWW',
          ',,,W......',
          ',,,.......',
          ',,,W......',
          'WWWW......',
          '..........',
          '..........',
          '..........',
          'WWWWWWWWWW',
        ],
        objects: [
          { id: 'door712', x: 8, y: 8, sprite: 'hoteldoor', text: 'The door back to the hall. You\'ve had enough of that hall.' },
          { id: 'window', x: 5, y: 0, sprite: 'window_moon', text: 'Outside, the moon is wearing a nightcap.' },
          // bathroom
          {
            id: 'sink', x: 0, y: 1, sprite: 'sink2',
            draw: (g, sx, sy, ctx) => { gfx.blit(g, 'sink2', sx, sy); if (!ctx.flag('tapFixed')) { const k = Math.floor(ctx.frame / 6) % 10; if (k < 6) gfx.painter(g).rect(sx + 11, sy + 3 + k, 1, 2, 2); } },
            onInteract: async (ctx) => ctx.say(ctx.flag('tapFixed') ? 'The tap is shut tight. Blissful quiet.' : ['DRIP. DRIP. DRIP. The tap won\'t stop dripping.', 'You twist it as hard as you can. It\'s stuck, and it keeps on dripping.']),
            onUse: { spanner: async (ctx) => { ctx.set('tapFixed'); ctx.sfx('click'); await ctx.say('You fit the spanner on the tap and heave... SQUEAK. The dripping stops.'); } },
          },
          { id: 'rail', x: 2, y: 1, sprite: 'towelrail', text: 'A towel rail. No towels. There\'s a note: "Towels are not allowed in dreams. They get ideas."' },
          { id: 'tub', x: 0, y: 3, w: 2, sprite: 'tub', text: 'A bathtub full of bubbles. The bubbles are humming.' },
          // bedroom
          {
            id: 'bed', x: 6, y: 1, w: 2, h: 2, sprite: 'bed2',
            onInteract: async (ctx) => {
              const n = noises(ctx);
              if (n.length) { ctx.set('triedBed'); return ctx.say('You climb into bed and close your eyes...', ...n, 'You can\'t sleep with all this noise!'); }
              ctx.set('slept'); ctx.music(null);
              await ctx.say('You climb into bed. Silence. Perfect, soft silence...', 'Your eyes close. You drift off to sleep...');
              await ctx.win(['...and you start to dream. A dream, inside a dream.', 'You\'re standing at the bottom of a staircase made of moonlight.']);
            },
          },
          {
            id: 'clock', x: 8, y: 1, sprite: (ctx) => (ctx.flag('battOut') ? 'nightstand_dead' : 'nightstand'),
            onInteract: async (ctx) => {
              if (ctx.flag('battOut')) return ctx.say('The alarm clock, silent and dark, stopped at a time it will never tell you.');
              await ctx.say(`An alarm clock. TICK. TOCK. TICK. It says ${DH.randomTime()}, which is not helpful.`, 'The ticking is SO loud.');
              if (await ctx.yes('Open the battery flap?')) { ctx.set('battOut'); ctx.sfx('click'); await ctx.say('You pop the batteries out. The clock stops. Ahh, that\'s better.'); await ctx.give('batteries'); }
            },
          },
          {
            id: 'tv', x: 9, y: 3, sprite: (ctx) => (ctx.flag('tvOn') ? 'tv_on' : 'tv_off'),
            onInteract: async (ctx) => {
              if (!ctx.flag('tvOn')) return ctx.say('A TV. It\'s off, and there are no buttons on it anywhere.');
              const i = await ctx.ask('The TV fizzes quietly.', ['CHANNEL', 'TURN OFF', 'LEAVE']);
              if (i === 1) { ctx.set('tvOn', false); ctx.sfx('switch'); return ctx.say('Blip. The TV goes dark.'); }
              if (i === 0) await channel(ctx);
            },
            onUse: {
              remote: async (ctx) => ctx.say('You press the button. Nothing. The battery compartment is empty.'),
              remoteok: async (ctx) => {
                if (!ctx.flag('tvOn')) { ctx.set('tvOn'); ctx.sfx('switch'); await ctx.say('Blip! The TV flickers on. Static.'); }
                const i = await ctx.ask('Click.', ['CHANNEL', 'TURN OFF', 'LEAVE']);
                if (i === 1) { ctx.set('tvOn', false); ctx.sfx('switch'); return ctx.say('Blip. The TV goes dark.'); }
                if (i === 0) await channel(ctx);
              },
            },
          },
          {
            id: 'guide', x: 9, y: 4, sprite: 'desk_book',
            onInteract: DH.unstable('guideReads', 'TV GUIDE', [
              ['CH 4   NEWS', 'CH 9   COOKING', 'CH 12  WEATHER', 'CH 36  SHEEP TV', '', 'Can\'t sleep? Tune in!'],
              ['CH 4   NEWS', 'CH 9   CROOKING', 'CH 12  WEATHER', 'CH 88  SHEEP TV', '', 'Can\'t sleep? Tune in!'],
              ['CH 4   NEWTS', 'CH 9   COOKING', 'CH 12  WEATHER', 'CH 38  SHEEP TV', '', 'Can\'t sleep? Tune in!'],
              ['CH 4   NEWS', 'CH 9   COOKING', 'CH 12  FEATHER', 'CH 98  SHEEP TV', '', 'Can\'t sleep? Tune in!'],
              ['CH 4   NEWS', 'CH 9   COOKING', 'CH 12  WEATHER', 'CH 34  SHEEP TV', '', 'Can\'t sleep? Tune in!'],
            ]),
          },
          {
            id: 'chair', x: 5, y: 5, sprite: (ctx) => (ctx.flag('gotRemote') ? 'armchair_empty' : 'armchair'),
            onInteract: async (ctx) => {
              if (ctx.flag('gotRemote')) return ctx.say('A squashy armchair.');
              ctx.set('gotRemote'); await ctx.say('Down the side of the armchair cushion: the TV remote!'); await ctx.give('remote');
            },
          },
          {
            id: 'safe', x: 0, y: 5, sprite: (ctx) => (ctx.flag('safeOpen') ? 'safe_open' : 'safe'),
            onInteract: async (ctx) => {
              if (ctx.flag('safeOpen')) return ctx.say('The open safe. Empty.');
              await ctx.say('A little hotel safe with a 4-digit keypad. There\'s a sticker on the door: a cartoon sheep, yawning. Under it: "Forgot your code? You know what to do. Zzz."');
              const v = await ctx.keypad({ title: 'SAFE', max: 4, submit: 'OPEN', letters: false });
              if (v == null) return;
              if (v !== SAFE) { ctx.sfx('error'); return ctx.say('BZZT. The safe stays shut.'); }
              ctx.set('safeOpen'); ctx.sfx('unlock');
              await ctx.say('Beep-beep-beep... CLUNK. The safe swings open. Inside is a big metal spanner.');
              await ctx.give('spanner');
            },
          },
          {
            id: 'phone', x: 2, y: 6, sprite: 'deskphone',
            onInteract: async (ctx) => {
              await ctx.say('A hotel phone. A card next to it says: "To call another room, just dial its number."');
              const v = await ctx.keypad({ title: 'HOTEL PHONE', max: 3, submit: 'CALL' });
              if (v == null) return;
              if (v === NEIGHBOUR) {
                if (ctx.flag('called')) return ctx.say('Ring... ring... "WHAT?! I\'m AWAKE, I\'m AWAKE!" Click.');
                ctx.set('called');
                for (let k = 0; k < 2; k++) { ctx.tone(440, 0.4, { type: 'square', vol: 0.04 }); await ctx.wait(700); }
                return ctx.say('Ring... ring... Through the wall, the snoring stops with a SNORK.', '"H-hello? Who is this? ...Was I snoring? Oh, sorry, sorry! I\'ll sleep on my other side."', 'Click. Silence from next door.');
              }
              if (v === '712') return ctx.say('Engaged. Of course it is: you\'re calling yourself.');
              ctx.sfx('beep');
              return ctx.say(`Ring... ring... ring... Nobody in room ${v} picks up.`);
            },
          },
          { id: 'snorewall', x: 2, y: 4, sprite: 'frame_land', text: (ctx) => (ctx.flag('called') ? 'A painting of mountains. From next door: blessed silence.' : ['SNNNNRRRRK... ZZZZ... SNNNRRK!', 'The guest next door is snoring like a tractor. It\'s coming straight through this wall.']) },
          DH.woolly(4, 7, (ctx) => {
            if (!ctx.flag('triedBed')) return '"Ooh, a bed. If you fall asleep in a dream, you dream even deeper. Deeper is the only way out. Mmm..."';
            const n = noises(ctx);
            if (n.length > 2) return '"Noisy room. Close your eyes and just... listen. How many noises can you count?"';
            if (n.length) return '"Nearly quiet. Listen... what\'s still making a noise?"';
            return '"Shhh. Perfect. Bedtime."';
          }),
        ],
      },
    },

    hints: [
      {
        done: (ctx) => ctx.flag('inRoom'),
        hints: ['Watch the door numbers each time you walk to the end of the hall.', 'Read the sign by the elevator. Sometimes something in the hall changes.', 'If anything is different from normal, turn round and walk back the way you came. If everything is normal, keep going. Four right in a row.'],
      },
      { done: (ctx) => ctx.flag('triedBed'), hints: ['Try going to bed.'] },
      { done: (ctx) => ctx.flag('battOut'), hints: ['Which noise could you stop yourself, right now?', 'Look at the alarm clock.'] },
      { done: (ctx) => ctx.has('remoteok') || ctx.flag('tvOn') || ctx.flag('safeOpen'), hints: ['Find the TV remote.', 'Check the armchair. Then the remote needs batteries...', 'Combine the clock\'s batteries with the remote.'] },
      {
        done: (ctx) => ctx.flag('safeOpen'),
        hints: ['The TV guide lists a channel for people who can\'t sleep. Its number keeps wobbling.', 'Read the guide again and again. One number turns up more than the others for each digit: channel 38.', 'The safe\'s sticker: count sheep! Watch Sheep TV and count each round: 3, 1, 4, 2.'],
      },
      { done: (ctx) => ctx.flag('tapFixed'), hints: ['Use the spanner on the dripping tap.'] },
      { done: (ctx) => ctx.flag('called'), hints: ['The snoring comes from the room next door. How could you wake someone up next door?', 'Ring them on the phone! Which room is next to 712? Remember the doors in the hall.', 'Dial 711.'] },
      { done: (ctx) => !ctx.flag('tvOn'), hints: ['Turn the TV off.'] },
      { done: (ctx) => ctx.flag('slept'), hints: ['Go to bed.'] },
    ],
  });

  async function channel(ctx) {
    const v = await ctx.keypad({ title: 'CHANNEL', max: 2, submit: 'GO', letters: false });
    if (v == null) return;
    if (String(+v) === CHANNEL) { ctx.set('watchedSheep'); await ctx.open(new SheepTV()); return; }
    if (TV_JOKES[+v]) return ctx.say(...TV_JOKES[+v]);
    return ctx.say(`Channel ${+v}: just static. Fzzzzzz.`);
  }
})();
