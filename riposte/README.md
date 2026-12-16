# Riposte

A pocket action RPG about parrying and dodging, built for phones. Carry the Shuttle down the road
to the World Loom, where the next age of the world will be woven. Seven chapters of lesser foes and
champions stand in the way. Rest at waystones, level up, choose your weapon and relics, and decide
what goes into the cloth. The whole game is one HTML file (`index.html`): no build step, no
dependencies, no assets.

## Play

Open `index.html` in a mobile or desktop browser. To play on a phone, serve the folder over your
network:

```bash
cd riposte
python3 -m http.server 8000   # then open http://<your-computer-ip>:8000 on your phone
```

It works in portrait and landscape.

## Saving

There are three save slots ("Journey 1–3") on the title screen. Each is a small painted scene of
where that journey stands, with the hero holding their current weapon. It shows the chapter (or,
after the ending, the deepest depth reached and endings seen), level, relics, time in battle and the
date it was saved. Tap a journey (or its **Play** button) to
continue it, or **Begin** on an empty one. The **×** erases a journey (tap it twice to confirm).
Progress saves automatically after every fight, chest, waystone and purchase, and **Save & quit**
on the map returns to the title screen.

Saves go to the browser's localStorage (`riposte.slot0`–`riposte.slot2`, plus `riposte.meta` for
settings). When the game runs as a Claude artifact, each slot is also copied to the player's
private artifact storage, so progress follows them between devices. On load, the newer copy of
each slot wins. A save from an older version (`riposte.v2`) moves into Journey 1.

## Controls

| Button | Keyboard | What it does |
|---|---|---|
| Parry  | K / X | Tap as a strike lands. Works on strikes with a **white glint**. Fills the foe's posture bar. |
| Dodge  | Space / L / C | Backstep you can't be hit during. The only answer to strikes marked with a **red !**. |
| Attack | J / Z | Your weapon's combo. After a posture break, Attack does a riposte. |
| Heal   | H / V | Drink a flask (+42% of max health). Slow, and a hit interrupts it. |

Esc or P pauses. From the pause menu you can flee back to the map.

## The story

The world is a weave, and it is fraying. Every ideal is a thread, and each land on the road wears
its colour. At the end of the road stands the World Loom, where the next age will be woven, and
only the Shuttle can pass a new thread through it. You carry the Shuttle. You have no thread of
your own. Not yet.

Seven champions stand between you and the Loom, each fighting for an ideal: a war over what the
next age should be made of. The chapters are the places in between, each held by one champion:

| Chapter | Champion | Ideal |
|---|---|---|
| I | The Rusted Sentinel | Order: a world that does not move cannot fall |
| II | Ysolde, the Gilded Duelist | Glory: a life is worth only as much as it shines |
| III | The Bellwarden | Memory: nothing should be forgotten, even if remembering drowns the living |
| IV | Morrow, the Lantern Hunter | Strength: whatever you can't hold onto was never yours |
| V | The Pretender | Rule: someone must reign, so it may as well be the one who wants it most |
| VI | The Mirror Wanderer | None: it wears your face and asks what you are fighting for |
| VII | The Last Weaver | Rest: unweave the world, and there is nothing left to fight over |

- A **prologue** opens a new game, and each chapter opens with a card about its place and champion.
- Before the first fight with each champion there is a short exchange. As each champion falls,
  they speak their last words. The Mirror Wanderer leaves you something: a thread of your own, as
  red as your scarf.
- The map shows the **road**: a pip for each chapter, ending at the Loom, and how many stops are
  left.

## The campaign

The map header also shows how many bosses are down and how many relics you have found.

| Chapter | Region | Boss | Boss reward |
|---|---|---|---|
| I | The Sunken Gate | The Rusted Sentinel | Sentinel Greatsword, flask |
| II | The Gilded Court | Ysolde, the Gilded Duelist | Gilded Rapier, flask |
| III | The Drowned Belfry | The Bellwarden | Flask |
| IV | The Lantern Marsh | Morrow, the Lantern Hunter (spear and wisps) | Lantern Oil, flask |
| V | The Crownless Keep | The Pretender (a crowned knight with a maul) | Paper Crown |
| VI | The Glass Stair | The Mirror Wanderer (fights like you) | Mirror Shard, a third relic slot, flask |
| VII | The World Loom | Hall of Echoes, then the Last Weaver | Thread of Echoes, then the ending |

- **Map**: each chapter is a path of nodes: fights (one foe, or several in a row), a chest, two
  waystones and a boss at the end. Clear a node to unlock the next. You can replay cleared fights
  to farm thread.
- **Thread** is the currency. Foes drop it and chests hold it.
- **Health carries over** between fights, and flasks only refill at a waystone.
- **Waystones**: resting fully heals you, refills flasks and makes the waystone your respawn point.
  At a waystone you can spend thread to level up (Vigor = health, Endurance = stamina, Strength =
  damage and posture damage), reinforce weapons (+12% damage and +8% posture damage per level) and
  buy weapons from the merchant.
- **Death**: you wake at your last waystone. Your thread stays where you fell. Win that fight to
  take it back. Die again first and it's gone.
- **Getting stronger**: foes in chapters IV to VII are tougher copies (about 15% more health and 7%
  more damage per chapter, with slightly quicker windups). You keep up through levels, weapon
  reinforcement, flasks (3 at the start, up to 8 from bosses) and relics.

### Foes

Every chapter has its own foes, dressed for their place. **Guards** is how often the foe raises
its guard when it pauses between attacks (see [Guarding](#guarding)). Moves marked *(dodge)* show
the red **!** and can't be parried.

| Chapter | Foe | Guards | How it fights |
|---|---|---|---|
| I | Drowned Thrall | 10% | A club: single swings and a two-hit flail. |
| I | Rust Hound | never | Bites, a double bite and a Pounce *(dodge)*. |
| I | Gate Pikeman | 30% | Spear thrusts and a Charging Lunge *(dodge)*. |
| I | Lockwarden | 55% | A giant key, and an iron-banded door for a shield. Door Slam *(dodge)*, Turn the Key. |
| II | Masked Courtier | 35% | Quick rapier jabs and cuts, and a Low Cut *(dodge)*. |
| II | Court Shieldbearer | 65% | Sword and shield. Shield Bash and Bash and Cut *(dodge)*. |
| II | Gilt Chorister | never | Sings golden notes at you from across the floor. Crescendo *(dodge)*. |
| II | Waltzing Blade | 20% | Masked dancers in pairs: a three-beat combo, a Turn *(dodge)* and a bow into a lunge. |
| III | Belfry Hound | never | Tougher hounds with a three-bite combo and a Pounce *(dodge)*. |
| III | Veiled Mourner | 15% | Swings a bell-staff and sends out rings of sound. Knell *(dodge)*. |
| III | Belfry Brute | 15% | A giant with an axe. Overhead Crush *(dodge)*. |
| III | Toll Knight | 40% | A greatsword with a Held Cleave that waits before it falls, and a Low Sweep *(dodge)*. |
| IV | Reed Stalker | 15% | A straw hat and a dagger: quick stabs and an Ambush *(dodge)*. |
| IV | Wisp Caller | never | Throws wisps from a lantern, three at a time in Wisp Swarm. Snuff *(dodge)*. |
| IV | Morrow's Trapper | 30% | Spear jabs, a Hook *(dodge)* and a low rake. |
| IV | Mire Lurker | never | A great beast out of the bog: lunging bites, a three-hit thrash, Drag Under *(dodge)*. |
| V | Claimant | 30% | A swordsman in a paper crown, sure the throne is theirs. Royal Flourish (four hits), Usurp *(dodge)*. |
| V | Keep Shieldbearer | 65% | A stronger, violet Court Shieldbearer. |
| V | Keep Halberdier | 45% | Long reach, a three-hit Drill and Sweep the Hall *(dodge)*. |
| V | Headsman | 10% | A hooded giant with a greatsword. Execution *(dodge)*. |
| VI | Reflection | 40% | A glass copy of you, with your own moves: Your Three Cuts, Your Lunge *(dodge)*, Your Patience. |
| VI | Glass Hound | never | Glass hounds in pairs. Splinter Bites, Shatter Pounce *(dodge)*. |
| VI | Doubt | never | Throws glass shards, three at a time in Splinters. Shatter *(dodge)*. |
| VI | Pane Knight | 60% | A pane of glass for a shield. Pane Bash *(dodge)*. |
| VII | Loomguard | 50% | A greatsword trailing threads. Weft Cut, Beat the Weft *(dodge)*, Heddle Thrust. |
| VII | Spinner | never | A spindle that throws needles trailing thread. Needlework (four), Spin *(dodge)*. |
| VII | Unravelled | never | Thralls coming apart into thread, with shears. Tangle *(dodge)*, Come Apart (four hits). |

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

Beating the Last Weaver leaves the Loom empty and waiting, with the Shuttle in your hand carrying
every colour you brought down the road. You choose what to weave. There are three endings:

- **The Patchwork** (*Weave them all*): every champion's thread goes in with yours. Nothing in the
  cloth matches, and it holds.
- **The Red Age** (*Weave your own*): only your thread. No one is at war, because there is nothing
  left to disagree with, until the next traveller reaches the Loom.
- **The Loose Threads** (*Cut it loose*): you cut the warp, and no one will weave the whole world
  again. People tie small knots of their own instead.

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
- **Scaling**: per depth, foes have about 18% more health, 8% more damage and 5% more posture, and
  their windups get about 2.5% shorter (down to 72% of normal). Thread rewards grow 20% per depth.
- **Bosses** rotate through six of the story bosses with their Ascended movesets. Every 5th depth
  is a Gauntlet: two bosses back to back. After the first lap they're *Eternal* and open the fight
  with their phase-two moves too.

## Look

Each chapter has its own mood:

- I: a golden-hour sunset with drifting petals.
- II: a moonlit ball with gold motes rising.
- III: a crimson moon in the rain.
- IV: a firefly dusk over the marsh.
- V: a violet lightning storm.
- VI: a bright crystal dawn.
- VII: a starfield under the Loom: a great frame across the sky holding a patchwork of every
  champion's colour, with loose warp threads fraying down toward the ground.
- The Frayed Edge: loose threads hang from the sky.

The hero wears a crimson cloak, and boss phases shift the colour of the scene (red in phase two,
gold in the final boss's last phase). The moods live in `MOODS`.

Foes wear their place: masks at the court, veils in the belfry, straw hats and lanterns in the
marsh, paper crowns in the keep, glass on the stair and loose threads at the Loom. Their
projectiles match too: golden notes, rings of sound, wisps, glass shards and needles that trail
thread back to the spindle.

## Feel

The three core moves each have their own sound and impact, all synthesized (no audio files):

- **Parry**: an edge scrape, a ring of struck steel and a thump, with sparks spraying from the
  blades, a hit-pause, a camera punch and both fighters pushed apart. Parries chained within about
  1.5 s climb a pentatonic scale (shown as "Parry ×3"). A **perfect** parry rings brighter and
  longer, with a fifth above like a bell, shoves the foe instead of you, and slows time for a moment.
- **Dodge**: a whoosh with cloth and footsteps, dust as you push off and land, and afterimages
  while you can't be hit. A **close** dodge (started within 200 ms of the blow) plays the blade
  passing, slows time briefly and muffles the world.
- **Riposte**: the swing draws letterbox bars in and darkens the scene. The cut lands with a
  hit-pause, a deep boom, steel dragging through, a long ring-out, a clean cut line, a spray thrown
  away from you, slow motion and a big camera kick.
- **Posture break**: the guard shatters into pieces with a crack, a low gong and ringing shards,
  and the posture bar flashes as it fills.
- **Blocked hit**: a dull thud, and a white flare and sparks where your blade meets the foe's weapon
  or shield, which is jarred back and flashes white.

Phones also vibrate on each of these where the browser supports it.

## Weapons

Light weapons are quick and cheap but barely dent posture. Heavy weapons wind up longer, so you're
exposed while they land, and they cost more stamina both to swing and to dodge with. In return
they deal big damage and posture damage:

- **Crushing guards**: a heavy hit on a guarding foe still does its full posture damage.
- **Staggering lesser foes**: a hit whose posture damage reaches a lesser foe's poise knocks it
  out of its attack. Bosses can't be staggered this way.

| Weapon | How to get it | Damage | Posture | Stamina / swing | Dodge cost | Lands after | Parry window |
|---|---|---|---|---|---|---|---|
| Short Dagger | Chest, Sunken Gate | 7 ×4 | 3 | 8 | 18 | 110 ms | +30 ms |
| Gilded Rapier | Ysolde | 10 ×3 | 4 | 11 | 20 | 130 ms | +20 ms, parries do 45% more posture |
| Wanderer's Longsword | Starting weapon | 12 ×3 | 6 | 14 | 22 | 165 ms | +0 |
| Woodcutter's Axe | Merchant, 450 | 21 ×2 | 12 | 22 | 25 | 310 ms | −15 ms |
| Sentinel Greatsword | Rusted Sentinel | 26 ×2 | 15 | 27 | 27 | 370 ms | −15 ms |
| Warmaul | Merchant (Gilded Court on), 1100 | 35 ×1 | 24 | 33 | 30 | 460 ms | −25 ms |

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
  - *Standing* between attacks: the hit lands unless the foe is guarding (below).
  - *Roaring* into a new phase: hits bounce off.
  - *Staggered*: your next hit is a riposte.
- **Phase two**: at half health each boss gets faster and adds new attacks. The final boss has a
  third phase at a quarter.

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

## Tuning

All the numbers are near the top of the script: `MODES`, `PLAYER`, `WEAPONS`, `ENEMIES`, `RELICS`
and `REGIONS` (the chapters).

- Each attack in `ENEMIES` is a list of hits: `H(windup ms, 'n' | 'p', damage, animation)`.
- A foe's `block` value is its chance to guard. `guardHold` sets how it holds its weapon on guard.
- `paintScene` paints a region's scene, both as the fight backdrop and small on the save cards.
- A foe can also carry:
  - `gear`: mask, veil, hat, lantern, hood, glass or threads.
  - `crown`: a crown colour.
  - `shield`: true, `'door'` or `'pane'`.
  - `proj`: the look of its projectiles (note, ring, wisp, shard, needle or orb).

Inside the code the currency is still called `embers` and waystones are `shrine` nodes, so older
saves keep loading. A debug handle, `window.__riposte`, exposes game state for automated testing.
