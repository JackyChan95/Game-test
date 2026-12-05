import { BALANCE } from '../content/balance';
import { STR } from '../content/strings';
import { addGlow } from './currency';
import { derive, tend, type Derived } from './economy';
import { enterEvent } from './league';
import { levelUp } from './keepsakes';
import { checkChapters, checkUpset } from './story';
import { checkConditions } from './conditions';
import { checkHearts, tickHearts, visit } from './hearts';
import { winterRest } from './winter';
import { buyAlmanac } from './almanac';
import { ALMANAC_BY_ID } from '../content/almanac';
import { overwinterShare } from './overwinter';
import { makeOffering, offeringStatus } from './lampRose';
import { grantFirst } from './firsts';
import { pushNotice } from './notices';
import { nextRandom } from './rng';
import { currentGoal, eventFor } from './seasons';
import type { GameState, HeartId } from './types';

// The top of the core: the UI and the sim drive the game through this module.
// Lower modules never import it, so there are no import cycles.

/**
 * Advance active play by dtMs (the UI calls this every 100 ms with the
 * measured delta). Returns the derived numbers used for this tick.
 */
export function tick(state: GameState, dtMs: number): Derived {
  const d = derive(state);
  const dt = Math.min(Math.max(0, dtMs), BALANCE.loop.maxTickMs);
  if (dt <= 0) return d;
  addGlow(state, d.glowPerSec * (dt / 1000));
  if (d.bonuses.autoTendPerSec > 0) {
    state.autoTendCarry += d.bonuses.autoTendPerSec * (dt / 1000);
    while (state.autoTendCarry >= 1 - 1e-9) {
      state.autoTendCarry -= 1;
      tend(state, nextRandom(state), d, true);
    }
  }
  state.seasonPlayMs += dt;
  state.yearPlayMs += dt;
  state.stats.playMs += dt;
  tickHearts(state, dt);
  afterProgress(state);
  return d;
}

/** Player taps the glasshouse. */
export function tendAction(state: GameState): ReturnType<typeof tend> {
  const r = tend(state, nextRandom(state));
  afterProgress(state);
  return r;
}

/** Enter the current season's event (League tab). */
export function enterEventAction(state: GameState, now = 0) {
  const result = enterEvent(state, now);
  if (result) {
    checkChapters(state, { event: result });
    checkUpset(state, result);
    afterProgress(state);
  }
  return result;
}

/** Spend Petals on a keepsake level. */
export function levelUpAction(state: GameState, id: string): boolean {
  const ok = levelUp(state, id);
  if (ok) grantFirst(state, 'first-level');
  return ok;
}

/** Put the glasshouse to bed: a new Year begins. Returns the Seeds gathered. */
export function winterRestAction(state: GameState): number {
  if (!(state.season === 'winter' && state.fairDone)) return 0;
  const seeds = winterRest(state);
  checkConditions(state);
  checkChapters(state);
  return seeds;
}

/** Cold Frames stop being worth anything once every plant overwinters. */
export function almanacPointless(state: GameState, id: string): boolean {
  return ALMANAC_BY_ID[id]?.effect.kind === 'overwinterPct' && overwinterShare(state) >= 1;
}

export function buyAlmanacAction(state: GameState, id: string): boolean {
  if (almanacPointless(state, id)) return false;
  const ok = buyAlmanac(state, id);
  if (ok) {
    grantFirst(state, 'first-almanac');
    afterProgress(state);
  }
  return ok;
}

/** Give Glow to the twig in the jar. */
export function offeringAction(state: GameState): boolean {
  const ok = makeOffering(state);
  if (ok) {
    grantFirst(state, 'first-offering');
    checkChapters(state);
  }
  return ok;
}

/** Checks that run after anything that can earn Glow. */
export function afterProgress(state: GameState): void {
  checkConditions(state);
  checkGoal(state);
  checkChapters(state);
  checkHearts(state);
  checkTwigNotice(state);
}

/** Go and see someone through their hard season (costs Petals). */
export function visitAction(state: GameState, who: HeartId): boolean {
  return visit(state, who);
}

/** A quiet notice, once per stage, when the twig is ready for an offering. */
function checkTwigNotice(state: GameState): void {
  if (!state.features.lampRose) return;
  const st = offeringStatus(state);
  if (!st.ready || !st.stage) return;
  const key = `twigNotice:${st.stage.stage}`;
  if (state.flags[key]) return;
  state.flags[key] = '1';
  pushNotice(state, STR.notices.twig);
}

export function checkGoal(state: GameState): void {
  if (state.goalReached) return;
  if (state.season === 'winter' && state.fairDone) return;
  if (state.glowThisSeason >= currentGoal(state)) {
    state.goalReached = true;
    pushNotice(state, STR.notices.goalReached(eventFor(state.season).name));
  }
}
