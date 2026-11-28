import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useGame } from '../state/store';

// Optional sound hooks, off by default (Settings → Sound): one soft chime for
// a Gilded, a kettle for Theo's notes and the Daily Post, and rain on glass in
// the glasshouse.

type Name = 'chime' | 'kettle' | 'rain';

const SOURCES: Record<Name, number> = {
  chime: require('../../assets/sounds/chime.wav'),
  kettle: require('../../assets/sounds/kettle.wav'),
  rain: require('../../assets/sounds/rain.wav'),
};

const VOLUME: Record<Name, number> = { chime: 0.6, kettle: 0.35, rain: 0.18 };

const players: Partial<Record<Name, AudioPlayer>> = {};

function player(name: Name): AudioPlayer | null {
  try {
    if (!players[name]) {
      const p = createAudioPlayer(SOURCES[name]);
      p.volume = VOLUME[name];
      if (name === 'rain') p.loop = true;
      players[name] = p;
    }
    return players[name]!;
  } catch {
    return null;
  }
}

const enabled = () => useGame.getState().game.settings.sound;

export function playSound(name: Exclude<Name, 'rain'>): void {
  if (!enabled()) return;
  const p = player(name);
  if (!p) return;
  try {
    p.seekTo(0);
    p.play();
  } catch {
    // Audio is a nicety; never let it interrupt play.
  }
}

/** Rain on glass while the glasshouse is on screen (when sound is on). */
export function setRain(on: boolean): void {
  const p = on && enabled() ? player('rain') : players.rain;
  if (!p) return;
  try {
    if (on && enabled()) p.play();
    else p.pause();
  } catch {
    // ignore
  }
}
