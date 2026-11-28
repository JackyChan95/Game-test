import { format, formatDuration, formatInt, formatPct, maxAffordable, suffixFor, sumGeometric } from '../num';

describe('format', () => {
  it('shows small numbers with commas', () => {
    expect(format(0)).toBe('0');
    expect(format(12)).toBe('12');
    expect(format(12.9)).toBe('12');
    expect(format(1234)).toBe('1,234');
    expect(format(9999)).toBe('9,999');
  });

  it('shows rates with one decimal below 100', () => {
    expect(format(0.2, { rate: true })).toBe('0.2');
    expect(format(1.6, { rate: true })).toBe('1.6');
    expect(format(12, { rate: true })).toBe('12');
    expect(format(99.95, { rate: true })).toBe('99.9');
    expect(format(150, { rate: true })).toBe('150');
  });

  it('uses three significant figures with suffixes from 10,000', () => {
    expect(format(12_345)).toBe('12.3K');
    expect(format(123_456)).toBe('123K');
    expect(format(1_234_567)).toBe('1.23M');
    expect(format(4.56e6)).toBe('4.56M');
    expect(format(7.89e9)).toBe('7.89B');
    expect(format(1e12)).toBe('1.00T');
    expect(format(2.5e15)).toBe('2.50aa');
    expect(format(3e18)).toBe('3.00ab');
  });

  it('never rounds up', () => {
    expect(format(999_999)).toBe('999K');
    expect(format(1_999_999)).toBe('1.99M');
    expect(format(29_999.99)).toBe('29.9K');
  });

  it('supports scientific notation', () => {
    expect(format(1234, { sci: true })).toBe('1,234');
    expect(format(12_345, { sci: true })).toBe('1.23e4');
    expect(format(4.56e21, { sci: true })).toBe('4.56e21');
  });

  it('handles negatives and non-finite values', () => {
    expect(format(-12_345)).toBe('−12.3K');
    expect(format(Infinity)).toBe('∞');
    expect(format(NaN)).toBe('—');
  });

  it('formats whole numbers, percents and durations', () => {
    expect(formatInt(1034)).toBe('1,034');
    expect(formatInt(123_456)).toBe('123,456');
    expect(formatPct(0.15)).toBe('+15%');
    expect(formatPct(0.125)).toBe('+12.5%');
    expect(formatDuration(45_000)).toBe('45 s');
    expect(formatDuration(80 * 60_000)).toBe('1 h 20 m');
    expect(formatDuration(2 * 3600_000)).toBe('2 h');
  });
});

describe('suffixFor', () => {
  it('runs K, M, B, T, then aa, ab…', () => {
    expect([1, 2, 3, 4].map(suffixFor)).toEqual(['K', 'M', 'B', 'T']);
    expect(suffixFor(5)).toBe('aa');
    expect(suffixFor(6)).toBe('ab');
    expect(suffixFor(30)).toBe('az');
    expect(suffixFor(31)).toBe('ba');
  });
});

describe('geometric helpers', () => {
  it('sums a geometric series', () => {
    expect(sumGeometric(10, 2, 3)).toBe(70);
    expect(sumGeometric(10, 1, 3)).toBe(30);
    expect(sumGeometric(10, 2, 0)).toBe(0);
  });

  it('finds the largest affordable count', () => {
    expect(maxAffordable(69, 10, 2)).toBe(2);
    expect(maxAffordable(70, 10, 2)).toBe(3);
    expect(maxAffordable(5, 10, 2)).toBe(0);
    const n = maxAffordable(1e6, 12, 1.15);
    expect(sumGeometric(12, 1.15, n)).toBeLessThanOrEqual(1e6);
    expect(sumGeometric(12, 1.15, n + 1)).toBeGreaterThan(1e6);
  });
});
