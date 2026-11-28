// All currency math and formatting goes through this module, so a big-number
// library can replace plain JS numbers later without touching game logic.

export type Num = number;

export const ZERO: Num = 0;

export const num = (x: number): Num => x;
export const toNumber = (a: Num): number => a;

export const add = (a: Num, b: Num): Num => a + b;
export const sub = (a: Num, b: Num): Num => a - b;
export const mul = (a: Num, b: Num | number): Num => a * b;
export const div = (a: Num, b: Num | number): Num => a / b;
export const pow = (a: Num | number, b: number): Num => Math.pow(a, b);
export const sqrt = (a: Num): Num => Math.sqrt(a);
export const log10 = (a: Num): number => Math.log10(a);
export const floor = (a: Num): Num => Math.floor(a);
export const ceil = (a: Num): Num => Math.ceil(a);
export const max = (a: Num, b: Num): Num => (a > b ? a : b);
export const min = (a: Num, b: Num): Num => (a < b ? a : b);
export const gte = (a: Num, b: Num): boolean => a >= b;
export const gt = (a: Num, b: Num): boolean => a > b;
export const lt = (a: Num, b: Num): boolean => a < b;
export const lte = (a: Num, b: Num): boolean => a <= b;
export const isZero = (a: Num): boolean => a === 0;

/** Sum of a geometric series: first + first·r + … (n terms). */
export function sumGeometric(first: Num, ratio: number, n: number): Num {
  if (n <= 0) return ZERO;
  if (ratio === 1) return first * n;
  return (first * (Math.pow(ratio, n) - 1)) / (ratio - 1);
}

/** Largest n such that sumGeometric(first, ratio, n) <= budget. */
export function maxAffordable(budget: Num, first: Num, ratio: number): number {
  if (budget < first || first <= 0) return 0;
  if (ratio === 1) return Math.floor(budget / first);
  let n = Math.floor(Math.log((budget * (ratio - 1)) / first + 1) / Math.log(ratio));
  // Correct for floating point error at the boundary.
  while (n > 0 && sumGeometric(first, ratio, n) > budget) n--;
  while (sumGeometric(first, ratio, n + 1) <= budget) n++;
  return n;
}

// ---------------------------------------------------------------- formatting

const SHORT_SUFFIXES = ['', 'K', 'M', 'B', 'T'];

/** Suffix for 1000^k: K, M, B, T, then aa, ab, … az, ba, … */
export function suffixFor(k: number): string {
  if (k < SHORT_SUFFIXES.length) return SHORT_SUFFIXES[k];
  const i = k - SHORT_SUFFIXES.length;
  const a = 'a'.charCodeAt(0);
  return String.fromCharCode(a + Math.floor(i / 26) % 26) + String.fromCharCode(a + (i % 26));
}

function withCommas(int: number): string {
  const s = Math.floor(int).toString();
  let out = '';
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) out += ',';
    out += s[i];
  }
  return out;
}

/** Truncate (never round up) to the given decimals, guarding float error. */
function truncFixed(x: number, decimals: number): string {
  const f = Math.pow(10, decimals);
  return (Math.floor(x * f + 1e-7) / f).toFixed(decimals);
}

/** Exponent (power of ten) of n, robust to log10 float error. */
function exponentOf(n: number): number {
  let e = Math.floor(Math.log10(n));
  if (Math.pow(10, e) > n) e--;
  else if (Math.pow(10, e + 1) <= n) e++;
  return e;
}

export interface FormatOptions {
  /** Scientific notation for large numbers (a player setting). */
  sci?: boolean;
  /** Show one decimal below 100 (for rates such as Glow/s). */
  rate?: boolean;
}

/**
 * 1,234 · 12.3K · 4.56M · 7.89B · 1.00T · 2.50aa · …
 * Values are truncated, never rounded up, so a displayed amount is never
 * more than what you actually have.
 */
export function format(value: Num, opts: FormatOptions = {}): string {
  const n = toNumber(value);
  if (!Number.isFinite(n)) return n > 0 ? '∞' : '—';
  if (n < 0) return '−' + format(-n, opts);
  if (n < 10_000) {
    if (opts.rate && n < 100) {
      const t = truncFixed(n, 1);
      return t.endsWith('.0') ? t.slice(0, -2) : t;
    }
    return withCommas(n);
  }
  if (opts.sci) {
    const e = exponentOf(n);
    return `${truncFixed(n / Math.pow(10, e), 2)}e${e}`;
  }
  const k = Math.floor(exponentOf(n) / 3);
  const m = n / Math.pow(10, k * 3);
  const digits = m < 10 ? 2 : m < 100 ? 1 : 0;
  return truncFixed(m, digits) + suffixFor(k);
}

/** Whole numbers with commas (Pebbles, counts); large values fall back to format. */
export function formatInt(value: Num, opts: FormatOptions = {}): string {
  const n = toNumber(value);
  if (Number.isFinite(n) && Math.abs(n) < 1e9) return (n < 0 ? '−' : '') + withCommas(Math.abs(n));
  return format(value, opts);
}

/** "+15%" style percentages from a fraction (0.15). */
export function formatPct(fraction: number, signed = true): string {
  const p = Math.round(fraction * 1000) / 10;
  const s = Number.isInteger(p) ? p.toFixed(0) : p.toFixed(1);
  return (signed && p >= 0 ? '+' : '') + s + '%';
}

/** "1 h 20 m", "45 s" style durations. */
export function formatDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm ? `${h} h ${rm} m` : `${h} h`;
}
