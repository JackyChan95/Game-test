import { BALANCE } from '../content/balance';
import { addGlow } from './currency';
import { derive } from './economy';
import type { GameState, OfflineReport } from './types';

export interface OfflinePreview {
  creditedMs: number;
  glow: number;
  efficiency: number;
  capMs: number;
}

/** Glow accrues at the offline efficiency (60% to start) for up to the cap (8 h to start). */
export function previewOffline(state: GameState, awayMs: number): OfflinePreview {
  const d = derive(state);
  const capMs = d.bonuses.offlineCapHours * 3600_000;
  const creditedMs = Math.max(0, Math.min(awayMs, capMs));
  const efficiency = d.bonuses.offlineEfficiency;
  return { creditedMs, glow: d.glowPerSec * (creditedMs / 1000) * efficiency, efficiency, capMs };
}

/**
 * Credit time away. Returns the report; it is also stored for the UI's note
 * when the absence was long enough to be worth mentioning.
 */
export function applyOffline(state: GameState, awayMs: number): OfflineReport | null {
  if (!(awayMs > 0)) return null;
  const p = previewOffline(state, awayMs);
  addGlow(state, p.glow);
  const report: OfflineReport = {
    awayMs,
    creditedMs: p.creditedMs,
    glow: p.glow,
    efficiency: p.efficiency,
    writer: state.chapter >= 3 ? 'theo' : 'dilly',
  };
  if (awayMs >= BALANCE.loop.minAwayForNoteMs && p.glow > 0) {
    // Several absences before the note is read add up into one note.
    const prev = state.offlineReport;
    state.offlineReport = prev
      ? { ...report, awayMs: prev.awayMs + awayMs, creditedMs: prev.creditedMs + p.creditedMs, glow: prev.glow + p.glow }
      : report;
  }
  return report;
}
