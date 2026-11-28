import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';
import { format, formatInt, type Num } from '../core/num';
import { useGame } from '../state/store';

/** Number formatters that honour the scientific-notation setting. */
export function useFmt() {
  const sci = useGame((s) => s.game.settings.sci);
  return {
    n: useCallback((x: Num) => format(x, { sci }), [sci]),
    rate: useCallback((x: Num) => format(x, { sci, rate: true }), [sci]),
    int: useCallback((x: Num) => formatInt(x, { sci }), [sci]),
  };
}

/** True when motion should be minimal (system setting or the in-game override). */
export function useReduceMotion(): boolean {
  const system = useReducedMotion();
  const pref = useGame((s) => s.game.settings.reduceMotion);
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return system;
}

/** One soft tick, if haptics are on. */
export function softTick(): void {
  if (Platform.OS === 'web') return;
  if (!useGame.getState().game.settings.haptics) return;
  Haptics.selectionAsync().catch(() => {});
}
