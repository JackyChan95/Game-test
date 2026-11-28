import type { GameState } from './types';

const KEEP = 24;

/** Quiet one-liners for the UI ("A petal fell."). */
export function pushNotice(state: GameState, text: string): void {
  state.noticeSeq += 1;
  state.notices.push({ id: state.noticeSeq, text, at: state.stats.playMs });
  if (state.notices.length > KEEP) state.notices.splice(0, state.notices.length - KEEP);
}
