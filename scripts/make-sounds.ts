// Generates the three optional sounds as small mono WAVs (procedural, no
// samples): a soft chime for a Gilded, a kettle, and rain on glass.
//   npx tsx scripts/make-sounds.ts

import fs from 'node:fs';
import path from 'node:path';

const RATE = 22050;

function wav(samples: Float32Array): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

let seed = 12345;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

function chime(): Float32Array {
  const n = Math.round(RATE * 2.2);
  const out = new Float32Array(n);
  const partials = [
    [660, 1, 2.2],
    [990, 0.45, 1.6],
    [1320, 0.25, 1.1],
    [1980, 0.12, 0.7],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const attack = Math.min(1, t / 0.012);
    let v = 0;
    for (const [f, a, d] of partials) v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t / (d / 3));
    out[i] = 0.32 * attack * v;
  }
  return out;
}

function kettle(): Float32Array {
  const n = Math.round(RATE * 1.6);
  const out = new Float32Array(n);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.5) * Math.min(1, (1.6 - t) / 0.35);
    const f = 1500 + 450 * Math.min(1, t / 1.1) + 12 * Math.sin(2 * Math.PI * 5 * t);
    phase += (2 * Math.PI * f) / RATE;
    lp += 0.08 * (rnd() * 2 - 1 - lp);
    out[i] = env * (0.11 * Math.sin(phase) + 0.05 * lp);
  }
  return out;
}

function rain(): Float32Array {
  const n = Math.round(RATE * 3);
  const out = new Float32Array(n);
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < n; i++) {
    const w = rnd() * 2 - 1;
    lp += 0.25 * (w - lp);
    hp = lp - hp * 0.0; // soft hiss
    out[i] = 0.05 * hp;
  }
  // Droplets: tiny decaying ticks at random times.
  for (let k = 0; k < 140; k++) {
    const start = Math.floor(rnd() * (n - 800));
    const f = 2200 + rnd() * 2600;
    const a = 0.04 + rnd() * 0.08;
    for (let j = 0; j < 700; j++) {
      const t = j / RATE;
      out[start + j] += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 90);
    }
  }
  // Crossfade the ends so it loops without a click.
  const fade = Math.round(RATE * 0.15);
  for (let i = 0; i < fade; i++) {
    const x = i / fade;
    out[i] = out[i] * x + out[n - fade + i] * (1 - x);
  }
  return out.subarray(0, n - fade);
}

const dir = path.resolve(__dirname, '../assets/sounds');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'chime.wav'), wav(chime()));
fs.writeFileSync(path.join(dir, 'kettle.wav'), wav(kettle()));
fs.writeFileSync(path.join(dir, 'rain.wav'), wav(rain()));
console.log('wrote', fs.readdirSync(dir).join(', '));
