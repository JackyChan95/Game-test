import { CHAPTERS, CHAPTER_BY_ID } from '../content/chapters';
import { BALANCE } from '../content/balance';
import { addPetals, addStamps } from './currency';
import { grantKeepsake } from './keepsakes';
import { placementOf } from './league';
import { checkCollectionFirsts } from './post';
import { queueScene } from './scenesQueue';
import { isAtOrAfter } from './seasons';
import type { Chapter, EventResult, GameState, Reward } from './types';

export interface StoryContext {
  /** The event just entered, if this check follows an event. */
  event?: EventResult;
}

function triggerMet(state: GameState, ch: Chapter, ctx: StoryContext): boolean {
  const t = ch.trigger;
  switch (t.kind) {
    case 'newGame':
      return true;
    case 'goalReached':
      return state.goalReached && state.season === t.season;
    case 'seasonBegins':
      // At or past that season; the delay only applies while still in it.
      return (
        isAtOrAfter(state.year, state.season, t.minYear, t.season) &&
        (state.season !== t.season || state.seasonPlayMs >= (t.delaySec ?? 0) * 1000)
      );
    case 'eventEntered':
      return !!ctx.event && ctx.event.season === t.season && ctx.event.year >= t.minYear;
    case 'yearBegins':
      return state.year >= t.minYear;
    case 'lampRoseStage':
      return state.lampRose >= t.stage;
    case 'fairWon':
      return (
        !!ctx.event &&
        ctx.event.eventId === 'lantern-fair' &&
        ctx.event.place === 1 &&
        ctx.event.year >= t.minYear &&
        state.lampRose >= t.lampRoseStage
      );
    case 'endlessYear':
      return state.endless && state.storyDoneYear > 0 && state.year > state.storyDoneYear;
    case 'beatRival': {
      if (!ctx.event) return false;
      if (t.events && !t.events.includes(ctx.event.eventId)) return false;
      const you = ctx.event.board.findIndex((e) => e.isPlayer);
      const them = ctx.event.board.findIndex((e) => e.id === t.rival);
      return you >= 0 && them >= 0 && you < them;
    }
  }
}

export function applyReward(state: GameState, r: Reward): void {
  switch (r.kind) {
    case 'keepsake':
      grantKeepsake(state, r.id);
      checkCollectionFirsts(state);
      break;
    case 'stamps':
      addStamps(state, r.amount);
      break;
    case 'petals':
      addPetals(state, r.amount);
      break;
    case 'envelopes':
      if (r.guarantee && r.count === BALANCE.post.bundleSize) state.giftBundles += 1;
      else state.freeEnvelopes += r.count;
      break;
    case 'sillSlot':
      state.sillOpen = Math.max(state.sillOpen, r.slot);
      break;
    case 'unlock':
      state.features[r.feature] = true;
      if (r.feature === 'endless') {
        state.endless = true;
        state.storyDoneYear = state.year;
      }
      break;
  }
}

/**
 * Chapters play strictly in order. After anything that might matter, check
 * whether the next chapter's trigger is met; if so, apply its rewards and
 * queue its scene. Several can follow in a row.
 */
export function checkChapters(state: GameState, ctx: StoryContext = {}): number[] {
  const played: number[] = [];
  for (let guard = 0; guard < CHAPTERS.length; guard++) {
    const next = CHAPTER_BY_ID[state.chapter + 1];
    if (!next || !triggerMet(state, next, ctx)) break;
    state.chapter = next.id;
    if (ctx.event) state.chapterPlacement[next.id] = placementOf(ctx.event.place);
    for (const r of next.rewards) applyReward(state, r);
    queueScene(state, {
      sceneId: next.sceneId,
      kind: 'chapter',
      chapter: next.id,
      placement: state.chapterPlacement[next.id],
    });
    played.push(next.id);
    // An event only triggers the chapter it belongs to.
    if (ctx.event && next.trigger.kind !== 'newGame') ctx = {};
  }
  return played;
}

/** Bonus scene: beating Juniper at a Fair before Year 4. Plays once. */
export function checkUpset(state: GameState, ev: EventResult): boolean {
  if (ev.eventId !== 'lantern-fair' || !ev.beatJuniper || ev.year >= 4 || state.flags.upset) return false;
  state.flags.upset = '1';
  queueScene(state, { sceneId: 'upset', kind: 'bonus' });
  return true;
}

/** A choice's flag. "friend" clears a sweetheart if it was that companion. */
export function applyFlag(state: GameState, flag: [string, string]): void {
  const [key, value] = flag;
  if (key === 'friend') {
    if (state.flags.sweetheart === value) delete state.flags.sweetheart;
    state.flags[`reply:${value}`] = 'friend';
    return;
  }
  if (key === 'sweetheart') {
    state.flags.sweetheart = value;
    state.flags[`reply:${value}`] = 'more';
    return;
  }
  state.flags[key] = value;
}

/**
 * On a letter's answer screen: who stops being your sweetheart if you write
 * back as something more (null when nobody would).
 */
export function sweetheartSwap(sceneId: string, flags: Record<string, string>): string | null {
  const m = /^epilogue-(\w+)$/.exec(sceneId);
  if (!m || !flags.sweetheart || flags.sweetheart === m[1]) return null;
  return flags.sweetheart;
}
