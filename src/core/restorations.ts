import { KEEPSAKE_BY_ID } from '../content/keepsakes';
import { RESTORATION_BY_ID, RESTORATIONS, type Requirement, type RestorationReward } from '../content/restorations';
import { STR } from '../content/strings';
import { currentGoal } from './seasons';
import { pushNotice } from './notices';
import { queueScene } from './scenesQueue';
import { bondTierNow } from './sill';
import type { GameState } from './types';

// Around Wickhaven: the town's restoration projects (Endless). Each stage asks
// for a few things at once and leaves a lasting bonus; progress survives
// Winter Rest. See content/restorations.ts.

export function restorationsOpen(state: Pick<GameState, 'features'>): boolean {
  return !!state.features.endless;
}

export function stagesDone(state: Pick<GameState, 'restorations'>, id: string): number {
  return state.restorations?.[id] ?? 0;
}

export interface RequirementStatus {
  req: Requirement;
  met: boolean;
  /** Progress toward a count (plants, keepsakes, level), where it applies. */
  have?: number;
  need?: number;
  /** Glow an offering costs right now. */
  cost?: number;
}

export function requirementStatus(state: GameState, req: Requirement): RequirementStatus {
  switch (req.kind) {
    case 'offering': {
      const cost = currentGoal(state) * req.goalFraction;
      return { req, met: state.glow >= cost, cost };
    }
    case 'plants': {
      const have = state.plants[req.plantId] ?? 0;
      return { req, met: have >= req.count, have, need: req.count };
    }
    case 'bond': {
      const tier = bondTierNow(state, req.who);
      return { req, met: tier >= req.tier, have: tier, need: req.tier };
    }
    case 'place': {
      const best = Math.min(
        Infinity,
        ...state.eventHistory.filter((e) => e.year === state.year && e.eventId === req.event).map((e) => e.place),
      );
      return { req, met: best <= req.place, have: Number.isFinite(best) ? best : undefined, need: req.place };
    }
    case 'keepsakes': {
      const have = Object.keys(state.keepsakes).filter((id) => !req.rarity || KEEPSAKE_BY_ID[id]?.rarity === req.rarity).length;
      return { req, met: have >= req.count, have, need: req.count };
    }
    case 'level': {
      const have = Math.max(0, ...Object.values(state.keepsakes).map((k) => k.level));
      return { req, met: have >= req.level, have, need: req.level };
    }
    case 'season':
      return { req, met: state.season === req.season };
  }
}

export interface StageStatus {
  /** 0-based index of the stage being worked on (equals the stage count when finished). */
  stage: number;
  finished: boolean;
  needs: RequirementStatus[];
  ready: boolean;
  /** Total Glow the offerings in this stage cost right now. */
  cost: number;
}

export function stageStatus(state: GameState, id: string): StageStatus {
  const r = RESTORATION_BY_ID[id];
  const stage = stagesDone(state, id);
  if (stage >= r.stages.length) return { stage, finished: true, needs: [], ready: false, cost: 0 };
  const needs = r.stages[stage].needs.map((n) => requirementStatus(state, n));
  const cost = needs.reduce((sum, n) => sum + (n.cost ?? 0), 0);
  // Several offerings in one stage are paid together, so they must be affordable together.
  const ready = needs.every((n) => n.met) && state.glow >= cost;
  return { stage, finished: false, needs, ready, cost };
}

/** Finish the current stage: pay its offerings, keep its bonus for good. */
export function completeStage(state: GameState, id: string): boolean {
  if (!restorationsOpen(state)) return false;
  const st = stageStatus(state, id);
  if (!st.ready) return false;
  const r = RESTORATION_BY_ID[id];
  state.glow -= st.cost;
  state.restorations[id] = st.stage + 1;
  pushNotice(state, STR.restorations.doneNotice(r.name, r.stages[st.stage].name, r.stages[st.stage].done));
  if (st.stage + 1 >= r.stages.length) queueScene(state, { sceneId: r.sceneId, kind: 'bonus' });
  return true;
}

/** Everything the finished stages leave behind, added up by kind (percent values in percent). */
export function restorationTotals(state: Pick<GameState, 'restorations'>): Record<RestorationReward['kind'], number> {
  const out: Record<RestorationReward['kind'], number> = {
    overwinterPct: 0, keepCare: 0, keepTools: 0,
    glowPct: 0, pebblePct: 0, charmPct: 0, stampPct: 0, petalPct: 0, seedPct: 0, offlineHours: 0, offlinePct: 0,
  };
  for (const r of RESTORATIONS) {
    const done = stagesDone(state, r.id);
    for (let i = 0; i < Math.min(done, r.stages.length); i++) {
      const w = r.stages[i].reward;
      out[w.kind] += 'pct' in w ? w.pct : 'hours' in w ? w.hours : 1;
    }
  }
  return out;
}

/** How many stages are ready to finish right now (for the panel's badge). */
export function stagesReady(state: GameState): number {
  if (!restorationsOpen(state)) return 0;
  return RESTORATIONS.filter((r) => stageStatus(state, r.id).ready).length;
}

