import { BALANCE } from '../../content/balance';
import { LAMP_ROSE_STAGES } from '../../content/almanac';
import { RIVAL_BY_ID, RIVALS } from '../../content/rivals';
import { EVENT_BY_ID } from '../../content/events';
import { derive } from '../economy';
import { enterEventAction, tick } from '../game';
import { banterFor, buildBoard, canEnter, pebbleBreakdown, playerPebbles, projection, rivalScore } from '../league';
import { newGame, reachGoal, sill } from './helpers';

const fair = EVENT_BY_ID['lantern-fair'];
const spring = EVENT_BY_ID['spring-show'];
const harvest = EVENT_BY_ID['harvest-show'];

describe('rival scores', () => {
  it('match the Year-1 Fair table exactly at the Year-1 Fair', () => {
    const want: Record<string, number> = {
      ansel: 300, marlo: 520, agathe: 780, brannigans: 1100, kettering: 1250, vantongeren: 1420, juniper: 1650,
    };
    for (const r of RIVALS) expect(rivalScore(r, 1, fair)).toBe(want[r.id]);
  });

  it('grow 1.55 per Year, Juniper 1.7', () => {
    expect(rivalScore(RIVAL_BY_ID.agathe, 2, fair)).toBe(Math.floor(780 * 1.55));
    expect(rivalScore(RIVAL_BY_ID.juniper, 3, fair)).toBe(Math.floor(1650 * 1.7 * 1.7));
    expect(rivalScore(RIVAL_BY_ID.juniper, 4, fair)).toBe(Math.floor(1650 * Math.pow(1.7, 3)));
  });

  it('Wickhaven rivals peak after Year 4 so a late player can still win; coastal rivals keep growing', () => {
    const peak = BALANCE.events.rivalPeakYear;
    expect(rivalScore(RIVAL_BY_ID.juniper, peak + 2, fair)).toBe(rivalScore(RIVAL_BY_ID.juniper, peak, fair));
    expect(rivalScore(RIVAL_BY_ID.saltmarsh, peak + 2, fair)).toBeGreaterThan(rivalScore(RIVAL_BY_ID.saltmarsh, peak, fair));
  });

  it('scale by event and get ×1.2 only at a Show matching their hue', () => {
    expect(rivalScore(RIVAL_BY_ID.kettering, 1, spring)).toBe(Math.floor(1250 * 0.3 * 1.2));
    expect(rivalScore(RIVAL_BY_ID.juniper, 1, spring)).toBe(Math.floor(1650 * 0.3));
    expect(rivalScore(RIVAL_BY_ID.vantongeren, 1, harvest)).toBe(Math.floor(1420 * 0.75 * 1.2));
    // Juniper is Night, but the Fair is not a Show.
    expect(rivalScore(RIVAL_BY_ID.juniper, 1, fair)).toBe(1650);
  });
});

describe('player Pebbles', () => {
  it('= floor(base × log10(1 + Glow/s) × (1 + Charm/divisor) × bonuses)', () => {
    const { base: K, charmDivisor: D, hueMatchCharm: H } = BALANCE.pebbles;
    const s = newGame();
    s.plants = { lampLily: 10 }; // 16 Glow/s
    expect(playerPebbles(s, spring)).toBe(Math.floor(K * Math.log10(17)));
    // A Dawn Sketch, Charm-lean (×1.5), and ×hueMatch at a Dawn event.
    sill(s, ['gloves-on']);
    const gps = derive(s).glowPerSec;
    const c = BALANCE.keepsakes.rarity.sketch.charm * 1.5;
    expect(playerPebbles(s, spring)).toBe(Math.floor(K * Math.log10(1 + gps) * (1 + (c * H) / D)));
    expect(playerPebbles(s, fair)).toBe(Math.floor(K * Math.log10(1 + gps) * (1 + c / D)));
  });

  it('the full-bloom Lamp Rose multiplies Charm at events', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    sill(s, ['gloves-on']);
    s.lampRose = 2;
    const bud = pebbleBreakdown(s, fair).charm;
    s.lampRose = 3;
    expect(pebbleBreakdown(s, fair).charm).toBeCloseTo(bud * BALANCE.lampRose.fullBloomCharmMult);
  });

  it("adds Juniper's Bond and eventPebbles knacks as bonuses", () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    sill(s, ['the-dead-twig', 'gloves-on']); // Juniper Bond (2): +10%; Dead Twig: +12% at Night
    const b = pebbleBreakdown(s, fair);
    expect(b.bonus).toBeCloseTo(0.22);
    expect(pebbleBreakdown(s, spring).bonus).toBeCloseTo(0.1);
  });

  it('adds Lamp Rose Charm from the Bud stage', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    const before = pebbleBreakdown(s, fair).charm;
    s.lampRose = 2;
    expect(pebbleBreakdown(s, fair).charm).toBe(before + LAMP_ROSE_STAGES[1].charm);
  });
});

describe('League board and entering', () => {
  it('ranks all eight glasshouses and slots the player in', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    const board = buildBoard(s);
    expect(board).toHaveLength(8);
    expect(board.filter((e) => e.isPlayer)).toHaveLength(1);
    for (let i = 1; i < board.length; i++) expect(board[i - 1].pebbles).toBeGreaterThanOrEqual(board[i].pebbles);
  });

  it('entering immediately produces exactly the previewed result', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newGame(seed);
      s.plants = { lampLily: 20 + seed * 7, emberFern: seed * 5 };
      sill(s, ['gloves-on', 'rows', 'coast-road'].slice(0, seed % 3 + 1));
      reachGoal(s);
      tick(s, 100);
      const p = projection(s);
      const r = enterEventAction(s)!;
      expect(r.pebbles).toBe(p.pebbles);
      expect(r.place).toBe(p.place);
      expect(r.board.map((e) => [e.id, e.pebbles])).toEqual(p.board.map((e) => [e.id, e.pebbles]));
    }
  });

  it('needs the season goal, then moves a Show on to the next season', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    expect(canEnter(s)).toBe(false);
    expect(enterEventAction(s)).toBeNull();
    reachGoal(s);
    tick(s, 100);
    expect(canEnter(s)).toBe(true);
    const r = enterEventAction(s)!;
    expect(r.eventId).toBe('spring-show');
    expect(s.season).toBe('summer');
    expect(s.goalReached).toBe(false);
    expect(s.eventHistory).toHaveLength(1);
  });

  it('each season goal starts from zero, however long you waited before', () => {
    const s = newGame();
    s.plants = { lampLily: 10 };
    reachGoal(s, 1000); // waited a long time in Spring: far past Summer's goal in total
    tick(s, 100);
    enterEventAction(s);
    expect(s.season).toBe('summer');
    expect(s.glowThisSeason).toBe(0);
    tick(s, 100);
    expect(s.goalReached).toBe(false);
    s.glowThisSeason = BALANCE.seasons.goals[0][1];
    tick(s, 100);
    expect(s.goalReached).toBe(true);
  });

  it('after the Fair you stay in Winter', () => {
    const s = newGame();
    s.season = 'winter';
    s.plants = { lampLily: 10 };
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    expect(r.eventId).toBe('lantern-fair');
    expect(s.season).toBe('winter');
    expect(s.fairDone).toBe(true);
    expect(canEnter(s)).toBe(false);
  });

  it('every place pays Stamps (Fair double) and Petals; last place gets cake', () => {
    const s = newGame();
    s.plants = { glowmoss: 1 }; // tiny: last place
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    expect(r.place).toBe(8);
    const lastStamps = BALANCE.events.stamps[BALANCE.events.stamps.length - 1];
    expect(r.stamps).toBe(lastStamps); // no Stamp bonuses
    expect(r.losersTable).toBe(true);
    const ep = BALANCE.events.petals;
    expect(r.petals).toBe(ep[ep.length - 1] + BALANCE.events.losersTablePetals);
    expect(r.above?.rivalId).toBeDefined();
    expect(r.below).toBeUndefined();
  });

  it('pays double at the Fair', () => {
    const s = newGame();
    s.season = 'winter';
    s.plants = { glowmoss: 1 };
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    const st = BALANCE.events.stamps;
    expect(r.stamps).toBe(st[st.length - 1] * BALANCE.events.fairMult);
  });

  it('marks beating Juniper', () => {
    const s = newGame();
    s.season = 'winter';
    s.plants = { auroraWillow: 1000 };
    sill(s, ['the-dead-twig', 'cocoa-no-comment', 'ship-lights', 'losers-table', 'night-10957', 'torn-out-page'], 40, 5);
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    expect(r.place).toBe(1);
    expect(r.beatJuniper).toBe(true);
    expect(s.firsts['beat-juniper']).toBe(true);
  });
});

describe('banter', () => {
  it("Juniper's tone warms by Year, but only turns rival-friend after Chapter 10", () => {
    const s = newGame();
    const j = RIVAL_BY_ID.juniper;
    expect(banterFor(j, s)).toBe(j.banter.default);
    s.year = 2;
    expect(banterFor(j, s)).toBe(j.banter.byYear![2]);
    s.year = 3;
    expect(banterFor(j, s)).toBe(j.banter.byYear![2]);
    s.chapter = 10;
    expect(banterFor(j, s)).toBe(j.banter.byYear![3]);
    s.year = 7;
    expect(banterFor(j, s)).toBe(j.banter.byYear![4]);
  });

  it('a sweetheart gets their own lines', () => {
    const s = newGame();
    s.flags.sweetheart = 'ansel';
    expect(banterFor(RIVAL_BY_ID.ansel, s)).toBe(RIVAL_BY_ID.ansel.banter.sweetheart);
    expect(banterFor(RIVAL_BY_ID.juniper, s)).toBe(RIVAL_BY_ID.juniper.banter.default);
  });

  it('every rival has 4–6 lines each way', () => {
    for (const r of RIVALS) {
      const sets = [r.banter.default, ...Object.values(r.banter.byYear ?? {})];
      for (const b of sets) {
        expect(b!.above.length).toBeGreaterThanOrEqual(4);
        expect(b!.above.length).toBeLessThanOrEqual(6);
        expect(b!.below.length).toBeGreaterThanOrEqual(4);
        expect(b!.below.length).toBeLessThanOrEqual(6);
      }
    }
  });
});
