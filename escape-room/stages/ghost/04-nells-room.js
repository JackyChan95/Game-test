// THE FRIENDLY GHOST, stage 4: Nell's Room
// SPOILERS:
// - You start inside the puppet, holding the music box. Dad has poured salt
//   across Nell's doorway and in a ring round her bed. Salt doesn't stop a
//   puppet: walk in through the gap in the door, over the salt.
// - Put the music box on the bed, by Nell's pillow.
// - Nell can't see or hear a ghost, and a puppet can't talk. But her teddy has
//   a pull-string voice box, and it's sitting inside the salt ring. Float out
//   of the puppet INSIDE the ring, climb into the teddy and talk to Nell.
// - "LET'S PLAY!" or "HAPPY BIRTHDAY!" wakes her up. If the music box is by
//   her pillow, she finds it, and the story ends.
(function () {
  const GH = ER.ghost;
  const { gfx, audio } = ER;
  const D = gfx.define;

  D('bed_box', 16, 16, (p) => { p.box(0, 1, 16, 15, 1, 3); p.rect(1, 2, 14, 4, 0); p.circle(6, 5, 3, 3); p.circle(6, 5, 2, 2); p.box(10, 2, 5, 4, 1, 3); p.px(12, 4, 'G'); p.rbox(1, 7, 14, 8, 2, 3); p.dither(2, 8, 12, 6, 1); });
  D('sunrise', 16, 16, (p) => { p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 2, 3); p.box(2, 3, 12, 10, 0, 3); p.vline(8, 3, 10, 3); p.circle(8, 13, 4, 'G'); });

  D('nell', 16, 16, (p) => {
    p.circle(8, 5, 3, 3); p.circle(8, 5, 2, 1); p.hline(5, 2, 7, 3); p.circle(4, 5, 1, 3); p.circle(12, 5, 1, 3);
    p.px(7, 5, 3); p.px(9, 5, 3); p.px(8, 7, 3);
    p.rbox(4, 9, 8, 7, 0, 3); p.rect(5, 10, 6, 5, 0); p.box(6, 10, 4, 3, 1, 3);
  });

  const PHRASES = ['HAPPY BIRTHDAY!', 'LET\'S PLAY!', 'NIGHT NIGHT!', 'I LOVE YOU!', 'Say nothing'];

  async function finale(ctx, said) {
    ctx.set('awake');
    await ctx.say(`"${said}" crackles the teddy, in its scratchy little voice.`,
      said === 'HAPPY BIRTHDAY!' ? 'Nell\'s eyes pop open. "Teddy? Is it my birthday already?"' : 'Nell\'s eyes pop open. "Teddy? It\'s the middle of the night..."');
    await ctx.say('She sits up, rubbing her eyes... and stops. There\'s something by her pillow.', '"A music box? Where did this come from?"');
    await ctx.say('She turns the little paper tag over and reads it out loud, very slowly.', `"To Rose. Happy birthday! Love from ${ctx.name}."`, '"Rose? Great-great-granny Rose?" She hops out of bed. "DAD! DAAAD!"');
    // Nell hops out of bed, next to it; Dad comes in at the door.
    const n = ctx.obj('nellUp');
    const spot = [[8, 3], [8, 4], [10, 4], [9, 4], [8, 2], [10, 2]].find(([x, y]) => !(ctx.player.x === x && ctx.player.y === y) && !ctx.game.objectsAt(x, y).some((o) => o.id !== 'nellUp' && ctx.game.isSolidObj(o)));
    if (spot) { n.x = spot[0]; n.y = spot[1]; }
    ctx.set('nellUp');
    await ctx.wait(400);
    ctx.set('dadIn');
    ctx.sfx('door');
    await ctx.say('Dad stumbles in, hair all sticking up. He trips over the salt. He stares at the music box.', '"I\'ve never seen that before in my life," he says. "Where on earth...?"');
    await ctx.say('Nell winds the little key...');
    ctx.music('lullaby');
    await ctx.wait(1500);
    await ctx.say('A tune tinkles out. Soft and slow and a little bit wobbly. The tune you made up for Rose, a hundred years ago.',
      'Dad sits down on the end of the bed, very quietly. "I know this tune," he says. "Granny Rose used to hum it to me. She said her big brother made it up for her."',
      '"She said he hid her a present once, and it was never found. She looked for it her whole life."');
    await ctx.say('Nell looks round the room. Right at the cold spot by the bed. Right at you.', '"Thank you," she whispers.');
    ctx.set('dawn');
    await ctx.say('Outside, the sky goes pink. The sun comes up over the rooftops.', 'And for the first time in a hundred years, you feel warm.');
    await ctx.win([
      'The present is delivered. Your job is done.',
      'Squeak waves from the doorway. "Off you go, then. Lucky thing."',
      'You float up, and up, into the morning light... and you\'re smiling all the way.',
      'Downstairs, Dad sweeps up the salt. "I don\'t think we need this any more," he says.',
      'HAPPY BIRTHDAY, NELL. HAPPY BIRTHDAY, ROSE.',
    ]);
  }

  async function talk(ctx) {
    const i = await ctx.ask('You find the pull string in your back. What should the teddy say?', PHRASES);
    if (i < 0 || i === 4) return;
    const said = PHRASES[i];
    ctx.sfx('beep');
    if ((i === 0 || i === 1) && ctx.flag('boxOnBed')) { await finale(ctx, said); return; }
    if (i === 0 || i === 1) {
      await ctx.say(`"${said}" crackles the teddy.`, 'Nell sits up and blinks at the dark room. "Teddy? It\'s still night time..."', 'She looks around. Nothing to see. She flops back down, and in a moment she\'s asleep again.');
      return;
    }
    if (i === 2) { await ctx.say('"NIGHT NIGHT!" crackles the teddy.', '"Night night," Nell mumbles, and snuggles deeper under the duvet. Fast asleep.'); return; }
    await ctx.say('"I LOVE YOU!" crackles the teddy.', 'Nell smiles in her sleep. "Love you too, Teddy." She doesn\'t wake up.');
  }

  ER.registerStage({
    story: 'ghost',
    id: 'nell',
    title: 'Nell\'s Room',
    short: 'Nell\'s Room',
    blurb: 'Deliver a present that\'s a hundred years late.',
    music: 'haunt',
    drawPlayer: GH.drawPlayer,
    start: { room: 'landing', x: 2, y: 4, dir: 'right' },
    onStart: async (ctx) => {
      GH.enter(ctx, 'puppet', ctx.obj('v_puppet'));
      await ctx.say('The landing, outside Nell\'s room. You\'re still inside the puppet, with the music box under your wooden arm.', 'Nell\'s door is open just a crack. And there\'s a line of salt right across the doorway.');
    },
    tiles: GH.tiles({
      '.': { sprite: 'floor_wood' },
      c: { sprite: 'floor_carpet' },
      D: { sprite: 'door_ajar', text: (ctx) => (GH.isGhost(ctx) ? 'Nell\'s door, open a crack. There\'s salt all along the doorway. You can\'t cross it.' : 'Nell\'s door, open a crack. Just wide enough for something small. There\'s salt along the doorway.') },
    }),
    items: {
      out: GH.outItem,
      musicbox: {
        name: 'Music box', desc: 'Your music box, made for Rose.',
        icon: ['............','.kkkkkkkkkk.','.kwwwwwwwwk.','.kkkkkkkkkk.','.kSSSSSSSSk.','.kSSSkkSSSkk','.kSSSkkSSSk.','.kSSSSSSSSk.','.kkkkkkkkkk.','............','............','............'],
        examine: (ctx) => ctx.say(`The paper tag says: "To Rose. Happy birthday! Love from ${ctx.name}."`),
      },
    },
    rooms: {
      landing: (() => {
        const room = GH.prepare({
          map: [
            'wwwwwwwwwwwwww',
            'w....wcSSSSScw',
            'w....wcScccScw',
            'w....wcScccScw',
            'w....DcScccScw',
            'w....wcSSSSScw',
            'w....wcccccccw',
            'w....wcccccccw',
            'w....wcccccccw',
            'wwwwwwwwwwwwww',
          ],
          objects: [
            { id: 'stairs', x: 1, y: 8, sprite: 'stairs_up', text: 'The stairs down. You\'ve come too far to go back now.' },
            { id: 'landwin', x: 3, y: 0, solid: false, sprite: 'moonwin', text: 'The landing window. The moon is going down.' },
            { id: 'nwin', x: 10, y: 0, solid: false, sprite: (ctx) => (ctx.flag('dawn') ? 'sunrise' : 'moonwin'), text: 'Nell\'s window. Stars, and the moon.' },
            { id: 'night', x: 12, y: 7, sprite: 'nightlight', text: 'A night light shaped like the moon.' },
            { id: 'nellUp', x: 8, y: 3, sprite: 'nell', visible: (ctx) => !!ctx.flag('nellUp'), text: 'Nell, in her nightie, hugging the music box.' },
            { id: 'dadIn', x: 6, y: 4, sprite: 'dad_0', visible: (ctx) => !!ctx.flag('dadIn'), text: 'Dad, in his dressing gown.' },
            { id: 'toys', x: 7, y: 8, sprite: 'toybox', text: 'A toy box, overflowing. A skipping rope, some crayons, a wooden duck.' },
            { id: 'bed', x: 9, y: 2, sprite: (ctx) => (ctx.flag('awake') ? 'bed' : ctx.flag('boxOnBed') ? 'bed_box' : 'bed_nell'),
              onUse: {
                musicbox: async (ctx) => {
                  ctx.take('musicbox'); ctx.set('boxOnBed'); ctx.sfx('item');
                  await ctx.say('Very carefully, you tuck the music box on the pillow, right next to Nell\'s nose. She doesn\'t stir.', 'There. She\'ll see it the moment she wakes up.');
                },
              },
              onInteract: async (ctx) => {
                const v = GH.vessel(ctx);
                if (v === 'teddy') { await talk(ctx); return; }
                if (v === 'puppet') { await ctx.say('Nell is fast asleep. You wave your little wooden arms at her.', 'Puppets can\'t talk. You don\'t even have a mouth that opens.'); return; }
                await ctx.say('Nell is fast asleep, hugging her pillow. You lean close and whisper "Happy birthday".', 'She shivers and pulls the duvet up to her nose. "Mm... cold..." But she doesn\'t hear a thing. The living never can.');
              } },
            GH.vesselObj({ vid: 'teddy', name: 'teddy', x: 10, y: 3,
              text: 'Nell\'s teddy bear, on the floor by the bed. It has a pull string in its back, with a little voice box inside.',
              inside: 'You snuggle down inside the teddy. It\'s very soft in here. There\'s a little voice box right where your tummy would be.' }),
            GH.vesselObj({ vid: 'puppet', name: 'puppet', x: 2, y: 4, items: ['musicbox'],
              text: 'The marionette, all wood and string.',
              inside: 'You wriggle back inside the puppet. Clack clack.' }),
            GH.squeak(2, 7, (ctx) => {
              if (ctx.flag('boxOnBed')) return ['"She\'ll love it, I bet. Now all she has to do is wake up."', '"Pity we can\'t just say \'Wake up!\'. Nobody ever hears a word we say."'];
              return ['"Her Dad put salt all over up here. Thinks the house is haunted." Squeak giggles. "Well. He\'s not wrong."', '"Nobody alive can hear a ghost, you know. I\'ve tried. I shouted SQUEAK in his ear for a whole week."'];
            }),
          ],
        });
        room.objects.push({ id: 'saltdoor', x: 5, y: 4, draw: () => {}, visible: (ctx) => !ctx.flag('vessel') });
        return room;
      })(),
    },
    hints: [
      { done: (ctx) => ctx.player.x > 5 && !GH.isGhost(ctx) || ctx.flag('boxOnBed'), hints: ['There\'s salt across the doorway. Good thing you\'re not a ghost right now.', 'Walk the puppet in through the gap in the door. Salt doesn\'t stop a puppet.'] },
      { done: (ctx) => ctx.flag('boxOnBed'), hints: ['Put the present where Nell will see it when she wakes.', 'Walk the puppet over the salt ring and use the music box on the bed.'] },
      { done: (ctx) => GH.vessel(ctx) === 'teddy', hints: ['Nell can\'t see or hear a ghost, and a puppet can\'t talk. Is there anything in here that can?', 'The teddy has a voice box. But it\'s inside the salt ring, and ghosts can\'t cross salt...', 'Float out of the puppet INSIDE the salt ring. Then climb into the teddy.'] },
      { done: () => false, hints: ['Use the teddy to talk to Nell.', 'Wake her up. It\'s her birthday, after all.', 'Talk to Nell as the teddy and say HAPPY BIRTHDAY.'] },
    ],
  });
})();
