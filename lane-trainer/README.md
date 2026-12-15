# Lane trainer

A browser trainer for last hitting and wave management in League of Legends. It has one lane,
two turrets, minion waves and your champion. It is a standalone page with no build step and no
dependencies: open `index.html` in a browser.

```bash
# from the repository root
npm run test:lane                     # simulation tests (Node 20+)
python3 -m http.server -d lane-trainer 8000   # or just open lane-trainer/index.html
```

## What it does

- **Last hitting.** Right-click (or tap) an enemy minion to attack it, and the ground to move. Kills
  you land count as CS and gold. The panel tracks your last-hit rate, CS per minute, and the minions
  you missed: too early (you hit it, something else finished it), too late (it died before your
  hit landed) and lost to your turret. A white tick on each enemy health bar marks your attack
  damage, and the bar lights up when one hit kills. A shot from your turret on its way shows on the
  bar as the part it will remove.
- **Wave state.** The panel names the state of the wave: *Freezing*, *Freezable*, *Too big to
  freeze*, *Pushing to you*, *Slow push*, *Fast push*, *At their freeze spot*, *Crashing into your
  turret* or *their turret*, and *Even*. It shows minion counts and make-up for both waves, a
  strength meter with the freeze band marked, and a forecast ("If you only last hit, it reaches your
  turret in about 12 s") from running a copy of the lane 30 s ahead.
- **Freeze spots.** Each side's freeze spot (the stretch just outside its turret's range) is shaded
  on the lane and on the lane map, with live minion counts over the wave.
- **Pause.** P pauses. The lane stays visible, health numbers appear on every unit, the forecast is
  recomputed for the paused moment, and `.` steps a tenth of a second at a time. You can add minions
  while paused.
- **Controls.** Minions per wave for each side (melee, casters, cannon frequency), buttons to add
  single minions to either wave, the wave interval, waves on or off, and clearing the lane. Champion
  presets (ranged marksman, ranged mage, melee fighter) and sliders for attack damage, attack speed,
  range, windup, missile speed and move speed. Turrets can be made destructible and your champion
  can be made immune to damage.
- **Drills.** Free lane, under your turret, hold a freeze, slow push, crash and bounce, and break
  their freeze. Each sets up its opening waves and explains the goal.

## How the wave state is decided

The wave is the front group of minions on each side (groups split at gaps over 900 units). The
**strength ratio** is enemy health × damage per second over yours. With the waves in contact:

| State | Ratio (enemy ÷ yours) | Where |
| --- | --- | --- |
| Freezing | 1.2 – 2.8 | your half, at your freeze spot |
| Freezable | 1.2 – 2.8 | your half, not yet at the spot |
| Too big to freeze | over 2.8 | your half |
| Pushing to you | 1.2 or more | their half |
| Even | 1/1.2 – 1.2 | anywhere |
| At their freeze spot | 1/2.8 – 1/1.2 | their half, at their freeze spot |
| Slow push | 1/2.8 – 1/1.2 | elsewhere |
| Fast push | under 1/2.8 | anywhere |

Two or more minions in a turret's range (or one with the waves apart) is a crash. The 1.2 – 2.8 band
is roughly one to four extra enemy casters. No freeze holds forever on its own in the simulation:
it needs upkeep (killing an extra minion or tanking the wave when it drifts toward the turret),
which is what the forecast helps with.

## Model

Numbers are approximate early-game values: melee minions 477 health and 12 damage, casters 296 and
23, cannons 912 and 40; minions walk at 325 and acquire targets within 650. A turret shot takes
45% of a melee minion's health, 70% of a caster's and 14% of a cannon's. Minions fight minions
first: they never leave a minion to hit you, and target your champion only when no enemy minion is
in reach. Turrets keep their target and also prefer minions, so their turret shoots you only when
none of your minions are in its range. Attacks have a windup that a new command cancels (and
refunds), and projectiles travel to their target.

The lane, art and champions are original to this trainer.

## Files

- `index.html`: page markup and styles.
- `sim.js`: the simulation, with no DOM access. Loaded by the page as `window.LaneSim` and by the
  tests through `require`. Deterministic: the same inputs give the same lane.
- `game.js`: drawing, input, panel and settings (saved in `localStorage`).
- `test/sim.test.js`: tests for turret shots, last-hit scoring, attack cancelling, minion targeting,
  wave balance, scenario verdicts and the forecast.
