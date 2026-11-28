import { fromBase64, toBase64 } from '../base64';
import { buyPlant } from '../economy';
import { deserialize, exportSave, importSave, MIGRATIONS, normalize, serialize } from '../save';
import { SAVE_VERSION } from '../state';
import { newGame, T0 } from './helpers';

describe('base64', () => {
  it('round-trips unicode', () => {
    for (const s of ['', 'a', 'ab', 'abc', 'Lantern & Loam — W.', 'Ünïcødé ✿ 🌙']) {
      expect(fromBase64(toBase64(s))).toBe(s);
    }
    expect(toBase64('Man')).toBe('TWFu');
    expect(toBase64('Ma')).toBe('TWE=');
  });
});

describe('saves', () => {
  it('round-trips through JSON', () => {
    const s = newGame();
    buyPlant(s, 'glowmoss', 1);
    s.flags.sweetheart = 'theo';
    const back = deserialize(serialize(s, T0), T0);
    expect(back).toEqual(s);
  });

  it('round-trips through an export string', () => {
    const s = newGame();
    s.stamps = 1234;
    const code = exportSave(s, T0);
    expect(code.startsWith(`LL${SAVE_VERSION}.`)).toBe(true);
    expect(importSave(code, T0)).toEqual(s);
    // Whitespace from copy and paste is fine.
    expect(importSave(`  ${code.slice(0, 20)}\n${code.slice(20)} `, T0)).toEqual(s);
  });

  it('rejects damaged codes', () => {
    const code = exportSave(newGame(), T0);
    const broken = code.slice(0, 30) + (code[30] === 'A' ? 'B' : 'A') + code.slice(31);
    expect(() => importSave(broken, T0)).toThrow();
    expect(() => importSave('hello', T0)).toThrow();
  });

  it('fills in fields missing from older saves', () => {
    const s = newGame() as unknown as Record<string, unknown>;
    delete s.visitors;
    delete s.lampRose;
    (s.settings as Record<string, unknown>).sci = true;
    delete (s.settings as Record<string, unknown>).haptics;
    const n = normalize(s, T0);
    expect(n.visitors).toEqual([]);
    expect(n.lampRose).toBe(0);
    expect(n.settings.sci).toBe(true);
    expect(n.settings.haptics).toBe(true);
  });

  it('runs migrations in order from the saved version', () => {
    const calls: number[] = [];
    const saved = { ...MIGRATIONS };
    try {
      // Pretend the current version is ahead of a fake old save by injecting migrations.
      MIGRATIONS[-1] = (st) => (calls.push(-1), { ...st, glow: 99 });
      MIGRATIONS[0] = (st) => (calls.push(0), st);
      const blob = JSON.stringify({ v: -1, savedAt: T0, state: newGame() });
      const s = deserialize(blob, T0);
      expect(calls).toEqual([-1, 0]);
      expect(s.glow).toBe(99);
    } finally {
      delete MIGRATIONS[-1];
      delete MIGRATIONS[0];
      Object.assign(MIGRATIONS, saved);
    }
  });

  it('refuses saves from a newer version', () => {
    expect(() => deserialize(JSON.stringify({ v: SAVE_VERSION + 1, savedAt: 0, state: {} }), T0)).toThrow();
  });
});
