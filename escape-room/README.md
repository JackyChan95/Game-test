# Locked In: an escape room adventure

A top-down escape room game in the style of an old handheld RPG, with a stage
engine for adding more rooms. Plain HTML, canvas and JavaScript, so there's no
build step and no dependencies.

## Play

Open `index.html` in a browser. It works straight from the file system, or you
can serve the folder:

```bash
cd escape-room && python3 -m http.server 8000   # then open http://localhost:8000
```

**Tap or click** the screen to play: tap a floor tile to walk there, tap a
thing to walk up to it and inspect it, and tap buttons and choices in menus.
To push something, tap it: arrows appear on the sides it can slide toward.
Tap an arrow and you walk round behind it and push it one tile. Tap the
thing again to inspect it instead. The **Menu** button under
the screen opens the menu, or goes back when a menu is already open.

Items you find appear as cards in your **bag**, under the screen. Tap a card to
hold that item (it floats over your head), then tap what you want to use it
on. Tap the held card again to look at it or combine it with something.

| Keyboard | Does |
|---|---|
| Arrows / WASD | Walk. Walk into crates to push them. |
| 1-9 / Q | Hold an item from the bag (Q cycles); press its number again to look at or combine it. A uses it on what you're facing. |
| Z / Space / J | Talk, inspect, use the held item, confirm |
| X / K / Backspace / Esc | Back, or put the held item away. Hold it while walking to run. |
| Enter / M / Tab | Menu: your player card, HINT, OPTIONS, restart, quit |

Each time you press play, the game asks for your options (colors start on GREEN; one color is locked as ????? until you reach the greenhouse) and then your name (starts blank). Progress and your other options are saved in the browser.

## The stories

Pick a story from the menu, then a room. Rooms unlock in order within a
story; every story is open from the start. Each room's puzzles come from what
that room is about, and the room teaches you anything you need to know.

**Wren Manor.** You're spending the night at Great-Aunt Wren's for her
birthday. She's an inventor, astronomer, musician and gardener, and her present
to herself is watching you escape her house to find her in her workshop.

1. **The Star Room.** Pointer stars, a glow-in-the-dark sky and the phases of the moon.
2. **The Music Room.** A floor piano, a music box, reading notes on a staff, and a voice lock.
3. **The Greenhouse.** What bees can see, which plants want sun or shade, and a very shy sunflower.

**Gull Rock Light.** Your first night as a lighthouse keeper's apprentice.
Keeper Ada has rowed out into a storm, and it's up to you to light the lamp.

1. **The Boathouse.** A buried key, a tide that hides the anchor, a compass that
   lies, and a frying pan that has to do a shovel's job.
2. **The Lamp Room.** Wet matches, a setting sun, a missing mirror (you), and a
   broken lens replaced by a glass float full of rainwater.
3. **The Radio Room.** A lantern blinking PASSWORD, a secret word that only
   steam can show, and one fuse for two machines.

**The Midnight Museum.** You dozed off on a school trip and woke up after
closing time. Find your way out through the galleries.

1. **The Greek Hall.** A key at the bottom of a narrow jar (remember the crow
   and the jug?), and a stretched floor mosaic you have to look at from the end.
2. **The Portrait Gallery.** Painted eyes that follow you round the room, except
   one pair. Mirror writing hidden under a bust says to do what Leonardo did:
   draw half a face and let a mirror finish it. The easel's sketch is the left
   half of every letter, and only the mirror shows the door's word.
3. **The Dinosaur Hall.** The guard's noise-blocking headphones stop high
   sounds but let deep rumbles through. The pan pipes show that longer tubes
   sound lower. So route the air through the Parasaurolophus crest the long way
   round, and HONK.

**Tick-Tock Shop.** You're minding Grandpa Otto's clock shop when its time lock
shuts you in and every clock stops.

1. **The Front Shop.** Tune a pendulum to a metronome, and read a clock you can
   only see in a mirror.
2. **The Workshop.** Tiny engraving, a watchmaker's loupe, and a gear board where
   the short way turns the bell backwards and three gears jam.
3. **The Clock Tower.** Pigeon-proof bells: time exactly 9 minutes with only a
   4-minute and a 7-minute sand timer.

**Glitch Quest.** You blew on a dusty game cartridge and got sucked inside an
unfinished video game. Real-life logic won't help here: every puzzle uses the
rules of video games.

1. **The Save Point.** A floor full of invisible trapdoors (tap-to-walk knows
   where they are), a vault that traps you, and a save crystal. Loading resets
   the world, but never your bag.
2. **The Checkpoint Caves.** A phantom made of the background music, a key in
   a cell you can only get into by falling down a pit, and a level so wide its
   edges join up.
3. **The Final Boss.** A reflection that copies your steps the wrong way round,
   and a dragon with 996 HP and a counter with only three digits.

**The Dream Hotel.** You keep dreaming of the same hotel. Dreams have rules of
their own: text never reads the same way twice, switches do nothing, and the
only way out is further in. This story is bigger, with several puzzles per room.

1. **The Lobby.** Prove you're dreaming, read a guestbook that keeps changing
   its mind, move a sleeping cat, search a pitch-dark luggage room, and get the
   elevator to a floor it doesn't have a button for.
2. **The Seventh Floor.** A hallway that loops until you notice what's wrong
   with it, then a hotel room too noisy to fall asleep in: a ticking clock, a
   dripping tap, a snoring neighbour and a TV channel full of sheep.
3. **The Deepest Dream.** Stairs that only go up (forever), a rooftop where a
   wishing star makes whatever you can name, a rain cloud, a flock of sheep to
   herd home, and a clock that needs winding.

**Between the Pages.** You opened Grandma's old storybook and fell right in.
Everything is paper and ink, and the puzzles use the rules of books: what's
written is true, small print matters, and paper can be cut, folded and drawn
on. Dot, a runaway full stop, keeps you company.

1. **Once Upon a Time.** A door that says it's locked (read the footnote),
   and a pencil eraser that changes the world, one letter at a time. Only
   real words that make sense will stick, and the right word is always the
   tool for the job: a troll, a monkey, a horse and a fire.
2. **The Paper Woods.** Fold a notice into a boat, cut through the page to
   the one underneath, flick through a notepad to see what it draws, and
   finish a door that was only ever sketched.
3. **The Last Page.** A dragon in a kingdom that has no dragons, a
   bookworm that has eaten THE END and a page number, words cut out of signs,
   and a never-ending last sentence that needs somewhere to stop before the
   book can finally END.

**The Friendly Ghost.** You're a ghost. A hundred years ago you hid a
birthday present for your little sister Rose, and never got to give it to
her. Now her great-great-granddaughter Nell lives in the house, and it's her
birthday. The puzzles use ghost rules: walls are no bother but floors are,
salt and running water stop you, the living can't see or hear you (animals
can), you're very cold, and you can climb inside anything hollow and work it
like a puppet. Squeak, a ghost mouse, has advice.

1. **The Attic.** Float out of a room with no door, climb into a suit of
   armour, and get past the ring of salt round the loft hatch.
2. **The Kitchen.** Give Dad a chill, get the cat to do what your hands
   can't, and send a clockwork mouse where nobody else fits.
3. **The Cellar.** Freeze a stream you can't cross, find a message you left
   yourself a century ago, and open your old trunk with borrowed fingers.
4. **Nell's Room.** Deliver a present that's a hundred years late, to a girl
   who can't see or hear you.

**Press Rewind.** Christmas Eve, at a ski lodge on top of a mountain, and
you've missed the last cable car down. All you have is a 10p remote from a
car-boot sale, and it works on REAL things. REWIND takes a thing back to how
it was before. FAST-FORWARD takes it on to what happens to it next, if it's
left alone. Every thing has its own tape, like a video, and moving or changing
it records over the rest. The remote never works on people or animals, or on
walls and floors.

1. **The Lodge.** A door code that went up in smoke, a dog who won't move
   until dinnertime, and a bucket that only fills if you leave it in the
   right place.
2. **The Courtyard.** An avalanche swept the footbridge away. Grow a new
   one from a pine cone, work out what the kindling used to be, and get past
   a row of icicles.
3. **The Station.** Pitch dark and locked up for Christmas. Relight a candle
   somebody blew out, un-punch a used ticket, and fish a key back up out of
   a pit.
4. **The Platform.** The cold kills the remote, the last cable car is
   buried in snow, and nobody can run it until the morning. Where was the
   car before it was brought back up?

Each room hides a few tricks that aren't "find a code, type it in elsewhere".
Spoilers are in each stage file's header comment if you're stuck, and the
in-game HINT menu gets more specific each time you ask.

## Adding a story or a stage

Each story is a folder in `stages/`. Its `story.js` calls
`ER.registerStory({ id, title, blurb })` (and can define sprites the story's
rooms share). Each room is one more file that calls `ER.registerStage({...})`
with `story:` set to the story's id. Add `<script>` tags for them in
`index.html`, after the other stages and before `js/main.js`. Stories appear
in the menu in script order, rooms in each story's list in script order, and
each room unlocks when you finish the one before it. The story menu shows
five rows at a time and scrolls.

### A minimal stage

```js
(function () {
  const { gfx } = window.ER;

  // Optional: your own sprites. Shades go from 0 (lightest) to 3 (darkest).
  gfx.define('safe', 16, 16, (p) => { p.box(1, 2, 14, 13, 1, 3); p.circle(8, 8, 3, 3); });

  ER.registerStage({
    story: 'mystory',             // the story this room belongs to
    id: 'vault',                  // unique, used for save data
    title: 'The Vault',
    short: 'Vault',               // shown on the player card
    blurb: 'Shown on the room list.',
    music: 'room',                // a track in ER.audio.tracks, or null for silence
    start: { room: 'main', x: 4, y: 6, dir: 'up' },
    intro: ['Shown when the stage starts.'],   // or onStart: async (ctx) => {...}

    items: {
      // icon: optional 12x12 full-colour pixel art for the bag (colour letters in js/bag.js).
      key: { name: 'Brass key', desc: 'Shown in the bag.', examine: 'Shown on EXAMINE.' },
    },
    combine: {
      // 'a+b' (either order): a recipe, or an async function for full control.
      'stick+string': { text: 'You tie them together.', result: 'rod' },
    },

    rooms: {
      main: {
        // '#' wall, '.' wood, ',' tile, ':' checks, '~' carpet, '"' grass, 'X' void.
        map: [
          '##########',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
          '..........',
        ],
        objects: [
          { id: 'door', x: 1, y: 0, sprite: 'door', text: 'Locked tight.',
            onUse: { key: async (ctx) => { ctx.sfx('unlock'); await ctx.win('You escaped!'); } } },
          { id: 'safe', x: 6, y: 2, sprite: 'safe',
            onInteract: async (ctx) => {
              const v = await ctx.dial({ title: 'SAFE', wheels: [0, 1, 2].map(() => '0123456789'.split('')) });
              if (v === '042') await ctx.give('key');
            } },
        ],
      },
    },

    // The first goal that isn't done supplies the hint. Each request shows the next tier.
    hints: [
      { done: (ctx) => ctx.has('key'), hints: ['A gentle nudge.', 'A bigger nudge.', 'The answer.'] },
    ],
  });
})();
```

### Objects

Every field is optional except `x` and `y`.

| Field | Meaning |
|---|---|
| `id` | Lets scripts find it with `ctx.obj(id)` |
| `x`, `y`, `w`, `h` | Position and footprint in tiles |
| `sprite` | A sprite name, or `(ctx, obj) => name` to change with state |
| `frames`, `frameTime` | Animation frames, and frames per image (default 30) |
| `draw(g, sx, sy, ctx, obj)` | Draw it yourself instead of using a sprite |
| `text` | What A shows. A string, an array of pages, or a function returning one |
| `onInteract(ctx, obj)` | Async script run on A |
| `onUse` | `{ itemId: fn, '*': fn }`, run when an item from the bag is used facing it |
| `onEnter(ctx, obj)` | Run when the player steps onto it. Needs `walkable: true` |
| `onBump(ctx, obj)` | Run when the player walks into it |
| `solid: false` | Can be walked over (rugs, plates) |
| `walkable: true` | Walkable even on a solid tile, for secret passages and warps |
| `pushable: true` | Slides one tile when walked into. `onPushed(ctx, obj)` runs after |
| `counter: true` | A is passed through it to the object behind (shop counters) |
| `layer` | `'floor'` drawn under everything, `'normal'` (default) y-sorted with the player, `'top'` over everything |
| `glow: true` | Only drawn when the lights are off (`ctx.setDark(true)`). Paint with shade `'G'` |
| `ink: true` | Only drawn in palettes with secret ink (VIOLET). Paint with shade `'I'` |
| `hidden`, `visible(ctx, obj)` | Hide it outright or conditionally |
| `z` | Nudges the draw order between things on the same row: `z: 1` for a cup sitting on a desk |
| `ox`, `oy` | Draw offset in pixels: `oy: -16` for a sprite two tiles tall standing on its bottom tile |

### Script API (`ctx`)

Scripts are `async` functions. Await anything that shows UI.

| Call | Does |
|---|---|
| `await ctx.say(...pages)` | Dialog. `{name}` becomes the player's name |
| `await ctx.yes(question)`, `await ctx.ask(question, options)` | Yes/no, or pick one (returns an index) |
| `ctx.flag(k)`, `ctx.set(k, v = true)`, `ctx.toggle(k)` | Stage flags |
| `ctx.has(id)`, `await ctx.give(id)`, `ctx.take(id)`, `ctx.swap(from, to)` | Inventory |
| `ctx.obj(id)`, `ctx.show(id)`, `ctx.hide(id)`, `ctx.objectsAt(x, y)` | Objects. Change `obj.x`, `obj.solid` and so on directly |
| `await ctx.dial({title, wheels})` | Combination lock. Returns the string, or `null` |
| `await ctx.keypad({title, max})` | Phone or door keypad with letters on the keys |
| `await ctx.clock({initial})` | Hour-hand clock face. Returns 1 to 12 |
| `await ctx.paper({title, lines, mirror, center, draw})` | Full-screen closeup of a note or picture |
| `await ctx.nameEntry({...})` | Name entry screen |
| `await ctx.open(layer)` | Your own widget: extend `ER.ui.Layer` with `update(inp)` and `draw(g)`, and call `this.done(value)` |
| `ctx.setDark(on)`, `ctx.dark` | Lights off: everything dims, glow paint shows |
| `ctx.palette` | Current palette name |
| `await ctx.warp(room, x, y, dir)` | Fade to another room in the stage |
| `await ctx.slide(obj, dx, dy)`, `await ctx.walk(dir, n)` | Animate an object or the player |
| `ctx.sfx(name)`, `await ctx.play([[note, secs], ...])`, `ctx.tone(note, secs)`, `ctx.music(track)` | Sound |
| `await ctx.wait(ms)`, `ctx.after(ms, fn)` | Timing. Game time, so menus pause it |
| `ctx.shake()`, `ctx.flash()`, `ctx.toast(text)` | Juice |
| `await ctx.win(text)` | Finish the stage |
| `ctx.player`, `ctx.name`, `ctx.room`, `ctx.steps`, `ctx.frame` | State |

Stage-level hooks: `onStart(ctx)`, `onStep(ctx, x, y)` after every step,
`onPush(ctx, obj)` after any push, `onFrame(ctx)` every unpaused frame,
`drawOverlay(g, ctx, camX, camY)`, and `drawPlayer(g, x, y, ctx, player)` to
draw the player your own way (return `false` to fall back to the usual one). Rooms can have their own `onEnter(ctx)` and
`onStep(ctx, x, y)`, plus a `legend` to add tile characters
(`{ G: { sprite: 'glass', solid: true, text: 'Glass.' } }`).

### The rewind helpers

`stages/rewind/story.js` gives the Press Rewind rooms `ER.rewind`:

- `RW.thing({ id, x, y, name, tape, pos, states, ... })` makes an object
  with a tape of states. Each state can set `sprite`, `text`, `solid`,
  `walkable`, `hidden`, `layer`, `w`, `x`, `ox` and `oy`. REWIND steps back
  along the tape. FAST-FORWARD replays it, and past the end asks
  `future(ctx, obj, state)` what happens next (or shows `noFuture`).
- `on: { 'from>to' | 'rew:to' | 'ff:to' | 'to': text or fn }` narrates a
  change, and `after(ctx, obj, from, to, how)` runs once it's done.
- `guard(ctx, obj, dir)` returns a reason not to press the button at all.
  `hold(ctx, obj, dir)` returns what stops the change once it starts, like a
  rope holding the cable car in its dock.
- `RW.record(obj, state)` records a change made some other way (picking it
  up, filling it), which records over the rest of its tape.
- Items say what the remote does to them with `rew` and `ff` (text or a
  function), and `RW.combos(items)` makes the `remote+item` combinations.
- `person`, `animal` or `place` on an object makes the remote refuse it.
- An `RW.thing` sets its own `hidden` from its state, so to keep one out of
  sight until something happens, give it `visible: (ctx) => ...` instead.
- `03-station.js` adds darkness: its `drawOverlay` cuts circles of light out
  of a dark mask, and `dim(obj)` makes anything outside the light too dark to
  look at or point the remote at.

### Files

| File | Holds |
|---|---|
| `js/font.js` | The bitmap font |
| `js/gfx.js` | Palettes, the sprite cache and the painter API |
| `js/sprites.js` | Shared sprites: player, floors, walls, common furniture |
| `js/audio.js` | Square/triangle synth, sound effects, music tracks |
| `js/input.js` | Keyboard, plus taps and clicks on the screen |
| `js/ui.js` | Dialog, menus and the puzzle widgets |
| `js/engine.js` | Rooms, movement, pushing, scripting, the START menu, saves |
| `js/bag.js` | The item cards under the screen, and item icons |
| `js/main.js` | Title, naming, room list, results, main loop |
| `stages/<story>/story.js` | A story's menu entry and shared sprites |
| `stages/<story>/*.js` | One file per room |
