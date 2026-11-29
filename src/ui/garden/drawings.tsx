import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { PlantArt } from '../../core/types';
import { seeded, seedOf } from '../art/random';
import type { SpotKind } from './layout';

// Procedural garden plants. Each plant fills its own box and grows visibly:
// more stems, fronds, fruit and moss with every few you plant (square-root
// pacing, so early purchases show at once), a little taller as the count
// climbs, and brighter blooms at each milestone. Every element draws from its
// own random stream, so new growth appears without the old moving.

export interface Growth {
  /** Plants owned. */
  n: number;
  /** Milestones reached (0–5). */
  m: number;
  /** Care ranks bought (0–4). */
  c: number;
}

interface Ctx extends Growth {
  id: string;
  art: PlantArt;
  w: number;
  h: number;
  grad: string;
  els: ReactElement[];
  k: number;
}

/** 0 → 1 as the count rises (1 plant ≈ 0.14, 25 ≈ 0.65, 150 = 1). */
export function growthOf(n: number): number {
  return n <= 0 ? 0 : Math.min(1, Math.log(1 + n) / Math.log(151));
}

function countOf(n: number, min: number, cap: number, a: number): number {
  return n <= 0 ? 0 : Math.min(cap, min + Math.floor(Math.sqrt(n) * a));
}

function mix(hex: string, toward: string, t: number): string {
  const p = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  const a = hex.replace('#', '');
  const b = toward.replace('#', '');
  const ch = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(2)}${ch(4)}`;
}

const rngFor = (c: Ctx, i: number) => seeded(seedOf(c.id) + i * 7919);
const key = (c: Ctx) => `${c.id}-${c.k++}`;

/** How strongly blooms glow: brighter with each milestone. */
const glowAlpha = (c: Ctx) => (c.n > 0 ? Math.min(1, 0.55 + 0.09 * c.m) : 0);
const leafColor = (c: Ctx) => mix(c.art.leaf, '#D8F0C0', Math.min(0.32, c.c * 0.08));

function bulb(c: Ctx, cx: number, cy: number, r: number, strength = 1, halo = true) {
  const a = glowAlpha(c) * strength;
  if (halo) c.els.push(<Circle key={key(c)} cx={cx} cy={cy} r={r * (2.2 + 0.3 * c.m)} fill={`url(#${c.grad})`} opacity={a * 0.6} />);
  c.els.push(<Circle key={key(c)} cx={cx} cy={cy} r={r} fill={c.art.glow} opacity={a} />);
  if (c.m >= 3) c.els.push(<Circle key={key(c)} cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.35} fill="#FFFFFF" opacity={0.55 * a} />);
}

function stem(c: Ctx, d: string, width = 1.4) {
  c.els.push(
    <Path key={key(c)} d={d} stroke={leafColor(c)} strokeWidth={width + c.c * 0.12} fill="none" strokeLinecap="round" opacity={0.9} />,
  );
}

function leaf(c: Ctx, cx: number, cy: number, rx: number, ry: number, rot: number, alpha = 0.9) {
  c.els.push(
    <Ellipse key={key(c)} cx={cx} cy={cy} rx={rx} ry={ry} fill={leafColor(c)} opacity={alpha} transform={`rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} />,
  );
}

/** A soft four-pointed twinkle, for plants past their fourth milestone. */
function sparkle(c: Ctx, x: number, y: number, s: number) {
  const q = s * 0.22;
  c.els.push(
    <G key={key(c)}>
      <Circle cx={x} cy={y} r={s * 1.3} fill={`url(#${c.grad})`} opacity={0.5} />
      <Path
        d={`M ${x} ${y - s} Q ${x + q} ${y - q} ${x + s} ${y} Q ${x + q} ${y + q} ${x} ${y + s} Q ${x - q} ${y + q} ${x - s} ${y} Q ${x - q} ${y - q} ${x} ${y - s} Z`}
        fill="#FFF6DC"
        opacity={0.7}
      />
    </G>,
  );
}

/** Centre-out offsets: 0, +1, −1, +2, −2, … times a step. */
const spread = (i: number) => (i === 0 ? 0 : (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2));

// ------------------------------------------------------------------ forms

function moss(c: Ctx) {
  const { w, h, n } = c;
  const clumps = Math.min(48, 3 + Math.floor(Math.pow(n, 0.72)));
  // Positions sorted centre-out, so the carpet spreads from the middle of the bed.
  const all = Array.from({ length: 48 }, (_, i) => {
    const r = rngFor(c, i);
    return { u: r() * 2 - 1, s: 0.6 + r() * 0.8, dy: r(), dots: 1 + Math.floor(r() * 2.6), r };
  }).sort((a, b) => Math.abs(a.u) - Math.abs(b.u));
  const size = 0.7 + 0.3 * growthOf(n);
  for (let i = 0; i < clumps; i++) {
    const q = all[i];
    const cx = w / 2 + q.u * w * 0.48;
    const rx = (4 + 3.2 * q.s) * size;
    const cy = h - 1.5 - q.dy * h * 0.18;
    leaf(c, cx, cy, rx, rx * 0.5, (q.dy - 0.5) * 16, 0.95);
    leaf(c, cx + rx * 0.35, cy - rx * 0.18, rx * 0.55, rx * 0.3, 0, 0.55);
    const dots = Math.min(3, q.dots + (c.m >= 2 ? 1 : 0));
    for (let d = 0; d < dots; d++) {
      bulb(c, cx + (q.r() - 0.5) * rx * 1.4, cy - rx * 0.35 - q.r() * rx * 0.4, 0.9 + q.r() * 1.1, 0.9, d === 0);
    }
  }
}

function lily(c: Ctx) {
  const { w, h, n } = c;
  const stems = countOf(n, 1, 9, 0.8);
  const size = 0.5 + 0.5 * growthOf(n);
  for (let i = 0; i < stems; i++) {
    const r = rngFor(c, i);
    const x0 = w / 2 + Math.max(-0.44, Math.min(0.44, spread(i) * 0.1)) * w + (r() - 0.5) * 4;
    const hh = h * (0.5 + r() * 0.42) * size;
    const lean = spread(i) * 1.6 + (r() - 0.5) * 4;
    const top = h - hh;
    const xt = x0 + lean;
    stem(c, `M ${x0} ${h} Q ${x0 + (r() - 0.5) * 10} ${h - hh * 0.5} ${xt} ${top}`);
    leaf(c, x0 + 4, h - hh * 0.3, 6 * size + 2, 1.8, -32);
    if (r() > 0.4) leaf(c, x0 - 4, h - hh * 0.5, 5 * size + 2, 1.6, 30);
    const cw = 6 + 1.5 * size;
    c.els.push(
      <Path key={key(c)} d={`M ${xt - cw} ${top} Q ${xt} ${top + cw * 1.5} ${xt + cw} ${top} Q ${xt} ${top + cw * 0.55} ${xt - cw} ${top} Z`} fill={leafColor(c)} opacity={0.92} />,
    );
    bulb(c, xt, top + 1, 2.8 + 0.8 * size);
    if (c.m >= 3 && i % 2 === 0) bulb(c, x0 + (xt - x0) * 0.55 + 3, h - hh * 0.6, 1.6, 0.8);
  }
}

function fern(c: Ctx) {
  const { w, h, n } = c;
  const fronds = countOf(n, 2, 10, 0.8);
  const size = 0.5 + 0.5 * growthOf(n);
  for (let i = 0; i < fronds; i++) {
    const r = rngFor(c, i);
    const dir = i % 2 === 0 ? 1 : -1;
    const t = i / Math.max(1, fronds);
    const ex = w / 2 + dir * w * (0.1 + 0.34 * t + r() * 0.06);
    const len = h * (0.55 + r() * 0.38) * size * (1 - 0.3 * t);
    const ey = h - len;
    const cx = w / 2 + dir * 3;
    const cy = h - len * 0.9;
    stem(c, `M ${w / 2} ${h} Q ${cx} ${cy} ${ex} ${ey}`, 1.6);
    const steps = 6;
    for (let j = 1; j < steps; j++) {
      const s = j / steps;
      const px = (1 - s) * (1 - s) * (w / 2) + 2 * (1 - s) * s * cx + s * s * ex;
      const py = (1 - s) * (1 - s) * h + 2 * (1 - s) * s * cy + s * s * ey;
      const lw = (5.5 - s * 3) * (0.7 + 0.3 * size);
      leaf(c, px + dir * lw * 0.6, py, lw, 1.3, dir * -42);
      leaf(c, px - dir * lw * 0.4, py + 1, lw * 0.7, 1.1, dir * 38, 0.75);
    }
    bulb(c, ex, ey, 2 + 0.5 * size);
  }
}

function melon(c: Ctx) {
  const { w, h, n } = c;
  const melons = countOf(n, 1, 7, 0.55);
  const size = 0.5 + 0.5 * growthOf(n);
  const reach = w * (0.2 + 0.28 * size);
  const r0 = rngFor(c, 99);
  stem(c, `M ${w / 2 - reach} ${h - 3} Q ${w / 2 - reach * 0.4} ${h - 14 * size} ${w / 2} ${h - 4} T ${w / 2 + reach} ${h - 5}`, 1.3);
  if (melons > 3) stem(c, `M ${w / 2 - reach * 0.7} ${h - 2} Q ${w / 2} ${h - 18 * size} ${w / 2 + reach * 0.8} ${h - 2}`, 1.1);
  for (let i = 0; i < 3 + melons; i++) {
    const u = (r0() * 2 - 1) * reach;
    leaf(c, w / 2 + u, h - 6 - r0() * 8 * size, 6 * size + 2, 3.4 * size + 1.4, (r0() - 0.5) * 50, 0.85);
  }
  for (let i = 0; i < melons; i++) {
    const r = rngFor(c, i);
    const mx = w / 2 + spread(i) * w * 0.11 + (r() - 0.5) * 6;
    const mr = (4.4 + r() * 2.4) * size;
    const my = h - mr - 1;
    bulb(c, mx, my, mr, 0.95);
    c.els.push(
      <Path key={key(c)} d={`M ${mx - mr * 0.6} ${my - mr * 0.5} Q ${mx} ${my + mr * 0.3} ${mx + mr * 0.6} ${my - mr * 0.5}`} stroke={leafColor(c)} strokeWidth={0.8} fill="none" opacity={0.35} />,
    );
  }
}

function thistle(c: Ctx) {
  const { w, h, n } = c;
  const heads = countOf(n, 1, 8, 0.7);
  const size = 0.5 + 0.5 * growthOf(n);
  for (let i = 0; i < heads; i++) {
    const r = rngFor(c, i);
    const sx = w / 2 + Math.max(-0.42, Math.min(0.42, spread(i) * 0.11)) * w;
    const top = h - h * (0.5 + r() * 0.4) * size;
    const tx = sx + spread(i) * 1.5 + (r() - 0.5) * 5;
    stem(c, `M ${sx} ${h} L ${tx} ${top}`, 1.3);
    const ly = h - (h - top) * 0.4;
    c.els.push(
      <Path key={key(c)} d={`M ${sx} ${ly} l -7 -3 l 3 -1 l -4 -4 l 5 2 l 0 -4 l 3 5 Z`} fill={leafColor(c)} opacity={0.85} />,
    );
    const rays = 10;
    const len = 5.5 + 1.8 * size;
    for (let a = 0; a < rays; a++) {
      const ang = (a / rays) * Math.PI * 2 + r() * 0.3;
      c.els.push(
        <Line key={key(c)} x1={tx} y1={top} x2={tx + Math.cos(ang) * len} y2={top + Math.sin(ang) * len} stroke={c.art.glow} strokeWidth={1.1} strokeLinecap="round" opacity={glowAlpha(c) * 0.85} />,
      );
    }
    bulb(c, tx, top, 2.3 + 0.4 * size);
  }
}

function gourd(c: Ctx) {
  const { w, h, n } = c;
  const gourds = countOf(n, 1, 8, 0.6);
  const size = 0.55 + 0.45 * growthOf(n);
  const half = (w / 2) * Math.min(1, 0.28 + Math.sqrt(n) / 11);
  // The vine along the beam.
  stem(c, `M ${w / 2 - half} 3 Q ${w / 2 - half / 2} 7 ${w / 2} 3 T ${w / 2 + half} 4`, 1.4);
  const leaves = Math.max(3, Math.floor(half / 11));
  for (let i = 0; i < leaves * 2; i++) {
    const r = rngFor(c, 200 + i);
    const lx = w / 2 + (r() * 2 - 1) * half;
    leaf(c, lx, 4 + (i % 2 ? 3 : -1), 4.5 + r() * 2, 2.2, (r() - 0.5) * 60, 0.85);
  }
  for (let i = 0; i < gourds; i++) {
    const r = rngFor(c, i);
    const gx = w / 2 + Math.max(-0.92, Math.min(0.92, spread(i) * 0.24)) * half + (r() - 0.5) * 8;
    const len = h * (0.22 + r() * 0.42) * (0.75 + 0.25 * size);
    c.els.push(<Line key={key(c)} x1={gx} y1={4} x2={gx} y2={len} stroke={leafColor(c)} strokeWidth={0.9} opacity={0.8} />);
    const rx = 4.6 * size + 1;
    const ry = 6 * size + 1.4;
    const cy = len + ry;
    bulb(c, gx, cy, rx, 1);
    c.els.push(<Ellipse key={key(c)} cx={gx} cy={cy} rx={rx} ry={ry} fill="none" stroke={c.art.glow} strokeWidth={0.7} opacity={glowAlpha(c) * 0.7} />);
    c.els.push(<Rect key={key(c)} x={gx - rx * 0.45} y={len - 1} width={rx * 0.9} height={2.2} rx={1} fill={leafColor(c)} opacity={0.9} />);
  }
}

function orchid(c: Ctx) {
  const { w, h, n } = c;
  const size = 0.55 + 0.45 * growthOf(n);
  const pw = w * 0.42;
  const ph = h * 0.15;
  c.els.push(
    <Path key={key(c)} d={`M ${w / 2 - pw / 2} ${h - ph} L ${w / 2 + pw / 2} ${h - ph} L ${w / 2 + pw * 0.38} ${h} L ${w / 2 - pw * 0.38} ${h} Z`} fill="#6B4A3A" opacity={0.95} />,
  );
  c.els.push(<Rect key={key(c)} x={w / 2 - pw * 0.55} y={h - ph - 2} width={pw * 1.1} height={3} rx={1.5} fill="#8A604A" />);
  if (n <= 0) return;
  leaf(c, w / 2 - 6, h - ph - 3, 9 * size, 2.6, -12);
  leaf(c, w / 2 + 6, h - ph - 4, 8 * size, 2.3, 16);
  const stems = countOf(n, 1, 4, 0.33);
  const per = Math.min(5, 1 + Math.floor(Math.sqrt(n) / 2.2));
  for (let i = 0; i < stems; i++) {
    const r = rngFor(c, i);
    const dir = i % 2 === 0 ? 1 : -1;
    const bx = w / 2 + dir * 3;
    const top = h - ph - h * (0.5 + r() * 0.3) * size;
    const ex = w / 2 + dir * w * (0.28 + r() * 0.12);
    stem(c, `M ${bx} ${h - ph} Q ${bx - dir * 4} ${top} ${ex} ${top + 6}`, 1.2);
    for (let f = 0; f < per; f++) {
      const t = 0.45 + (f / Math.max(1, per)) * 0.55;
      const fx = bx + (ex - bx) * t;
      const fy = top + 6 - Math.sin(t * Math.PI) * 6 + 3;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        c.els.push(<Circle key={key(c)} cx={fx + Math.cos(a) * 2.6} cy={fy + Math.sin(a) * 2.6} r={1.9} fill={c.art.glow} opacity={glowAlpha(c) * 0.45} />);
      }
      bulb(c, fx, fy, 1.6, 0.9, f % 2 === 0);
    }
  }
}

function willow(c: Ctx) {
  const { w, h, n } = c;
  const size = 0.45 + 0.55 * growthOf(n);
  const top = h - h * (0.45 + 0.5 * size);
  const tx = w / 2 - 3;
  stem(c, `M ${w / 2} ${h} Q ${w / 2 + 4} ${(h + top) / 2} ${tx} ${top}`, 2.4 + size);
  const strands = countOf(n, 4, 16, 1.0);
  for (let i = 0; i < strands; i++) {
    const r = rngFor(c, i);
    const dir = i % 2 === 0 ? 1 : -1;
    const t = Math.ceil((i + 1) / 2) / Math.ceil(strands / 2);
    const ex = tx + dir * w * (0.06 + 0.42 * t) * (0.7 + 0.3 * size);
    const ey = top + h * (0.25 + r() * 0.35) * size + 8;
    const cx = tx + dir * w * 0.22 * t;
    const cy = top - 10 * size;
    stem(c, `M ${tx} ${top} Q ${cx} ${cy} ${ex} ${ey}`, 0.9);
    for (let j = 1; j <= 4; j++) {
      const s = 0.3 + j * 0.17;
      const px = (1 - s) * (1 - s) * tx + 2 * (1 - s) * s * cx + s * s * ex;
      const py = (1 - s) * (1 - s) * top + 2 * (1 - s) * s * cy + s * s * ey;
      if (j % 2 === 0) leaf(c, px, py, 3.2, 1.2, dir * 70, 0.8);
      bulb(c, px, py + 1.5, 1.3, 0.85, j === 4);
    }
  }
}

function reeds(c: Ctx) {
  const { w, h, n, art } = c;
  const count = countOf(n, 2, 7, 0.6);
  const size = 0.5 + 0.5 * growthOf(n);
  if (art.form === 'kelp') {
    c.els.push(<Rect key={key(c)} x={w * 0.12} y={h * 0.38} width={w * 0.76} height={h * 0.62} rx={3} fill="#9FC4D8" opacity={0.08} stroke="#CFE3EE" strokeOpacity={0.3} strokeWidth={1} />);
  }
  for (let i = 0; i < count; i++) {
    const r = rngFor(c, i);
    const sx = w / 2 + spread(i) * w * 0.11;
    const top = h - h * (0.5 + r() * 0.4) * size;
    if (art.form === 'kelp') stem(c, `M ${sx} ${h} C ${sx + 6} ${h - 10} ${sx - 6} ${top + 10} ${sx} ${top}`, 1.8);
    else stem(c, `M ${sx} ${h} L ${sx + (r() - 0.5) * 6} ${top}`, 1.2);
    if (art.form === 'bell') {
      c.els.push(<Path key={key(c)} d={`M ${sx - 4} ${top + 7} Q ${sx} ${top - 2} ${sx + 4} ${top + 7} Z`} fill={leafColor(c)} opacity={0.9} />);
      bulb(c, sx, top + 6, 2.1);
    } else bulb(c, sx, top, 2.2);
  }
}

/** A faint marker where a plant you haven't grown yet will go. */
function sprout(c: Ctx, kind: SpotKind) {
  const { w, h } = c;
  if (kind === 'hang') {
    c.els.push(<Line key={key(c)} x1={w / 2 - 6} y1={3} x2={w / 2 + 6} y2={3} stroke={c.art.leaf} strokeWidth={1.2} opacity={0.35} strokeLinecap="round" />);
    return;
  }
  c.els.push(<Path key={key(c)} d={`M ${w / 2} ${h} q 2 -8 0 -13`} stroke={c.art.leaf} strokeWidth={1.2} fill="none" opacity={0.4} strokeLinecap="round" />);
  c.els.push(<Ellipse key={key(c)} cx={w / 2 + 3} cy={h - 10} rx={3} ry={1.4} fill={c.art.leaf} opacity={0.4} transform={`rotate(-30 ${w / 2 + 3} ${h - 10})`} />);
}

// ------------------------------------------------------------------- entry

export function drawPlant(id: string, art: PlantArt, kind: SpotKind, w: number, h: number, g: Growth, grad: string): ReactElement[] {
  const c: Ctx = { id, art, w, h, grad, els: [], k: 0, ...g };
  if (g.n <= 0 && art.form !== 'orchid') {
    sprout(c, kind);
    return c.els;
  }
  switch (art.form) {
    case 'moss':
      moss(c);
      break;
    case 'lily':
      lily(c);
      break;
    case 'fern':
      fern(c);
      break;
    case 'melon':
      melon(c);
      break;
    case 'thistle':
      thistle(c);
      break;
    case 'gourd':
      gourd(c);
      break;
    case 'orchid':
      orchid(c);
      break;
    case 'willow':
      willow(c);
      break;
    default:
      reeds(c);
  }
  if (g.n > 0 && g.m >= 4) {
    const r = rngFor(c, 900);
    const n = g.m - 2;
    for (let i = 0; i < n; i++) sparkle(c, w * (0.15 + r() * 0.7), kind === 'hang' ? h * (0.3 + r() * 0.6) : h * (0.1 + r() * 0.5), 2.5 + r() * 1.5);
  }
  if (g.n > 0 && g.m >= 5 && kind !== 'hang') {
    c.els.unshift(<Ellipse key="gold" cx={w / 2} cy={h - 1} rx={w * (kind === 'carpet' ? 0.5 : 0.38)} ry={3} fill="#C9A96A" opacity={0.28} />);
  }
  return c.els;
}
