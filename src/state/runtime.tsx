import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { BALANCE } from '../content/balance';
import { STR } from '../content/strings';
import { startNewGame } from '../core/lifecycle';
import { pushNotice } from '../core/notices';
import { createNewGame } from '../core/state';
import { checkDailyNotice, localDay } from '../core/post';
import type { GameState } from '../core/types';
import { cloudStatus, connectCloud, loadCloud, writeCloud } from './cloud';
import { loadSave, writeSave } from './persistence';
import { useGame } from './store';

const L = BALANCE.loop;

/** The account save (inside a claude.ai artifact) is written every 30 s or so, and on leaving. */
const CLOUD_EVERY_MS = 30_000;
const CLOUD_MIN_GAP_MS = 10_000;
/** With no save on the device, wait this long for the account save before starting a new game. */
const CLOUD_WAIT_MS = 3_000;

let cloudChecked = false;
let lastCloudWrite = 0;

/**
 * Save on the device, and to the account when there is one. `cloud`:
 * 'auto' writes at most every 30 s, 'force' (leaving the page) at most
 * every 10 s, 'now' straight away (a reset or an import must win).
 */
export function saveNow(opts: { cloud?: 'auto' | 'force' | 'now' } = {}): Promise<void> {
  const st = useGame.getState();
  if (!st.hydrated) return Promise.resolve();
  const now = Date.now();
  const local = writeSave(st.game, now);
  if (cloudChecked && cloudStatus() === 'on') {
    const gap = now - lastCloudWrite;
    const mode = opts.cloud ?? 'auto';
    if (mode === 'now' || (mode === 'force' && gap >= CLOUD_MIN_GAP_MS) || gap >= CLOUD_EVERY_MS) {
      lastCloudWrite = now;
      void writeCloud(st.game, now);
    }
  }
  return local;
}

const wait = (ms: number) => new Promise<'late'>((resolve) => setTimeout(() => resolve('late'), ms));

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

    /** Load a save into the store, crediting the time since it was last played. */
    const resume = (g: GameState) => {
      const t = Date.now();
      const st = useGame.getState();
      st.replace(g);
      st.away(t - g.lastSeen, t);
    };
    /** Take the account save, and say so once the game is on screen. */
    const restore = (g: GameState) => {
      g.notices = []; // old one-liners from that save shouldn't replay
      resume(g);
      setTimeout(() => {
        if (!cancelled) useGame.getState().act((s) => pushNotice(s, STR.notices.cloudRestored));
      }, 900);
    };

    (async () => {
      const now = Date.now();
      // The account save, if this is a claude.ai artifact (looked up alongside the device save).
      const cloudReady = connectCloud();
      const saved = await loadSave(now);
      if (cancelled) return;
      const st = useGame.getState();
      let cloud: GameState | null | undefined;
      let checked = false;
      if (saved) {
        resume(saved);
      } else {
        // Nothing on this device: the host may have cleared it, so give the account a moment first.
        const early = await Promise.race([cloudReady.then((ok) => (ok ? loadCloud(Date.now()) : undefined)), wait(CLOUD_WAIT_MS)]);
        if (cancelled) return;
        if (early !== 'late') {
          checked = true;
          cloud = early;
        }
        if (cloud) {
          restore(cloud);
        } else {
          const fresh = createNewGame(now);
          startNewGame(fresh);
          st.replace(fresh);
        }
      }
      st.setHydrated();
      start();
      dailyCheck();

      if (!checked) {
        const ok = await cloudReady;
        cloud = ok ? await loadCloud(Date.now()) : undefined;
        if (cancelled) return;
        const current = useGame.getState().game;
        // Take the account save if it was played more recently than this device's
        // (another device), or if this device had nothing and it holds more play.
        const take = cloud && (saved ? cloud.lastSeen > saved.lastSeen + 5_000 : cloud.stats.playMs > current.stats.playMs);
        if (cloud && take) restore(cloud);
      }
      // Only now may the account be written: never over a save that wasn't read.
      cloudChecked = cloud !== undefined;
      if (cloudChecked) saveNow({ cloud: 'now' });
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
        saveNow({ cloud: 'force' });
      }
    });

    const onHide = () => saveNow({ cloud: 'force' });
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
