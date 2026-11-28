import type { Scene } from '../../core/types';

// Every scene in the game, by id. Chapters, keepsake moments, epilogues and
// bonus scenes all live in this folder.
const ALL: Scene[] = [];

export const SCENES: Record<string, Scene> = Object.fromEntries(ALL.map((s) => [s.id, s]));

export function hasScene(id: string): boolean {
  return !!SCENES[id];
}
