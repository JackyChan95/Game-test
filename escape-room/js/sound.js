/*
 * Smaller on the Inside: sound.
 *
 * Every sound is synthesised with WebAudio, so there are no audio files. The
 * context starts on the first click (browsers require a gesture), and every
 * call is safe to make before that, or in a browser without WebAudio.
 */
(function (root) {
  'use strict';
  let ctx = null, master = null, noiseBuf = null, muted = false;
  let fire = null, crackleTimer = 0;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.05);
  }

  // A gain envelope: fast attack to peak, exponential fall to silence.
  function env(t, a, peak, dec, dest) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
    g.connect(dest || master);
    return g;
  }

  function tone(f, t, dur, o) {
    o = o || {};
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    osc.connect(env(t, o.a || 0.004, o.vol || 0.15, dur));
    osc.start(t); osc.stop(t + dur + 0.1);
  }

  function noise(t, dur, o) {
    o = o || {};
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    f.Q.value = o.q || 1;
    src.connect(f); f.connect(env(t, o.a || 0.005, o.vol || 0.15, dur));
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.2);
  }

  // A struck bell: a few inharmonic partials with long tails.
  function bell(f, t, vol, dec) {
    [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.93, 0.1]].forEach(([r, v]) => tone(f * r, t, (dec || 1.4) / r ** 0.4, { vol: (vol || 0.12) * v, a: 0.002 }));
  }

  function creak(t, len, base) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base || 70, t);
    for (let i = 1; i <= 6; i++) osc.frequency.linearRampToValueAtTime((base || 70) * (0.8 + Math.random() * 0.6), t + (len * i) / 6);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6;
    osc.connect(f); f.connect(env(t, 0.06, 0.09, len));
    osc.start(t); osc.stop(t + len + 0.2);
  }

  const SFX = {
    pickup: (t) => { tone(587, t, 0.14, { type: 'triangle', vol: 0.14 }); tone(880, t + 0.07, 0.2, { type: 'triangle', vol: 0.12 }); },
    creak: (t) => creak(t, 0.7, 75),
    post: (t) => { noise(t, 0.28, { f: 2400, to: 500, q: 2, vol: 0.18 }); tone(1300, t + 0.26, 0.05, { vol: 0.08 }); },
    thud: (t) => { tone(110, t + 0.35, 0.35, { to: 45, vol: 0.4 }); noise(t + 0.35, 0.2, { type: 'lowpass', f: 400, vol: 0.25 }); },
    splat: (t) => { noise(t + 0.35, 0.18, { type: 'lowpass', f: 900, vol: 0.3 }); tone(320, t + 0.35, 0.16, { to: 110, vol: 0.18 }); },
    clink: (t) => { [0, 0.11].forEach((d) => { tone(2650, t + 0.3 + d, 0.25, { vol: 0.08 }); tone(3970, t + 0.3 + d, 0.18, { vol: 0.05 }); }); },
    scrape: (t) => { noise(t, 1.6, { f: 260, q: 3, vol: 0.32, a: 0.15 }); noise(t, 1.6, { type: 'lowpass', f: 120, vol: 0.3, a: 0.2 }); },
    tick: (t) => { noise(t, 0.025, { type: 'highpass', f: 3500, vol: 0.2 }); tone(1900, t, 0.03, { vol: 0.05 }); },
    unlock: (t) => { [0, 0.09, 0.18].forEach((d) => noise(t + d, 0.03, { type: 'highpass', f: 2500, vol: 0.25 })); tone(1200, t + 0.3, 0.12, { type: 'square', vol: 0.04 }); },
    chime: (t) => [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, t + 0.35 + i * 0.12, 0.07, 1.6)),
    drip: (t) => { tone(1400, t, 0.12, { to: 420, vol: 0.14 }); tone(1100, t + 0.18, 0.09, { to: 380, vol: 0.07 }); },
    pour: (t) => { noise(t, 1.0, { f: 800, q: 4, vol: 0.18 }); for (let i = 0; i < 6; i++) tone(500 + Math.random() * 400, t + i * 0.14, 0.08, { to: 260, vol: 0.05 }); },
    flood: (t) => { noise(t + 0.4, 2.2, { type: 'lowpass', f: 300, to: 1800, vol: 0.45, a: 0.25 }); noise(t + 1.2, 3.2, { type: 'highpass', f: 3000, vol: 0.22, a: 0.1 }); },
    fog: () => {},
    reel: (t) => { for (let i = 0; i < 9; i++) noise(t + i * 0.08, 0.02, { type: 'highpass', f: 3000, vol: 0.12 }); },
    clang: (t) => { [220, 341, 523, 817, 1230].forEach((f, i) => tone(f, t + 0.5, 1.8 / (1 + i * 0.4), { vol: 0.1 / (1 + i * 0.3), a: 0.002 })); noise(t + 0.5, 0.15, { f: 1800, vol: 0.3 }); },
    door: (t) => { creak(t, 1.3, 55); noise(t + 0.4, 1.6, { type: 'lowpass', f: 500, to: 1400, vol: 0.12, a: 0.6 }); },
    rumble: (t) => { noise(t, 1.1, { type: 'lowpass', f: 140, vol: 0.5, a: 0.08 }); tone(42, t, 1.0, { vol: 0.25 }); noise(t + 0.25, 0.06, { f: 2600, q: 5, vol: 0.1 }); },
    bell: (t) => [0, 0.13, 0.26, 0.42].forEach((d, i) => bell(1760 - (i % 2) * 120, t + d, 0.06, 0.8)),
    purr: (t) => {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
      const am = ctx.createGain(); am.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 24;
      const depth = ctx.createGain(); depth.gain.value = 0.5;
      lfo.connect(depth); depth.connect(am.gain);
      src.connect(f); f.connect(am); am.connect(env(t, 0.25, 0.5, 1.6));
      src.start(t); lfo.start(t); src.stop(t + 2); lfo.stop(t + 2);
    },
    page: (t) => { noise(t, 0.12, { f: 3200, q: 1.5, vol: 0.14 }); noise(t + 0.12, 0.1, { f: 2600, q: 1.5, vol: 0.1 }); },
    eye: (t) => { tone(55, t, 2.6, { vol: 0.2, a: 0.9 }); tone(82, t + 0.2, 2.4, { vol: 0.12, a: 0.9 }); },
    light: (t) => [1568, 2093, 2637].forEach((f, i) => tone(f, t + 0.3 + i * 0.09, 0.9, { vol: 0.03 })),
    hint: (t) => { bell(1319, t, 0.05, 1); bell(1760, t + 0.14, 0.05, 1.2); },
    select: (t) => tone(1100, t, 0.06, { type: 'triangle', vol: 0.06 }),
    open: (t) => noise(t, 0.18, { f: 1600, q: 0.8, vol: 0.06 }),
    escape: (t) => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => bell(f, t + 0.9 + i * 0.16, 0.06, 1.8)),
  };

  function play(name) {
    if (!ctx || muted || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + 0.01); } catch (e) { /* a sound is never worth an error */ }
  }

  // The fire: a low roar and random crackles, while it burns.
  function setFire(on) {
    if (!ctx) return;
    if (on && !fire) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
      const g = ctx.createGain(); g.gain.value = 0;
      g.gain.setTargetAtTime(0.06, ctx.currentTime, 0.5);
      src.connect(f); f.connect(g); g.connect(master); src.start();
      fire = { src, g };
      const crackle = () => {
        if (!fire) return;
        if (!muted && ctx.state === 'running') {
          const t = ctx.currentTime + 0.02;
          noise(t, 0.01 + Math.random() * 0.03, { type: 'highpass', f: 1200 + Math.random() * 2500, vol: 0.02 + Math.random() * 0.07 });
        }
        crackleTimer = setTimeout(crackle, 50 + Math.random() * 260);
      };
      crackle();
    } else if (!on && fire) {
      const f = fire; fire = null; clearTimeout(crackleTimer);
      f.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      f.src.stop(ctx.currentTime + 2);
    }
  }

  root.Sound = { init, play, setMuted, setFire, get muted() { return muted; } };
}(typeof globalThis !== 'undefined' ? globalThis : this));
