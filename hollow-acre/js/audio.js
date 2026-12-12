'use strict';
/* Hollow Acre: sound effects and a little generative music, synthesised with WebAudio.
   Nothing plays until the first key press, click or tap. */

const Sound = (() => {
  const KEY = 'hollow-acre.settings.v1';
  const set = Object.assign({ sfx: true, music: true }, Store.get(KEY) || {});
  let ac = null, sfxBus = null, musBus = null, echo = null, noiseBuf = null;
  let mood = 'title', pending = 'title';
  let nextT = 0, step = 0, walk = 2;
  const last = {};

  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -12; comp.ratio.value = 4;
    comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.gain.value = set.sfx ? 0.55 : 0; sfxBus.connect(comp);
    musBus = ac.createGain(); musBus.gain.value = set.music ? 0.3 : 0; musBus.connect(comp);
    // A soft echo that gives the music and chimes some room.
    echo = ac.createDelay(1); echo.delayTime.value = 0.31;
    const fb = ac.createGain(); fb.gain.value = 0.34;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    const wet = ac.createGain(); wet.gain.value = 0.4;
    echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(wet); wet.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextT = ac.currentTime + 0.2;
    setInterval(schedule, 60);
  }

  // ------------------------------------------------------------ building blocks
  function tone(o) {
    const t0 = (o.t != null ? o.t : ac.currentTime) + (o.at || 0);
    const osc = ac.createOscillator();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + o.d);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.v || 0.15, t0 + (o.a || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
    let node = g;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); node = f; }
    osc.connect(g);
    node.connect(o.bus || sfxBus);
    if (o.echo) node.connect(echo);
    osc.start(t0); osc.stop(t0 + o.d + 0.05);
  }
  function noise(o) {
    const t0 = ac.currentTime + (o.at || 0);
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + o.d);
    f.Q.value = o.q || 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(o.v || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.d);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    src.start(t0, Math.random() * 0.4); src.stop(t0 + o.d + 0.05);
  }
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const arp = (notes, gap, o) => notes.forEach((f, i) => tone(Object.assign({ f, at: i * gap, d: 0.16, v: 0.1, type: 'triangle' }, o)));

  const SFX = {
    swing: () => noise({ f: 900, f2: 2600, d: 0.09, v: 0.12 }),
    till: () => { noise({ ft: 'lowpass', f: 700, f2: 180, d: 0.14, v: 0.35 }); tone({ type: 'triangle', f: 150, f2: 80, d: 0.08, v: 0.12 }); },
    thud: () => { tone({ type: 'sine', f: 130, f2: 50, d: 0.16, v: 0.35 }); noise({ ft: 'lowpass', f: 300, d: 0.08, v: 0.2 }); },
    water: () => { noise({ f: 2600, f2: 800, q: 2, d: 0.28, v: 0.14 }); for (let k = 0; k < 3; k++) tone({ type: 'sine', f: 900 + Math.random() * 900, at: 0.04 + k * 0.06, d: 0.05, v: 0.03 }); },
    splash: () => noise({ f: 1600, f2: 380, d: 0.38, v: 0.26 }),
    chop: () => { noise({ f: 1100, q: 3, d: 0.08, v: 0.4 }); tone({ type: 'triangle', f: 260, f2: 170, d: 0.07, v: 0.16 }); },
    clink: () => { tone({ f: 1800, f2: 1650, d: 0.06, v: 0.07 }); tone({ type: 'triangle', f: 2500, d: 0.14, v: 0.06 }); noise({ ft: 'highpass', f: 3000, d: 0.04, v: 0.12 }); },
    crack: () => { noise({ ft: 'lowpass', f: 1300, f2: 200, d: 0.26, v: 0.42 }); tone({ type: 'sawtooth', f: 95, f2: 40, d: 0.2, v: 0.1 }); },
    fall: () => { noise({ ft: 'lowpass', f: 900, f2: 90, d: 0.7, v: 0.35 }); tone({ type: 'sine', f: 75, f2: 34, at: 0.18, d: 0.5, v: 0.32 }); },
    cut: () => noise({ ft: 'highpass', f: 2600, d: 0.07, v: 0.16 }),
    pop: () => tone({ type: 'sine', f: 480, f2: 960, d: 0.09, v: 0.22 }),
    plant: () => { tone({ type: 'triangle', f: 330, f2: 450, d: 0.08, v: 0.12 }); noise({ ft: 'lowpass', f: 500, d: 0.07, v: 0.14 }); },
    harvest: () => arp([660, 880], 0.06, { d: 0.12, v: 0.13 }),
    harvest2: () => arp([660, 880, 1320], 0.06, { d: 0.14, v: 0.13 }),
    pickup: () => tone({ f: 880, f2: 1320, d: 0.07, v: 0.05 }),
    buy: () => { tone({ f: 1046, d: 0.06, v: 0.06 }); tone({ f: 1318, at: 0.06, d: 0.12, v: 0.06 }); },
    ship: () => arp([523, 659, 784], 0.07, { v: 0.09 }),
    nope: () => { tone({ f: 200, f2: 150, d: 0.12, v: 0.07 }); tone({ f: 150, at: 0.08, d: 0.1, v: 0.07 }); },
    whiff: () => noise({ f: 600, f2: 1300, d: 0.1, v: 0.1 }),
    eat: () => { for (let k = 0; k < 3; k++) noise({ f: 420, q: 4, at: k * 0.09, d: 0.06, v: 0.24 }); },
    craft: () => { arp([392, 523, 659], 0.06, { v: 0.11 }); noise({ ft: 'highpass', f: 2000, d: 0.05, v: 0.06 }); },
    upgrade: () => arp([523, 659, 784, 1046], 0.07, { type: 'square', v: 0.06, echo: true }),
    bless: () => arp([784, 988, 1175, 1568], 0.09, { type: 'sine', d: 0.5, v: 0.1, echo: true }),
    treasure: () => arp([659, 784, 988, 1318], 0.07, { v: 0.12, echo: true }),
    descend: () => { tone({ type: 'triangle', f: 440, f2: 200, d: 0.42, v: 0.14 }); noise({ ft: 'lowpass', f: 500, d: 0.4, v: 0.12 }); },
    ascend: () => tone({ type: 'triangle', f: 220, f2: 460, d: 0.36, v: 0.14 }),
    ladder: () => { noise({ f: 900, q: 5, d: 0.05, v: 0.2 }); noise({ f: 800, q: 5, at: 0.09, d: 0.05, v: 0.2 }); },
    hit: () => { noise({ f: 1500, d: 0.07, v: 0.3 }); tone({ f: 230, f2: 110, d: 0.07, v: 0.1 }); },
    kill: () => { tone({ f: 460, f2: 110, d: 0.22, v: 0.1 }); noise({ ft: 'lowpass', f: 1500, d: 0.16, v: 0.2 }); },
    hurt: () => { tone({ type: 'sawtooth', f: 320, f2: 120, d: 0.2, v: 0.13 }); noise({ ft: 'lowpass', f: 900, d: 0.1, v: 0.2 }); },
    growl: () => tone({ type: 'sawtooth', f: 95, f2: 68, d: 0.42, v: 0.11, lp: 600 }),
    blink: () => tone({ type: 'sine', f: 1300, f2: 380, d: 0.16, v: 0.08 }),
    fuse: () => noise({ ft: 'highpass', f: 4200, d: 0.3, v: 0.05 }),
    boom: () => { noise({ ft: 'lowpass', f: 1000, f2: 60, d: 0.9, v: 0.7 }); tone({ type: 'sine', f: 85, f2: 30, d: 0.6, v: 0.5 }); },
    place: () => { tone({ type: 'triangle', f: 300, d: 0.06, v: 0.12 }); noise({ ft: 'lowpass', f: 420, d: 0.05, v: 0.15 }); },
    thunder: () => noise({ ft: 'lowpass', f: 420, f2: 70, at: 0.15, d: 2.2, v: 0.5 }),
    click: () => tone({ f: 660, d: 0.035, v: 0.04 }),
    open: () => tone({ type: 'triangle', f: 523, f2: 660, d: 0.07, v: 0.07 }),
    morning: () => arp([523, 659, 784, 1046], 0.12, { type: 'sine', d: 0.7, v: 0.08, echo: true }),
    tithe: () => { for (const [f, v] of [[110, 0.3], [220, 0.12], [331, 0.06]]) tone({ type: 'sine', f, d: 2.2, v, a: 0.01, echo: true }); },
    lose: () => arp([392, 370, 349, 262], 0.28, { type: 'triangle', d: 0.6, v: 0.12, echo: true }),
    win: () => arp([523, 659, 784, 1046, 784, 1046, 1318], 0.11, { type: 'square', d: 0.25, v: 0.06, echo: true }),
  };

  function play(name) {
    if (!ac || !set.sfx || ac.state !== 'running') return;
    const fn = SFX[name];
    if (!fn) return;
    const now = performance.now();
    if (last[name] && now - last[name] < 40) return;
    last[name] = now;
    try { fn(); } catch (e) { /* a sound failing must never stop the game */ }
  }

  // ------------------------------------------------------------ music
  // Each mood is a key, a scale for the tune, a chord loop and a tempo.
  const MUSIC = {
    title:  { root: 60, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], tempo: 76, density: 0.45, lead: 'triangle', vol: 1 },
    spring: { root: 60, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]], tempo: 92, density: 0.55, lead: 'triangle', vol: 1 },
    summer: { root: 62, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [-7, -3, 0], [-5, -1, 2], [-7, -3, 0]], tempo: 100, density: 0.6, lead: 'square', vol: 0.7 },
    fall:   { root: 57, scale: [0, 3, 5, 7, 10], prog: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], tempo: 84, density: 0.5, lead: 'triangle', vol: 1 },
    winter: { root: 64, scale: [0, 2, 3, 7, 10], prog: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -2, 2]], tempo: 70, density: 0.38, lead: 'sine', vol: 1.2 },
    night:  { root: 57, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [-4, 0, 3], [-7, -3, 0], [-5, -1, 2]], tempo: 64, density: 0.28, lead: 'sine', vol: 0.9 },
    hollow: { root: 45, scale: [0, 1, 3, 7, 8], prog: [[0, 7, 12], [0, 7, 12], [1, 8, 13], [-2, 5, 10]], tempo: 58, density: 0.22, lead: 'sine', vol: 1.1, drone: true },
    quiet:  null,
  };

  function schedule() {
    if (!ac || ac.state !== 'running') return;
    while (nextT < ac.currentTime + 0.3) {
      if (step % 32 === 0 && pending !== mood) { mood = pending; walk = 2; }
      const c = MUSIC[mood];
      const spb = c ? 60 / c.tempo / 2 : 0.25;
      if (c && set.music) playStep(c, step, nextT, spb);
      nextT += spb; step++;
    }
  }

  function playStep(c, s, t, spb) {
    const bar = Math.floor(s / 8) % c.prog.length, pos = s % 8;
    const chord = c.prog[bar];
    const v = c.vol;
    if (pos === 0) {
      tone({ t, type: 'triangle', f: hz(c.root - 12 + chord[0]), d: spb * 7, v: 0.09 * v, a: 0.02, bus: musBus, lp: 700 });
      for (const n of chord) tone({ t, type: c.drone ? 'sawtooth' : 'sine', f: hz(c.root + n), d: spb * 8, v: (c.drone ? 0.012 : 0.022) * v, a: 0.35, bus: musBus, lp: c.drone ? 500 : 1600 });
    }
    if (pos === 4 && !c.drone) tone({ t, type: 'triangle', f: hz(c.root - 12 + chord[0] + 7), d: spb * 3, v: 0.06 * v, a: 0.02, bus: musBus, lp: 700 });
    // The tune: a gentle random walk over the scale, resting at the end of each phrase.
    const phraseEnd = (s % 32) >= 28;
    if (!phraseEnd && Math.random() < c.density * (pos % 2 ? 0.6 : 1)) {
      walk = clamp(walk + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)], 0, c.scale.length * 2 - 1);
      const n = c.root + 12 + c.scale[walk % c.scale.length] + 12 * Math.floor(walk / c.scale.length);
      tone({ t, type: c.lead, f: hz(n), d: spb * (Math.random() < 0.3 ? 2.6 : 1.4), v: (c.lead === 'square' ? 0.025 : 0.05) * v, a: 0.01, bus: musBus, echo: true, lp: 2600 });
    }
  }

  function setMood(m) { if (MUSIC[m] !== undefined) pending = m; }

  function save() { Store.set(KEY, set); }
  function setSfx(on) { set.sfx = on; if (sfxBus) sfxBus.gain.value = on ? 0.55 : 0; save(); }
  function setMusic(on) { set.music = on; if (musBus) musBus.gain.value = on ? 0.3 : 0; save(); }

  Bus.on('sfx', play);
  Bus.on('gesture', unlock);

  return {
    play, setMood, unlock,
    get sfx() { return set.sfx; }, get music() { return set.music; },
    setSfx, setMusic,
    toggleAll() { const on = !(set.sfx || set.music); setSfx(on); setMusic(on); return on; },
  };
})();
