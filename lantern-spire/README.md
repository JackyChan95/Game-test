# Lantern Spire

A short, hard platformer about carrying a lantern to the top of a tower. It takes its tone from
Dark Souls and Cuphead: every enemy has a tell, the boss has learnable patterns, and the punishment
is fair. It borrows one idea from climbing games like Only Up (a tall vertical climb) but refuses
the part that makes those games rage bait: you never lose minutes of progress to one slip.

Plain HTML5 canvas and JavaScript. No build step, no dependencies.

## Play

Open `index.html` in a browser. Or serve the folder: `npx serve lantern-spire` or
`python3 -m http.server -d lantern-spire`.

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Move | Arrows / WASD | Stick / D-pad | ◀ ▶ |
| Jump (hold to go higher) | Space / Z | A | JUMP |
| Strike (hold Up or Down to aim) | X / J | X | HIT |
| Dash (8 directions, untouchable mid-dash) | C / K / Shift | RB / RT | DASH |
| Deflect | V / L | LB / LT | GUARD |
| Mend (hold, standing still) | F / Q | Y | MEND |
| Pause / Sound | Esc, P / M | Start | II |

## How it stays fair

- **Every attack has a tell.** Spitters glow before they fire, wisps flare before they dive, crushers
  shake before they drop, and the Bell Warden crouches, glows or flashes its eye before every move.
  Falling orbs in the boss fight show their column on the floor first.
- **Colour and shape both carry meaning.** Gold orbs are ringed diamonds and can be deflected back at
  whoever threw them. Red orbs are spiked balls and can only be dodged.
- **Small hitbox, generous input.** Your hitbox is smaller than your sprite, spike hitboxes are inset,
  and jumps forgive late presses (coyote time) and early presses (input buffering).
- **Short setbacks.** Spikes and long falls cost one flame and put you back on the last solid ground
  you stood on. Only losing all three flames sends you to the last lantern, and respawning takes about
  a second. Lanterns are close together.
- **The Spire won't let you fall far.** A drop of more than 12 tiles counts as a fall, so one missed
  wall jump never costs the whole climb.
- **No contact damage from an idle boss.** The Warden hurts you only while it is lunging or slamming,
  and both attacks leave it open for a moment afterwards.

## Systems

- **Flames (health):** 3. Lanterns refill them.
- **Flasks:** 2. Hold Mend for under a second to restore a flame. Lanterns refill flasks.
- **Embers:** each successful deflect gives one; three refill a flask. A deflect also restores your dash.
- **Pogo:** a downward strike on an enemy bounces you up and restores your dash.

## Chapters

1. **The Outer Gate:** movement, dashing, wall climbing, cracked stone, and a low-ceiling dash gap.
2. **The Drowned Cloister:** spitters and deflecting, moving ledges over spikes, fire chains, crushers.
3. **The Spire:** a vertical climb with two wall-jump shafts, a rising ledge past a fire chain, and wisps.
4. **The Belfry:** the Bell Warden, three phases. Lunges (jump over, dash through, or deflect it for a
   stagger), leaping slams with shockwaves, tolls of falling orbs, and aimed volleys.

Progress (unlocked chapters, best full-run time) is kept in the browser's local storage.

## Editing levels

Levels live in `levels.js` as rows of text, one character per 16px tile. The legend is at the top of
the file. Jump height is just under 4 tiles, so keep climbs to 3. A running jump clears 4 tiles; a
jump plus dash clears about 7.
