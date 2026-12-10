# Lantern Spire

A short, hard platformer about carrying a lantern to the top of a tower. It takes its tone from
Dark Souls and Cuphead: every hazard has a tell, the boss has learnable patterns, and the punishment
is fair. There is no fighting, only movement. It borrows one idea from climbing games like Only Up
(a tall vertical climb) but refuses the part that makes those games rage bait: you never lose minutes of progress to one slip.

Plain HTML5 canvas and JavaScript. No build step, no dependencies.

## Play

Open `index.html` in a browser. Or serve the folder: `npx serve lantern-spire` or
`python3 -m http.server -d lantern-spire`.

Pure parkour: you can run, jump and dash. There is no combat.

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Move | Arrows / WASD | Stick / D-pad | Left thumb, anywhere on the left |
| Jump (hold to go higher) | Space / Z | A / Y | Touch the right side |
| Dash (aim in 8 directions; you can't be hurt mid-dash) | X / C / K / Shift | X / B / RB / RT | Flick the right side |
| Pause / Sound | Esc, P / M | Start | II |

**Touch controls.** There are no buttons to find. The left ~45% of the screen is a floating stick:
put your thumb down anywhere there and it appears under it, following your thumb if you drift too
far. The rest of the screen is one surface for your right thumb:

- **Touch anywhere** to jump. It fires the instant your thumb lands; keep holding to jump higher.
- **Flick** in any direction to dash that way (8 directions; straight flicks get extra leeway, so a
  slightly crooked one still goes straight). Touch-and-flick in one motion is a jump into a dash,
  and one touch can chain flicks. A slow drag is ignored, so resting your thumb never dashes.

A faint ring shows where each touch or flick registered. A short guide sits at the bottom of the
screen for the first 25 seconds.

**Full screen.** The game fills the window. Its view widens to match the screen's shape, so a wide
phone held sideways shows more of the level instead of black bars. The first touch, or the `[ ]`
button, asks the browser for true full screen where that's allowed.

## How it stays fair

- **Every hazard has a tell.** Turrets glow before they fire, crushers
  shake before they drop, and the Bell Warden crouches, glows or flashes its eye before every move.
  Falling orbs in the boss fight show their column on the floor first.
- **Turrets keep a fixed beat.** They always fire left on the same rhythm, so you can learn the timing.
- **Small hitbox, generous input.** Your hitbox is smaller than your sprite, spike hitboxes are inset,
  and jumps forgive late presses (coyote time) and early presses (input buffering).
- **Short setbacks.** Spikes and long falls cost one flame and put you back on the last solid ground
  you stood on. Only losing all three flames sends you to the last lantern, and respawning takes about
  a second. Lanterns are close together.
- **The Spire won't let you fall far.** A drop of more than 12 tiles counts as a fall, so one missed
  wall jump never costs the whole climb.
- **No contact damage from an idle boss.** The Warden hurts you only while it is lunging or slamming.

## Systems

- **Flames (health):** 3. Lanterns refill them.
- **Dash:** one charge, shown by the blue square in the corner. Landing or sliding down a wall restores it.

## Chapters

1. **The Outer Gate:** movement, dashing, wall climbing, cracked stone, and a low-ceiling dash gap.
2. **The Drowned Cloister:** turrets, moving ledges over spikes, fire chains, crushers.
3. **The Spire:** a vertical climb with two wall-jump shafts, crumbling stone, and a rising ledge past a fire chain.
4. **The Belfry:** the Bell Warden. You can't fight it. Reach 9 glowing bells while it lunges, slams
   out shockwaves, drops orbs and fires volleys. Each bell appears away from you, and it gets
   faster every three bells.

Progress (unlocked chapters, best full-run time) is kept in the browser's local storage.

## Editing levels

Levels live in `levels.js` as rows of text, one character per 16px tile. The legend is at the top of
the file. Jump height is just under 4 tiles, so keep climbs to 3. A running jump clears 4 tiles; a
jump plus dash clears about 7.
