# Hollow Acre

A farming roguelike for the browser. You inherit a small farm, and with it an old pact: at the end of
every season, the Hollow under the hill takes a tithe of gold. Grow crops, dig through the Hollow for ore
and gems, and earn enough to pay it, or lose the farm. Each run is a new heir, and the family's
heirloom seeds carry over to make the next heir stronger.

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
cd hollow-acre
python3 -m http.server 8000   # then open http://localhost:8000
```

Everything is drawn and synthesised in code: the pixel art in `js/art.js`, the sound and music in
`js/audio.js`. The only thing fetched from the network is the font (Jersey 15 and Pixelify Sans from
Google Fonts), with system fonts as the fallback.

## How a run works

- **Seasons and tithes.** A season lasts 7 days. At the end of day 7 the tithe is taken straight from
  your purse, after the night's shipping is paid: 250g in spring, 900g in summer, 3,000g in fall and
  6,500g in winter. Pay all four to win. Then retire, or keep farming in endless mode, where each
  tithe is 55% bigger than the last.
- **Blessings.** Each tithe you pay earns a choice of blessings (31 in all, one of them a cursed pact).
  Relic chests on every fifth floor of the Hollow give one more.
- **Heirs.** Each run starts by picking one of three heirs. Each has a trait such as Green thumb, Miner's
  child or Insomniac.
- **Family.** When a run ends, the family keeps heirloom seeds: 3 per tithe paid, 1 per 1,000g earned,
  2 per five floors reached, and 10 for a win. Spend them on 13 upgrades that help every later heir.

### The farm

Till grass with the hoe, plant, and water. Watered crops grow overnight. There are 16 crops across the
four seasons, plus two that grow in any season and only come from the Hollow. Crops wither when the
season turns unless they also grow in the next one. Put harvests in the shipping bin; they sell while
you sleep. The peddler's stock changes every season. Crows eat unguarded crops, so craft a scarecrow.
Sprinklers water for you. Forage and glinting patches of earth turn up every morning.

Weather and daily events: rain waters the field. Some mornings a fairy speeds up crops, a meteor lands
on the farm, the peddler holds a sale, forage grows everywhere, or a tremor makes the Hollow's gems
glitter.

### The Hollow

The cave in the north-east leads down. Every floor is generated anew: break rocks for stone, ore and
gems, and find the ladder down by mining or fighting. Mosslings, gloombats, rootcrawlers, stone mimics
and wisps live there, and they get tougher the deeper you go. The cave itself changes every five floors,
and each fifth floor holds a waystone (start from that floor next time) and a relic chest. If your
health runs out, you wake up at home, poorer.

## Controls

| | Keyboard and mouse | Touch |
|---|---|---|
| Move | WASD or arrow keys | Drag on the left side of the screen |
| Use what you hold, harvest, open | Space, J or left click | Use button, or tap a tile beside you |
| Look, climb, check a crop | E, K or right click | Act button |
| Hotbar | 1 to 0, Q and R, mouse wheel | Tap a slot |
| Eat | F | Eat button |
| Bag and crafting | Tab, I or B | Bag button |
| Pause, mute | Esc or P, M | Menu button |

Holding Use repeats tool swings and planting, so you can walk along a row.

## Code

Plain JavaScript in classic scripts. They share globals and load in this order:

| File | What it holds |
|---|---|
| `js/core.js` | Seeded random numbers, formatting, the event bus, safe `localStorage` |
| `js/data.js` | All content and tuning: crops, items, recipes, blessings, traits, family upgrades, monsters, tithes |
| `js/art.js` | Every sprite, drawn pixel by pixel on first use and cached |
| `js/world.js` | Farm and Hollow floor generation |
| `js/game.js` | The rules. Reads and writes the run state `S` and never touches the DOM |
| `js/render.js` | Camera, y-sorted sprites, particles, day and night lighting, weather |
| `js/audio.js` | Sound effects and generative music with WebAudio |
| `js/input.js` | Keyboard, mouse, touch joystick and buttons |
| `js/ui.js` | HUD, menus, and the flow from one day to the next |
| `js/main.js` | Boot and the main loop |

The rules talk to the screen only through `emit()` events. That keeps `game.js` testable in Node
without a browser. The run is saved to `localStorage` every morning (`hollow-acre.run.v1`), and the
family's progress after every run (`hollow-acre.family.v1`).
