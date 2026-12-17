# Riposte

A pocket action RPG about parrying and dodging, built for phones. The world is woven, and whoever
rules the World Loom weaves it as they wish. You are a loose thread on the road to the Loom: choose
your colour and what it stands for, then hold on to it while every champion on the way argues that
it is wrong. Rest at waystones, level up, choose your weapon and relics, and at the end, weave the
world in your colour or change your mind. The whole game is one HTML file (`index.html`): no build
step, no dependencies, no assets.

## Play

Open `index.html` in a mobile or desktop browser. To play on a phone, serve the folder over your
network:

```bash
cd riposte
python3 -m http.server 8000   # then open http://<your-computer-ip>:8000 on your phone
```

It works in portrait and landscape.

## Saving

There are three save slots ("Journey 1–3") on the title screen. Each card is a small woven scene of
where that journey stands, with the hero in their colour holding their current weapon, inside a
stitched border. It shows the journey's ideal, the chapter (or, after the ending, the deepest depth
reached and endings seen), level, relics, time in battle and the date it was saved. Tap a journey
(or its **Play** tag) to continue it, or **Begin** on an empty one. The **×** erases a journey (tap
it twice to confirm). Progress saves automatically after every fight, chest, waystone and purchase,
and **Save & quit** on the map returns to the title screen.

Saves go to the browser's localStorage (`riposte.slot0`–`riposte.slot2`, plus `riposte.meta` for
settings). When the game runs as a Claude artifact, each slot is also copied to the player's
private artifact storage, so progress follows them between devices. On load, the newer copy of
each slot wins. A save from an older version (`riposte.v2`) moves into Journey 1.

## Controls

| Button | Keyboard | What it does |
|---|---|---|
| Parry  | K / X | Tap as a strike lands. Works on strikes with a **white glint**. Fills the foe's posture bar. |
| Dodge  | Space / L / C | Backstep you can't be hit during. The only answer to strikes marked with a **red !**. |
| Attack | J / Z | Your weapon's combo. Press again on the beat for a timed link, and time a whole string for a cross-stitch (see Timed combos). After a posture break, Attack does a riposte. |
| Heal   | H / V | Drink a flask (+42% of max health). Slow, and a hit interrupts it. |

Esc or P pauses. From the pause menu you can flee back to the map.

## The story

The world is woven. Every land is a pattern and every life a thread, and whoever rules the World
Loom weaves the world as they wish. For an age the Last Weaver has ruled it. Now its cloth is
fraying, and champions march on the Loom, each to rule the next age and weave it in the colour of
their ideal.

You are a loose thread, come free of every pattern. A new game ends its prologue with a choice:
**what colour is your thread?**

| Colour | Ideal | Your vow |
|---|---|---|
| Madder red | Freedom | Every thread should choose its own colour. |
| Woad blue | Kinship | No thread should have to hold on alone. |
| Undyed | Mercy | No thread should ever be cut. |

Your cloak and the loose thread trailing from it take that colour, and the save card shows the
ideal. Journeys begun before this choice existed are red.

Seven champions stand between you and the Loom, each fighting for an ideal: a war over what the
next age should be made of. The chapters are the places in between, each held by one champion:

| Chapter | Champion | Ideal |
|---|---|---|
| I | The Rusted Sentinel | Order: when nothing moves, no thread comes loose |
| II | Ysolde, the Gilded Duelist | Glory: a life is worth only as much as it shines |
| III | The Bellwarden | Memory: no thread should be unpicked, even if remembering drowns the living |
| IV | Morrow, the Lantern Hunter | Strength: a thread belongs to whoever is strong enough to hold it |
| V | The Pretender | Rule: the Loom obeys whoever rules it, and someone must |
| VI | The Mirror Wanderer | None: it wears your face and asks whether you still believe |
| VII | The Last Weaver | Rest: unpick the world, and there is nothing left to fight over |

- Each chapter opens with a card about its place and champion.
- **Champions argue with you.** Before the first fight with each champion there is a short exchange
  in speech bubbles over the arena, typed out letter by letter with a voice blip. You state your
  vow, and the champion answers *your* colour: the Sentinel says freedom frays, Ysolde that a
  thousand colours is mud, the Pretender that mercy hands the Loom to the cruellest hand, the
  Mirror counts the threads you cut to get here. Each has a different answer for each colour.
- As each champion falls they speak their last words, still needling your ideal. In the Hall of
  Echoes the three fallen champions stand faintly behind the first and each take their turn.
- **Tap** to show a line at once or move to the next. Each champion's last line is a challenge
  ("Then come. The gate will decide."), and the fight starts a moment after it. **Skip** jumps
  straight to the challenge. The talk plays only the first time you meet a champion.
- **The road climbs**: each chapter's map starts at the bottom and goes up toward its champion.
  It shows only the stops you've cleared and the next one; the rest stay hidden under "The road
  climbs on". A pip for each chapter shows how far the Loom is.
- **The road card** appears when you set out: all seven stops from the Sunken Gate up to the World
  Loom, each with the ideal its champion holds and what they believe. A champion's name shows once
  you reach their chapter, and fallen ones are marked. **The road** button on the map opens it
  again.

### Foes

Every chapter has its own foes, dressed for their place, and most carry a woven tool that changes
how they have to be fought. **Guards** is how often the foe raises its guard when it pauses between
attacks (see [Guarding](#guarding)). Moves marked *(dodge)* show the red **!** and can't be parried.
The banner names a foe's trait the first time it takes the stage.

**Traits**: each asks for a different plan, not just quicker fingers.

| Trait | Foes | What it does | How to beat it |
|---|---|---|---|
| Wall | Lockwarden, Tapestry and Keep Shieldbearers, Pane Knight, Loomguard | Always guards between attacks; every blocked blow is answered at once with a counter, and battering barely dents its posture. | Wait for its attacks and parry them; posture breaks from parries, not from swinging. |
| Pins | Pinned Courtier, Burr Lurker | Its pins bristle, red heads out, while it waits or winds up; then every blow you land pricks you for 3% of your health (never below 1, shown as "Its pins prick you"). They lie flat once it has attacked. | Strike while it recovers from an attack, when the pins lie flat; or parry until it staggers and riposte (ripostes don't prick). |
| Mending | Darning Mourner, Patched Claimant, the Bellwarden | Darns its wounds (5% of its health a second; the Bellwarden 2%) whenever it goes 1.5 s without being hit. | Stay on it. Turtling lets it heal. |
| Out of reach | Gilt Chorister, Wisp Caller, Doubt | Stands back; your blows only cut air. None of its attacks are red: everything it does can be parried. | Parry its throws: each one flies back for 160% of its damage plus posture. A broken posture drags it close for a riposte. |
| Knot | Knotted Brute, Headsman, Reflection | Never flinches. A third blow within 1.8 s of the last makes it snap back with an unparryable burst. | Two blows, then get ready to dodge. |
| Hook | Morrow's Trapper, Keep Halberdier | A hook grab *(dodge)*; caught, you can't dodge for 2.4 s while it follows up. | Dodge the hook; if snagged, parry the follow-up. |
| Spindle whirl | Spinner | A three-turn whirl, every turn unparryable, then a long dizzy recovery. | Dodge each turn, then punish. |
| Shears | Waltzing Shears, Unravelled | Blades that close twice, the second 130 ms after the first. | Parry twice quickly, or time one dodge to cover both. |

| Chapter | Foe | Guards | How it fights |
|---|---|---|---|
| I | Drowned Thrall | 10% | A club: single swings and a two-hit flail. |
| I | Rust Hound | never | Bites, a double bite and a Pounce *(dodge)*. |
| I | Gate Pikeman | 30% | Spear thrusts and a Charging Lunge *(dodge)*. |
| I | Lockwarden | wall | A giant key, and an iron-banded door for a shield. Door Slam *(dodge)*, Turn the Key. |
| II | Pinned Courtier | 35% | Pins: quick hatpin jabs and cuts, and a Low Cut *(dodge)*. |
| II | Tapestry Shieldbearer | wall | A sword and a round shield of tight-woven cloth. Shield Bash, Bash and Cut *(dodge)*. |
| II | Gilt Chorister | never | Out of reach: sings golden notes from across the floor, and a Crescendo. |
| II | Waltzing Shears | 20% | Shears, in pairs: Snip, Snap; Turn and Snip *(dodge)*; a bow into a lunge. |
| III | Belfry Hound | never | Tougher hounds with a three-bite combo and a Pounce *(dodge)*. |
| III | Darning Mourner | 15% | Mending: a bell-staff and rings of sound. Knell *(dodge)*. |
| III | Knotted Brute | 15% | Knot: a giant with an axe. Overhead Crush *(dodge)*. |
| III | Toll Knight | 40% | A greatsword with a Held Cleave that waits before it falls, and a Low Sweep *(dodge)*. |
| IV | Reed Stalker | 15% | A straw hat and a dagger: quick stabs and an Ambush *(dodge)*. |
| IV | Wisp Caller | never | Out of reach: wisps from a lantern, three at a time in Wisp Swarm, and Snuff. |
| IV | Morrow's Trapper | 30% | Hook: spear jabs, a Hook *(dodge)* with a jab after it, and a low rake. |
| IV | Burr Lurker | never | Pins: a great beast out of the bog. Lunging bites, a three-hit thrash, Drag Under *(dodge)*. |
| V | Patched Claimant | 30% | Mending: a paper crown and a sword. Royal Flourish (four hits), Usurp *(dodge)*. |
| V | Keep Shieldbearer | wall | A stronger, violet Tapestry Shieldbearer. |
| V | Keep Halberdier | 45% | Hook: long reach, a three-hit Drill, Hook and Haul *(dodge)*, Sweep the Hall *(dodge)*. |
| V | Headsman | 10% | Knot: a hooded giant with a greatsword. Execution *(dodge)*. |
| VI | Reflection | 40% | Knot: a glass copy of you, with your own moves. |
| VI | Glass Hound | never | Glass hounds in pairs. Splinter Bites, Shatter Pounce *(dodge)*. |
| VI | Doubt | never | Out of reach: throws glass shards, three at a time in Splinters, and Shatter. |
| VI | Pane Knight | wall | A pane of glass for a shield. Pane Bash *(dodge)*. |
| VII | Loomguard | wall | A greatsword and a woven shield. Weft Cut, Beat the Weft *(dodge)*, Heddle Thrust. |
| VII | Spinner | never | Spindle whirl, Drop Spindle *(dodge)*, and needles trailing thread. |
| VII | Unravelled | never | Shears: thralls coming apart into thread. Snip, Snap; Tangle *(dodge)*; Come Apart. |

Champions guard too, from 20% (the Pretender) to 50% (the Mirror Wanderer).

### Relics

Relics are passive boons found in chests and dropped by bosses. You can equip two at a time, three
after the Mirror Wanderer, and swap them from the Character screen at any time.

| Relic | Where | Effect |
|---|---|---|
| Silver Thimble | Chest, ch. II | Foes drop 25% more thread |
| Drowned Pact | Chest, ch. III | Take 15% less damage |
| Marsh Heart | Chest, ch. IV | Stamina returns 30% faster |
| Lantern Oil | Morrow | Flasks heal an extra 15% of max health |
| Steady Hand | Chest, ch. V | Parry window 25 ms longer |
| Paper Crown | The Pretender | 25% more posture damage |
| Glass Edge | Chest, ch. VI | Ripostes deal 50% more damage |
| Mirror Shard | The Mirror Wanderer | Every evade restores 15 stamina |
| Bell Fragment | Chest, ch. VII | Perfect parries heal 4% of max health |
| Thread of Echoes | Hall of Echoes | 15% more damage |
| Heartwool | Chest, ch. VII | +30 max health |

### The finale and the ending

Chapter VII ends with two boss nodes:

- **Hall of Echoes**: the Rusted Sentinel, Ysolde and the Bellwarden back to back, each *Ascended*
  with new combos (for example the Sentinel's Rusted Whirl, Ysolde's Last Waltz, the Bellwarden's
  Death Knell).
- **The Last Weaver**: the final boss, a giant with a spindle who throws needles. It has three
  phases: it gets a new set of attacks at half health and again at a quarter, and hits harder and
  faster each time.

Beating the Last Weaver leaves the Loom to you. The choice is the one the whole road argued about:
**stay with your colour, or change your mind.** The first option is always to stay; the others are
to change to one of the other two colours, or to give up weaving and cut the Loom. Each ending
opens by saying whether you held to your colour or the road changed you.

- **The Patchwork** (red, Freedom): every thread in the colour it chose. Nothing matches, it frays
  at the edges, and no one weaves anyone else.
- **The Close Weave** (blue, Kinship): every thread bound to its neighbours. Warm, strong and very
  hard to leave.
- **The Mended Cloth** (undyed, Mercy): nothing cut, every tear darned. Nothing is lost, nothing
  ends, and it grows heavier every year.
- **The Loose Threads** (cut the Loom): no one will weave the whole world again. People tie small
  knots of their own instead.

Each ending shows your totals (level, time in battle, foes felled, parries, ripostes, deaths, relics
found and endings seen). Beat the Last Weaver again to choose a different one. The title screen
shows how many endings each save has seen.

### The Frayed Edge (post-game)

After the ending, an eighth map region opens: the Frayed Edge, endless procedural depths where the
weave comes apart.

- **Floor layout**: each depth has a waystone, four fights (the last two against pairs), a cache of
  thread, a second waystone and a boss. Beat the boss to go one depth deeper. Your deepest cleared
  depth shows on the title screen.
- **Foes** are drawn from every chapter's lesser foes.
- **Scaling**: per depth, foes have about 18% more health, 8% more damage and 5% more posture.
  Their windups barely shorten (never below 92% of normal) and red strikes keep their full windup.
  The challenge grows through longer, less even strings: some attacks run on into the opening of
  another, after a pause or straight on, and from depth 5 some hold one blow back a beat to catch a
  parry made on rhythm. More attacks get these strings every few depths. Thread rewards grow 20% per
  depth.
- **No one-shots**: however deep you go, one blow takes at most a quarter of your max health (40%
  for a red strike). See How a fight works.
- **Bosses** rotate through six of the story bosses with their Ascended movesets. Every 5th depth
  is a Gauntlet: two bosses back to back. After the first lap they're *Eternal* and open the fight
  with their phase-two moves too.

## Look

The world is painted at full resolution with all its light and shading. In fights the arena is
left clean; behind the menus and on the save cards a light plain-weave **cloth texture** lies over
the scene.
The colours are natural dyes (madder, weld, woad, walnut and undyed wool), desaturated by `dye()`;
foes and moods are dyed when the script loads.

**Lettering is woven**, the same way everywhere. Big titles (RIPOSTE, VICTORY, chapter names,
waystones) are embroidered: a satin-stitch fill ribbed with light and shade on a dark backing, with
a running stitch around each letter. Every other word in the menus is a satin stitch in its own
colour, and combat text ("PERFECT", "RIPOSTE", damage numbers) and foe names are embroidered too.
Speech bubbles stay plain so they're quick to read.

- I: a golden-hour sunset with drifting petals.
- II: a moonlit ball with gold motes rising.
- III: a red moon in the rain.
- IV: a firefly dusk over the marsh.
- V: a violet lightning storm.
- VI: a bright crystal dawn.
- VII: a starfield under the Loom, with loose warp threads fraying down toward the ground.
- The Frayed Edge: loose threads hang from the sky.

The hero's cloak and the loose thread that trails behind them in the wind are the colour you
chose. Foes wear their place (masks, veils, straw hats and lanterns, paper crowns, glass, loose
threads) and carry woven tools: tapestry shields, pins, darning, spindles, shears and hooks. Their
projectiles match: golden notes, rings of sound, wisps, glass shards and needles that trail thread
back to the spindle.

When anything is cut, snipped fibres fly in the foe's colours (yours when you are hit), and a foe
that dies **unravels**: its rows of thread slide apart, sag and fade. Healing throws green
stitches. The menus are cloth too: stitched borders, linen buttons and small cloth tags, with no
glow.

Sound is thread and wood, not bells. A parry knocks wood and plucks a taut thread, a perfect parry
plucks two notes, a riposte tears cloth over a low thread, and a posture break snaps a handful of
threads. Each timed link plucks a note higher, and a cross-stitch strums.

## Weapons

Your weapons are a weaver's tools, from a short bodkin to a loom beater. Light weapons are quick
and cheap but barely dent posture. Heavy weapons wind up longer, so you're
exposed while they land, and they cost more stamina both to swing and to dodge with. In return
they deal big damage and posture damage:

- **Crushing guards**: a heavy hit on a guarding foe still does its full posture damage.
- **Staggering lesser foes**: a hit whose posture damage reaches a lesser foe's poise knocks it
  out of its attack. Only heavy weapons (shears, weaving sword, beater) can do it, once every 4 s, and not
  while the foe is steadied after a riposte. Bosses and knots can't be staggered this way.

| Weapon | How to get it | Damage | Posture | Stamina / swing | Dodge cost | Lands after | Parry window |
|---|---|---|---|---|---|---|---|
| Bodkin: a short, thick needle | Chest, Sunken Gate | 7 ×4 | 3 | 8 | 18 | 110 ms | +30 ms |
| Gilded Hatpin: Ysolde's, pearl-headed | Ysolde | 10 ×3 | 4 | 11 | 20 | 130 ms | +20 ms, parries do 45% more posture |
| Wanderer's Needle: your own thread through its eye | Starting weapon | 12 ×3 | 6 | 14 | 22 | 165 ms | +0 |
| Great Shears | Merchant, 450 | 21 ×2 | 12 | 22 | 25 | 310 ms | −15 ms |
| Sentinel's Weaving Sword: a long wooden beater for packing the weft | Rusted Sentinel | 26 ×2 | 15 | 27 | 27 | 370 ms | −15 ms |
| Loom Beater | Merchant (Gilded Court on), 1100 | 35 ×1 | 24 | 33 | 30 | 460 ms | −25 ms |

## How a fight works

- **Telegraphs**: every enemy strike shows a glint at the weapon tip (or the beast's jaws) 300 ms
  before it lands, even when the foe holds its swing. Projectiles arrive exactly as the hit lands.
- **Posture**: parries fill it a lot, perfect parries (the first half of the window) fill it more,
  and landed or blocked hits fill it a little. It drains when you let up. A full bar staggers the
  foe for 2.6 s.
- **Openings**: what your hit does depends on what the foe is doing when it lands.
  - *Recovering* after a combo (or flinching): the hit always lands, with 130% posture damage.
  - *Winding up* an attack: the hit lands with 60% posture damage.
  - A hit that lands on a lesser foe that is winding up or standing open knocks it out of its swing
    if the hit's posture damage reaches the foe's poise. Bosses can't be knocked out this way.
  - *Standing* between attacks: the hit lands unless the foe is guarding (below). A lesser foe hit
    twice in a row while standing hits straight back with its counter, so pressing an idle foe
    buys you two blows, not a combo.
  - *Roaring* into a new phase: hits bounce off.
  - *Staggered*: your next hit is a riposte.
- **Counter hits**: a blow that lands while you are mid-swing does 35% more damage, so trading
  hits costs more than it earns. The way through is to parry or dodge, then punish.
- **Steadied after a riposte**: for 4.5 s after a riposte a lesser foe takes only 30% of the posture
  damage from your blows and can't be knocked out of a swing, so you can't stagger-lock it by
  attacking. Parry it again to break it again.
- **Phase thresholds**: past half health (or a quarter, for the final boss's third phase) your blows
  do half damage until the champion has risen into its next phase. It rises at once: crossing the
  threshold breaks it out of a stagger, a recovery or an attack into its roar, with its posture
  reset, so you can't keep it stunned through a phase. A single riposte takes at most a quarter of
  a champion's health.
- **Red strikes give you time**: a red strike's windup is never shorter than 520 ms, and a boss's
  later phases speed reds up by at most 8%.
- **No one-shots, no stunlock**: one blow takes at most 25% of your max health (40% for a red
  strike), and a blow that lands within 1.1 s of the last one does 40% less. You can parry or dodge
  160 ms after being hit (dodge 420 ms after being knocked down), so a long combo can't lock you
  down.
- **No runs of red attacks**: after an attack made only of red (unparryable) hits, a foe's next
  attack always has something you can parry.
- **Phase two**: at half health each boss gets faster and adds new attacks. The final boss has a
  third phase at a quarter.

### Timed combos

Every swing in a weapon's string has a beat, shown by a small ring of stitches that closes over the
hero's head. Press Attack as it closes for a **timed link**. The window is 170 ms (240 ms in Guided),
and a press up to 50 ms early still counts. A timed link does 125% damage and posture, shows
"Stitch", and each link rings a step higher. Pressing before the beat (mashing) rushes the link: it
still chains, with no bonus, and the count drops to zero (Guided says "Too soon"). Pressing late
chains with no bonus.

Time every link of a string and an ✕ shows after the last swing: press on it for a
**cross-stitch**, two extra cuts in an X that follow on their own. They are paced to the weapon,
cost one swing's stamina, and hit harder the longer the weapon's string. A single-swing weapon like
the Loom Beater can cross-stitch after any swing you don't rush. You can still parry or dodge out
between the cuts.

### Guarding

- **When it guards**: each time a foe pauses between attacks, it either raises its guard or stays
  open. The chance is its **Guards** value in the [Foes](#foes) table: never for hounds, beasts and
  casters, up to 65% for shieldbearers.
- **How you can tell**: you see it in the foe's stance; there is no icon. A guarding foe crouches
  and raises its weapon upright in front of its chest, like your own parry. A shield-bearer lifts
  its shield and levels its weapon over the top. The guard snaps up with a soft clack and a little
  dust as the foe plants its feet, then it shuffles behind it. An open foe holds its weapon low and
  forward.
- **While the guard is up**, every blow is blocked: the weapon or shield is jarred back and flashes,
  and sparks fly from where your blade hit it. A block does no damage and knocks you back, but still
  deals 60% posture damage (100% with a heavy weapon: "Guard crushed"). After two blocks in a row, or
  35% of the time, the foe answers with a quick counter.
- **An open foe** takes your hits, but a foe that can guard may raise its guard in reaction to each
  hit (20% plus half its Guards value), and that guard snaps up faster. Mashing still gets blocked
  eventually.
- **The guard always drops when the foe attacks**: the weapon sweeps straight out of the guard into
  the windup. Parry or dodge the attack, then hit it while it recovers.

## Modes

- **Guided**: 230 ms parry window, 380 ms of dodge invulnerability, 25% less damage taken, and a ring
  that closes as each strike lands.
- **Classic**: 155 ms parry window, 300 ms of invulnerability, full damage, no ring.

### Threadbare challenge

A journey with no upgrades. Turn it on with the **Threadbare challenge** button on the prologue,
before you choose your colour; it can't be switched on or off later. It works with either mode.

- No levels: health, stamina and strength stay where they start (100 HP, 100 stamina).
- No reinforcing weapons.
- No relics, relic slots or extra flasks: you leave them where they lie, and you keep 3 flasks.
- Weapons can still be found and bought, since each one trades one strength for another.
- Thread still drops; it buys weapons.

The journey card, the map and the character screen say "Threadbare", and the ending records that
you finished it with no upgrades. It carries on into the Frayed Edge. The cap on a single blow (a
quarter of your max health, 40% for a red strike) still holds, so nothing one-shots you, but you
have far less health to spare.

## Tuning

All the numbers are near the top of the script: `MODES`, `PLAYER`, `WEAPONS`, `ENEMIES`, `RELICS`
and `REGIONS` (the chapters).

- Each attack in `ENEMIES` is a list of hits: `H(windup ms, 'n' | 'p', damage, animation)`.
- A foe's `block` value is its chance to guard. `guardHold` sets how it holds its weapon on guard.
- `TRAITS` holds each trait's banner text and `FOE_TRAITS` gives foes their traits; the woven-tool
  renames and movesets sit just below. The behaviour is in `playerStrike`, `traitOnHit`,
  `updateBoss`, `resolveBossHit` and `tryFlinch`; `drawPins` draws the pins.
- Timed combos: `BEAT_EARLY` and `beatW` set the beat window, `beatOf` where it falls, and
  `finSteps` the cross-stitch's timing and multipliers.
- `playerHit` caps a blow's damage and softens follow-up blows; `curWind` keeps red windups at
  least 520 ms; `startRoar` starts a champion's phase change; `deepCombos` builds the post-game's
  longer strings.
- `CREEDS` holds what each champion believes, for the road card (`showRoad`). `renderMap` shows
  only cleared and reachable stops, bottom to top.
- A weapon's `vis` picks how `drawWeapon` draws it (needle, bodkin, hatpin, gshears, wsword,
  beater, and the foes' own tools). `pluck` and `knock` make the thread and wood sounds in `sfx`.
- `COLOURS` are the colours you can choose. `TALK` holds each champion's lines: a line's text is one
  string or one per colour (`{ red, blue, undyed }`), and `{ideal}` and `{thread}` are filled in.
  `ENDINGS` has one ending per colour plus `rest`.
- `paintScene` paints a region's scene, both as the fight backdrop and small on the save cards.
- `WEAVE_CSS` is the thread width of the cloth texture and `WEAVE_ALPHA` how strongly it shows;
  `weaveTile` makes the texture; `threadText` draws embroidered lettering on the canvas;
  `stitchTitle` embroiders a menu title and `weaveText` wraps menu words in a satin stitch; `dye()`
  sets how far colours are muted.
- A foe can also carry:
  - `gear`: mask, veil, hat, lantern, hood, glass, threads or pins.
  - `crown`: a crown colour.
  - `shield`: true, `'door'`, `'pane'` or `'weave'`.
  - `proj`: the look of its projectiles (note, ring, wisp, shard, needle or orb).

Inside the code the currency is still called `embers` and waystones are `shrine` nodes, so older
saves keep loading. A debug handle, `window.__riposte`, exposes game state for automated testing.
