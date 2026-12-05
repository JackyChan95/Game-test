// Endless sim: plays the story to Chapter 12 with the bot, then several
// Endless Years, and reports per Year the minutes to the Fair, places against
// the Coastal League, when Act IV's chapters land, and the Coast ranks bought.
//   npx tsx scripts/endless.ts               # 12 seeds, 4 Endless Years
//   npx tsx scripts/endless.ts --seeds 30 --years 6
//   npx tsx scripts/endless.ts --markdown

import { DEFAULT_BOT, newMemory, runBotYear, type YearLog } from '../src/core/bot';
import { winterRestAction } from '../src/core/game';
import { startNewGame } from '../src/core/lifecycle';
import { overwinterShare } from '../src/core/overwinter';
import { RESTORATIONS } from '../src/content/restorations';
import { createNewGame } from '../src/core/state';
import type { GameState } from '../src/core/types';

const args = process.argv.slice(2);
const arg = (name: string, dflt: number) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : dflt;
};
const SEEDS = arg('seeds', 12);
const YEARS = arg('years', 4);
const markdown = args.includes('--markdown');

interface EndlessYear {
  year: number;
  fairMinute: number | null;
  places: Record<string, number>;
  fairPebbles: number;
  topCoast: number;
  chapterAtEnd: number;
  lanternCraft: number;
  seedsGathered: number;
  minutes: number;
  /** Share of every plant that overwintered at this Year's Winter Rest (%). */
  overwinterPct: number;
  /** Plants growing at the start of the Year (what overwintered), and the most of any one. */
  startPlants: number;
  startBest: number;
  /** Most of any one plant by the end of the Year. */
  endBest: number;
  townStages: number;
}

function runSeed(seed: number): EndlessYear[] {
  const s: GameState = createNewGame(0, seed * 7919 + 13);
  startNewGame(s);
  while (s.chapter < 12 && s.year <= 8) runBotYear(s, DEFAULT_BOT, 240, newMemory());
  if (s.fairDone) winterRestAction(s);
  const out: EndlessYear[] = [];
  for (let i = 0; i < YEARS; i++) {
    const year = s.year;
    const counts = Object.values(s.plants).map((n) => n ?? 0);
    const startPlants = counts.reduce((a, n) => a + n, 0);
    const startBest = Math.max(0, ...counts);
    const log: YearLog = runBotYear(s, DEFAULT_BOT, 240, newMemory());
    const endBest = log.bestPlantAtEnd;
    const fair = log.events.find((e) => e.season === 'winter');
    const ev = s.eventHistory.filter((e) => e.year === year);
    const fairResult = ev.find((e) => e.eventId === 'lantern-fair');
    const coast = fairResult ? Math.max(...fairResult.board.filter((b) => b.coastal).map((b) => b.pebbles)) : 0;
    out.push({
      year,
      fairMinute: fair ? fair.minute : null,
      places: Object.fromEntries(ev.map((e) => [e.season, e.place])),
      fairPebbles: fairResult?.pebbles ?? 0,
      topCoast: coast,
      chapterAtEnd: s.chapter,
      lanternCraft: s.almanac['lantern-craft'] ?? 0,
      seedsGathered: log.seeds ?? 0,
      minutes: log.restMinute ?? s.yearPlayMs / 60_000,
      overwinterPct: Math.round(overwinterShare(s) * 100),
      startPlants,
      startBest,
      endBest,
      townStages: RESTORATIONS.reduce((n, r) => n + (s.restorations[r.id] ?? 0), 0),
    });
  }
  return out;
}

const median = (v: number[]) => {
  const a = v.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  return a.length ? a[Math.floor((a.length - 1) / 2)] : NaN;
};
const pct = (v: number[], q: number) => {
  const a = v.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  return a.length ? a[Math.min(a.length - 1, Math.round(q * (a.length - 1)))] : NaN;
};

const t0 = Date.now();
const runs = Array.from({ length: SEEDS }, (_, i) => runSeed(i + 1));
const rows: string[][] = [];
for (let i = 0; i < YEARS; i++) {
  const ys = runs.map((r) => r[i]).filter(Boolean);
  const place = (season: string) => median(ys.map((y) => y.places[season] ?? NaN));
  rows.push([
    `${median(ys.map((y) => y.year))}`,
    `${median(ys.map((y) => y.fairMinute ?? NaN)).toFixed(1)}`,
    `${place('spring')} / ${place('summer')} / ${place('autumn')} / ${place('winter')}`,
    `${pct(ys.map((y) => y.places.winter ?? NaN), 0.1)}–${pct(ys.map((y) => y.places.winter ?? NaN), 0.9)}`,
    `${Math.round(median(ys.map((y) => y.fairPebbles)))} vs ${Math.round(median(ys.map((y) => y.topCoast)))}`,
    `${pct(ys.map((y) => y.chapterAtEnd), 0.1)} / ${median(ys.map((y) => y.chapterAtEnd))} / ${pct(ys.map((y) => y.chapterAtEnd), 0.9)}`,
    `${median(ys.map((y) => y.lanternCraft))}`,
    `${median(ys.map((y) => y.seedsGathered))}`,
    `${median(ys.map((y) => y.minutes)).toFixed(1)}`,
    `${median(ys.map((y) => y.townStages))}`,
    `${median(ys.map((y) => y.overwinterPct))}%`,
    `${median(ys.map((y) => y.startBest))} → ${median(ys.map((y) => y.endBest))}`,
  ]);
}
const head = [
  'Year', 'Minutes to the Fair', 'Place: spring / summer / autumn / Fair', 'Fair place P10–P90', 'Your Fair Pebbles vs best coastal',
  'Chapter at Year end (P10 / median / P90)', 'Lantern Craft ranks', 'Seeds gathered', 'Minutes in the Year', 'Town stages done',
  'Overwinters at Year end', 'Most of one plant: Year start → end',
];
if (markdown) {
  console.log(`### Endless — ${SEEDS} luck seeds (medians unless noted)\n`);
  console.log(`| ${head.join(' | ')} |`);
  console.log(`|${head.map(() => '---').join('|')}|`);
  for (const r of rows) console.log(`| ${r.join(' | ')} |`);
} else {
  for (const r of rows) console.log(head.map((h, i) => `${h}: ${r[i]}`).join('  ·  '));
}
console.log(`\n(${SEEDS} seeds in ${Math.round((Date.now() - t0) / 1000)} s)`);
