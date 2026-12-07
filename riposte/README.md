# Riposte

A pocket boss-duel game about parrying and dodging, built for phones. The whole game is one HTML
file (`index.html`): no build step, no dependencies, no assets.

## Play

Open `index.html` in a mobile or desktop browser. To play on a phone, serve the folder over your
network:

```bash
cd riposte
python3 -m http.server 8000   # then open http://<your-computer-ip>:8000 on your phone
```

On iOS, "Add to Home Screen" gives a full-screen version. It works in portrait and landscape.

## Controls

| Button | Keyboard | What it does |
|---|---|---|
| Parry  | K / X | Tap as a strike lands. Works on strikes with a **white glint**. Fills the boss's posture bar. |
| Dodge  | Space / L / C | Backstep you can't be hit during. The only answer to strikes marked with a **red !**. |
| Attack | J / Z | Up to a 3-hit combo. After a posture break, Attack does a riposte (18% of the boss's health). |
| Heal   | H / V | 3 flasks per fight, +42 HP. Slow to drink, and a hit interrupts it. |

Esc or P pauses.

## How the fight works

- **Stamina** (green bar): attacking and dodging cost stamina, and a parry costs a little. It refills
  shortly after you stop.
- **Telegraphs**: every boss strike shows a glint at the weapon tip 300 ms before it lands, even when
  the boss holds its swing to throw off your timing. White means you can parry it. A red **!** at the
  start of the windup means you can't, so dodge.
- **Posture** (gold bar under the boss's health): parries fill it a lot, perfect parries (the first half
  of the window) fill it more, and blocked or landed hits fill it a little. It drains when you let
  up, and more slowly the more the boss is wounded. A full bar staggers the boss for 2.6 s.
- **Openings**: hitting a boss while it recovers after a combo always lands. Swing at a boss that's on
  guard and it may block, knock you back and counter-attack.
- **Phase two**: at half health each boss gets faster and adds new attacks.

## Modes

- **Guided**: 230 ms parry window, 380 ms of dodge invulnerability, 25% less damage taken, and a ring
  around you that closes as each strike lands.
- **Classic**: 155 ms parry window, 300 ms of invulnerability, full damage, no ring.

## Bosses

1. **The Rusted Sentinel**: slow greatsword knight. A good place to learn parry timing.
2. **Ysolde, the Ashen Duelist**: fast rapier strings, a delayed lunge and a low sweep.
3. **The Bellwarden**: a giant with a bell hammer. Heavy hits and long, delayed combos.

Beating a boss unlocks the next. Progress and best times are saved in the browser (localStorage).

## Tuning

All the numbers are near the top of the script in `index.html`: `MODES` (timing windows), `PLAYER`
(stamina, costs, attack timings) and `BOSSES` (health, posture, and each attack as a list of hits:
`H(windup ms, 'n' | 'p', damage, animation)`).

A debug handle, `window.__riposte`, exposes the game state for automated testing.
