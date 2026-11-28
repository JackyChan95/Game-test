import type { PendingScene } from '../../core/types';
import { useGame } from '../../state/store';

/** Replay a scene (keepsake moments, chapters from the Journal). */
export function playScene(p: PendingScene): void {
  useGame.getState().setReplay(p);
}
