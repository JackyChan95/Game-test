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
npm test                    # 128 Jest tests for src/core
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

**Glasshouse (home).** Glow and Glow/s, the season goal, the glasshouse scene (tap to tend;
cracked panes disappear as you mend them; plants fill in and brighten as you grow more), the twig in
the jar (tap it), the Lamp Rose track from Chapter 9, Winter Rest after the Fair, plants with ×1 /
×10 / Max, and upgrades.

**Windowsill.** Six slots read left to right (three open; slots 4, 5 and 6 open in Chapters 2, 4
and 5), Harmony, A Whole Day, Bonds, Correspondence and knacks, a readout of what's active and what
is one keepsake away, three saved arrangements, the collection with filters, and keepsake details
(stats, level, bloom stars, knack, level up, read the moment).

**Post.** Envelopes one at a time or in tens (a ten always has a Watercolor or better), rates and
pity always on screen, the featured companion, pair weighting ("the reply is on its way"), Special
Order slips, gift bundles, and the Daily Post (once per real day, no streaks). Envelopes slide out
of Dilly's satchel; a Gilded warms slowly at the seal.

**League.** The board with all eight glasshouses ranked for the next event and your live
projection ("Enter now: 1,034 Pebbles, 5th"), the Pebbles breakdown, Enter, and past results.
Results play as the harbor walk: lanterns, pebble bowls, the ranking, banter from whoever placed
just above and below you, rewards, and cake at Ansel's losers' table for last place.

**Journal.** Chapters (all replayable, plus bonus scenes and Correspondence epilogues), the
Pressbook (every keepsake, silhouettes for missing ones, story titles hidden until earned), Wren's
Almanac (from Chapter 5), and Settings.

**Story.** 12 chapters over 4 Years, the Upset bonus scene, 38 keepsake moments, four
Correspondence epilogues ending in a friend-or-something-more reply, Wren's postcards, banter for
seven rivals (Juniper's warms by Year and turns rival-friend at Chapter 10), sweetheart variants for
banter, Daily Post sign-offs and the finale, town news, offline notes and twig lines. The story
overlay is a storybook panel over a time-of-day gradient: tap to advance, hold to skip, auto mode.

**Settings.** Haptics, sound (off by default: rain on glass, a kettle, one chime for a Gilded),
scientific notation, motion (follow device / reduce / full), story auto-advance, names for the board
and share codes, Visiting Growers (export your best Fair as a code, add a friend's), save export and
import as a text code, and start over behind a confirmation.

**Endless.** After Chapter 12 the Coastal League joins (Saltmarsh, Gull's Reach, Port Ember,
placeholder rivals growing ×1.8 a Year) and plant tiers 9–11 arrive from Year 5 (placeholders, with a
generator-friendly structure for more). Keepsakes, scenes and rivals are typed data, so new sets drop
in as content.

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
  save.ts / base64.ts / share.ts               Versioned saves, migrations, export codes, share codes
  bot.ts              The headless player for the sim and the debug screen
src/content/          Typed data: plants, upgrades, keepsakes, scenes/, chapters, rivals, events,
                      almanac, firsts, daily post, twig lines, strings (all UI text), balance.ts
src/state/            Zustand store (immer), the 100 ms loop, AsyncStorage persistence
src/ui/               Components and procedural SVG art (glasshouse, plants, card faces, lanterns)
scripts/sim.ts        Balance sim          scripts/make-icons.js / make-sounds.ts  Asset generators
docs/sim-report.md    Latest sim report
```

Loop: a fixed 100 ms tick using measured delta time, paused in the background; on resume (and on
launch) the time away is credited as offline progress. Saves are one versioned JSON blob in
AsyncStorage (with a backup), written every 10 s and on backgrounding; older saves migrate and missing
fields fill from a fresh game.

## The numbers

Every tunable lives in `src/content/balance.ts` (plus per-item data in the content files). The
formulas are the spec's, with the tuned constants below.

- **Plants** cost base × 1.15^owned; output doubles at 25, 50, 100, 150 and 200 owned. Plant gating
  repeats every Year (Spring plants first, new ones each season; Aurora Willow all Year from Year 2).
- **Tending**: 1 + 5% of Glow/s, with a 1.8% chance of a Petal (idle play reaches ~91% of active).
- **Upgrades**: Mend the Panes ×6 (each ×1.25), Plant care 4 ranks per plant (×2, 25 × base × 30^rank,
  needs 5 owned), Copper Watering Can, Rain Chain, Rain Barrel. 41 for the eight story plants.
- **Offline**: 60% efficiency for up to 8 h; bonuses add percentage points up to 100%.
- **Season goals** (Glow earned this Year): 600K → 20M → 600M → 16B in Year 1, growing ×200 into
  Year 2, ×60 into Year 3, ×10 into Year 4 and after.
- **Pebbles** = floor(47.5 × log10(1 + Glow/s) × (1 + Charm/100) × bonuses). Matching-hue keepsakes
  count ×1.3. Rivals: Year-1 Fair score × growth^(Year − 1) × event scale (×1.2 at a Show of their hue);
  1.55 a Year, Juniper 1.7. Wickhaven rivals stop improving after Year 4.
- **Keepsakes** (Growth / Charm at level 1): Sketch 4% / 11, Watercolor 8% / 10, Gilded 15% / 18,
  Postmarked 20% / 10; lean ×1.5 / ×0.5; +10% of base per level and +15% per bloom star; level cost
  ceil(5 × 1.22^(level − 1)) Petals.
- **Post**: 78 / 19 / 3, soft pity from the 40th envelope (+6% each), hard pity at 50, featured ×2,
  pair ×2, a Special Order slip every 60 envelopes.
- **Seeds** = floor(12 × (Glow earned this Year ÷ Winter goal)^¼); each Seed ever earned +2% Glow.
- **Almanac**: 13 nodes / 16 ranks in four branches; cost doubles down each branch (1, 2, 4, 8, 16).
- **Lamp Rose**: First Leaf (Year 3, 24 keepsakes) +10% Glow; Bud (Year 3 Autumn, 28) +25% Glow and
  +155 Charm; Lamp Rose (Year 4, 32) +50% Glow and Charm ×2 at events. Effects add up. Offerings are a
  quarter of this Year's goal for the stage's earliest season.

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
- A constant ×50 goal growth gave Years 2–3 of ~20 minutes and a long Year 4, so **goal growth decays
  (×200, ×60, ×10)**.

Calls made during building and tuning (all in `balance.ts` / content):

- Numbers retuned with the sim: Year 1 goals ×20, Pebbles base 47.5, hue match ×1.3, Charm by rarity,
  Bud +155 Charm, Petal and Stamp sources, Chapter 3's Stamps (800). Spec starting values are noted in
  comments where they changed.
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

The bot buys whatever pays back fastest (counting the wait to afford it), tends twice a second,
opens envelopes in tens, levels its best keepsakes, rearranges its sill for each event's hue, enters
an event once five more minutes of waiting wouldn't gain a place, and Winter-Rests when Seeds per minute
peaks. The run ends at the Fair where Chapter 12 plays. 200 luck seeds, P10 / median / P90:

|  | Year 1 | Year 2 | Year 3 | Year 4 |
|---|---|---|---|---|
| Minutes in spring | 13.2 / 13.3 / 13.4 | 11.3 / 12.7 / 14.7 | 7.6 / 8.1 / 8.6 | 3.9 / 4.2 / 4.4 |
| Minutes in summer | 6.4 / 7.2 / 7.7 | 4.7 / 5.6 / 8.4 | 2.1 / 2.4 / 5.4 | 1.0 / 1.0 / 1.3 |
| Minutes in autumn | 9.4 / 10.8 / 12.5 | 3.0 / 5.3 / 7.8 | 3.7 / 6.0 / 7.2 | 3.2 / 3.4 / 3.7 |
| Minutes in winter | 13.3 / 16.0 / 17.0 | 7.3 / 9.9 / 10.9 | 16.2 / 18.1 / 19.9 | 25.1 / 27.2 / 28.6 |
| Active minutes to the Fair | 43.3 / 47.3 / 49.4 | 30.7 / 34.0 / 37.0 | 32.1 / 35.5 / 37.9 | 33.3 / 36.0 / 37.9 |
| Minutes until Winter Rest | 67.6 / 73.8 / 76.9 | 37.2 / 41.2 / 44.9 | 32.6 / 36.0 / 38.4 | — |
| Place, spring event | 6 / 6 / 6 | 1 / 2 / 3 | 1 / 1 / 1 | 1 / 1 / 1 |
| Place, summer event | 5 / 5 / 5 | 1 / 2 / 2 | 1 / 1 / 2 | 1 / 1 / 1 |
| Place, autumn event | 5 / 6 / 6 | 1 / 3 / 4 | 1 / 1 / 2 | 1 / 1 / 1 |
| Place, Lantern Fair | 5 / 5 / 6 | 2 / 3 / 3 | 2 / 2 / 2 | 1 / 1 / 1 |
| Fair Pebbles ÷ Juniper | 0.44 / 0.48 / 0.54 | 0.71 / 0.78 / 0.85 | 0.87 / 0.94 / 0.99 | 1.18 / 1.25 / 1.32 |
| Unique keepsakes (end of Year) | 17 / 18 / 20 | 25 / 27 / 29 | 31 / 33 / 34 | 34 / 36 / 37 |
| Sill level (end of Year) | 5.8 / 6.0 / 7.0 | 10.3 / 11.2 / 12.3 | 17.8 / 18.0 / 19.0 | 24.0 / 25.0 / 25.7 |
| Paid envelopes | 20 / 20 / 20 | 30 / 40 / 50 | 30 / 40 / 40 | 40 / 40 / 50 |
| Stamps earned | 2455 / 2603 / 2780 | 3222 / 3675 / 4376 | 3563 / 3780 / 4124 | 3985 / 4060 / 4225 |
| Petals earned | 371 / 415 / 474 | 1284 / 1482 / 1760 | 5072 / 5494 / 6290 | 21059 / 21299 / 24492 |
| Seeds gathered | 27 / 27 / 27 | 15 / 15 / 15 | 12 / 12 / 12 | 0 / 0 / 0 |

- First Leaf reached at (Year.season) 3.25 / 3.25 / 3.25; on schedule (Year 3, before the Fair): 100%
- Bud reached at (Year.season) 3.50 / 3.50 / 3.50; on schedule (Year 3 Autumn, before the Fair): 100%
- Lamp Rose reached at (Year.season) 4.25 / 4.25 / 4.50; on schedule (Year 4, before the Fair): 100%
- Chapter 12 played in Year 4 / 4 / 4 (200/200 runs within 6 Years)

- PASS  Year 1 active minutes to the Fair ≈ 45–60 (median 47.3)
- PASS  Year 2 active minutes to the Fair ≈ 30–40 (median 34.0)
- PASS  Year 3 active minutes to the Fair ≈ 30–40 (median 35.5)
- PASS  Year 4 active minutes to the Fair ≈ 30–40 (median 36.0)
- PASS  Year 1 Fair placement ≈ 5 (median 5)
- PASS  Year 2 Fair placement ≈ 3 (median 3)
- PASS  Year 3 Fair placement ≈ 2 (median 2)
- PASS  Year 4 Fair placement ≈ 1 (median 1)
- PASS  Year 3 within about 10% of Juniper (median 94% of her Pebbles)
- PASS  First Leaf on schedule at 10th-percentile luck (100% of runs)
- PASS  Bud on schedule at 10th-percentile luck (100% of runs)
- PASS  Lamp Rose on schedule at 10th-percentile luck (100% of runs)
- PASS  Median sill level ≈ 6 at the end of Year 1 (median 6.0)
- PASS  Median sill level ≈ 12 at the end of Year 2 (median 11.2)
- PASS  Median sill level ≈ 18 at the end of Year 3 (median 18.0)
- PASS  Median sill level ≈ 25 at the end of Year 4 (median 25.0)
- PASS  About 25 paid envelopes in Year 1 (median 20)
- PASS  About 35 paid envelopes in Year 2 (median 40)
- PASS  About 35 paid envelopes in Year 3 (median 40)
- PASS  About 35 paid envelopes in Year 4 (median 40)

(200 seeds in 28 s)

## Done means

| | Status |
|---|---|
| A new save reaches Chapter 1 and plants the first Glowmoss within 30 s | Yes: about 12 s tapping through (web, Playwright) |
| Year 1 can be finished without envelopes beyond the free delivery | Yes: tested with a bot that never buys envelopes |
| Closing for 2 hours shows the offline note, and Glow matches the formula | Yes: note shows exactly Glow/s × 7,200 s × 60% |
| The League preview equals the result when entering immediately | Yes: tested across seeds |
| No chapter depends on a specific pulled keepsake | Yes: tested (story keepsakes are never in the pool; gates are counts) |
| All text lives in content files; every scene is replayable | Yes: chapters, bonus scenes and epilogues in the Journal, keepsake moments in the Pressbook |
| No layout overflow at 360 px; smooth with every plant owned | No page-level horizontal scroll at 360 px; 60 fps steady with all 11 tiers at 200 under 4× CPU throttle in Chromium (not yet measured on a physical phone) |
| Sim targets met, report in the README | Yes: 20 of 20 targets pass |

## Known limits

- Card illustrations are empty slots (as specified); the art is procedural SVG.
- Sounds are three small procedural WAVs (`scripts/make-sounds.ts`); swap in recorded sounds later.
- Endless rivals and tiers 9–11 are placeholders, ready for a content drop.
- Device performance has been checked in throttled Chromium, not yet on a physical mid-range phone.
