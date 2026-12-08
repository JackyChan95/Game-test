# Riposte

A pocket action RPG about parrying and dodging, built for phones. Fight your way through three
regions of lesser foes, rest at shrines, level up, choose your weapon, and take on each region's
boss. The whole game is one HTML file (`index.html`): no build step, no dependencies, no assets.

## Play

Open `index.html` in a mobile or desktop browser. To play on a phone, serve the folder over your
network:

```bash
cd riposte
python3 -m http.server 8000   # then open http://<your-computer-ip>:8000 on your phone
```

It works in portrait and landscape. Progress saves in the browser (localStorage, key `riposte.v2`).

## Controls

| Button | Keyboard | What it does |
|---|---|---|
| Parry  | K / X | Tap as a strike lands. Works on strikes with a **white glint**. Fills the foe's posture bar. |
| Dodge  | Space / L / C | Backstep you can't be hit during. The only answer to strikes marked with a **red !**. |
| Attack | J / Z | Your weapon's combo. After a posture break, Attack does a riposte. |
| Heal   | H / V | Drink a flask (+42% of max health). Slow, and a hit interrupts it. |

Esc or P pauses. From the pause menu you can flee back to the map.

## The journey

- **Map**: each region is a path of nodes: fights (one foe, or several in a row), a chest, two
  shrines and a boss at the end. Clear a node to unlock the next. You can replay cleared fights to
  farm embers.
- **Health carries over** between fights, and flasks only refill at a shrine.
- **Shrines**: resting fully heals you, refills flasks and makes the shrine your respawn point.
  At a shrine you can spend embers to level up (Vigor = health, Endurance = stamina, Strength =
  damage and posture damage) and buy weapons from the merchant.
- **Death**: you wake at your last shrine. Your embers stay where you fell. Win that fight to take
  them back. Die again first and they're gone.
- **Bosses** drop a unique weapon and an extra flask, and open the next region.

| Region | Foes | Boss |
|---|---|---|
| The Sunken Gate | Drowned Thrall, Rust Hound, Gate Pikeman | The Rusted Sentinel |
| The Ashen Court | Ashen Courtier, Court Shieldbearer (blocks a lot), Ember Acolyte (fire bolts) | Ysolde, the Ashen Duelist |
| The Drowned Belfry | Belfry Hound, Belfry Brute, Toll Knight | The Bellwarden |

## The ending and the Endless Descent

Beating the Bellwarden for the first time ends the story with a short epilogue and your journey's
totals (time in battle, foes felled, parries, ripostes, deaths). It also opens a fourth map
region, **the Endless Descent**: procedurally built floors that never run out.

- **Floor layout**: each floor (depth) has a shrine, five fights, a cache of embers, a second shrine and
  a boss. Beat the boss to go one depth deeper. Your deepest cleared depth shows on the title
  screen.
- **Scaling**: per depth, foes have about 18% more health, 8% more damage and 5% more posture, and
  their windups get about 2.5% shorter (down to 72% of normal). Ember rewards grow 20% per depth,
  so the numbers keep climbing on both sides.
- **Bosses** rotate: Rusted Sentinel, **Morrow the Lantern Hunter** (new: spear and lantern bolts),
  Ysolde, **The Hollow King** (new: a giant with a maul), Bellwarden, **The Mirror Wanderer**
  (new: fights like you). Every 5th depth is a Gauntlet: two bosses back to back.
- **Same bosses, more movesets**:
  - *Ascended*: the three story bosses return with new combos added to their movesets (for example
    the Sentinel's Rusted Whirl and Gate Breaker, Ysolde's Ashen Waltz, the Bellwarden's Death Knell).
  - From the second time through the rotation, every boss is Ascended and opens the fight with its
    phase-two moves too.
  - From the third time on they're *Eternal*.
- **More flasks**: every 3rd depth adds a flask, up to 8.
- **Reinforcing weapons**: at any shrine, spend embers to reinforce a weapon (+12% damage and +8%
  posture damage per level, no cap). The cost grows 45% per level.
- **Dying in the Descent** sends you back to that floor's shrine, as in the story.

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
- **Openings**: hits during a foe's recovery always land. Swing at a foe that's on guard and it may
  block, knock you back and counter-attack.
- **Phase two**: at half health each boss gets faster and adds new attacks.

## Modes

- **Guided**: 230 ms parry window, 380 ms of dodge invulnerability, 25% less damage taken, and a ring
  that closes as each strike lands.
- **Classic**: 155 ms parry window, 300 ms of invulnerability, full damage, no ring.

## Tuning

All the numbers are near the top of the script: `MODES`, `PLAYER`, `WEAPONS`, `ENEMIES`
(each attack is a list of hits: `H(windup ms, 'n' | 'p', damage, animation)`) and `REGIONS` (the
map). A debug handle, `window.__riposte`, exposes game state for automated testing.
