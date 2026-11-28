import { KEEPSAKE_BY_ID } from '../content/keepsakes';
import type { GameState, PendingScene } from './types';

/** Scenes wait in the save until the UI plays them, so closing the app never loses one. */
export function queueScene(state: GameState, scene: PendingScene): void {
  if (state.pendingScenes.some((p) => p.sceneId === scene.sceneId)) return;
  state.pendingScenes.push(scene);
}

export function nextScene(state: GameState): PendingScene | null {
  return state.pendingScenes[0] ?? null;
}

/** Mark a scene as seen and drop it from the queue. */
export function finishScene(state: GameState, sceneId: string): void {
  state.scenesSeen[sceneId] = true;
  state.pendingScenes = state.pendingScenes.filter((p) => p.sceneId !== sceneId);
  for (const [id, o] of Object.entries(state.keepsakes)) {
    if (o.fresh && KEEPSAKE_BY_ID[id]?.sceneId === sceneId) delete o.fresh;
  }
}
