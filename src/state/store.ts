import { create } from 'zustand';
import { produce, setAutoFreeze } from 'immer';
import { derive, type BuyMode, type Derived } from '../core/economy';
import { tick } from '../core/game';
import { applyOffline } from '../core/offline';
import { createNewGame } from '../core/state';
import type { EventResult, GameState, PendingScene } from '../core/types';
import type { PullResult } from '../core/post';

// Core functions mutate a GameState; the store runs them inside immer so
// React sees a fresh object each time and only changed slices re-render.
setAutoFreeze(false);

export type PlantSort = 'order' | 'glow' | 'best';

export interface GameStore {
  game: GameState;
  derived: Derived;
  hydrated: boolean;
  buyMode: BuyMode;
  /** How the plant list is ordered: by tier, by share of Glow, or best buy first. */
  plantSort: PlantSort;
  /** The event result being shown (harbor walk). */
  results: EventResult | null;
  /** Envelopes being revealed at the Post. */
  reveal: PullResult[] | null;
  /** A scene replayed from the Journal or a keepsake (queued scenes play from the save). */
  replay: PendingScene | null;
  /** Run a core action against the game and return its result. */
  act: <T>(fn: (s: GameState) => T) => T;
  tick: (dtMs: number, now: number) => void;
  away: (awayMs: number, now: number) => void;
  replace: (game: GameState) => void;
  setBuyMode: (m: BuyMode) => void;
  setPlantSort: (s: PlantSort) => void;
  setHydrated: () => void;
  setResults: (r: EventResult | null) => void;
  setReveal: (r: PullResult[] | null) => void;
  setReplay: (p: PendingScene | null) => void;
}

const initial = createNewGame(Date.now());

export const useGame = create<GameStore>()((set, get) => ({
  game: initial,
  derived: derive(initial),
  hydrated: false,
  buyMode: 1,
  plantSort: 'order',
  results: null,
  reveal: null,
  replay: null,

  act: <T,>(fn: (s: GameState) => T): T => {
    let result!: T;
    const game = produce(get().game, (draft) => {
      result = fn(draft as GameState);
    });
    set({ game, derived: derive(game) });
    return result;
  },

  tick: (dtMs, now) => {
    let d!: Derived;
    const game = produce(get().game, (draft) => {
      d = tick(draft as GameState, dtMs);
      draft.lastSeen = now;
    });
    set({ game, derived: d });
  },

  away: (awayMs, now) => {
    const game = produce(get().game, (draft) => {
      applyOffline(draft as GameState, awayMs);
      draft.lastSeen = now;
    });
    set({ game, derived: derive(game) });
  },

  replace: (game) => set({ game, derived: derive(game) }),
  setBuyMode: (buyMode) => set({ buyMode }),
  setPlantSort: (plantSort) => set({ plantSort }),
  setHydrated: () => set({ hydrated: true }),
  setResults: (results) => set({ results }),
  setReveal: (reveal) => set({ reveal }),
  setReplay: (replay) => set({ replay }),
}));

/** Non-hook access for event handlers and the runtime. */
export const game = () => useGame.getState().game;
export const act = <T,>(fn: (s: GameState) => T): T => useGame.getState().act(fn);
