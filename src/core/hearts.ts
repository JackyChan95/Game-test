import { BALANCE } from '../content/balance';
import { CHARACTERS, HEARTS } from '../content/characters';
import { PLANT_BY_ID } from '../content/plants';
import { STR } from '../content/strings';
import { pushNotice } from './notices';
import { queueScene } from './scenesQueue';
import { sillCountOf } from './sill';
import type { GameState, HeartId, PlantId, Struggle } from './types';

// The four people's own stories. Grow enough of someone's plant and they tell
// you why it matters to them. In Year 2, in their season, something goes wrong
// for them and the glasshouse feels it: their plant dims to half until you
// help (visit them, or keep them company with their keepsakes on the sill).
// It mends by itself when the season ends; either way their plant comes back
// brighter for good. Each happens once.

const H = BALANCE.hearts;

export const plantSceneId = (who: HeartId) => `plant-${who}`;
export const struggleSceneId = (who: HeartId) => `struggle-${who}`;
export const mendSceneId = (who: HeartId) => `mend-${who}`;
/** After their Correspondence is answered: two more scenes, in their season, a Year apart. */
export const afterSceneId = (who: HeartId, n: 1 | 2) => `after${n}-${who}`;

/** All of someone's own scenes, in the order they play. */
export function heartSceneIds(who: HeartId): string[] {
  return [plantSceneId(who), struggleSceneId(who), mendSceneId(who), afterSceneId(who, 1), afterSceneId(who, 2)];
}

function plantOf(who: HeartId): PlantId {
  return CHARACTERS[who].plant!;
}

export function struggleOf(state: Pick<GameState, 'struggles'>, who: HeartId): Struggle | undefined {
  return state.struggles?.[who];
}

/** Whoever is having their hard season right now, if anyone. */
export function activeStruggle(state: Pick<GameState, 'struggles'>): HeartId | null {
  for (const who of HEARTS) if (state.struggles?.[who]?.status === 'on') return who;
  return null;
}

/** Their plant's multiplier from their story: half while they struggle, brighter for good once mended. */
export function heartPlantMult(state: Pick<GameState, 'struggles'>, who: HeartId): number {
  const st = state.struggles?.[who];
  if (!st) return 1;
  return st.status === 'on' ? H.struggle.dip : H.struggle.mended;
}

export function visitCost(state: Pick<GameState, 'year'>): number {
  return Math.round(H.struggle.visitPetals * BALANCE.petalYearScale ** (state.year - 1));
}

/** Seconds of play left before company mends it, at the current count on the sill (null with nobody there). */
export function companyLeftSec(state: GameState, who: HeartId): number | null {
  const st = state.struggles[who];
  if (!st || st.status !== 'on') return null;
  const n = sillCountOf(state, who);
  if (!n) return null;
  return Math.max(0, (H.struggle.companySec * 1000 - st.companyMs) / 1000 / n);
}

/** How far company has got, 0–1. */
export function companyProgress(state: Pick<GameState, 'struggles'>, who: HeartId): number {
  const st = state.struggles?.[who];
  if (!st) return 0;
  if (st.status === 'mended') return 1;
  return Math.min(1, st.companyMs / (H.struggle.companySec * 1000));
}

// A person's scenes wait for a quiet moment: nothing else queued, and a little
// play since the last one.
function quietMoment(state: GameState): boolean {
  if (state.pendingScenes.length) return false;
  const last = Number(state.flags.heartSceneAt ?? -Infinity);
  return state.stats.playMs - last >= H.gapSec * 1000;
}

function queueHeartScene(state: GameState, sceneId: string): void {
  state.flags.heartSceneAt = String(state.stats.playMs);
  queueScene(state, { sceneId, kind: 'bonus' });
}

function mend(state: GameState, who: HeartId, how: NonNullable<Struggle['how']>): void {
  const st = state.struggles[who];
  if (!st || st.status !== 'on') return;
  st.status = 'mended';
  st.how = how;
  queueScene(state, { sceneId: mendSceneId(who), kind: 'bonus' });
  pushNotice(state, STR.hearts.mendedNotice(CHARACTERS[who].name, PLANT_BY_ID[plantOf(who)].name, H.struggle.mended));
}

/** After anything that moves the game on: tell plant stories, begin and end hard seasons. */
export function checkHearts(state: GameState): void {
  for (const who of HEARTS) {
    const c = CHARACTERS[who];
    const plant = plantOf(who);
    const owned = state.plants[plant] ?? 0;

    if (!state.flags[`plant:${who}`] && owned >= H.plantSceneAt && quietMoment(state)) {
      state.flags[`plant:${who}`] = '1';
      queueHeartScene(state, plantSceneId(who));
    }

    const st = state.struggles[who];
    if (st?.status === 'on') {
      if (state.season !== c.season || state.year !== st.year) mend(state, who, 'time');
      continue;
    }
    if (
      !st &&
      state.flags[`plant:${who}`] &&
      state.year >= H.struggle.fromYear &&
      state.season === c.season &&
      !(state.season === 'winter' && state.fairDone) &&
      state.seasonPlayMs >= H.struggle.delaySec * 1000 &&
      owned > 0 &&
      !activeStruggle(state) &&
      quietMoment(state)
    ) {
      state.struggles[who] = { status: 'on', year: state.year, companyMs: 0 };
      queueHeartScene(state, struggleSceneId(who));
      pushNotice(state, STR.hearts.startedNotice(c.name, PLANT_BY_ID[plant].name));
      continue;
    }

    // After the letter: their next scenes come in their season, one a Year.
    if (state.flags[`reply:${who}`] && state.season === c.season && state.seasonPlayMs >= H.afterDelaySec * 1000 && quietMoment(state)) {
      const first = state.flags[`after1:${who}`];
      if (!first) {
        state.flags[`after1:${who}`] = String(state.year);
        queueHeartScene(state, afterSceneId(who, 1));
      } else if (!state.flags[`after2:${who}`] && state.year > Number(first)) {
        state.flags[`after2:${who}`] = String(state.year);
        queueHeartScene(state, afterSceneId(who, 2));
      }
    }
  }
}

/** Company: each of their keepsakes on the sill counts every second of play. */
export function tickHearts(state: GameState, dtMs: number): void {
  const who = activeStruggle(state);
  if (!who) return;
  const n = sillCountOf(state, who);
  if (!n) return;
  const st = state.struggles[who]!;
  st.companyMs += dtMs * n;
  if (st.companyMs >= H.struggle.companySec * 1000) mend(state, who, 'company');
}

export function canVisit(state: GameState, who: HeartId): boolean {
  return state.struggles[who]?.status === 'on' && state.petals >= visitCost(state);
}

/** Go and see them. Costs Petals; mends it now. */
export function visit(state: GameState, who: HeartId): boolean {
  if (!canVisit(state, who)) return false;
  state.petals -= visitCost(state);
  mend(state, who, 'visit');
  return true;
}
