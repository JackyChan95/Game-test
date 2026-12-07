/*
 * Smaller on the Inside: the game logic.
 *
 * Pure functions over a plain JSON state, with no DOM access, so the page and the
 * tests drive exactly the same rules. The page calls act(state, action) and gets
 * back { state, msg, fx, open, close }: the new state, the text to show, effect
 * cues for sound and animation, and which close-up (if any) to open.
 *
 * The world: three copies of one workshop, nested. Hester Thimble's real workshop
 * (giant), the model of it you have been shrunk into (your room), and the model on
 * your workbench (the likeness). Whatever happens to one happens to all three.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Engine = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const SYMBOLS = ['thimble', 'needle', 'spool', 'scissors'];
  // Engraved beside IV, IX, II and VII on the clock (dial positions are 0-based).
  const CODE = [3, 8, 1, 6];
  // Which side of the model faces you, for each turntable orientation.
  const FACING = ['front', 'right', 'back', 'left'];

  const ITEMS = {
    note: { name: 'Hester’s note', desc: 'Hester’s note. Spiky handwriting, violet ink.' },
    needle: { name: 'Darning needle', desc: 'A long darning needle. Good for poking things you can’t reach with your fingers.' },
    tinyBook: { name: 'Tiny book', tiny: true, desc: 'A book smaller than a grain of rice. There’s a title on the spine, but however hard you squint, you can’t read it. If only it were a sensible size.' },
    book: { name: 'The Book of Likeness', desc: 'The tiny book, now a perfectly ordinary size.' },
    tinyFish: { name: 'Tiny fish', tiny: true, desc: 'A sardine no bigger than an eyelash, perfectly painted. It smells, faintly but definitely, of fish.' },
    thimble: { name: 'Silver thimble', desc: 'Hester’s silver thimble. It would hold exactly one drop of anything.' },
    teaThimble: { name: 'Thimble of tea', desc: 'One thimbleful of cold tea. Here, a drop. Somewhere smaller, a great deal more than a drop.' },
    thread: { name: 'Red thread', desc: 'A spool of strong red thread. Plenty of it.' },
    magnet: { name: 'Horseshoe magnet', desc: 'A red horseshoe magnet, furred with lost pins. It grabs at anything iron.' },
    fishingLine: { name: 'Magnet on a thread', desc: 'A horseshoe magnet on a long red thread. A fishing line, for very small, very iron fish.' },
    ironKey: { name: 'Iron key', desc: 'A heavy iron key on a ring. The tag says FRONT — spare.' },
    tinyKey: { name: 'Tiny iron key', tiny: true, desc: 'Your iron key, now the size of a grain of rice. Every key has a smaller key.' },
  };

  // Display names for everything you can point at (the page shows them on hover).
  const NAMES = {
    note: 'Note', teacup: 'Teacup', pincushion: 'Pincushion', model: 'The model', window: 'Window',
    clock: 'Clock', door: 'Door', doormat: 'Doormat', bell: 'Doorbell', jars: 'Paint jars',
    pegboard: 'Tool board', sampler: 'Sampler', wardrobe: 'Wardrobe', gap: 'Where the wardrobe stood',
    porthole: 'Porthole', fireplace: 'Fireplace', portrait: 'Silhouette portrait', basket: 'Sewing basket',
    cat: 'Mr. Pins', toychest: 'Toy chest', letters: 'Gold lettering', glass: 'Writing in the fog',
    padlock: 'Padlock', shopdoor: 'Shop door', lamp: 'Lamp', rug: 'Rug',
    'm.glass': 'The model’s shop window', 'm.padlock': 'Tiny padlock', 'm.book': 'Something on the roof',
    'm.plaque': 'Brass plaque', 'm.chimney': 'Chimney', 'm.shutters': 'Shutters', 'm.mailslot': 'Mail slot',
    'm.bellpull': 'Bell-pull', 'm.doormat': 'Tiny doormat', 'm.number': 'House number', 'm.lantern': 'Lantern',
    'm.door': 'Front door', 'm.porthole': 'Porthole', 'm.drainpipe': 'Drainpipe', 'm.ivy': 'Ivy',
    'm.roof': 'Roof', 'm.turntable': 'Turntable',
    'tc.fish': 'Tiny fish', 'tc.teapot': 'Tiny teapot', 'tc.chair': 'Tiny chair', 'tc.ladder': 'Tiny ladder',
    'tc.top': 'Spinning top', 'tc.watch': 'Tiny pocket watch',
    'v.clock': 'The giant clock', 'v.wall': 'Giant wallpaper', 'v.fire': 'The giant fireplace',
    'v.cat': 'The giant cat', 'v.street': 'The street', 'v.letters': 'Giant lettering',
    'v.wardrobe': 'The giant wardrobe', 'v.porthole': 'The giant porthole', 'c.face': 'Clock face',
  };

  function newState() {
    return {
      v: 1,
      orientation: 0, turns: 0,
      noteOnBench: true, needleInCushion: true,
      shutters: false, roofBook: true, doormat: [],
      fishInChest: true, cat: 'basket', thimbleInBasket: true, threadInBasket: true,
      porthole: false, wardrobeSlid: false, magnetOnFloor: true,
      dials: [0, 0, 0, 0], wardrobeOpen: false, keyInCoat: true,
      fireOut: false, grate: null, padlockOpen: false, escaped: false,
      bookRead: false, seen: {}, inv: [],
      hintLevel: {}, hintsUsed: 0, moves: 0, time: 0,
    };
  }

  const clone = (s) => JSON.parse(JSON.stringify(s));
  const has = (s, id) => s.inv.includes(id);
  function give(s, id) { if (!s.inv.includes(id)) s.inv.push(id); }
  function drop(s, id) { const i = s.inv.indexOf(id); if (i >= 0) s.inv.splice(i, 1); }
  function swap(s, from, to) { const i = s.inv.indexOf(from); if (i >= 0) s.inv[i] = to; else give(s, to); }
  const iname = (id) => (ITEMS[id] ? ITEMS[id].name.toLowerCase() : id);

  const SHRUGS = [
    'That doesn’t seem to help.',
    'Nothing happens.',
    'You try. It doesn’t work.',
    'Hester would raise an eyebrow at that.',
  ];
  function shrug(s) { return SHRUGS[s.moves % SHRUGS.length]; }

  function onSide(s, side, r) {
    if (FACING[s.orientation] === side) return true;
    r.msg = 'You can’t reach that from this side of the model.';
    return false;
  }

  // ---------------------------------------------------------------- the room

  const ROOM = {
    note(s, item, r) {
      if (item) { r.msg = shrug(s); return; }
      if (s.noteOnBench) { s.noteOnBench = false; give(s, 'note'); r.fx.push('pickup'); }
      r.msg = 'You pick up Hester’s note.';
      r.open = 'note';
    },

    teacup(s, item, r) {
      if (item === 'thimble') {
        swap(s, 'thimble', 'teaThimble');
        r.fx.push('drip');
        r.msg = 'You dip the thimble into the cold tea. One thimbleful: a single drop, really.';
      } else if (item === 'teaThimble') {
        r.msg = 'The thimble is already full. Well — thimble-full.';
      } else if (item) {
        r.msg = 'You’d rather not dunk that in Hester’s tea.';
      } else {
        r.msg = 'Hester’s teacup, still half full. Cold now, and smelling of almonds and something else. You’ve had quite enough of it.';
      }
    },

    pincushion(s, item, r) {
      if (item === 'needle') { r.msg = 'You decide to hang on to the needle.'; return; }
      if (item) { r.msg = shrug(s); return; }
      if (s.needleInCushion) {
        s.needleInCushion = false; give(s, 'needle'); r.fx.push('pickup');
        r.msg = 'A tomato pincushion, bristling with pins — and one long darning needle. You take the needle.';
      } else {
        r.msg = 'Just pins now. Hester has probably counted them.';
      }
    },

    model(s, item, r) {
      r.open = 'model';
      if (!s.seen.model) {
        s.seen.model = true;
        r.msg = 'A perfect miniature of this very room, sealed behind its own little shop window: the green walls, the wardrobe, the fire, even the workbench, with a still tinier model on it. The whole thing sits on a brass turntable.';
      } else if (item) {
        r.msg = 'Better take a closer look first.';
      }
    },

    window(s, item, r) {
      if (!s.shutters) {
        r.msg = item
          ? 'The window doesn’t open from in here.'
          : 'Your window. Outside, the shutters are closed tight; only thin blades of light slip between the slats.';
        return;
      }
      r.open = 'window';
      r.msg = windowText(s);
      if (!s.seen.reveal) {
        s.seen.reveal = true;
        r.msg += ' It’s your room, enormous. You aren’t in Hester’s workshop. You’re inside her model of it.';
      }
      if (s.orientation === 2 && !s.seen.eye) { s.seen.eye = true; r.fx.push('eye'); }
      if (s.orientation === 0) s.seen.giantClock = true;
    },

    clock(s, item, r) {
      r.open = 'clock';
      r.msg = s.seen.giantClock
        ? 'Your clock, stopped at a quarter to four. The engravings are still far too small to read from here, but you know what they are now: a thimble by IV, a needle by IX, a spool by II and scissors by VII.'
        : 'Hester’s wall clock, stopped at a quarter to four. Beside four of the numerals are tiny scratches — engravings? — far too fine to make out, however close you lean.';
    },

    door(s, item, r) {
      if (item) { r.msg = 'The door doesn’t open. It doesn’t even have a keyhole: the one on it is painted.'; return; }
      r.msg = 'A sturdy oak door with a brass knob that turns, and turns, and does nothing at all. There are no hinges. The door is carved into the wall, for show. Only the mail slot is real.';
      if (!s.seen.door) { s.seen.door = true; r.msg += ' Which is a strange thing for a door to be. Unless it was never meant to open.'; }
    },

    doormat(s, item, r) {
      if (item) { r.msg = 'You’d rather keep that.'; return; }
      if (!s.doormat.length) {
        r.msg = s.cat === 'doormat'
          ? 'Mr. Pins has the doormat now. It says WIPE YOUR PAWS, and he has.'
          : 'A doormat. It says WIPE YOUR PAWS.';
        return;
      }
      const got = s.doormat.splice(0);
      got.forEach((id) => give(s, id));
      r.fx.push('pickup');
      const lines = got.map((id) => (id === 'book'
        ? 'You pick up the book from the doormat. It is the tiny book from the roof, now a perfectly ordinary size. THE BOOK OF LIKENESS, says the cover.'
        : 'You pick up the iron key from the doormat.'));
      if (s.cat === 'doormat') lines.push('Mr. Pins, who was lying on it, allows this.');
      r.msg = lines.join(' ');
    },

    bell(s, item, r) {
      r.msg = 'A brass bell on a curly spring above the door: the kind that rings when someone tugs the bell-pull outside.';
    },

    jars(s, item, r) {
      r.msg = 'Jars of paint, each labelled in Hester’s spiky hand: Likeness Green. Cat Ginger. Thimble Silver. Lamp Black. Tea.';
    },

    pegboard(s, item, r) {
      r.msg = s.needleInCushion
        ? 'Hester’s tools hang on a board, each inside its own painted outline: scissors, tweezers, a saw for cutting matchsticks. One outline is empty: a long, thin needle. It’s probably in the pincushion. Hester is tidy, but not that tidy.'
        : 'Hester’s tools, each in its painted outline. The needle’s outline is still empty. You have it.';
    },

    sampler(s, item, r) {
      r.open = 'sampler';
      r.msg = 'A cross-stitch sampler in a little frame: WHAT IS DONE TO THE LIKENESS IS DONE TO THE THING. Underneath, in smaller stitches: H. T.';
    },

    wardrobe(s, item, r) {
      if (s.wardrobeOpen) {
        if (s.keyInCoat) {
          s.keyInCoat = false; give(s, 'ironKey'); r.fx.push('pickup');
          r.msg = 'Inside hangs Hester’s coat, smelling of varnish and peppermints. In its pocket is a heavy iron key on a ring. The tag says FRONT — spare. You take it.';
        } else {
          r.msg = 'Hester’s coat, an umbrella and a smell of varnish. Nothing else.';
        }
        return;
      }
      r.open = 'wardrobe';
      r.msg = item
        ? 'The wardrobe is locked, and it laughs at your ' + iname(item) + '.'
        : 'A mahogany wardrobe, locked with four brass dials, each marked I to XII like a clock face and stamped with a little symbol. It must weigh as much as a carriage: you couldn’t shift it with a crowbar.';
    },

    gap(s, item, r) {
      if (!s.wardrobeSlid) { r.msg = 'Just the wardrobe.'; return; }
      if (item) { r.msg = 'You’d rather keep that.'; return; }
      if (s.magnetOnFloor) {
        s.magnetOnFloor = false; give(s, 'magnet'); r.fx.push('pickup');
        r.msg = 'Where the wardrobe stood: dust, a lost button, a mouse hole (no mouse; Mr. Pins has seen to that), and a horseshoe magnet bristling with pins. You take the magnet.';
      } else {
        r.msg = 'Dust, a button and a mouse hole. No mouse.';
      }
    },

    porthole(s, item, r) {
      r.msg = s.porthole
        ? 'The porthole stands open. A draught drifts in, smelling of sawdust, varnish and enormous things.'
        : 'A little round window high in the wall, latched on the outside.';
    },

    fireplace(s, item, r) {
      if (!s.fireOut) {
        if (item === 'teaThimble') r.msg = 'A thimbleful of tea, against that blaze? It wouldn’t even hiss.';
        else if (item === 'ironKey') r.msg = 'Not while the fire’s going.';
        else if (item) r.msg = 'Into the fire? Better not.';
        else r.msg = 'A fire crackles in the grate, far too fierce to get near.';
        return;
      }
      if (item === 'ironKey') {
        drop(s, 'ironKey'); s.grate = 'ironKey'; r.fx.push('clink');
        r.msg = 'You lay the iron key on the cold, wet grate. It looks very small down there. Not small enough.';
      } else if (item === 'teaThimble') {
        r.msg = 'The fire’s already out.';
      } else if (item) {
        r.msg = 'You’d rather not leave that in the ashes.';
      } else if (s.grate === 'ironKey') {
        s.grate = null; give(s, 'ironKey'); r.fx.push('pickup');
        r.msg = 'You take the iron key back off the grate.';
      } else {
        r.msg = 'The fire is out: a bed of wet, steaming ash and a black iron grate you could reach into now.';
      }
    },

    portrait(s, item, r) {
      r.msg = 'A silhouette portrait above the mantel: sharp nose, sharper chin, hair in a bun stuck through with pins. Labelled in silver ink: H. T., by herself.';
    },

    basket(s, item, r) {
      if (s.cat === 'basket') {
        if (item === 'needle') r.msg = 'Absolutely not.';
        else if (item === 'tinyFish') r.msg = 'You offer Mr. Pins the tiny fish. He opens one eye and gives you a look of withering pity. It is smaller than one of his whiskers.';
        else if (item) r.msg = 'Mr. Pins is unmoved. Literally.';
        else r.msg = 'Mr. Pins, a large ginger cat, is asleep in Hester’s sewing basket. Something silver glints under his tail. You reach in, and he growls without opening his eyes.';
        return;
      }
      if (item) { r.msg = 'You’d rather keep that.'; return; }
      if (s.thimbleInBasket || s.threadInBasket) {
        s.thimbleInBasket = false; s.threadInBasket = false;
        give(s, 'thimble'); give(s, 'thread'); r.fx.push('pickup');
        r.msg = 'Where Mr. Pins was sleeping: a silver thimble and a spool of red thread. You take them both.';
      } else {
        r.msg = 'Buttons, a tape measure and a great deal of ginger cat hair.';
      }
    },

    cat(s, item, r) {
      if (item === 'needle') { r.msg = 'Absolutely not.'; return; }
      if (item) { r.msg = 'Mr. Pins isn’t interested. He has had a fish.'; return; }
      r.fx.push('purr');
      r.msg = 'Mr. Pins is curled up on the doormat, licking fish off his whiskers. You scratch behind his ears, and he purrs like a small engine.';
    },

    toychest(s, item, r) {
      r.open = 'toychest';
      r.msg = item ? 'You decide to keep it.' : 'Hester’s box of miniatures. Each one is perfect, and each one is smaller than a fingernail.';
    },

    letters(s, item, r) {
      r.msg = 'Gold letters, painted on the outside of the glass for passers-by: H. THIMBLE · MINIATURIST.';
    },

    glass(s, item, r) {
      if (!s.fireOut) { ROOM.letters(s, item, r); return; }
      r.msg = 'Written in the fog, from the inside, by someone’s fingertip: THE CHIMNEY WORKS BOTH WAYS — PINS.';
      r.msg += s.bookRead
        ? ' Pins. Apprentice No. 1. You look at the cat. The cat looks at the wall.'
        : ' Someone was shut in here before you. Someone called Pins.';
    },

    padlock(s, item, r) {
      if (s.padlockOpen) { r.msg = 'The padlock is gone.'; return; }
      if (item === 'ironKey') r.msg = 'You press the key to the glass, a hand’s width from the keyhole. The padlock does not care. It is on the outside.';
      else if (item === 'tinyKey') r.msg = 'That keyhole is the size of your fist. This key is the size of a grain of rice.';
      else if (item) r.msg = 'The padlock is on the other side of the glass.';
      else r.msg = 'An iron padlock as big as your head hangs from a hasp on the shop door: on the outside of the glass, where you can’t reach it.';
    },

    shopdoor(s, item, r) {
      if (!s.padlockOpen) {
        r.msg = 'The shop door rattles in its frame. Outside, an iron hasp and that padlock hold it shut.';
        return;
      }
      s.escaped = true;
      r.fx.push('door', 'chime');
      r.msg = 'The door swings open. Cool air, smelling of varnish and night. Beyond it lies a giant’s workbench, and beyond that, everything.';
    },

    lamp(s, item, r) {
      r.msg = 'A brass lamp hangs from the ceiling. Its light is warm and very slightly too yellow, like old varnish.';
    },

    rug(s, item, r) {
      r.msg = 'A rug patterned with tiny thimbles. You woke up on it. There is still a you-shaped dent.';
    },
  };

  function windowText(s) {
    switch (s.orientation) {
      case 0:
        return 'Through your window: a wall like a cliff, papered in green stripes, and a clock as big as a cartwheel. Your clock, a dozen times over, its tiny scratches now as clear as carvings.';
      case 1: {
        const fire = s.fireOut ? 'drowned and steaming' : 'roaring';
        const cat = s.cat === 'basket'
          ? 'Beside it, in a sewing basket like a haystack, sleeps a ginger cat the size of a horse.'
          : 'Beside it stands an empty sewing basket like a haystack.';
        return 'Through your window: a fireplace as tall as a cathedral door, ' + fire + '. ' + cat;
      }
      case 2:
        return s.seen.eye
          ? 'Through your window: Hester’s real shop window, its gold letters backwards from in here, and a lamplit street beyond. Nobody out there now.'
          : 'Through your window: Hester’s real shop window, gold letters backwards, a lamplit street beyond. An eye, vast even by giant standards, presses to the glass, blinks once, and is gone.';
      default: {
        let w = 'Through your window: a wardrobe as tall as a church tower';
        if (s.wardrobeSlid) w += ', shoved along the wall';
        if (s.wardrobeOpen) w += ', its door standing open';
        return w + '. Whatever happens to yours happens to it.';
      }
    }
  }

  // --------------------------------------------- the model (the likeness)

  const MODEL = {
    'm.glass'(s, item, r) {
      if (!onSide(s, 'front', r)) return;
      r.msg = item
        ? 'The glass is in the way.'
        : 'Through the tiny shop window: the tiny workshop. The wardrobe, the fire, the workbench, and on it a still tinier model. You wave. Nothing waves back. Probably.';
    },

    'm.padlock'(s, item, r) {
      if (!onSide(s, 'front', r)) return;
      if (s.padlockOpen) { r.msg = 'The tiny padlock hangs open.'; return; }
      if (item === 'tinyKey') {
        drop(s, 'tinyKey'); s.padlockOpen = true;
        r.fx.push('unlock', 'clang');
        r.msg = 'The tiny key slides into the tiny padlock and turns with a click you feel more than hear. Outside your own shop window, the great iron padlock drops off its hasp with a CLANG.';
      } else if (item === 'ironKey') {
        r.msg = 'Your iron key is roughly the size of this whole shop door. You’d need a much, much smaller key.';
      } else if (item) {
        r.msg = 'That won’t fit a keyhole the size of a pinprick.';
      } else {
        r.msg = 'A padlock the size of a lentil hangs on the tiny shop door, exactly like the one outside your own. Its keyhole would take a key the size of a grain of rice.';
      }
    },

    'm.book'(s, item, r) {
      if (!s.roofBook) { r.msg = 'Just the roof.'; return; }
      if (item) { r.msg = 'You’d rather just pick it up.'; return; }
      s.roofBook = false; give(s, 'tinyBook'); r.fx.push('pickup', 'creak');
      r.msg = 'A book smaller than a grain of rice, lying on the roof. You pick it up. Overhead, your own ceiling creaks, as if something heavy has just been lifted off the roof.';
    },

    'm.roof'(s, item, r) {
      r.msg = 'Slate roof tiles, each cut from a fingernail-sized flake of real slate. The roof is glued down tight.';
    },

    'm.plaque'(s, item, r) {
      if (!onSide(s, 'front', r)) return;
      r.msg = 'A brass plaque on the plinth: THE THIMBLE WORKSHOP · 1:12. Engraved beneath it, much smaller: Every box has a bigger box.';
    },

    'm.turntable'(s, item, r) {
      r.msg = 'A brass turntable. Use the arrows to turn the model.';
    },

    'm.chimney'(s, item, r) {
      if (item === 'teaThimble') {
        if (s.fireOut) { r.msg = 'The fire’s already out. Once was plenty.'; return; }
        swap(s, 'teaThimble', 'thimble');
        s.fireOut = true;
        r.fx.push('pour', 'flood', 'fog');
        r.msg = 'You tip the thimble of tea down the tiny chimney. A heartbeat later, cold tea thunders down your own chimney and the fire dies in one enormous HISSSS. Steam rolls across the room and fogs the shop window. Letters appear in the fog.';
      } else if (item === 'fishingLine') {
        if (!s.fireOut) { r.msg = 'Not with the fire lit. The thread would go up like a fuse.'; return; }
        if (s.grate === 'ironKey') {
          s.grate = null; give(s, 'tinyKey'); r.fx.push('reel', 'chime');
          r.msg = 'You lower the magnet down the tiny chimney, feel a faint tick, and reel it in. Dangling from the magnet is an iron key the size of a grain of rice. Behind you, the grate in your fireplace is empty.';
        } else {
          r.fx.push('reel');
          r.msg = 'You lower the magnet down the tiny chimney until it clinks against the grate. Nothing iron down there. Not yet.';
        }
      } else if (item === 'magnet') {
        r.msg = 'You’d need to lower it on something.';
      } else if (item === 'thread') {
        r.msg = 'You dangle the thread down the chimney. Nothing bites.';
      } else if (item === 'needle') {
        r.msg = 'You poke the needle down the chimney. Somewhere behind you, a soot-black needle tip prods your fireplace. That’s all.';
      } else if (item && ITEMS[item] && ITEMS[item].tiny) {
        r.msg = s.fireOut ? 'Down the chimney? You’d only have to fish it out again.' : 'Down a lit chimney? It would burn.';
      } else if (item) {
        r.msg = 'That won’t go down a chimney this size.';
      } else {
        r.msg = s.fireOut
          ? 'A brick chimney, open at the top. Cold now, and smelling of wet ash and tea.'
          : 'A brick chimney, open at the top. A thread of smoke rises out of it: your fire’s smoke, in miniature.';
      }
    },

    'm.shutters'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      if (s.shutters) {
        r.msg = 'The tiny window, its shutters folded back.';
        return;
      }
      if (item) { r.msg = 'A fingertip will do.'; return; }
      s.shutters = true; r.fx.push('creak', 'light');
      r.msg = 'You unhook the tiny shutters and fold them back. Behind you, light spills across the floor: your own shutters have swung open, all by themselves. What is done to the likeness…';
    },

    'm.mailslot'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      if (item === 'tinyBook') {
        drop(s, 'tinyBook'); s.doormat.push('book'); r.fx.push('post', 'thud');
        r.msg = 'You post the tiny book through the slot. Behind you, something lands on your doormat with a soft whump.';
      } else if (item === 'tinyFish') {
        drop(s, 'tinyFish'); s.cat = 'doormat'; r.fx.push('post', 'splat', 'catleap');
        r.msg = 'You post the tiny fish through the slot. Behind you, something slaps wetly onto the doormat, and Mr. Pins is out of the basket before it stops sliding. Crunch. Crunch. Purr.';
      } else if (item === 'tinyKey') {
        drop(s, 'tinyKey'); s.doormat.push('ironKey'); r.fx.push('post', 'clink');
        r.msg = 'You post the tiny key through the slot. Behind you, something clanks onto the doormat.';
      } else if (item === 'needle') {
        r.msg = 'You poke the needle through the slot. Behind you, a needle as long as an oar pokes through your mail slot, waggles, and withdraws. Unsettling.';
      } else if (item === 'teaThimble') {
        r.msg = 'You’d only make a very large puddle on your doormat. Better to pour it on something that needs putting out.';
      } else if (item) {
        r.msg = 'That won’t fit through the slot. It’s quite big enough already.';
      } else {
        r.msg = 'A brass mail slot, thinner than a fingernail clipping. Whatever goes in here comes out on a doormat somewhere.';
      }
    },

    'm.bellpull'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      r.fx.push('bell');
      r.msg = s.cat === 'basket'
        ? 'You give the tiny bell-pull a tug. Ding-a-ling! Above your door, your own bell jangles. Mr. Pins opens one eye, decides it isn’t his problem, and goes back to sleep.'
        : 'Ding-a-ling! Mr. Pins, on the doormat right under the bell, flattens his ears and glares at you.';
    },

    'm.doormat'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      r.msg = 'A tiny doormat: WIPE YOUR PAWS. You lift a corner, and there’s a tiny spare key underneath! … No. It’s painted on. Hester has a sense of humour.';
    },

    'm.number'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      r.msg = 'A brass number 1. Beneath it, tinier: of many.';
    },

    'm.lantern'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      r.msg = 'A tiny lantern with a real flame, burning on a candle no bigger than a seed.';
    },

    'm.door'(s, item, r) {
      if (!onSide(s, 'back', r)) return;
      r.msg = 'The model’s front door. Like yours, it is carved, for show. Only the mail slot is real.';
    },

    'm.porthole'(s, item, r) {
      if (!onSide(s, 'left', r)) return;
      if (!s.porthole) {
        if (item && item !== 'needle') { r.msg = 'The porthole is latched.'; return; }
        s.porthole = true; r.fx.push('creak');
        r.msg = 'You lift the porthole’s eyelash of a latch, and it swings open. Behind you, your own porthole squeaks open too.';
        if (item === 'needle') r.msg += ' Now you can see what’s inside.';
        return;
      }
      if (item === 'needle') {
        if (s.wardrobeSlid) { r.msg = 'The tiny wardrobe won’t go any further.'; return; }
        s.wardrobeSlid = true; r.fx.push('scrape');
        r.msg = 'You slide the needle through the porthole until it meets the tiny wardrobe, and push. Behind you, with a groan like a ship in a storm, your own wardrobe grinds along the wall.';
      } else if (item) {
        r.msg = 'You can’t do much with that through a porthole.';
      } else {
        r.msg = s.wardrobeSlid
          ? 'Through the open porthole you can see the tiny wardrobe, shoved along the wall.'
          : 'The porthole stands open. Through it you can see the side of the tiny wardrobe, close enough to touch — with something long and thin.';
      }
    },

    'm.drainpipe'(s, item, r) {
      if (!onSide(s, 'left', r)) return;
      r.msg = 'A drainpipe made from a drinking straw, painted to look like lead.';
    },

    'm.ivy'(s, item, r) {
      if (!onSide(s, 'left', r)) return;
      r.msg = 'Ivy made of paper leaves, each one cut out by hand. There are thousands of them.';
    },
  };

  // ------------------------------------------------- inside the close-ups

  const CLOSE = {
    'tc.fish'(s, item, r) {
      if (!s.fishInChest) { r.msg = 'An empty tiny plate.'; return; }
      s.fishInChest = false; give(s, 'tinyFish'); r.fx.push('pickup');
      r.msg = 'A sardine no bigger than an eyelash, on a plate the size of a lentil. It even smells of fish. You take it.';
    },
    'tc.teapot'(s, item, r) { r.msg = 'A teapot the size of a pea. It’s warm. You decide not to think about that.'; },
    'tc.chair'(s, item, r) { r.msg = 'A chair you could balance on a fingertip, its cushion embroidered with stitches too small to see.'; },
    'tc.ladder'(s, item, r) { r.msg = 'A tiny ladder. You’d have to be much smaller to climb it. You are working on it.'; },
    'tc.top'(s, item, r) { r.msg = 'A spinning top. You give it a flick. It spins for a very long time.'; },
    'tc.watch'(s, item, r) { r.msg = 'A pocket watch for a mouse. It, too, stopped at a quarter to four.'; },
    'c.face'(s, item, r) {
      r.msg = s.seen.giantClock
        ? 'Too small to read in here. But through the window, on the giant clock: thimble IV, needle IX, spool II, scissors VII.'
        : 'You lean right in. The scratches stay scratches. They’d need to be a dozen times bigger.';
    },
    'v.clock'(s, item, r) {
      s.seen.giantClock = true;
      r.msg = 'Hester’s real clock. Beside IV, an engraved thimble. Beside IX, a needle. Beside II, a spool of thread. Beside VII, a pair of scissors.';
    },
    'v.wall'(s, item, r) { r.msg = 'The same green stripes as your wallpaper. Each stripe is wider than you are tall.'; },
    'v.fire'(s, item, r) {
      r.msg = s.fireOut
        ? 'Hester’s real fireplace, drowned in tea and steaming. Yours did that.'
        : 'Hester’s real fireplace, roaring. When your fire flares, so does this one.';
    },
    'v.cat'(s, item, r) {
      r.msg = s.cat === 'basket'
        ? 'A ginger cat the size of a horse: same stripes as Mr. Pins, same torn ear. When Mr. Pins twitches in his sleep, so does it.'
        : 'An empty basket, big as a haystack.';
    },
    'v.street'(s, item, r) { r.msg = 'A cobbled street, lamplit, impossibly far below. Out there somewhere is a world where you are the right size.'; },
    'v.letters'(s, item, r) { r.msg = 'H. THIMBLE · MINIATURIST, backwards from in here, each letter taller than a house.'; },
    'v.wardrobe'(s, item, r) {
      r.msg = s.wardrobeSlid ? 'The giant wardrobe has been shoved along the wall. By you, in a way.' : 'Hester’s real wardrobe, tall as a church tower.';
    },
    'v.porthole'(s, item, r) { r.msg = s.porthole ? 'The giant porthole stands open.' : 'A round window the size of a cartwheel.'; },
  };

  // ------------------------------------------------------------- actions

  function rotate(s, dir, r) {
    s.orientation = (s.orientation + (dir < 0 ? 3 : 1)) % 4;
    s.turns += 1;
    r.fx.push('rumble');
    if (s.turns === 1) {
      r.msg = 'You turn the model on its turntable, and the whole room turns with it. The floor lurches, the fire leans, a jar rattles on its shelf. Then everything is still.';
    } else if (s.shutters) {
      r.msg = 'The model turns, and so does the room. Through your window, the giant room wheels past.';
    } else {
      r.msg = 'The model turns. The room turns with it. You are almost getting used to that.';
    }
  }

  function turnDial(s, i, delta, r) {
    if (s.wardrobeOpen) { r.msg = 'The wardrobe is already open.'; return; }
    s.dials[i] = (s.dials[i] + (delta < 0 ? 11 : 1)) % 12;
    r.fx.push('tick');
    if (s.dials.every((d, j) => d === CODE[j])) {
      s.wardrobeOpen = true;
      r.fx.push('unlock', 'creak', 'chime');
      r.close = true;
      r.msg = 'Click. Click. Click. CLACK. The wardrobe door swings open.';
    }
  }

  function combine(s, a, b, r) {
    const pair = [a, b].sort().join('+');
    if (pair === 'magnet+thread') {
      drop(s, 'magnet'); drop(s, 'thread'); give(s, 'fishingLine'); r.fx.push('pickup');
      r.msg = 'You tie the red thread around the magnet. A fishing line, for very small fish.';
    } else if (pair === 'teaThimble+thimble' || a === b) {
      r.msg = 'Those are the same thing.';
    } else if (pair === 'needle+thread') {
      r.msg = 'You thread the needle, admire it, and unthread it again. It doesn’t help.';
    } else if (pair === 'magnet+needle') {
      r.msg = 'The needle leaps to the magnet. You pull it free again. Magnets are fun, but that doesn’t help.';
    } else if (pair === 'ironKey+magnet' || pair === 'magnet+tinyKey') {
      r.msg = 'The key clings to the magnet. You pull it off again.';
    } else {
      r.msg = 'Those don’t go together.';
    }
  }

  function inspect(s, id, r) {
    if (!has(s, id)) return;
    if (id === 'note') { r.open = 'note'; r.msg = 'Hester’s note.'; return; }
    if (id === 'book') {
      r.open = 'book';
      if (!s.bookRead) { s.bookRead = true; r.fx.push('page'); }
      r.msg = 'The Book of Likeness, by H. Thimble.';
      return;
    }
    r.msg = ITEMS[id].desc;
  }

  // ---------------------------------------------------------------- hints

  const GOALS = [
    { id: 'note', done: (s) => !s.noteOnBench,
      hints: ['There is a note on the workbench, beside the model. Start there.'] },
    { id: 'shutters', done: (s) => s.shutters,
      hints: [
        'The model on the workbench is a perfect copy of this room. Take a closer look at it.',
        'Turn the model on its turntable. Its window is shuttered on the outside, just like yours.',
        'Turn the model until its back faces you, then unhook the tiny shutters. What is done to the likeness is done to the thing.',
      ] },
    { id: 'book', done: (s) => s.bookRead || s.doormat.includes('book') || has(s, 'book'),
      hints: [
        'Something small is lying on the model’s roof.',
        'The tiny book is far too small to read. Hester’s laws say that what is given to the likeness is given to the thing.',
        'Post the tiny book through the mail slot on the back of the model. Then look at your own doormat.',
      ] },
    { id: 'read', done: (s) => s.bookRead, avail: (s) => has(s, 'book') || s.doormat.includes('book'),
      hints: ['Pick up the book from your doormat and read it: click it in your inventory, then click it again.'] },
    { id: 'cat', done: (s) => s.cat !== 'basket',
      hints: [
        'Mr. Pins is asleep on something you need. Hester’s book says what he likes.',
        'He prefers fish. There’s a fish in Hester’s toy chest, but a fish that small won’t interest a cat that size.',
        'Post the tiny fish from the toy chest through the model’s mail slot. It will land on your doormat at full size.',
      ] },
    { id: 'basket', done: (s) => !s.thimbleInBasket && !s.threadInBasket, avail: (s) => s.cat !== 'basket',
      hints: ['Mr. Pins has left the sewing basket. See what he was sleeping on.'] },
    { id: 'slide', done: (s) => s.wardrobeSlid,
      hints: [
        'The wardrobe is far too heavy for you. It isn’t too heavy for a giant.',
        'The model has a little round window on its left side, right beside its tiny wardrobe.',
        'Turn the model so its left side faces you, open the porthole, then push the tiny wardrobe through it with the needle from the pincushion.',
      ] },
    { id: 'magnet', done: (s) => !s.magnetOnFloor, avail: (s) => s.wardrobeSlid,
      hints: ['Look where the wardrobe used to stand.'] },
    { id: 'code', done: (s) => s.wardrobeOpen, avail: (s) => s.shutters,
      hints: [
        'The wardrobe’s dials are marked like a clock face, and each one has a symbol.',
        'Your wall clock has tiny engravings by four of its numerals, too small to read in here. Somewhere there is a much bigger copy of that clock.',
        'Turn the model so its front faces you, then look out of your window: the giant clock shows a thimble by IV, a needle by IX, a spool by II and scissors by VII. Set the dials to match.',
      ] },
    { id: 'key', done: (s) => !s.keyInCoat, avail: (s) => s.wardrobeOpen,
      hints: ['The wardrobe is open. Look inside.'] },
    { id: 'fire', done: (s) => s.fireOut, avail: (s) => !s.thimbleInBasket,
      hints: [
        'The fire is in the way. A cup of tea won’t put it out… at this size.',
        'A drop in the likeness is a deluge in the thing. Something from the sewing basket holds exactly one drop.',
        'Fill the thimble from the teacup, then pour it down the model’s chimney.',
      ] },
    { id: 'line', done: (s) => has(s, 'fishingLine') || has(s, 'tinyKey') || s.padlockOpen,
      avail: (s) => s.fireOut && !s.magnetOnFloor && !s.threadInBasket,
      hints: [
        'THE CHIMNEY WORKS BOTH WAYS. What could you lower down a chimney to bring something iron back up?',
        'Tie the thread to the magnet: click one in your inventory, then click the other.',
      ] },
    { id: 'shrink', done: (s) => has(s, 'tinyKey') || s.padlockOpen,
      avail: (s) => s.fireOut && !s.keyInCoat,
      hints: [
        'The padlock is outside your glass, out of reach. The model’s padlock is outside its glass, within reach. But your key is far too big for it.',
        'Every key has a smaller key. Put the iron key somewhere in this room that you can reach from the outside of the model.',
        'Lay the iron key on your cold fireplace grate, then fish it out of the model’s chimney with the magnet on the thread.',
      ] },
    { id: 'padlock', done: (s) => s.padlockOpen, avail: (s) => has(s, 'tinyKey'),
      hints: ['Use the tiny key on the tiny padlock on the model’s shop door, on its front.'] },
    { id: 'escape', done: (s) => s.escaped, avail: (s) => s.padlockOpen,
      hints: ['The padlock has fallen. Open the shop door.'] },
  ];

  function currentGoal(s) {
    return GOALS.find((g) => !g.done(s) && (!g.avail || g.avail(s))) || null;
  }

  function hint(s, r) {
    const g = currentGoal(s);
    if (!g) {
      r.msg = 'You’re doing fine. Look around: there is something you haven’t tried yet.';
      return;
    }
    const lvl = s.hintLevel[g.id] || 0;
    r.msg = g.hints[Math.min(lvl, g.hints.length - 1)];
    if (lvl < g.hints.length) s.hintsUsed += 1;
    s.hintLevel[g.id] = Math.min(lvl + 1, g.hints.length);
    r.hint = true;
  }

  // ------------------------------------------------------------ dispatch

  function act(s0, a) {
    const s = clone(s0);
    const r = { state: s, msg: '', fx: [], open: null, close: false, hint: false };
    if (s.escaped && a.type !== 'hint') { r.msg = 'You are already out.'; return r; }
    const item = a.item && has(s, a.item) ? a.item : null;
    switch (a.type) {
      case 'click': {
        const h = ROOM[a.target] || MODEL[a.target] || CLOSE[a.target];
        if (h) h(s, item, r);
        else r.msg = 'Nothing there.';
        break;
      }
      case 'rotate': rotate(s, a.dir, r); break;
      case 'dial': turnDial(s, a.index | 0, a.delta, r); break;
      case 'combine':
        if (has(s, a.a) && has(s, a.b)) combine(s, a.a, a.b, r);
        break;
      case 'inspect': inspect(s, a.item, r); break;
      case 'hint': hint(s, r); break;
      default: r.msg = '';
    }
    if (a.type !== 'hint' && a.type !== 'inspect') s.moves += 1;
    return r;
  }

  return {
    ROMAN, SYMBOLS, CODE, FACING, ITEMS, NAMES, GOALS,
    newState, act, currentGoal, clone,
    windowText,
  };
}));
