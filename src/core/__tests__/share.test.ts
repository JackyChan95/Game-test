import { DEFAULT_BOT, newMemory, runBotYear } from '../bot';
import { buildBoard } from '../league';
import { startNewGame } from '../lifecycle';
import { addVisitor, makeShareCode, MAX_VISITORS, parseShareCode, removeVisitor } from '../share';
import type { EventResult } from '../types';
import { newGame } from './helpers';

const fairResult = (year: number, pebbles: number): EventResult => ({
  year, season: 'winter', eventId: 'lantern-fair', pebbles, place: 3, entrants: 8, board: [], stamps: 0, petals: 0,
  envelopes: 0, losersTable: false, beatJuniper: false, at: 0,
});

describe('Visiting Growers', () => {
  it('has no code before a Fair', () => {
    expect(makeShareCode(newGame())).toBeNull();
  });

  it('round-trips name, glasshouse, Year and Pebbles with a checksum', () => {
    const s = newGame();
    s.settings.growerName = 'Robin';
    s.settings.glasshouseName = 'The Lean-To';
    s.eventHistory.push(fairResult(2, 2100));
    const code = makeShareCode(s)!;
    const v = parseShareCode(code);
    expect(v).toMatchObject({ name: 'Robin', glasshouse: 'The Lean-To', year: 2, pebbles: 2100 });
    expect(() => parseShareCode(code.slice(0, -1) + (code.endsWith('a') ? 'b' : 'a'))).toThrow();
    expect(() => parseShareCode('hello')).toThrow();
  });

  it('visitors join the board, dedupe, and are capped', () => {
    const s = newGame();
    s.plants = { lampLily: 5 };
    const friend = newGame();
    friend.settings.growerName = 'Sam';
    friend.eventHistory.push(fairResult(1, 1000));
    const v = parseShareCode(makeShareCode(friend)!);
    expect(addVisitor(s, v)).toBe(true);
    expect(addVisitor(s, v)).toBe(false);
    expect(buildBoard(s).some((e) => e.id === v.id && e.visiting)).toBe(true);
    for (let i = 0; i < MAX_VISITORS + 2; i++) addVisitor(s, { ...v, id: `x${i}` });
    expect(s.visitors.length).toBe(MAX_VISITORS);
    removeVisitor(s, s.visitors[0].id);
    expect(s.visitors.length).toBe(MAX_VISITORS - 1);
  });
});

describe('done means', () => {
  it('Year 1 can be finished without opening any envelopes beyond the free delivery', () => {
    const s = newGame(11);
    startNewGame(s);
    const log = runBotYear(s, { ...DEFAULT_BOT, buyEnvelopes: false }, 240, newMemory());
    expect(log.paidEnvelopes).toBe(0);
    expect(log.giftEnvelopes).toBe(10);
    expect(log.events.find((e) => e.season === 'winter')).toBeDefined();
    expect(s.chapter).toBeGreaterThanOrEqual(5); // Chapters 1-4 played, Year 2 begun
  });
});

describe('sim bot', () => {
  it('plays a whole first Year to Winter Rest', () => {
    const s = newGame(3);
    startNewGame(s);
    const log = runBotYear(s, DEFAULT_BOT, 240, newMemory());
    expect(log.events.map((e) => e.season)).toEqual(['spring', 'summer', 'autumn', 'winter']);
    expect(log.restMinute).not.toBeNull();
    expect(s.year).toBe(2);
    expect(s.chapter).toBeGreaterThanOrEqual(5);
  });
});
