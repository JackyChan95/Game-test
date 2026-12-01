export type Side = 'player' | 'enemy';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type BunkerKind = 'wall' | 'turret' | 'depot';
export type UnitKind = 'grunt' | 'sniper' | 'brute' | 'scout' | 'sapper' | 'medic';
export type EventKind = 'supplyDrop' | 'blizzard' | 'mercenary' | 'sabotage' | 'calm';

export interface Bunker {
  id: number;
  kind: BunkerKind;
  owner: Side;
  hp: number;
  maxHp: number;
  upgraded: boolean;
}

export interface Unit {
  id: number;
  kind: UnitKind;
  owner: Side;
  hp: number;
  maxHp: number;
}

export interface Tile {
  /** Who controls this tile: tiles up to each side's furthest unit or bunker are theirs. Kept in sync by syncOwners. */
  owner: Side | null;
  bunker: Bunker | null;
  units: Unit[];
}

export interface PlayerState {
  supply: number;
  baseHp: number;
  /** Unit types this side has researched the upgrade for. */
  upgrades: Record<UnitKind, boolean>;
  /** Lanes this side has already called a barrage in this round. */
  barraged: number[];
}

export interface DiceRoll {
  label: string;
  dice: number[];
  bonus: number;
  total: number;
}

/** A damage number to show during the turn animation. */
export interface Hit {
  /** Unit id, or null for a bunker or base hit. */
  unitId: number | null;
  lane: number | null;
  col: number | null;
  /** Set for base hits. */
  base: Side | null;
  damage: number;
}

/** One attack, for the turn animation: who hit whom, and whether it flies (ranged) or lunges (melee). */
export interface Strike {
  /** Attacker: a unit id, or a bunker's tile, or a base (col is the base's virtual column). */
  from: { unitId: number | null; lane: number; col: number; base: Side | null };
  /** Target: a unit id, a bunker's tile, or a base (in the attacker's lane). */
  to: { unitId: number | null; lane: number; col: number; base: Side | null };
  projectile: boolean;
}

/** Board snapshot after one stage of the end-of-turn sequence. */
export interface TurnFrame {
  stage: 'aiBuild' | 'attack' | 'move';
  /** The round being resolved. */
  round: number;
  lanes: Tile[][];
  players: Record<Side, PlayerState>;
  /** Damage dealt in this stage, summed per target; negative values are Medic heals. */
  hits: Hit[];
  /** Individual attacks made in this stage (attack stage only). */
  strikes: Strike[];
}

export type Phase = 'build' | 'gameOver';

export interface GameResult {
  winner: Side | 'draw';
  reason: string;
}

export interface GameState {
  seed: string;
  difficulty: Difficulty;
  rngState: number;
  round: number;
  phase: Phase;
  /** lanes[lane][col]; col 0 is next to the player base, col 4 next to the enemy base. */
  lanes: Tile[][];
  players: Record<Side, PlayerState>;
  event: EventKind;
  /** Income dice rolled at the start of this round, for the UI to animate. */
  rolls: DiceRoll[];
  /** Newest entries last. */
  log: string[];
  nextId: number;
  result: GameResult | null;
  /** Snapshots of the last end-of-turn sequence, for the UI to replay. Empty otherwise. */
  replay: TurnFrame[];
}

export type Action =
  | { type: 'buildBunker'; lane: number; col: number; kind: BunkerKind }
  | { type: 'upgradeBunker'; lane: number; col: number }
  | { type: 'trainUnit'; lane: number; col: number; kind: UnitKind }
  | { type: 'upgradeUnit'; kind: UnitKind }
  | { type: 'barrage'; lane: number }
  | { type: 'endTurn' };
