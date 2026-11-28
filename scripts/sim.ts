// Balance sim: runs the bot (src/core/bot.ts) over many luck seeds and prints
// percentiles for the targets in the spec. Usage:
//   npx tsx scripts/sim.ts               # 200 seeds, 4 workers
//   npx tsx scripts/sim.ts --seeds 40    # quicker
//   npx tsx scripts/sim.ts --markdown    # report as Markdown (for the README)

import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_BOT, newMemory, runBotYear, type YearLog } from '../src/core/bot';
import { startNewGame } from '../src/core/lifecycle';
import { createNewGame } from '../src/core/state';
import { SEASONS, type SeasonId } from '../src/core/types';

interface SeedRun {
  seed: number;
  years: YearLog[];
  finalChapter: number;
  finishedYear: number | null;
}

const args = process.argv.slice(2);
const arg = (name: string, dflt: number) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : dflt;
};

export function runSeed(seed: number, maxYears = 6): SeedRun {
  const s = createNewGame(0, seed * 7919 + 13);
  startNewGame(s);
  const years: YearLog[] = [];
  let finishedYear: number | null = null;
  for (let y = 1; y <= maxYears; y++) {
    const log = runBotYear(s, DEFAULT_BOT, 240, newMemory());
    years.push(log);
    if (s.chapter >= 12) {
      finishedYear = log.year;
      break;
    }
  }
  return { seed, years, finalChapter: s.chapter, finishedYear };
}

// ------------------------------------------------------------- statistics

function pct(values: number[], q: number): number {
  if (!values.length) return NaN;
  const v = [...values].sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.max(0, Math.round(q * (v.length - 1))))];
}

const fmt = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—');
const trio = (vals: number[], d = 1) => `${fmt(pct(vals, 0.1), d)} / ${fmt(pct(vals, 0.5), d)} / ${fmt(pct(vals, 0.9), d)}`;

function seasonMinutes(log: YearLog): Partial<Record<SeasonId, number>> {
  const out: Partial<Record<SeasonId, number>> = {};
  let prev = 0;
  for (const season of SEASONS) {
    const m = log.enterMinute[season];
    if (m === undefined) break;
    out[season] = m - prev;
    prev = m;
  }
  return out;
}

/** Timeline position of a Lamp Rose stage: Year + season fraction. */
function stageTime(runs: SeedRun[], stage: number): { at: number[]; onSchedule: number } {
  const at: number[] = [];
  let ok = 0;
  for (const r of runs) {
    let found: number | null = null;
    let beforeFair = false;
    for (const y of r.years) {
      const l = y.lampStages.find((x) => x.stage === stage);
      if (l) {
        found = y.year + SEASONS.indexOf(l.season) / 4;
        const fairMinute = y.enterMinute.winter;
        const deadlineYear = stage === 3 ? 4 : 3;
        beforeFair = y.year < deadlineYear || (y.year === deadlineYear && (fairMinute === undefined || l.minute <= fairMinute));
        break;
      }
    }
    if (found !== null) at.push(found);
    if (found !== null && beforeFair) ok++;
  }
  return { at, onSchedule: ok / runs.length };
}

function report(runs: SeedRun[], markdown: boolean): string {
  const lines: string[] = [];
  const out = (s = '') => lines.push(s);
  const n = runs.length;
  const yearsOf = (y: number) => runs.map((r) => r.years.find((l) => l.year === y)).filter((l): l is YearLog => !!l);
  out(markdown ? `### Balance sim — ${n} luck seeds (P10 / median / P90)` : `Balance sim — ${n} luck seeds   (P10 / median / P90)`);
  out();
  const head = ['', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];
  const rows: string[][] = [];
  const row = (label: string, f: (l: YearLog) => number | undefined, d = 1) => {
    rows.push([
      label,
      ...[1, 2, 3, 4].map((y) => {
        const vals = yearsOf(y)
          .map(f)
          .filter((x): x is number => x !== undefined && Number.isFinite(x));
        return vals.length ? trio(vals, d) : '—';
      }),
    ]);
  };
  for (const season of SEASONS) row(`Minutes in ${season}`, (l) => seasonMinutes(l)[season]);
  row('Active minutes to the Fair', (l) => l.enterMinute.winter);
  row('Minutes until Winter Rest', (l) => l.restMinute ?? undefined);
  for (const season of SEASONS) row(`Place, ${season === 'winter' ? 'Lantern Fair' : `${season} event`}`, (l) => l.events.find((e) => e.season === season)?.place, 0);
  row('Fair Pebbles ÷ Juniper', (l) => {
    const e = l.events.find((x) => x.season === 'winter');
    return e ? e.pebbles / e.juniper : undefined;
  }, 2);
  row('Unique keepsakes (end of Year)', (l) => l.uniqueAtEnd, 0);
  row('Sill level (end of Year)', (l) => l.sillLevel);
  row('Paid envelopes', (l) => l.paidEnvelopes, 0);
  row('Stamps earned', (l) => l.stamps, 0);
  row('Petals earned', (l) => l.petals, 0);
  row('Seeds gathered', (l) => l.seeds, 0);

  if (markdown) {
    out(`| ${head.join(' | ')} |`);
    out(`|${head.map(() => '---').join('|')}|`);
    for (const r of rows) out(`| ${r.join(' | ')} |`);
  } else {
    const w = [32, 22, 22, 22, 22];
    out(head.map((h, i) => h.padEnd(w[i])).join(''));
    for (const r of rows) out(r.map((c, i) => c.padEnd(w[i])).join(''));
  }
  out();
  const names = ['First Leaf', 'Bud', 'Lamp Rose'];
  const sched = ['Year 3, before the Fair', 'Year 3 Autumn, before the Fair', 'Year 4, before the Fair'];
  for (let st = 1; st <= 3; st++) {
    const t = stageTime(runs, st);
    out(`${markdown ? '- ' : ''}${names[st - 1]} reached at (Year.season) ${trio(t.at, 2)}; on schedule (${sched[st - 1]}): ${(t.onSchedule * 100).toFixed(0)}%`);
  }
  const done = runs.filter((r) => r.finishedYear !== null).map((r) => r.finishedYear!);
  out(`${markdown ? '- ' : ''}Chapter 12 played in Year ${trio(done, 0)} (${done.length}/${n} runs within 6 Years)`);
  out();

  // Targets.
  const y = (k: number) => yearsOf(k);
  const med = (vals: number[]) => pct(vals, 0.5);
  const check = (ok: boolean, text: string) => out(`${markdown ? '- ' : ''}${ok ? 'PASS' : 'MISS'}  ${text}`);
  const fairMin = (k: number) => y(k).map((l) => l.enterMinute.winter).filter((x): x is number => x !== undefined);
  const fairPlace = (k: number) => y(k).map((l) => l.events.find((e) => e.season === 'winter')?.place).filter((x): x is number => x !== undefined);
  const m1 = med(fairMin(1));
  check(m1 >= 45 && m1 <= 60, `Year 1 active minutes to the Fair ≈ 45–60 (median ${fmt(m1)})`);
  for (const k of [2, 3, 4]) {
    const m = med(fairMin(k));
    check(m >= 30 && m <= 40, `Year ${k} active minutes to the Fair ≈ 30–40 (median ${fmt(m)})`);
  }
  const wantPlace = [5, 3, 2, 1];
  for (const k of [1, 2, 3, 4]) {
    const m = med(fairPlace(k));
    check(Math.abs(m - wantPlace[k - 1]) <= (k === 1 ? 1 : 0.5), `Year ${k} Fair placement ≈ ${wantPlace[k - 1]} (median ${fmt(m, 0)})`);
  }
  const gap3 = med(y(3).map((l) => {
    const e = l.events.find((x) => x.season === 'winter');
    return e ? e.pebbles / e.juniper : NaN;
  }).filter(Number.isFinite));
  check(gap3 >= 0.9 && gap3 <= 1.0, `Year 3 within about 10% of Juniper (median ${fmt(gap3 * 100, 0)}% of her Pebbles)`);
  for (let st = 1; st <= 3; st++) {
    const t = stageTime(runs, st);
    check(t.onSchedule >= 0.9, `${names[st - 1]} on schedule at 10th-percentile luck (${(t.onSchedule * 100).toFixed(0)}% of runs)`);
  }
  const wantLevel = [6, 12, 18, 25];
  for (const k of [1, 2, 3, 4]) {
    const m = med(y(k).map((l) => l.sillLevel));
    check(Math.abs(m - wantLevel[k - 1]) <= Math.max(1.5, wantLevel[k - 1] * 0.15), `Median sill level ≈ ${wantLevel[k - 1]} at the end of Year ${k} (median ${fmt(m)})`);
  }
  const env1 = med(y(1).map((l) => l.paidEnvelopes));
  check(Math.abs(env1 - 25) <= 6, `About 25 paid envelopes in Year 1 (median ${fmt(env1, 0)})`);
  for (const k of [2, 3, 4]) {
    const e = med(y(k).map((l) => l.paidEnvelopes));
    check(Math.abs(e - 35) <= 8, `About 35 paid envelopes in Year ${k} (median ${fmt(e, 0)})`);
  }
  return lines.join('\n');
}

// --------------------------------------------------------------- workers

async function main() {
  if (args.includes('--worker')) {
    const from = arg('from', 0);
    const to = arg('to', 1);
    for (let seed = from; seed < to; seed++) process.stdout.write(JSON.stringify(runSeed(seed)) + '\n');
    return;
  }
  const seeds = arg('seeds', 200);
  const workers = Math.max(1, Math.min(arg('workers', os.cpus().length), seeds));
  const t0 = Date.now();
  const chunk = Math.ceil(seeds / workers);
  const script = path.resolve(__dirname, 'sim.ts');
  const tsx = path.resolve(__dirname, '../node_modules/.bin/tsx');
  const results = await Promise.all(
    Array.from({ length: workers }, (_, w) => {
      const from = w * chunk;
      const to = Math.min(seeds, from + chunk);
      return new Promise<SeedRun[]>((resolve, reject) => {
        if (from >= to) return resolve([]);
        const p = spawn(tsx, [script, '--worker', '--from', String(from), '--to', String(to)], { stdio: ['ignore', 'pipe', 'inherit'] });
        let buf = '';
        p.stdout.on('data', (d) => (buf += d));
        p.on('error', reject);
        p.on('close', (code) => {
          if (code !== 0) return reject(new Error(`worker exited ${code}`));
          resolve(buf.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l) as SeedRun));
        });
      });
    }),
  );
  const runs = results.flat().sort((a, b) => a.seed - b.seed);
  console.log(report(runs, args.includes('--markdown')));
  console.log(`\n(${runs.length} seeds in ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

// Only run when executed directly (other scripts import runSeed).
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
