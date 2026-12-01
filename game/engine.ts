/**
 * Top-level game flow. `gameReducer` is the single entry point the UI uses:
 * it never mutates its input and is fully deterministic given the seed.
 */
import { BASE_COL, BASE_HP, COLS, LANES, MAX_ROUNDS, STARTING_SUPPLY, UNIT_KINDS } from './config';
import { clone, countTiles, pushLog } from './board';
import {
  buildBunker, canBuildBunker, canTrainUnit, canUpgradeBunker, canUpgradeUnit, trainUnit, upgradeBunker,
  upgradeUnit, canBarrage, barrage,
} from './build';
import { applyIncome, rollIncome } from './income';
import { applyEvent, drawEvent } from './events';
import { resolveClash, type Attack, type Heal } from './combat';
import { runAiTurn } from './ai';
import { createRng, seedFrom, type Rng } from './rng';
import type { Action, Difficulty, GameResult, GameState, Hit, Side, Strike, Tile, TurnFrame, UnitKind } from './types';

/** Income + event for a new round. Mutates state. */
function startRound(state: GameState, rng: Rng) {
  state.round += 1;
  state.players.player.barraged = [];
  state.players.enemy.barraged = [];
  pushLog(state, `— Round ${state.round} —`);
  // One roll for both sides, so income only differs by depots.
  const roll = rollIncome(rng);
  state.rolls = [applyIncome(state, 'player', roll), applyIncome(state, 'enemy', roll)];
  const [p, e] = state.rolls;
  pushLog(state, `Income roll: ${roll} for both sides. You +${p.total}, AI +${e.total}${p.bonus || e.bonus ? ' (incl. depots)' : ''}.`);
  state.event = drawEvent(rng);
  applyEvent(state, state.event, rng);
}

const noUpgrades = () =>
  Object.fromEntries(UNIT_KINDS.map((k) => [k, false])) as Record<UnitKind, boolean>;

export function createGame(seed: string, difficulty: Difficulty = 'normal'): GameState {
  const lanes: Tile[][] = Array.from({ length: LANES }, () =>
    Array.from({ length: COLS }, () => ({ owner: null, bunker: null, units: [] })),
  );
  const state: GameState = {
    seed,
    difficulty,
    rngState: seedFrom(seed),
    round: 0,
    phase: 'build',
    lanes,
    players: {
      player: { supply: STARTING_SUPPLY, baseHp: BASE_HP, upgrades: noUpgrades(), barraged: [] },
      enemy: { supply: STARTING_SUPPLY, baseHp: BASE_HP, upgrades: noUpgrades(), barraged: [] },
    },
    event: 'calm',
    rolls: [],
    log: [],
    nextId: 1,
    result: null,
    replay: [],
  };
  const rng = createRng(state.rngState);
  startRound(state, rng);
  state.rngState = rng.state();
  return state;
}

/** Decide the winner, if any. Pure. */
export function checkWinner(state: GameState): GameResult | null {
  const p = state.players.player.baseHp;
  const e = state.players.enemy.baseHp;
  const byTiles = (prefix: string): GameResult => {
    const pt = countTiles(state, 'player');
    const et = countTiles(state, 'enemy');
    if (pt !== et) {
      return { winner: pt > et ? 'player' : 'enemy', reason: `${prefix}Tiles held ${pt}–${et}.` };
    }
    if (p !== e) {
      return { winner: p > e ? 'player' : 'enemy', reason: `${prefix}Tiles tied ${pt}–${et}; base HP ${p}–${e}.` };
    }
    return { winner: 'draw', reason: `${prefix}Tiles and base HP are tied.` };
  };
  if (p <= 0 && e <= 0) return byTiles('Both bases fell. ');
  if (e <= 0) return { winner: 'player', reason: 'The enemy base was destroyed.' };
  if (p <= 0) return { winner: 'enemy', reason: 'Your base was destroyed.' };
  if (state.round >= MAX_ROUNDS) return byTiles(`After ${MAX_ROUNDS} rounds. `);
  return null;
}

/** Check whether the player may take an action. Returns a reason or null. */
export function validateAction(state: GameState, action: Action): string | null {
  if (state.phase !== 'build') return 'Game over';
  switch (action.type) {
    case 'buildBunker':
      return canBuildBunker(state, 'player', action.lane, action.col, action.kind);
    case 'upgradeBunker':
      return canUpgradeBunker(state, 'player', action.lane, action.col);
    case 'trainUnit':
      return canTrainUnit(state, 'player', action.lane, action.col, action.kind);
    case 'upgradeUnit':
      return canUpgradeUnit(state, 'player', action.kind);
    case 'barrage':
      return canBarrage(state, 'player', action.lane);
    case 'endTurn':
      return null;
  }
}

/** End the player's turn: AI builds, clash, win check, next round. Mutates state. */
function snapshot(state: GameState, stage: TurnFrame['stage'], attacks: Attack[] = [], heals: Heal[] = []): TurnFrame {
  const hits = new Map<string, Hit>();
  for (const a of attacks) {
    const t = a.target;
    const key = t.type === 'base' ? `base-${t.side}` : t.type === 'unit' ? `unit-${t.id}` : `bunker-${t.lane}-${t.col}`;
    const hit = hits.get(key) ?? {
      unitId: t.type === 'unit' ? t.id : null,
      lane: t.type === 'base' ? null : t.lane,
      col: t.type === 'base' ? null : t.col,
      base: t.type === 'base' ? t.side : null,
      damage: 0,
    };
    hit.damage += a.damage;
    hits.set(key, hit);
  }
  // Heals show as negative damage.
  for (const h of heals) {
    hits.set(`heal-${h.unitId}`, { unitId: h.unitId, lane: h.lane, col: h.col, base: null, damage: -h.amount });
  }
  const strikes: Strike[] = attacks.map((a) => {
    const src = a.source;
    const lane = src.lane;
    const from = src.type === 'unit'
      ? { unitId: src.id, lane, col: src.col, base: null }
      : src.type === 'bunker'
        ? { unitId: null, lane, col: src.col, base: null }
        : { unitId: null, lane, col: BASE_COL[src.side], base: src.side };
    const t = a.target;
    const to = t.type === 'unit'
      ? { unitId: t.id, lane: t.lane, col: t.col, base: null }
      : t.type === 'bunker'
        ? { unitId: null, lane: t.lane, col: t.col, base: null }
        : { unitId: null, lane, col: BASE_COL[t.side], base: t.side };
    return { from, to, projectile: a.projectile };
  });
  return {
    stage, round: state.round, lanes: clone(state.lanes), players: clone(state.players), hits: [...hits.values()], strikes,
  };
}

function endTurn(state: GameState, rng: Rng) {
  runAiTurn(state, rng);
  state.replay.push(snapshot(state, 'aiBuild'));
  resolveClash(state, rng, (stage, attacks, heals) => state.replay.push(snapshot(state, stage, attacks, heals)));
  const result = checkWinner(state);
  if (result) {
    state.result = result;
    state.phase = 'gameOver';
    state.rolls = [];
    pushLog(state, result.winner === 'draw' ? 'Draw.' : result.winner === 'player' ? 'Victory.' : 'Defeat.');
    return;
  }
  startRound(state, rng);
}

export function gameReducer(state: GameState, action: Action): GameState {
  if (validateAction(state, action)) return state;
  const next = clone(state);
  next.replay = [];
  const rng = createRng(next.rngState);
  switch (action.type) {
    case 'buildBunker':
      buildBunker(next, 'player', action.lane, action.col, action.kind);
      break;
    case 'upgradeBunker':
      upgradeBunker(next, 'player', action.lane, action.col);
      break;
    case 'upgradeUnit':
      upgradeUnit(next, 'player', action.kind);
      break;
    case 'barrage':
      barrage(next, 'player', action.lane);
      break;
    case 'trainUnit':
      trainUnit(next, 'player', action.lane, action.col, action.kind);
      break;
    case 'endTurn':
      endTurn(next, rng);
      break;
  }
  next.rngState = rng.state();
  return next;
}

