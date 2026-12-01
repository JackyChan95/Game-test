// Route sim: plays the story once per person, keeping that person's keepsakes
// on the growing sill (their highest Bond that fits), and once picking freely.
// Prints, per Year, the median minutes to the Fair, the Fair place, the Bond
// held, and which plants carry the Glow when the Fair is entered. Usage:
//   npx tsx scripts/routes.ts               # 12 seeds per route
//   npx tsx scripts/routes.ts --seeds 30
//   npx tsx scripts/routes.ts --markdown    # as a Markdown table (for the README)

import { PLANT_BY_ID } from '../src/content/plants';
import { botStep, DEFAULT_BOT, emptyLog, newMemory, type BotConfig } from '../src/core/bot';
import { derive } from '../src/core/economy';
import { winterRestAction } from '../src/core/game';
import { startNewGame } from '../src/core/lifecycle';
import { evaluateSill } from '../src/core/sill';
import { createNewGame } from '../src/core/state';
import type { HeartId } from '../src/core/types';
import { canWinterRest, seedsRaw } from '../src/core/winter';

const args = process.argv.slice(2);
const arg = (name: string, dflt: number) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : dflt;
};
const SEEDS = arg('seeds', 12);
const markdown = args.includes('--markdown');
const ROUTES: (HeartId | null)[] = [null, 'dilly', 'ansel', 'juniper', 'theo'];
const TIER = ['none', 'Bond', 'Close', 'Full'];

const median = (v: number[]) => {
  const a = [...v].sort((x, y) => x - y);
  return a.length ? a[Math.floor((a.length - 1) / 2)] : NaN;
};

interface YearStat {
  minutes: number[];
  place: number[];
  tier: number[];
  shares: Record<string, number[]>;
}

function runRoute(route: HeartId | null): YearStat[] {
  const cfg: BotConfig = { ...DEFAULT_BOT, route };
  const years: YearStat[] = Array.from({ length: 5 }, () => ({ minutes: [], place: [], tier: [], shares: {} }));
  for (let seed = 1; seed <= SEEDS; seed++) {
    const s = createNewGame(0, seed * 7919 + 13);
    startNewGame(s);
    for (let y = 1; y <= 4; y++) {
      const mem = newMemory();
      const log = emptyLog(s.year);
      const year = s.year;
      const limit = s.yearPlayMs + 240 * 60_000;
      let fairSeen = false;
      while (s.year === year && s.yearPlayMs < limit) {
        // What the growing sill looked like just before this step (an event swaps the sill).
        const d = derive(s);
        const ev = evaluateSill(s);
        const before = { rates: d.plantRates, total: d.glowPerSec || 1, tier: route ? ev.bonds[route] : Math.max(...Object.values(ev.bonds)) };
        const nEvents = log.events.length;
        botStep(s, mem, cfg, log);
        const e = log.events[log.events.length - 1];
        if (log.events.length > nEvents && e.season === 'winter' && !fairSeen) {
          fairSeen = true;
          const st = years[y];
          st.minutes.push(e.minute);
          st.place.push(e.place);
          st.tier.push(before.tier);
          for (const [pid, r] of Object.entries(before.rates)) (st.shares[pid] ??= []).push(r / before.total);
        }
        if (s.chapter >= 12 && s.fairDone) break;
        if (canWinterRest(s) && s.stats.playMs - mem.restCheck >= 30_000) {
          mem.restCheck = s.stats.playMs;
          const rate = seedsRaw(s) / Math.max(1, s.yearPlayMs / 60_000);
          if (rate >= mem.bestSeedRate) mem.bestSeedRate = rate;
          else {
            winterRestAction(s);
            break;
          }
        }
      }
      if (s.chapter >= 12 && s.fairDone) break;
    }
  }
  return years;
}

function topPlants(st: YearStat, n = 3): string {
  return Object.entries(st.shares)
    .map(([pid, v]) => [pid, v.reduce((a, b) => a + b, 0) / Math.max(1, v.length)] as const)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([pid, v]) => `${PLANT_BY_ID[pid].name} ${(v * 100).toFixed(0)}%`)
    .join(', ');
}

const t0 = Date.now();
const rows: string[] = [];
if (markdown) {
  rows.push(`### Routes — ${SEEDS} luck seeds each (medians at the Lantern Fair)`, '');
  rows.push('| Route | Year | Minutes to the Fair | Place | Bond | Glow by plant |', '|---|---|---|---|---|---|');
}
for (const route of ROUTES) {
  const years = runRoute(route);
  const name = route ? route[0].toUpperCase() + route.slice(1) : 'Free choice';
  if (!markdown) console.log(`\n${name}`);
  for (let y = 1; y <= 4; y++) {
    const st = years[y];
    if (!st.minutes.length) continue;
    const line = [name, `${y}`, median(st.minutes).toFixed(1), `${median(st.place)}`, TIER[median(st.tier)], topPlants(st)];
    if (markdown) rows.push(`| ${line.join(' | ')} |`);
    else console.log(`  Year ${y}: ${line[2]} min, place ${line[3]}, ${line[4]} · ${line[5]}`);
  }
}
if (markdown) console.log(rows.join('\n'));
console.log(`\n(${SEEDS} seeds × ${ROUTES.length} routes in ${Math.round((Date.now() - t0) / 1000)} s)`);
