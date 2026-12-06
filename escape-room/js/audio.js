// Tiny chiptune synth: square/triangle voices, sound effects and looping music.
(function () {
  const ER = (window.ER = window.ER || {});
  let ac = null, master = null, musicBus = null;
  const SEMI = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

  function freq(n) {
    if (typeof n === 'number') return n;
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    if (!m) return 0;
    let s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12;
    return 440 * Math.pow(2, s / 12);
  }

  const audio = {
    sfxOn: true, musicOn: true,
    freq,
    unlock() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
        musicBus = ac.createGain(); musicBus.gain.value = audio.musicOn ? 1 : 0; musicBus.connect(master);
        if (audio._pending) { const t = audio._pending; audio._pending = null; audio.music(t); }
      } catch (e) { ac = null; }
    },
    now() { return ac ? ac.currentTime : 0; },
    // One note. at = absolute AudioContext time (defaults to now).
    tone(f, dur, opts) {
      if (!ac) return;
      opts = opts || {};
      const bus = opts.bus || master;
      if (bus === master && !audio.sfxOn && !opts.force) return;
      const t = opts.at || ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = opts.type || 'square';
      o.frequency.setValueAtTime(freq(f), t);
      if (opts.slide) o.frequency.exponentialRampToValueAtTime(freq(opts.slide), t + dur);
      const v = opts.vol == null ? 0.08 : opts.vol;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.008);
      g.gain.setValueAtTime(v, t + Math.max(0.01, dur * 0.6));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus);
      o.start(t); o.stop(t + dur + 0.02);
    },
    // A tone that sounds until the returned function is called (telegraph keys).
    hold(f, opts) {
      opts = opts || {};
      if (!ac || (!audio.sfxOn && !opts.force)) return () => {};
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = opts.type || 'sine'; o.frequency.setValueAtTime(freq(f), t);
      const v = opts.vol == null ? 0.08 : opts.vol;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      o.connect(g); g.connect(master); o.start(t);
      return () => { const e = ac.currentTime; g.gain.cancelScheduledValues(e); g.gain.setValueAtTime(v, e); g.gain.exponentialRampToValueAtTime(0.0001, e + 0.03); o.stop(e + 0.05); };
    },
    noise(dur, vol) {
      if (!ac || !audio.sfxOn) return;
      const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ac.createBufferSource(), g = ac.createGain();
      g.gain.value = vol || 0.12; s.buffer = b; s.connect(g); g.connect(master); s.start();
    },
    // Play a list of [note, seconds] (note may be 'R' for rest). Resolves when done.
    seq(notes, opts) {
      opts = opts || {};
      return new Promise((res) => {
        if (!ac) { setTimeout(res, notes.reduce((a, n) => a + n[1], 0) * 1000); return; }
        let t = ac.currentTime + 0.03;
        for (const [n, d] of notes) {
          if (n !== 'R') audio.tone(n, d * (opts.legato || 0.9), Object.assign({ at: t, force: opts.force }, opts));
          t += d;
        }
        setTimeout(res, (t - ac.currentTime) * 1000);
      });
    },
    sfx(name) {
      const T = audio.tone, t = audio.now();
      switch (name) {
        case 'blip': T('A5', 0.03, { vol: 0.04 }); break;
        case 'move': T('E5', 0.025, { vol: 0.035 }); break;
        case 'select': T('C6', 0.05, { vol: 0.05 }); T('G6', 0.06, { vol: 0.05, at: t + 0.05 }); break;
        case 'cancel': T('G5', 0.05, { vol: 0.05 }); T('C5', 0.07, { vol: 0.05, at: t + 0.05 }); break;
        case 'bump': T(110, 0.07, { vol: 0.07, type: 'triangle', slide: 80 }); break;
        case 'push': audio.noise(0.12, 0.08); T(90, 0.12, { type: 'triangle', vol: 0.08 }); break;
        case 'switch': T('C7', 0.02, { vol: 0.05 }); audio.noise(0.03, 0.06); break;
        case 'door': audio.noise(0.25, 0.1); T(120, 0.25, { type: 'triangle', slide: 70, vol: 0.1 }); break;
        case 'click': T('G6', 0.02, { vol: 0.05 }); T('D6', 0.02, { vol: 0.04, at: t + 0.04 }); break;
        case 'error': T('D3', 0.12, { vol: 0.07 }); T('C#3', 0.18, { vol: 0.07, at: t + 0.12 }); break;
        case 'item':
          audio.seq([['C5', 0.08], ['E5', 0.08], ['G5', 0.08], ['C6', 0.25]], { vol: 0.06 }); break;
        case 'unlock':
          audio.seq([['G5', 0.06], ['C6', 0.06], ['E6', 0.06], ['G6', 0.2]], { vol: 0.06 }); break;
        case 'solve':
          audio.seq([['E5', 0.1], ['G5', 0.1], ['E6', 0.1], ['C6', 0.1], ['D6', 0.1], ['G6', 0.35]], { vol: 0.06 }); break;
        case 'win':
          audio.seq([['C5', 0.12], ['C5', 0.12], ['C5', 0.12], ['C5', 0.3], ['Ab4', 0.3], ['Bb4', 0.3], ['C5', 0.15], ['R', 0.1], ['Bb4', 0.12], ['C5', 0.6]], { vol: 0.07, force: true }); break;
        case 'splash': audio.noise(0.35, 0.12); break;
        case 'rustle': audio.noise(0.08, 0.05); setTimeout(() => audio.noise(0.08, 0.05), 120); break;
        case 'beep': T('A5', 0.08, { vol: 0.05, type: 'triangle' }); break;
      }
    },

    // ---- Music: tracks are strings of "NOTE:beats" tokens, R for rest. ----
    tracks: {},
    _cur: null, _timer: null,
    music(name) {
      if (audio._cur && audio._cur.name === name) return;
      audio.stopMusic();
      if (!name) return;
      if (!ac) { audio._pending = name; return; }
      const tr = audio.tracks[name];
      if (!tr) return;
      const beat = 60 / tr.bpm;
      const voices = tr.voices.map((v) => ({
        type: v.type, vol: v.vol,
        notes: v.notes.trim().split(/\s+/).filter((x) => x !== '|').map((tok) => { const [n, b] = tok.split(':'); return [n, (+b || 1) * beat]; }),
        i: 0, t: ac.currentTime + 0.1,
      }));
      const cur = (audio._cur = { name, voices });
      const tick = () => {
        if (audio._cur !== cur) return;
        const horizon = ac.currentTime + 0.25;
        for (const v of voices) {
          while (v.t < horizon) {
            const [n, d] = v.notes[v.i];
            if (n !== 'R') audio.tone(n, d * 0.85, { at: v.t, type: v.type, vol: v.vol, bus: musicBus });
            v.t += d; v.i = (v.i + 1) % v.notes.length;
          }
        }
      };
      tick();
      audio._timer = setInterval(tick, 80);
    },
    stopMusic() { clearInterval(audio._timer); audio._timer = null; audio._cur = null; audio._pending = null; },
    setMusicOn(on) { audio.musicOn = on; if (musicBus) musicBus.gain.value = on ? 1 : 0; },
    // Temporarily silence music (e.g. while the player needs to listen).
    duck(on) { if (ac && musicBus) musicBus.gain.setTargetAtTime(on || !audio.musicOn ? 0 : 1, ac.currentTime, 0.05); },
  };

  audio.tracks.title = {
    bpm: 96,
    voices: [
      { type: 'square', vol: 0.035, notes: `
        E5:1 G5:0.5 E5:0.5 D5:1 C5:1 | D5:0.5 E5:0.5 G5:1 A5:2 | G5:1 E5:0.5 C5:0.5 D5:1 E5:1 | D5:3 R:1
        E5:1 G5:0.5 E5:0.5 D5:1 C5:1 | A4:0.5 C5:0.5 D5:1 E5:2 | D5:1 C5:0.5 A4:0.5 B4:1 D5:1 | C5:3 R:1` },
      { type: 'triangle', vol: 0.09, notes: `
        C3:2 G3:2 | F3:2 C4:2 | A2:2 E3:2 | G2:2 D3:2
        C3:2 G3:2 | F3:2 A3:2 | G2:2 G3:2 | C3:2 C3:2` },
    ],
  };
  audio.tracks.room = {
    bpm: 84,
    voices: [
      { type: 'square', vol: 0.025, notes: `
        C5:0.5 E5:0.5 G5:0.5 E5:0.5 C5:0.5 E5:0.5 G5:0.5 E5:0.5 | B4:0.5 D5:0.5 G5:0.5 D5:0.5 B4:0.5 D5:0.5 G5:0.5 D5:0.5
        A4:0.5 C5:0.5 E5:0.5 C5:0.5 A4:0.5 C5:0.5 E5:0.5 C5:0.5 | F4:0.5 A4:0.5 C5:0.5 A4:0.5 G4:0.5 B4:0.5 D5:0.5 B4:0.5` },
      { type: 'triangle', vol: 0.08, notes: `C3:4 | G2:4 | A2:4 | F2:2 G2:2` },
    ],
  };
  ER.audio = audio;
})();
