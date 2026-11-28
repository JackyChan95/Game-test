import { BALANCE } from '../content/balance';
import { LAMP_ROSE_STAGES } from '../content/almanac';
import { almanacTotal } from './almanac';
import { uniqueOwned } from './keepsakes';
import { isAtOrAfter, seasonGoal } from './seasons';
import type { GameState, LampRoseStage } from './types';

/** Cumulative Glow bonus (fraction) from every stage reached. */
export function lampRoseGlowPct(state: Pick<GameState, 'lampRose'>): number {
  let t = 0;
  for (const s of LAMP_ROSE_STAGES) if (state.lampRose >= s.stage) t += s.glowPct;
  return t;
}

export function lampRoseCharm(state: Pick<GameState, 'lampRose'>): number {
  let t = 0;
  for (const s of LAMP_ROSE_STAGES) if (state.lampRose >= s.stage) t += s.charm;
  return t;
}

export function nextLampStage(state: GameState): LampRoseStage | null {
  return LAMP_ROSE_STAGES.find((s) => s.stage === state.lampRose + 1) ?? null;
}

/** A fraction of this Year's goal for the stage's earliest season, so it never jumps later in the Year. */
export function offeringCost(state: GameState, stage: LampRoseStage): number {
  const discount = almanacTotal(state, 'offeringDiscount') / 100;
  const goal = seasonGoal(state, state.year, stage.minSeason);
  const raw = Math.max(BALANCE.lampRose.offeringFloor, goal * stage.offeringGoalFraction);
  return Math.floor(raw * (1 - discount));
}

export interface OfferingStatus {
  stage: LampRoseStage | null;
  trackOpen: boolean;
  timeOk: boolean;
  keepsakesOk: boolean;
  owned: number;
  cost: number;
  affordable: boolean;
  ready: boolean;
}

export function offeringStatus(state: GameState): OfferingStatus {
  const stage = nextLampStage(state);
  const owned = uniqueOwned(state);
  const trackOpen = !!state.features.lampRose;
  if (!stage) {
    return { stage, trackOpen, timeOk: false, keepsakesOk: false, owned, cost: 0, affordable: false, ready: false };
  }
  const timeOk = isAtOrAfter(state.year, state.season, stage.minYear, stage.minSeason);
  const keepsakesOk = owned >= stage.keepsakes;
  const cost = offeringCost(state, stage);
  const affordable = state.glow >= cost;
  return { stage, trackOpen, timeOk, keepsakesOk, owned, cost, affordable, ready: trackOpen && timeOk && keepsakesOk && affordable };
}

/** Give Glow to the twig. Requirements: Year (and season), unique keepsakes, and the offering. */
export function makeOffering(state: GameState): boolean {
  const st = offeringStatus(state);
  if (!st.ready || !st.stage) return false;
  state.glow -= st.cost;
  state.lampRose = st.stage.stage;
  return true;
}
