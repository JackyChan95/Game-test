import type { Beat, CompanionId, Condition, Hue, Placement, Scene, Speaker } from '../../core/types';

// Small helpers so scene files read like scripts.

export const n = (text: string, onlyIf?: Condition): Beat => ({ kind: 'line', who: 'narration', text, onlyIf });
export const note = (text: string, onlyIf?: Condition): Beat => ({ kind: 'line', who: 'note', text, onlyIf });
export const say = (who: Speaker, text: string, onlyIf?: Condition): Beat => ({ kind: 'line', who, text, onlyIf });

export const choice = (...options: { label: string; then: Beat[]; setFlag?: [string, string] }[]): Beat => ({
  kind: 'choice',
  options,
});

export const opt = (label: string, ...then: Beat[]) => ({ label, then });

export const scene = (id: string, title: string, hue: Hue, beats: Beat[]): Scene => ({ id, title, hue, beats });

export const win: Condition = { placement: 'win' };
export const podium: Condition = { placement: 'podium' };
export const other: Condition = { placement: 'other' };
export const notWin: Condition = { notPlacement: 'win' };
export const placed = (p: Placement): Condition => ({ placement: p });

/** Lines only for this person's sweetheart, and only for their friends. */
export const sweet = (who: CompanionId): Condition => ({ sweetheart: who });
export const friendOf = (who: CompanionId): Condition => ({ notSweetheartOf: who });

