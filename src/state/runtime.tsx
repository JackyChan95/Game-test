import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { BALANCE } from '../content/balance';
import { startNewGame } from '../core/lifecycle';
import { createNewGame } from '../core/state';
import { checkDailyNotice, localDay } from '../core/post';
import { loadSave, writeSave } from './persistence';
import { useGame } from './store';

const L = BALANCE.loop;

export function saveNow(): Promise<void> {
  const st = useGame.getState();
  if (!st.hydrated) return Promise.resolve();
  return writeSave(st.game, Date.now());
}

/**
 * Drives the game: a fixed 100 ms tick using measured delta time, paused while
 * the app is backgrounded. On resume (and on launch) the time away is credited
 * as offline progress. Autosaves every 10 s and whenever the app goes to the
 * background.
 */
export function GameRuntime() {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const last = useRef(Date.now());

  useEffect(() => {
    let cancelled = false;

    const stop = () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };
    const start = () => {
      stop();
      last.current = Date.now();
      timer.current = setInterval(() => {
        const now = Date.now();
        const gap = now - last.current;
        last.current = now;
        const st = useGame.getState();
        if (gap > L.offlineGapMs) st.away(gap, now);
        else st.tick(gap, now);
      }, L.tickMs);
    };

    const dailyCheck = () => {
      if (!useGame.getState().hydrated) return;
      const today = localDay(Date.now());
      useGame.getState().act((s) => checkDailyNotice(s, today));
    };

    (async () => {
      const now = Date.now();
      const saved = await loadSave(now);
      if (cancelled) return;
      const st = useGame.getState();
      if (saved) {
        st.replace(saved);
        st.away(now - saved.lastSeen, now);
      } else {
        const fresh = createNewGame(now);
        startNewGame(fresh);
        st.replace(fresh);
      }
      st.setHydrated();
      start();
      dailyCheck();
    })();

    const autosave = setInterval(() => {
      saveNow();
      dailyCheck();
    }, L.autosaveMs);

    const sub = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        if (!useGame.getState().hydrated) return;
        const now = Date.now();
        useGame.getState().away(now - useGame.getState().game.lastSeen, now);
        start();
        dailyCheck();
      } else {
        stop();
        saveNow();
      }
    });

    const onHide = () => saveNow();
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.addEventListener('pagehide', onHide);

    return () => {
      cancelled = true;
      stop();
      clearInterval(autosave);
      sub.remove();
      if (Platform.OS === 'web' && typeof window !== 'undefined') window.removeEventListener('pagehide', onHide);
    };
  }, []);

  return null;
}
