# Riposte

A pocket action RPG about parrying and dodging, built for phones. Walk the road to the last flame
in the world through seven chapters of lesser foes and champions, rest at shrines, level up, choose
your weapon and relics, and decide what the flame lights next. The whole game is one HTML file (`index.html`): no build step, no dependencies, no assets.

## Play

Open `index.html` in a mobile or desktop browser. To play on a phone, serve the folder over your
network:

```bash
cd riposte
python3 -m http.server 8000   # then open http://<your-computer-ip>:8000 on your phone
```

It works in portrait and landscape.

## Saving

There are three save slots ("Journey 1–3") on the title screen. Each has **Continue**, **New game**
(on an empty slot) and **Erase** (tap twice to confirm). Progress saves automatically after every
fight, chest, shrine and purchase, and **Save & quit** on the map returns to the title screen.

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

The last flame in the world is going out. It sits at the end of a long road, in a place called the
Hearth, and whoever reaches it decides what it lights next. Seven champions stand on that road,
each fighting for an ideal: a war over what the new world should be. You carry a single ember and,
at the start, no ideal at all.

The chapters are the places in between, each held by one champion:

| Chapter | Champion | Ideal |
|---|---|---|
| I | The Rusted Sentinel | Order: a world that does not move cannot fall |
| II | Ysolde, the Ashen Duelist | Glory: a life is worth only as much as it shines |
| III | The Bellwarden | Memory: nothing should be forgotten, even if remembering drowns the living |
| IV | Morrow, the Lantern Hunter | Strength: the only law is that the strong survive |
| V | The Hollow King | Rule: someone must reign, so it may as well be the one who wants it most |
| VI | The Mirror Wanderer | None: it wears your face and asks what you are fighting for |
| VII | The Unlit | Rest: the kindest world has no ideals left to fight over |

- A **prologue** opens a new game, and each chapter opens with a card about its place and champion.
- Before the first fight with each champion there is a short exchange. As each champion falls,
  they speak their last words.
- The map shows the **road**: a pip for each chapter, ending at the Hearth, and how many stops are
  left.

## The campaign

The map header also shows how many bosses are down and how many relics you have found.

| Chapter | Region | Foes | Boss | Boss reward |
|---|---|---|---|---|
| I | The Sunken Gate | Drowned Thrall, Rust Hound, Gate Pikeman | The Rusted Sentinel | Greatsword, flask |
| II | The Ashen Court | Ashen Courtier, Court Shieldbearer (blocks a lot), Ember Acolyte (fire bolts) | Ysolde, the Ashen Duelist | Rapier, flask |
| III | The Drowned Belfry | Belfry Hound, Belfry Brute, Toll Knight | The Bellwarden | Flask |
| IV | The Lantern Marsh | Stronger hounds, acolytes, pikemen | Morrow, the Lantern Hunter (spear and lantern bolts) | Lantern Oil, flask |
| V | The Hollow Keep | Stronger shieldbearers, Toll Knights, brutes | The Hollow King (a giant with a maul) | Hollow Crown |
| VI | The Glass Stair | Stronger courtiers and packs | The Mirror Wanderer (fights like you) | Mirror Shard, a third relic slot, flask |
| VII | The Unlit Hearth | The strongest of everything | Hall of Echoes, then The Unlit | Eternal Ember, then the ending |

- **Map**: each chapter is a path of nodes: fights (one foe, or several in a row), a chest, two
  shrines and a boss at the end. Clear a node to unlock the next. You can replay cleared fights to
  farm embers.
- **Health carries over** between fights, and flasks only refill at a shrine.
- **Shrines**: resting fully heals you, refills flasks and makes the shrine your respawn point.
  At a shrine you can spend embers to level up (Vigor = health, Endurance = stamina, Strength =
  damage and posture damage), reinforce weapons (+12% damage and +8% posture damage per level) and
  buy weapons from the merchant.
- **Death**: you wake at your last shrine. Your embers stay where you fell. Win that fight to take
  them back. Die again first and they're gone.
- **Getting stronger**: foes in chapters IV to VII are tougher copies (about 15% more health and 7%
  more damage per chapter, with slightly quicker windups). You keep up through levels, weapon
  reinforcement, flasks (3 at the start, up to 8 from bosses) and relics.

### Relics

Relics are passive boons found in chests and dropped by bosses. You can equip two at a time, three
after the Mirror Wanderer, and swap them from the Character screen at any time.

| Relic | Where | Effect |
|---|---|---|
| Ember Sigil | Chest, ch. II | Foes drop 25% more embers |
| Drowned Pact | Chest, ch. III | Take 15% less damage |
| Marsh Heart | Chest, ch. IV | Stamina returns 30% faster |
| Lantern Oil | Morrow | Flasks heal an extra 15% of max health |
| Steady Hand | Chest, ch. V | Parry window 25 ms longer |
| Hollow Crown | The Hollow King | 25% more posture damage |
| Glass Edge | Chest, ch. VI | Ripostes deal 50% more damage |
| Mirror Shard | The Mirror Wanderer | Every evade restores 15 stamina |
| Bell Fragment | Chest, ch. VII | Perfect parries heal 4% of max health |
| Eternal Ember | Hall of Echoes | 15% more damage |
| Heart of the Flood | Chest, ch. VII | +30 max health |

### The finale and the ending

Chapter VII ends with two boss nodes:

- **Hall of Echoes**: the Rusted Sentinel, Ysolde and the Bellwarden back to back, each *Ascended*
  with new combos (for example the Sentinel's Rusted Whirl, Ysolde's Ashen Waltz, the Bellwarden's
  Death Knell).
- **The Unlit**: the final boss, with three phases. It gets a new set of attacks at half health
  and again at a quarter, and hits harder and faster each time.

Beating the Unlit brings you to the cold Hearth with the last ember in the world, and you choose
what to do with it. There are three endings:

- **The Shared Flame**: kindle it for everyone, and let people keep arguing over what it is for.
- **The New Champion**: keep it for your own ideal, and know someone will one day come to take it.
- **The Long Quiet**: let it go out, and end the war over what it should burn for.

Each ending shows your totals (level, time in battle, foes felled, parries, ripostes, deaths, relics
found and endings seen). Beat the Unlit again to choose a different one. The title screen shows how
many endings each save has seen.

### Beyond the Unlit (post-game)

After the ending, an eighth map region opens: endless procedural floors.

- **Floor layout**: each depth has a shrine, five fights, a cache of embers, a second shrine and a
  boss. Beat the boss to go one depth deeper. Your deepest cleared depth shows on the title screen.
- **Scaling**: per depth, foes have about 18% more health, 8% more damage and 5% more posture, and
  their windups get about 2.5% shorter (down to 72% of normal). Ember rewards grow 20% per depth.
- **Bosses** rotate through all six story bosses with their Ascended movesets. Every 5th depth is
  a Gauntlet: two bosses back to back. After the first lap they're *Eternal* and open the fight
  with their phase-two moves too.

## Look

Each chapter has its own mood: a golden-hour sunset with drifting petals (I), a moonlit night
with embers rising from the burning palace (II), a crimson moon in the rain (III), a firefly dusk
over the marsh (IV), a violet lightning storm (V), a bright crystal dawn (VI) and a starfield with
aurora and shooting stars (VII). The hero wears a crimson cloak, and boss phases shift the colour
of the scene (red in phase two, gold in the final boss's last phase). The moods live in `MOODS`.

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

Phones also vibrate on each of these where the browser supports it.

## Weapons

Light weapons are quick and cheap but barely dent posture. Heavy weapons wind up longer, so you're
exposed while they land, and they cost more stamina both to swing and to dodge with. In return
they deal big damage and posture damage:

- **Crushing guards**: a heavy hit on a blocking foe still does its full posture damage.
- **Staggering lesser foes**: a hit whose posture damage reaches a lesser foe's poise knocks it
  out of its attack. Bosses can't be staggered this way.

| Weapon | How to get it | Damage | Posture | Stamina / swing | Dodge cost | Lands after | Parry window |
|---|---|---|---|---|---|---|---|
| Short Dagger | Chest, Sunken Gate | 7 ×4 | 3 | 8 | 18 | 110 ms | +30 ms |
| Ashen Rapier | Ysolde | 10 ×3 | 4 | 11 | 20 | 130 ms | +20 ms, parries do 45% more posture |
| Wanderer's Longsword | Starting weapon | 12 ×3 | 6 | 14 | 22 | 165 ms | +0 |
| Woodcutter's Axe | Merchant, 450 | 21 ×2 | 12 | 22 | 25 | 310 ms | −15 ms |
| Sentinel Greatsword | Rusted Sentinel | 26 ×2 | 15 | 27 | 27 | 370 ms | −15 ms |
| Warmaul | Merchant (Ashen Court on), 1100 | 35 ×1 | 24 | 33 | 30 | 460 ms | −25 ms |

## How a fight works

- **Telegraphs**: every enemy strike shows a glint at the weapon tip (or the hound's jaws) 300 ms
  before it lands, even when the foe holds its swing. Acolytes' fire bolts arrive exactly as the
  hit lands.
- **Posture**: parries fill it a lot, perfect parries (the first half of the window) fill it more,
  and landed or blocked hits fill it a little. It drains when you let up. A full bar staggers the
  foe for 2.6 s.
- **Openings and guarding**: what your hit does depends on what the foe is doing when it lands.
  - *Recovering* after a combo (or flinching): the hit always lands, with 130% posture damage.
  - *Winding up* an attack: the hit lands with 60% posture damage.
  - A hit that lands on a lesser foe that is winding up or on guard knocks it out of its swing if
    the hit's posture damage reaches the foe's poise. Bosses can't be knocked out this way.
  - *On guard* (standing between attacks): it may block. The chance is the foe's `block` value
    (0 for hounds up to 65% for the Court Shieldbearer), plus 22% for every hit it has already
    blocked in that guard, so mashing gets blocked more and more. The streak resets when it attacks.
    A block does no damage and knocks you back, but still deals 60% posture damage (100% with a heavy
    weapon: "Guard crushed"). After two blocks in a row, or 35% of the time, it answers with a quick
    counter.
  - *Roaring* into a new phase: hits bounce off.
  - *Staggered*: your next hit is a riposte.
- **Phase two**: at half health each boss gets faster and adds new attacks. The final boss has a
  third phase at a quarter.

## Modes

- **Guided**: 230 ms parry window, 380 ms of dodge invulnerability, 25% less damage taken, and a ring
  that closes as each strike lands.
- **Classic**: 155 ms parry window, 300 ms of invulnerability, full damage, no ring.

## Tuning

All the numbers are near the top of the script: `MODES`, `PLAYER`, `WEAPONS`, `ENEMIES`
(each attack is a list of hits: `H(windup ms, 'n' | 'p', damage, animation)`), `RELICS` and
`REGIONS` (the chapters). A debug handle, `window.__riposte`, exposes game state for automated testing.
