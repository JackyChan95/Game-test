# Lantern & Loam

A cozy-but-competitive incremental game for phones. You answer an ad for a broken glasshouse in
Wickhaven, a harbor town where glowblooms drink light all year and give it back in the dark. Grow
glowblooms, press the town's small moments into keepsakes that make the glasshouse glow warmer, and
enter the Lantern League against Juniper Vale, three-time champion and the grower next door.
No combat, no fail states, no streaks, no ads, no purchases. Time away is rewarded.

Built with Expo (SDK 58), React Native, TypeScript, Expo Router, Zustand and Reanimated. Runs on iOS,
Android and web.

## Run it

```bash
npm install
npx expo start              # press w for web, or scan the QR code with Expo Go
npm test                    # 170 Jest tests (game logic, content, hooks)
npm run typecheck
npm run sim                 # balance sim: 200 luck seeds across 4 workers (~30 s)
npx tsx scripts/sim.ts --seeds 40 --markdown   # quicker, Markdown output
```

To host the web build as a single page with its files beside it (for example as a claude.ai
artifact), run `npm run web:artifact`. It exports to `dist/` and writes `web-artifact/`:
`lantern-and-loam.html` plus `js/` and `assets/`. The page works from any address and saves to that
browser's local storage. `scripts/web-artifact.js` explains what it rewrites.

The debug screen (development builds only) is in Journal → Settings → Debug tools: add
currencies, skip 1 m / 1 h / 8 h as time away, jump to any Year and season, set the chapter or Lamp
Rose stage, grant keepsakes, replay any scene, and run one Year of the sim bot.

## What's in it

**Glasshouse (home).** A short bar (Glow, Glow/s, the Year and the season goal) and the garden stay
pinned at the top while everything else scrolls beneath; Petals, Stamps and Seeds head the list. The garden grows as you plant: every plant has its own spot, and the
scene is built in bands so a full glasshouse reads as one picture (Lantern Gourds hang in a swag
along the eave beam like a string of lanterns, later plants grow in matching terracotta pots on the
back shelf with the weeping willow in a half-barrel behind the swag, the first plants fill a timber
planter at the front, and Glowmoss spills over its rim). Every glow is warmed a little toward the
same lantern light, and a little evening haze sets the shelf back behind the planter. Each plant
fills in with every few you buy; empty pots wait on the shelf for plants still to come. Each purchase pops with a ring of light, and each
milestone sends a wave of light through the glasshouse with "+10% all Glow". Stems sway, motes of light
rise (more as Glow/s climbs), blooms brighten at each milestone, and the weather outside follows the
season (petals, fireflies, falling leaves, snow on the roof). Bought tools appear in the scene and
cracked panes disappear as you mend them. Tap the glass to tend; tap the jar for the twig (tips and
the twig's lines appear in a small bubble in the garden, only when there's something to say). Tap the
Year in the bar for this Year's page in Wren's almanac (from Year 2). Below: the Lamp Rose track from
Chapter 9, Winter Rest after the Fair, plants with ×1 / ×10 / Next (up to the next milestone) / Max,
and upgrades. Each plant shows its share of your Glow, any weather on it this Year and, in Endless,
how many are established; the list can be shown in order or by most Glow. Which plant is worth
buying is left for the player to work out. Plants that overwintered out of their season stay on the
list (they still glow; more can be grown once their season comes).

**Years.** From Year 2 every Year has its own page in Wren's almanac: one boon and one challenge,
drawn fresh each Year and never the same as last Year's. Boons favour a plant (a Wet Spring: Lamp
Lilies ×2.5), a person (A Year for Friends: every Bond ×1.5) or a currency; challenges raise a
season's goal, halve tending or time away, or sharpen the judges. From Year 5 a harsh challenge joins
them (Gales halve your best plant, so it pays to back something humbler; Thin Light, Hard Ground, a
Long Winter, a Coastal Rivalry), and from Year 8 two. Every challenge adds 25% to the Seeds you take
into Winter Rest. The page opens from the Year in the top bar (a notice says so when a new Year's page
arrives); in Endless it also says what the garden carried over. The League board notes any weather
on the next event.

**Around Wickhaven.** With the Lamp lit (Endless), the town starts mending what the storm broke,
in the spirit of the twig in the jar: the Old Pier (Dilly), the Bandstand (Ansel), the School Garden
(Juniper), the Lighthouse Stair (Theo) and the Lantern Walk (Wren). Each has three or four stages;
each stage asks for a few things at once (an offering of Glow, so many of a plant growing, a Bond, a
place at an event, keepsakes, a season) and leaves something behind for good. Most stages help the
garden through Winter Rest: more of every plant overwinters (80% in all), the School Garden's lessons
keep plant care, and the Bandstand's instruments keep the mended panes and tools. The rest add all
Glow, Pebbles, Charm, Stamps, Seeds or time away. The projects are on the People page, each under the
person who leads it. Finishing a project plays its scene.

**Overwintering (Endless).** Years 1–4 always start over. In Endless, Winter Rest no longer clears
the glasshouse: a share of every plant overwinters, with the milestones its count reaches. It starts
at 20%, grows by 5% every Year by itself, and town projects (up to 80%) and Cold Frames in the Almanac
(16 ranks of 5%) add more, up to the whole garden. Of what overwinters, up to 25 of each plant are
established in the first Year, 50 in the second, and so on. Established plants don't push that
plant's price up, so the garden grows further every Year instead of stopping where prices stopped it
before (the bot's biggest plant: about 325 at the end of Year 5, 800 by Year 20). Goals keep pace:
they're unchanged in the first Year plants overwinter, then rise over the next two Years and keep
growing, a little more gently each Year after the fifth. The Winter Rest card shows what will
overwinter (with an example from your garden), how many will be established, and whether plant care
and tools stay.

**Windowsill.** Six slots read left to right (three open; slots 4, 5 and 6 open in Chapters 2, 4
and 5), Harmony, A Whole Day (all four times of day, in any order), Bonds, Correspondence and knacks,
a readout of what's active and what is one keepsake away, the People row, arrangements (up to 12,
named by you, with rename, save-over and delete, plus one-tap "Most Growth" and "Most Pebbles" for
this season's event, worked out from your collection),
the collection with filters and a rarity legend, and keepsake details (stats, level, bloom stars,
knack, which set and pair it belongs to, level up, read the moment). Tap a keepsake on the sill to
move it left or right or take it down; an empty slot lists keepsakes already on the sill too, to move
them there.

**People.** The People page (in the Journal, and linked from the Windowsill's People row) has a card
for each person: how things stand between you (sweetheart, friend, a letter waiting, or not yet), their
Bond, their season and plant, any hard season, and their town project; Wren's card has the Lantern
Walk. Four people you can grow close to, each a season, a plant and a portrait: Dilly
(postmistress; Spring; Lamp Lily, from her mother's lamp in the Post Office window), Ansel (baker and
beekeeper; Summer; Moonmelon, worked only by his grandmother's night bees), Juniper (three-time
champion; Autumn; Starthistle, Wren's first cutting to her) and Theo (lighthouse keeper; Winter;
Tidepool Orchid, the last thing from his father's lamp room). Wren, away at sea, has the willow.
Put two, four or all six of one person's keepsakes on the sill for a Bond, Close Bond or Full Bond:
their plant is lifted toward your best plant (a Full Bond the most, so a Lamp Lily can carry Year 4),
it arrives from Spring, and their part of town helps (Dilly: Stamps; Ansel: tending and Petals;
Juniper: Pebbles; Theo: time away). A sweetheart's Bond counts double. Each person also has three
scenes of their own: why their plant matters (when you grow ten of it), a hard season in their
season of Year 2, and its mend. While they struggle their plant glows at half strength, with the
reason on the plant list, a card on the Glasshouse and their plant dimmed in the garden. Visit them
(Petals) or keep them company with one of their keepsakes on the sill (two, twice as fast), or let
the season end; afterwards their plant glows ×2 for good. Every keepsake card shows its person's
portrait and, for pairs, a ½ badge; each person's sheet (tap them on the People row, the Pressbook
or the hard-season card) shows their plant and why, their Bond tiers with live numbers, their set,
their pairs, and their scenes to read again. Once you answer someone's Correspondence, they have
two more scenes in their season, a Year apart, with lines that differ for a friend and a sweetheart.
Answering someone's letter makes you close: their Bond counts one tier higher (a Bond with none of
their keepsakes on the sill, a Full Bond from four), and if you answered as something more, it also
counts double. There is one sweetheart at a time; answering another letter with something more makes
the old one a friend, and the answer screen says so. Each person's sheet explains how their letter
comes (both halves of their pair on the sill together) and lets you read it again to change your
answer. Each person also has a
ninth keepsake, a Gilded one that turns up in envelopes after the story's finale.

**Post.** Envelopes one at a time or in tens (a ten always has a Watercolor or better), rates and
pity always on screen, the featured companion, pair weighting ("the reply is on its way"), Special
Order slips, gift bundles, and the Daily Post (once per real day, no streaks). Envelopes slide out
of Dilly's satchel; a Gilded warms slowly at the seal.

**League.** The board with all eight glasshouses ranked for the next event and your live
projection ("Enter now: 1,034 Pebbles, 5th"), the Pebbles breakdown, Enter, and past results.
Results play as the harbor walk: lanterns, pebble bowls, the ranking, banter from whoever placed
just above and below you, rewards, and cake at Ansel's losers' table for last place. In Endless the
coastal growers join the board with portraits of their own; once their town's lamp is relit they talk
to you as friends.

**Journal.** Chapters (all replayable, plus bonus scenes and Correspondence epilogues), the
Pressbook (every keepsake, silhouettes for missing ones, story titles hidden until earned), Wren's
Almanac (from Chapter 5; its Coast branch opens with Endless and never runs out), and Settings.

**Story.** 12 chapters over 4 Years and five more in Endless (Act IV), the Upset bonus scene, 43
keepsake moments, 20 scenes of the four people's own (their plant, their hard season, the mend, and
two after their letter), four Correspondence epilogues ending in a friend-or-something-more reply, Wren's postcards, banter for
seven rivals (Juniper's warms by Year and turns rival-friend at Chapter 10), sweetheart variants for
banter, Daily Post sign-offs and the finale, town news, offline notes and twig lines. The story
overlay is a storybook panel over a time-of-day gradient with the speaker's portrait: tap to
advance, hold to skip, auto mode.

**Settings.** Haptics, sound (off by default: rain on glass, a kettle, one chime for a Gilded),
scientific notation, motion (follow device / reduce / full), story auto-advance, names for the board
and share codes, Visiting Growers (export your best Fair as a code, add a friend's), save export and
import as a text code, and start over behind a confirmation.

**Endless.** After Chapter 12 the Coastal League joins: Nell Carrow of Saltmarsh, Wynn Talbot of
Gull's Reach and Augustin Ferro of Port Ember. Every harbor on the coast had a lamp like Wickhaven's,
and the same storm put them all out. **Act IV** (Chapters 13–17): letters arrive from the coast; beat
each grower at a Summer Show, Harvest Show or Fair and you carry a Rose cutting to relight their
town's lamp (the Marsh Light, the Cliff Light, the Foundry Light). Each relit lamp adds Pebbles at
every event and brings that town's plant (Marsh Candle, Cliff Thrift, Foundry Fig: tiers 12–14).
Winning a Fair against the whole coast ends the act. Plant tiers 9–11 (Saltglass Reed, Fogbell,
Ember Kelp) still arrive in Year 5. Wren's Almanac grows a **Coast** branch whose ranks never run
out: Lantern Craft (+4% Pebbles), Heirloom Strains (+20% all plants) and Pressed Deeper (every
keepsake can level 5 higher), plus Cold Frames (16 ranks, each letting 5% more of every plant
overwinter; no use buying once the whole garden does). Keepsakes, scenes and rivals are typed data,
so new sets drop in as content.

## Layout

```
app/                  Expo Router screens: (tabs)/index, windowsill, post, league, journal/*, debug
src/core/             Pure TypeScript game logic (no React Native imports): unit-tested, and run
                      headless by the sim. game.ts is the entry point the UI and bot drive.
  num.ts              All currency math and formatting (drop-in point for a big-number library)
  economy.ts          Plants, tending, upgrades, derived Glow/s     offline.ts  Time away
  sill.ts / windowsill.ts  Synergies, knacks, readout / placing and arrangements
  keepsakes.ts / post.ts   Stats, levels, stars / pulls, pity, Special Orders, Daily Post
  league.ts           Pebbles, rivals, board, entering, banter      seasons.ts  Goals, gating
  story.ts / sceneRunner.ts / scenesQueue.ts   Chapter triggers / scene cursor / scene queue
  winter.ts / almanac.ts / lampRose.ts         Winter Rest / Almanac / the Lamp Rose
  overwinter.ts       What Winter Rest keeps in Endless (prices of established plants: economy.ts)
  hearts.ts           The four people's own scenes, hard seasons and their help
  conditions.ts       Each Year's boon and challenges       restorations.ts  Around Wickhaven
  save.ts / base64.ts / share.ts               Versioned saves, migrations, export codes, share codes
  bot.ts              The headless player for the sim and the debug screen
src/content/          Typed data: plants, upgrades, keepsakes, scenes/, chapters, rivals, events,
                      almanac, characters, firsts, daily post, twig lines, conditions, restorations,
                      strings (all UI text), balance.ts
  scenes/             year1, years2to4, act4 (Endless), one file per person, hearts, after, wren, town
src/state/            Zustand store (immer), the 100 ms loop, AsyncStorage persistence, account saves
src/ui/               Components and procedural SVG art (plants, card faces, lanterns)
src/ui/garden/        The living garden on the home screen: layout, plant drawings, sky and frame,
                      particles (motes, weather) and growth bursts
scripts/sim.ts        Balance sim (Years 1–4)   routes.ts  One run per person   endless.ts  Years 5+
scripts/make-icons.js / make-sounds.ts      Asset generators
docs/sim-report.md    Latest sim report
```

Loop: a fixed 100 ms tick using measured delta time, paused in the background; on resume (and on
launch) the time away is credited as offline progress. On the web every screen ships in the main
bundle (`asyncRoutes` off in `app.json`): a screen loaded on demand renders at a priority React never
expires, and on a big late-game save the ten-a-second updates kept restarting it, leaving it blank. Saves are one versioned JSON blob in
AsyncStorage (with a backup), written every 10 s and on backgrounding; older saves migrate and missing
fields fill from a fresh game.

Account saves (`src/state/cloud.ts`): hosted as a claude.ai artifact, the browser's storage can be
cleared when the page updates, so the game also saves to the player's Claude account through the
artifact's `db` capability (`data/users/<id>/save`, private to each person). It's written every 30 s
and on leaving. On launch the device save and the account save are compared and the one played more
recently wins; with no device save, the game waits up to 3 s for the account before starting fresh,
and still switches if the account answers later. Nothing is written to the account until it has been
read, so a cleared device can't overwrite good progress. Settings shows which kind of save is in use.
Outside an artifact (the app, a local web build) this does nothing.

## The numbers

Every tunable lives in `src/content/balance.ts` (plus per-item data in the content files). The
formulas are the spec's, with the tuned constants below.

- **Plants** cost base × 1.15^owned. Each milestone (25, 50, 100, 150 and 200 owned, then every 50)
  doubles that plant and adds +10% to all Glow; the lifts add up across plants, so early plants stay
  worth growing.
  Milestones follow the owned count, so they reset with the plants. Plant gating repeats every Year
  (Spring plants first, new ones each season; Aurora Willow all Year from Year 2).
- **Tending**: 1 + 5% of Glow/s, with a 1.8% chance of a Petal (idle play reaches ~91% of active).
- **Upgrades**: Mend the Panes ×6 (each ×1.5), Plant care 4 ranks per plant (each ×3 for that plant
  and +2% to all Glow; 25 × base × 30^rank, needs 5 owned), Copper Watering Can, Rain Chain, Rain
  Barrel. 41 for the eight story plants.
- **Offline**: 60% efficiency for up to 8 h; bonuses add percentage points up to 100%.
- **Season goals** count Glow earned since the season began, so every season starts from zero. They
  come from a table by Year (spring / summer / autumn / winter), tuned so seasons last about the same:
  Year 1 3.3e8 / 5.4e11 / 1.5e13 / 2.55e14; Year 2 6.5e11 / 4.86e14 / 3.72e15 / 1.21e16; Year 3 1.56e15 /
  2.28e16 / 3.66e16 / 5.76e16; Year 4 2.86e16 / 1.19e17 / 1.47e17 / 1.86e17 (Years 2–4 rose ~20% to
  make room for each Year's boon). Later Years hold at Year 4's
  until the story is finished; Endless Years start at 3.9e19 / 9.8e19 / 1.1e20 / 1.22e20, grow ×1.3
  a Year, and ×8 more for each coastal plant you've been given (they arrive with Chapters 14–16; a
  chapter plays at an event, so the bigger goal starts with the next season).
- **Bonds** (2 / 4 / 6 of one person's keepsakes on the sill): their plant × scale × (best plant's
  rate ÷ theirs)^0.85, at least ×1.25 / ×2 / ×3. Scales: Dilly 0.06 / 0.5 / 1.2, Ansel 0.06 / 0.25 /
  0.9, Juniper 0.06 / 0.3 / 0.9, Theo 0.06 / 0.3 / 1.0 (in Year 3, a Full Bond is Lamp Lily ×40K,
  Moonmelon ×900, Starthistle ×30, Tidepool Orchid ×6). Their part of town: Dilly +10 / 25 / 50%
  Stamps; Ansel +10 / 25 / 50% tending and Petals; Juniper +10 / 25 / 45% Pebbles; Theo +2 / 4 / 8 h
  away and +10 / 25 / 40% away efficiency. A sweetheart doubles all of it. Any Bond brings their
  plant in from Spring.
- **Hard seasons**: from Year 2, 75 s into their season (once you grow their plant); their plant ×½
  until mended, then ×2 for good. A visit costs 30 × 3.8^(Year − 1) Petals; company takes 3 minutes
  of play per keepsake of theirs on the sill (two halve it); otherwise it mends when the season ends.
  Their plant scene plays at 10 of their plant; these scenes wait for a quiet moment (45 s apart).
- **Pebbles** = floor(32 × log10(1 + Glow/s) × (1 + Charm/100) × bonuses). Matching-hue keepsakes
  count ×1.3. Rivals: Year-1 Fair score × growth^(Year − 1) × event scale (×1.2 at a Show of their hue);
  1.55 a Year, Juniper 1.7. Wickhaven rivals stop improving after Year 4. The coast starts from its
  Year 5 Fair scores (Saltmarsh 12,500, Gull's Reach 14,500, Port Ember 16,500), grows ×1.15 a Year
  to Year 8, then ×1.03. Bonuses: each relit coastal lamp +4% Pebbles, the whole coast lit +8%,
  Lantern Craft +4% per rank.
- **Keepsakes** (Growth / Charm at level 1): Sketch 4% / 11, Watercolor 8% / 10, Gilded 15% / 18,
  Postmarked 20% / 10; lean ×1.5 / ×0.5; +10% of base per level and +15% per bloom star; level cost
  ceil(5 × 1.22^(level − 1)) Petals.
- **Post**: 78 / 19 / 3, soft pity from the 40th envelope (+6% each), hard pity at 50, featured ×2,
  pair ×2, a Special Order slip every 60 envelopes.
- **Seeds** = floor(12 × (Glow earned this Year ÷ Winter goal)^¼); each Seed ever earned +2% Glow.
- **Almanac**: 13 nodes / 16 ranks in four branches; cost doubles down each branch (1, 2, 4, 8, 16).
  The Coast branch (Endless) has three nodes with no last rank: rank r costs 3 + (r − 1) Seeds for
  Lantern Craft, 2 + (r − 1) for Heirloom Strains, 3 + 2(r − 1) for Pressed Deeper.
- **Friends and sweethearts**: anyone whose letter you answered gets their Bond one tier higher
  (0 / 2 / 4 keepsakes for Bond / Close / Full); their plant arrives from Spring like any Bond's. Your
  sweetheart's Bond also counts double.
- **Lamp Rose**: First Leaf (Year 3, 24 keepsakes) +10% Glow; Bud (Year 3 Autumn, 28) +25% Glow and
  +285 Charm; Lamp Rose (Year 4, 32) +50% Glow and Charm ×2 at events. Effects add up. Offerings are a
  quarter of this Year's goal for the stage's earliest season.
- **Milestone Petals**: 1 / 2 / 2 / 3 / 5 for the five milestones, × 3.8^(Year − 1).
- **Year conditions** (`src/content/conditions.ts`): from Year 2, one boon and one challenge a Year,
  plus one harsh challenge from Year 5 and two from Year 8, drawn with the save's seeded random
  numbers and never repeating last Year's. Boons: a plant ×2.5 (the Orchid ×2), all Glow +20%,
  Stamps or Petals +50%, tending +75%, Charm +15%, every Bond ×1.5. Challenges: the Spring or Autumn
  goal ×1.5, tending or time away ×½, Stamps −30%, Show rivals +10%. Harsh: your best plant ×½, Fair
  rivals +20%, the coast +15% everywhere, every goal ×1.4, all Glow ×0.75. Each challenge adds 25% to
  that Year's Seeds.
- **Restorations** (`src/content/restorations.ts`): five projects, 19 stages. An offering is a share
  of the current season's goal (10–25%); plant counts are 250–300 growing at once. Rewards: +5%, +10%
  or +15% of every plant overwinters (ten stages, 80% in all), plant care stays (School Garden 3),
  panes and tools stay (Bandstand 3), or +5–15% all Glow, Pebbles, Charm, Stamps, Seeds or away
  efficiency. Progress is kept through Winter Rest.
- **Overwintering** (`BALANCE.overwinter`, `src/core/overwinter.ts`): share = 20% + 5% × (Years since
  plants first overwintered) + town projects + Cold Frames (16 ranks × 5%, costing 2, 3 … 17 Seeds),
  at most 100%; each plant keeps floor(count × share). Established = min(what overwintered, 25 × (Years
  overwintering, counting this one)), and a plant's price index is count − established. Endless goals
  are multiplied by 4.3^(min(n, 2) / 2) × the product over each Year i ≤ n of (1 + 0.66 × 0.92^max(0,
  i − 5)), where n is the Years since plants first overwintered (so ×1 in that first Year, ×3.4 a Year
  later, ×11.8 the next, then ×1.66 a Year, easing to about ×1.3 a Year by the fifteenth Year and
  ×1.08 by the thirtieth).

## Decisions

Where the spec was ambiguous or its parts conflicted, these were settled with the project owner:

- Lantern & Loam replaces Bunker Lanes at the repo root on this branch.
- The upgrade list is built as written (41 upgrades, not "about 25").
- Upset plays when you beat Juniper at a Lantern Fair before Year 4.
- Almanac costs double down each branch.
- Plant gating repeats every Year.
- The balance sim showed the spec's formulas couldn't reach "Year 3 within 10% of Juniper, Year 4
  first" (the log in Pebbles flattens the Rose's +50% Glow to about +2% Pebbles), so **full bloom also
  doubles your Charm at events**.
- With the spec's √ Seeds and the "rest when Seeds per minute peaks" rule, Glow kept growing after the
  Fair and the bot banked ~3,300 Seeds in Year 1, so **Seeds use a fourth root (factor 12)**.
- A constant ×50 goal growth gave Years 2–3 of ~20 minutes and a long Year 4, so goal growth first
  decayed (×200, ×60, ×10); it's now a goal table by Year and season (next point).
- Early plants faded to under 1% of Glow/s, so **milestones also lift all Glow (+10% each)**, **care
  ranks give ×3 and +2% to all Glow**, and **Mend the Panes gives ×1.5**. In Year 1 the first three
  plants now carry 35–48% of Glow/s through their lifts (their own light is under 1% by Winter).
- Seasons could open with their goal already met (waiting in Summer pre-paid Autumn), so **each
  season's goal counts only Glow earned since it began**, and goals are a table by Year and season,
  tuned so seasons last about the same time (8–13 minutes).

- Fifth round (artifact comments, from a save in Year 10): "Year is ending before meaningful growth to
  plants, basically the same game with more quests. I want the quests and other upgrades to help get to
  the next year so there is more significance in growth"; "Option to buy until next milestone"; on the
  best buy: "don't need a beat buy marker, that is the game to solve this" and "Part of the game is
  figuring out the Best Buy, removing too much friction"; on the Year card: "Too much going on, maybe
  hide in year 10 as a click in info box"; on the School Garden's details: "Too much going on, move to
  a relationship page". Asked to choose, the owner picked **growth carries over** (Winter Rest stops
  wiping everything; quests and upgrades decide how much carries into the next Year), **Endless only**
  (Years 1–4 unchanged) and **a new People page**. Hence overwintering with established plants and
  goals that keep pace, town projects and Cold Frames that decide how much overwinters, the Next buy
  mode, no best-buy badge or sort, the Year's page behind the Year label, and the People page holding
  relationships and the town projects.
- Fourth round: "Game needs a different way to raise difficulty, different reason for growth. Just
  feels like a loop year after year. Also I liked the quests like the twig in jar." Asked to choose,
  the owner liked Year conditions ("or reasons for additional growth") and picked town restorations
  for quests, and added "bought plants are a bit hard to find" and "figure out comments as well".
  Hence each Year's boon and challenges (harsher from Year 5, with more Seeds for a hard Year),
  Around Wickhaven's five long projects with permanent rewards, and a plant list that shows each
  plant's share of Glow, marks the best buy and sorts. "Hard to find" was read as finding the right
  plant in a long list, not as plants being hidden. The garden comment ("I like the lights and adding
  things piece by piece, but together, the pieces don't really mesh well") led to the banded garden:
  pots, a planter, the lantern swag, a contained willow, warmed glows and depth haze.
- Third round: "Custom options, not just 3 preset saves" (arrangements were three fixed names) and
  "not sure if a relationship can start again, how it was triggered, or what partner vs friend
  gives" (answering Juniper's letter had quietly replaced Dilly as sweetheart). Arrangements are now
  named by you, up to 12, with suggestions; the character sheet explains letters and bonuses and
  re-opens a letter to change the answer; a sweetheart now gets the friend's extra tier too (before,
  a friend's Bond was on with no keepsakes placed but a sweetheart's wasn't).
- After the second round of playtesting: "Capped, no more upgrades" (every Almanac node bought, Seeds
  piling up) and "Seems unbeatable" (the coastal rivals grew ×1.8 a Year while Pebbles, which use
  log10 of Glow, barely move once keepsakes are maxed). The coast now grows slowly, Act IV gives each
  win a reason and a reward, and the Coast branch turns Seeds into Pebbles, Glow and higher level
  caps forever. The owner also asked for **more content past Year 4, more relationship content, and
  friend bonuses for people who aren't your sweetheart**: hence Act IV, the after-the-letter scenes,
  a ninth keepsake each, and friends' Bonds counting one tier higher.
- After playtesting (artifact comments): the four companions became **seasons with their own
  plants** (Dilly Spring / Lamp Lily, Ansel Summer / Moonmelon, Juniper Autumn / Starthistle, Theo
  Winter / Tidepool Orchid; Wren keeps the willow), with portraits. **Bonds at 2 / 4 / 6 keepsakes**
  on the sill boost that person's plant and part of town and can be switched any time; a sweetheart
  doubles them; a Bond brings their plant in from Spring. Each person has **one hard season**, in
  their season of Year 2: their plant halves until you visit or keep them company, then grows
  brighter for good. The Glasshouse keeps its name.

Calls made during building and tuning (all in `balance.ts` / content):

- **Bonds lift toward your best plant instead of multiplying by a fixed amount.** With fixed
  multipliers (×60 for Dilly's Lamp Lily, ×10 for Theo's Orchid) the Lily stayed under 1% of Glow in
  Year 4 (it is 200,000× weaker per plant than Aurora Willow) while Theo's route ran twice as fast.
  The 0.85 power keeps each person's plant at a similar share whatever its tier (cheap plants are
  lifted to stay a little further behind), the scales rise steeply with the Bond so committing to one
  person beats three small Bonds, and Dilly's Close Bond lifts more because her last two keepsakes
  only arrive after Chapter 11. The route sim below checks every route.
- **Season goals rose** (Year 1 ×3, Years 2–4 ×1.35 / ×1.45 / ×1.3) because a Bond's early plant
  (Theo's Orchid all Year) made Years 2–4 about 10 minutes faster than the targets.
- Hard seasons begin only once that person's plant story has played and you grow their plant, never
  after the Fair, and never two at once. They mend by themselves when the season ends (no fail
  states), with the same lasting ×2. A save already past Year 2 meets each one in its season.
- Milestones continue every 50 past 200, so no plant stops paying off.
- The bot visits a struggling friend as soon as it has the Petals.

- **Established plants, not just overwintered ones.** Keeping plants but pricing every plant owned
  meant counts stalled near 300 (each 50 more cost ~1,000× more for one ×2), and a garden kept whole
  finished Years in 12–16 minutes; pricing only newly bought plants made counts and production run
  away (Years in seconds). Up to 25 more established per Year, with goals that rise to match, keeps
  Endless Years near 30 minutes in the sim while the garden grows every Year.
- **A little more overwinters every Year by itself (5%).** Without it, a player who never touched the
  town projects or Cold Frames hit a wall (Years of six to ten hours by Years 10–11), a fail state in
  all but name. Now such a player slows to one or two hours a Year and then recovers; buying Cold
  Frames alone keeps Years near 30–60 minutes, and the town projects get you to the whole garden by
  the third Winter Rest.
- **Goal growth eases after the fifth overwintering Year** (×0.92 a Year on the growth), because the
  rest of the glasshouse's growth slows as counts climb; at a flat ×1.66, Years 16–20 took 45–100 minutes.
- **The sim bot saves for a town offering** once it's within two minutes of income (at ten minutes,
  pausing its buying stretched Year 5 to 45 minutes), and skips Almanac ranks that would do nothing.
- Numbers retuned with the sim: the goal table, Pebbles base 32, hue match ×1.3, Charm by rarity,
  Bud +285 Charm (it lands just before the Year 3 Fair, so it's what brings you within reach of
  Juniper), milestone Petals (smaller, since milestones now lift all Glow), Petal and Stamp sources,
  Chapter 3's Stamps (800). Spec starting values are noted in comments where they changed.
- **Goals hold at Year 4's until the story is finished.** A player who misses the Year 4 win (late
  keepsake luck) catches up in Year 5 or 6 instead of facing bigger goals with no new plants. Endless
  Years, which bring three new plants, have their own goals growing ×1.3 a Year (Fairs at ~30–35
  minutes, seasons ~8 minutes).
- **Wickhaven rivals peak after Year 4.** Without it, a player who misses the Year 4 win falls further
  behind every Year and could never finish the story (a fail state). Years 1–4 are untouched.
- Lamp Rose offerings are priced off the stage's earliest season, so a late 32nd keepsake doesn't
  meet a Winter-sized bill.
- Chapters play strictly in order, each checked only after the one before. Chapter 7 waits 20 seconds
  into Autumn so it doesn't land on top of Chapter 6. Chapter 11 plays at the first Fair after Chapter 10;
  Chapter 12 needs a later Fair if Chapter 11 took this one.
- Knacks count only while their keepsake is on the sill. 211 Stairs and Midnight Sorting raise their
  neighbours' Growth by a percentage of it.
- Keepsake moments unlock on first obtain and can be read at once from the reveal, or later.
- Theo writes the offline note once you've met him; before that, Dilly does.
- The sim assumes one Daily Post per Year (a cautious guess at real-day sessions).
- The player is unnamed in the story; names in Settings only appear on the board and in share codes.

## Balance sim

The bot buys whatever pays back fastest (counting the wait to afford it, and weighing a plant both
one at a time and as a run to its next milestone), saves for a Lamp Rose offering once it's within 10
minutes of income (a town offering, within two), tends twice a second,
opens envelopes in tens, levels its best keepsakes, rearranges its sill for each event's hue, enters
an event once five more minutes of waiting wouldn't gain a place, and Winter-Rests when Seeds per minute
peaks. Each run draws its own Year conditions from Year 2, so the spread includes kind and hard Years.
The run ends at the Fair where Chapter 12 plays. 200 luck seeds, P10 / median / P90:

|  | Year 1 | Year 2 | Year 3 | Year 4 |
|---|---|---|---|---|
| Minutes in spring | 14.8 / 14.9 / 15.0 | 1.8 / 5.3 / 6.8 | 6.7 / 8.6 / 10.8 | 6.9 / 9.0 / 11.3 |
| Minutes in summer | 4.0 / 6.4 / 12.8 | 4.0 / 5.8 / 7.9 | 5.2 / 7.4 / 12.2 | 6.3 / 9.1 / 12.2 |
| Minutes in autumn | 4.0 / 6.1 / 13.2 | 6.9 / 9.4 / 14.1 | 6.1 / 8.0 / 12.5 | 6.3 / 9.1 / 11.7 |
| Minutes in winter | 15.4 / 19.0 / 20.9 | 10.1 / 13.1 / 15.4 | 7.4 / 9.3 / 10.6 | 5.2 / 7.0 / 9.2 |
| Active minutes to the Fair | 40.9 / 47.4 / 57.8 | 26.4 / 33.7 / 40.7 | 26.3 / 33.9 / 45.8 | 25.6 / 33.6 / 43.5 |
| Minutes until Winter Rest | 49.8 / 57.8 / 72.9 | 26.9 / 34.2 / 41.2 | 26.8 / 34.4 / 46.3 | — |
| Place, spring event | 5 / 5 / 5 | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 |
| Place, summer event | 2 / 3 / 5 | 1 / 1 / 2 | 1 / 2 / 2 | 1 / 1 / 1 |
| Place, autumn event | 4 / 5 / 6 | 1 / 3 / 3 | 1 / 1 / 2 | 1 / 1 / 1 |
| Place, Lantern Fair | 5 / 5 / 5 | 2 / 3 / 4 | 1 / 2 / 2 | 1 / 1 / 1 |
| Fair Pebbles ÷ Juniper | 0.49 / 0.53 / 0.59 | 0.67 / 0.74 / 0.82 | 0.88 / 0.97 / 1.03 | 1.13 / 1.23 / 1.34 |
| Unique keepsakes (end of Year) | 17 / 19 / 21 | 26 / 27 / 29 | 32 / 33 / 35 | 34 / 36 / 37 |
| Sill level (end of Year) | 5.0 / 5.4 / 6.2 | 10.3 / 11.3 / 13.0 | 17.7 / 18.0 / 19.0 | 23.3 / 24.2 / 25.0 |
| Paid envelopes | 20 / 30 / 30 | 30 / 40 / 50 | 30 / 40 / 40 | 30 / 40 / 40 |
| Stamps earned | 2865 / 3125 / 3374 | 2813 / 4006 / 4819 | 2660 / 3569 / 4131 | 2871 / 4045 / 4150 |
| Petals earned | 334 / 379 / 439 | 1387 / 1667 / 2246 | 5084 / 5738 / 6563 | 18588 / 19578 / 27247 |
| Seeds gathered | 15 / 16 / 17 | 16 / 16 / 16 | 18 / 18 / 18 | 0 / 0 / 0 |

- First Leaf reached at (Year.season) 3.00 / 3.00 / 3.00; on schedule (Year 3, before the Fair): 100%
- Bud reached at (Year.season) 3.50 / 3.50 / 3.50; on schedule (Year 3 Autumn, before the Fair): 98%
- Lamp Rose reached at (Year.season) 4.00 / 4.00 / 4.00; on schedule (Year 4, before the Fair): 100%
- Chapter 12 played in Year 4 / 4 / 4 (200/200 runs within 6 Years)

- PASS  Year 1 active minutes to the Fair ≈ 45–60 (median 47.4)
- PASS  Year 2 active minutes to the Fair ≈ 30–40 (median 33.7)
- PASS  Year 3 active minutes to the Fair ≈ 30–40 (median 33.9)
- PASS  Year 4 active minutes to the Fair ≈ 30–40 (median 33.6)
- PASS  Year 1 Fair placement ≈ 5 (median 5)
- PASS  Year 2 Fair placement ≈ 3 (median 3)
- PASS  Year 3 Fair placement ≈ 2 (median 2)
- PASS  Year 4 Fair placement ≈ 1 (median 1)
- PASS  Year 3 within about 10% of Juniper (median 97% of her Pebbles)
- PASS  First Leaf on schedule at 10th-percentile luck (100% of runs)
- PASS  Bud on schedule at 10th-percentile luck (98% of runs)
- PASS  Lamp Rose on schedule at 10th-percentile luck (100% of runs)
- PASS  Median sill level ≈ 6 at the end of Year 1 (median 5.4)
- PASS  Median sill level ≈ 12 at the end of Year 2 (median 11.3)
- PASS  Median sill level ≈ 18 at the end of Year 3 (median 18.0)
- PASS  Median sill level ≈ 25 at the end of Year 4 (median 24.2)
- PASS  About 25 paid envelopes in Year 1 (median 30)
- PASS  About 35 paid envelopes in Year 2 (median 40)
- PASS  About 35 paid envelopes in Year 3 (median 40)
- PASS  About 35 paid envelopes in Year 4 (median 40)

(200 seeds in 60 s)

**Routes.** `npx tsx scripts/routes.ts` plays the story once per person, keeping that person's
keepsakes on the growing sill (their highest Bond that fits; events still pick freely), and once
choosing freely. Medians over 12 seeds at the Lantern Fair; "Glow by plant" is each plant's share
just before entering. From Year 2 every route lands within the 30–40 minute target or close to it,
and each person's plant carries a third to four fifths of the Glow on their route. In Year 1 most
sets are still arriving, so committing early is slower (Ansel's most, since all his keepsakes come
after Chapter 2); Bonds come into their own from Year 2.

| Route | Year | Minutes to the Fair | Place | Bond | Glow by plant |
|---|---|---|---|---|---|
| Free choice | 1 | 48.8 | 5 | Bond | Tidepool Orchid 83%, Starthistle 15%, Lantern Gourd 1% |
| Free choice | 2 | 34.9 | 3 | Bond | Aurora Willow 50%, Tidepool Orchid 42%, Starthistle 5% |
| Free choice | 3 | 36.1 | 2 | Bond | Aurora Willow 47%, Tidepool Orchid 42%, Starthistle 9% |
| Free choice | 4 | 29.2 | 1 | Bond | Aurora Willow 53%, Tidepool Orchid 42%, Starthistle 4% |
| Dilly | 1 | 58.1 | 5 | Close | Tidepool Orchid 72%, Lamp Lily 15%, Starthistle 11% |
| Dilly | 2 | 38.7 | 3 | Close | Aurora Willow 55%, Lamp Lily 34%, Tidepool Orchid 8% |
| Dilly | 3 | 36.0 | 1 | Close | Lamp Lily 50%, Aurora Willow 32%, Tidepool Orchid 14% |
| Dilly | 4 | 33.1 | 1 | Full | Lamp Lily 71%, Aurora Willow 20%, Tidepool Orchid 7% |
| Ansel | 1 | 68.5 | 5 | Close | Tidepool Orchid 79%, Starthistle 11%, Moonmelon 9% |
| Ansel | 2 | 33.3 | 3 | Close | Aurora Willow 47%, Moonmelon 45%, Tidepool Orchid 6% |
| Ansel | 3 | 30.9 | 2 | Full | Moonmelon 65%, Aurora Willow 26%, Tidepool Orchid 8% |
| Ansel | 4 | 29.8 | 1 | Full | Moonmelon 76%, Aurora Willow 17%, Tidepool Orchid 6% |
| Juniper | 1 | 58.3 | 5 | Close | Tidepool Orchid 74%, Starthistle 25%, Lantern Gourd 1% |
| Juniper | 2 | 30.8 | 2 | Full | Starthistle 61%, Aurora Willow 36%, Tidepool Orchid 3% |
| Juniper | 3 | 33.9 | 1 | Full | Starthistle 77%, Aurora Willow 18%, Tidepool Orchid 5% |
| Juniper | 4 | 33.4 | 1 | Full | Starthistle 75%, Aurora Willow 19%, Tidepool Orchid 6% |
| Theo | 1 | 47.9 | 5 | Close | Tidepool Orchid 92%, Starthistle 7%, Lantern Gourd 1% |
| Theo | 2 | 37.1 | 3 | Full | Tidepool Orchid 69%, Aurora Willow 29%, Starthistle 1% |
| Theo | 3 | 36.6 | 2 | Full | Tidepool Orchid 72%, Aurora Willow 26%, Starthistle 2% |
| Theo | 4 | 34.2 | 1 | Full | Tidepool Orchid 82%, Aurora Willow 16%, Starthistle 1% |

(12 seeds × 5 routes in 70 s)

**Endless.** `npx tsx scripts/endless.ts` plays the story to Chapter 12, then six Endless Years
(the bot learns Coast ranks once the other branches are full, including Cold Frames until the whole
garden overwinters; it finishes Around Wickhaven stages as they come ready, saving for an offering
once it's two minutes of income away). Fairs take 22–35 minutes and Years 23–43. The share that
overwinters climbs from 45% after Year 5 to the whole garden after Year 7, and the biggest plant ends
each Year a little bigger (350 → 500 by Year 10; 800 by Year 20 in a longer run). A garden that keeps
growing also scores higher at events: you win the first coastal Fair at the median (1st–3rd across
seeds) and from Year 6 by a quarter or more; Act IV ends in Year 6.

| Year | Minutes to the Fair | Place: spring / summer / autumn / Fair | Fair place P10–P90 | Your Fair Pebbles vs best coastal | Chapter at Year end (P10 / median / P90) | Lantern Craft ranks | Seeds gathered | Minutes in the Year | Town stages done | Overwinters at Year end | Most of one plant: Year start → end |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 31.6 | 1 / 1 / 1 / 1 | 1–3 | 16903 vs 16500 | 15 / 16 / 16 | 0 | 23 | 43.1 | 8 | 45% | 46 → 350 |
| 6 | 22.2 | 1 / 1 / 1 / 1 | 1–1 | 23782 vs 18975 | 17 / 17 / 17 | 4 | 26 | 22.7 | 10 | 60% | 140 → 350 |
| 7 | 29.8 | 1 / 1 / 1 / 1 | 1–1 | 31044 vs 21821 | 17 / 17 / 17 | 7 | 26 | 30.3 | 11 | 100% | 192 → 400 |
| 8 | 34.7 | 1 / 1 / 1 / 1 | 1–1 | 35546 vs 28858 | 17 / 17 / 17 | 9 | 30 | 35.2 | 13 | 100% | 380 → 450 |
| 9 | 23.0 | 1 / 1 / 1 / 1 | 1–1 | 39961 vs 29724 | 17 / 17 / 17 | 11 | 31 | 23.5 | 13 | 100% | 450 → 450 |
| 10 | 25.7 | 1 / 1 / 1 / 1 | 1–1 | 44249 vs 30615 | 17 / 17 / 17 | 12 | 31 | 26.2 | 13 | 100% | 450 → 500 |

(12 seeds in 33 s)

## Done means

| | Status |
|---|---|
| A new save reaches Chapter 1 and plants the first Glowmoss within 30 s | Yes: about 12 s tapping through (web, Playwright) |
| Year 1 can be finished without envelopes beyond the free delivery | Yes: tested with a bot that never buys envelopes |
| Closing for 2 hours shows the offline note, and Glow matches the formula | Yes: note shows exactly Glow/s × 7,200 s × 60% |
| The League preview equals the result when entering immediately | Yes: tested across seeds |
| No chapter depends on a specific pulled keepsake | Yes: tested (story keepsakes are never in the pool; gates are counts) |
| All text lives in content files; every scene is replayable | Yes: chapters, bonus scenes and epilogues in the Journal, keepsake moments in the Pressbook |
| No layout overflow at 360 px; smooth with every plant owned | No page-level horizontal scroll at 360 px; with the animated garden, 57–60 fps under 4× CPU throttle in Chromium, from a Year 2 garden to a full Endless one (not yet measured on a physical phone) |
| Sim targets met, report in the README | Yes: 20 of 20 targets pass |

## Known limits

- From Year 2 on, Glow/s levels off a few minutes into each Year (every upgrade bought, plant costs
  outpacing income), so later seasons have fewer purchases than Year 1's. The Endless plants raise
  that ceiling, and from the first Winter Rest that overwinters, established plants raise it again
  every Year.

- The sim bot saves for a town offering only when it's two minutes of income away, and never chases a
  plant count, Bond or place for a stage, so the Endless table understates the projects; a player who
  chases them overwinters the whole garden sooner.
- A save that is already partway through a Year draws that Year's page when it loads, so a goal
  challenge can raise the season already under way.
- Keeping a struggling friend company counts active play only, not time away; the Glasshouse card
  says so implicitly ("after a while") and shows the time left while it runs.
- Card illustrations are empty slots (as specified); the art is procedural SVG.
- Sounds are three small procedural WAVs (`scripts/make-sounds.ts`); swap in recorded sounds later.
- Device performance has been checked in throttled Chromium, not yet on a physical mid-range phone.
