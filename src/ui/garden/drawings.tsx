import type { ReactElement } from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { PlantArt } from '../../core/types';
import { seeded, seedOf } from '../art/random';
import type { PotKind, SpotKind } from './layout';

// Procedural garden plants. Each plant fills its own box and grows visibly:
// more stems, fronds, fruit and moss with every few you plant (square-root
// pacing, so early purchases show at once), a little taller as the count
// climbs, and brighter blooms at each milestone. Every element draws from its
// own random stream, so new growth appears without the old moving.
//
// So that a full glasshouse hangs together, every glow is warmed a little
// toward the same lantern light, shelf plants sit in matching pots, and each
// plant keeps inside its own band of the scene.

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

export function mix(hex: string, toward: string, t: number): string {
  const p = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  const a = hex.replace('#', '');
  const b = toward.replace('#', '');
  const ch = (i: number) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(2)}${ch(4)}`;
}

/** The lantern light every glow in the garden is warmed toward. */
const LANTERN = '#F2D49A';
/** A plant's glow as the garden shows it: its own colour, warmed toward the lanterns. */
export const gardenGlow = (hex: string) => mix(hex, LANTERN, 0.22);

const rngFor = (c: Ctx, i: number) => seeded(seedOf(c.id) + i * 7919);
const key = (c: Ctx) => `${c.id}-${c.k++}`;

/** How strongly blooms glow: brighter with each milestone. */
const glowAlpha = (c: Ctx) => (c.n > 0 ? Math.min(1, 0.55 + 0.09 * c.m) : 0);
const leafColor = (c: Ctx) => mix(c.art.leaf, '#D8F0C0', Math.min(0.32, c.c * 0.08));

function bulb(c: Ctx, cx: number, cy: number, r: number, strength = 1, halo = true) {
  const a = glowAlpha(c) * strength;
  if (halo) c.els.push(<Circle key={key(c)} cx={cx} cy={cy} r={r * (2.1 + 0.18 * c.m)} fill={`url(#${c.grad})`} opacity={a * 0.5} />);
  c.els.push(<Circle key={key(c)} cx={cx} cy={cy} r={r} fill={c.art.glow} opacity={a} />);
  if (c.m >= 3) c.els.push(<Circle key={key(c)} cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.35} fill="#FFF8E8" opacity={0.4 * a} />);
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
      <Circle cx={x} cy={y} r={s * 1.3} fill={`url(#${c.grad})`} opacity={0.35} />
      <Path
        d={`M ${x} ${y - s} Q ${x + q} ${y - q} ${x + s} ${y} Q ${x + q} ${y + q} ${x} ${y + s} Q ${x - q} ${y + q} ${x - s} ${y} Q ${x - q} ${y - q} ${x} ${y - s} Z`}
        fill="#FFF1D2"
        opacity={0.6}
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
    const mr = (3.8 + r() * 2) * size;
    const my = h - mr - 1;
    bulb(c, mx, my, mr, 0.74, i % 2 === 0);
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
    const rays = 8;
    const len = 4.2 + 1.4 * size;
    for (let a = 0; a < rays; a++) {
      const ang = (a / rays) * Math.PI * 2 + r() * 0.3;
      c.els.push(
        <Line key={key(c)} x1={tx} y1={top} x2={tx + Math.cos(ang) * len} y2={top + Math.sin(ang) * len} stroke={c.art.glow} strokeWidth={1} strokeLinecap="round" opacity={glowAlpha(c) * 0.6} />,
      );
    }
    bulb(c, tx, top, 2.1 + 0.4 * size, 0.9);
  }
}

function gourd(c: Ctx) {
  const { w, h, n } = c;
  const gourds = countOf(n, 1, 9, 0.6);
  const size = 0.55 + 0.45 * growthOf(n);
  const half = (w / 2) * Math.min(1, 0.28 + Math.sqrt(n) / 11);
  // The vine swags between pegs along the beam, like a string of lanterns.
  const swags = Math.max(2, 2 * Math.round(half / (w * 0.16)));
  const seg = (half * 2) / swags;
  const x0 = w / 2 - half;
  const sag = 4 + 4 * size;
  const swagY = (x: number) => {
    const t = Math.max(0, Math.min(1, ((x - x0) % seg) / seg));
    return 3 + 4 * sag * t * (1 - t);
  };
  let d = `M ${x0} 3`;
  for (let i = 0; i < swags; i++) d += ` Q ${x0 + seg * (i + 0.5)} ${3 + 2 * sag} ${x0 + seg * (i + 1)} 3`;
  stem(c, d, 1.3);
  const leaves = Math.max(4, Math.floor(half / 9));
  for (let i = 0; i < leaves * 2; i++) {
    const r = rngFor(c, 200 + i);
    const lx = w / 2 + (r() * 2 - 1) * half;
    leaf(c, lx, swagY(lx) + (i % 2 ? 1.5 : -1.5), 4 + r() * 1.8, 2, (r() - 0.5) * 60, 0.85);
  }
  // Lanterns hang a short, even way below the vine, so the swag reads as one line.
  const step = (half * 0.92) / Math.max(1, Math.ceil((gourds - 1) / 2));
  for (let i = 0; i < gourds; i++) {
    const r = rngFor(c, i);
    const gx = w / 2 + spread(i) * step + (r() - 0.5) * 4;
    const y0 = swagY(gx);
    const len = y0 + h * (0.1 + r() * 0.14) * (0.8 + 0.2 * size);
    c.els.push(<Line key={key(c)} x1={gx} y1={y0} x2={gx} y2={len} stroke={leafColor(c)} strokeWidth={0.8} opacity={0.75} />);
    const rx = 4.2 * size + 1;
    const ry = 5.4 * size + 1.3;
    const cy = len + ry;
    bulb(c, gx, cy, rx, 1);
    c.els.push(<Ellipse key={key(c)} cx={gx} cy={cy} rx={rx} ry={ry} fill="none" stroke={c.art.glow} strokeWidth={0.7} opacity={glowAlpha(c) * 0.6} />);
    c.els.push(<Rect key={key(c)} x={gx - rx * 0.45} y={len - 1} width={rx * 0.9} height={2.2} rx={1} fill={leafColor(c)} opacity={0.9} />);
  }
}

function orchid(c: Ctx) {
  const { w, h, n } = c;
  const size = 0.55 + 0.45 * growthOf(n);
  leaf(c, w / 2 - 6, h - 2, 9 * size, 2.6, -12);
  leaf(c, w / 2 + 6, h - 3, 8 * size, 2.3, 16);
  const stems = countOf(n, 1, 4, 0.33);
  const per = Math.min(5, 1 + Math.floor(Math.sqrt(n) / 2.2));
  for (let i = 0; i < stems; i++) {
    const r = rngFor(c, i);
    const dir = i % 2 === 0 ? 1 : -1;
    const bx = w / 2 + dir * 3;
    const top = h - h * (0.55 + r() * 0.3) * size;
    const ex = w / 2 + dir * w * (0.26 + r() * 0.12);
    stem(c, `M ${bx} ${h} Q ${bx - dir * 4} ${top} ${ex} ${top + 6}`, 1.2);
    for (let f = 0; f < per; f++) {
      const t = 0.45 + (f / Math.max(1, per)) * 0.55;
      const fx = bx + (ex - bx) * t;
      const fy = top + 6 - Math.sin(t * Math.PI) * 6 + 3;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        c.els.push(<Circle key={key(c)} cx={fx + Math.cos(a) * 2.4} cy={fy + Math.sin(a) * 2.4} r={1.8} fill={c.art.glow} opacity={glowAlpha(c) * 0.4} />);
      }
      bulb(c, fx, fy, 1.5, 0.9, f % 2 === 0);
    }
  }
}

function willow(c: Ctx) {
  const { w, h, n } = c;
  const size = 0.5 + 0.5 * growthOf(n);
  const crown = h - h * (0.44 + 0.34 * size);
  const tx = w / 2;
  stem(c, `M ${tx} ${h} C ${tx + 3} ${h - (h - crown) * 0.4} ${tx - 3} ${crown + (h - crown) * 0.35} ${tx} ${crown}`, 2 + size * 1.3);
  // A soft crown of leaves, then strands that fall from all along its underside.
  const cw = w * (0.18 + 0.22 * size);
  const clumps = 3 + Math.round(3 * size);
  for (let k = 0; k < clumps; k++) {
    const u = clumps === 1 ? 0 : (k / (clumps - 1)) * 2 - 1;
    leaf(c, tx + u * cw * 0.72, crown + 1 + Math.abs(u) * 3 - (1 - Math.abs(u)) * 3 * size, cw * 0.42, 3.5 + 3.5 * size, u * 14, 0.3);
  }
  const strands = countOf(n, 3, 12, 0.75);
  const across = Math.max(1, Math.ceil((strands - 1) / 2));
  for (let i = 0; i < strands; i++) {
    const r = rngFor(c, i);
    const u = spread(i) / across;
    const sx = tx + u * cw * 0.95;
    const sy = crown + 2 + Math.abs(u) * (2 + 4 * size);
    const len = (h - sy) * (0.46 + r() * 0.3) * (1 - 0.3 * Math.abs(u));
    const ex = sx + u * 3 + (r() - 0.5) * 2;
    const ey = sy + len;
    if (i > 0) stem(c, `M ${tx} ${crown} Q ${(tx + sx) / 2} ${crown - 4 * size} ${sx} ${sy}`, 0.9);
    stem(c, `M ${sx} ${sy} Q ${sx + u * 2.5} ${sy + len * 0.55} ${ex} ${ey}`, 0.75);
    for (let j = 1; j <= 4; j++) {
      const t = j / 4.6;
      const px = sx + (ex - sx) * t;
      const py = sy + len * t;
      leaf(c, px + (j % 2 ? -1.5 : 1.5), py, 2.4, 0.95, j % 2 ? 62 : -62, 0.72);
    }
    bulb(c, ex, ey + 1, 1.5, 0.9, i % 2 === 0);
    if (c.m >= 3 && i % 3 === 1) bulb(c, sx + (ex - sx) * 0.5, sy + len * 0.5, 1.1, 0.75, false);
  }
}

function reeds(c: Ctx) {
  const { w, h, n, art } = c;
  const count = countOf(n, 2, 7, 0.6);
  const size = 0.5 + 0.5 * growthOf(n);
  if (art.form === 'kelp') {
    // Its glass tank, on a little wooden stand.
    c.els.push(<Rect key={key(c)} x={w * 0.14} y={h * 0.4} width={w * 0.72} height={h * 0.6 - 2} rx={3} fill="#9FC4D8" opacity={0.1} stroke="#CFE3EE" strokeOpacity={0.3} strokeWidth={1} />);
    c.els.push(<Rect key={key(c)} x={w * 0.1} y={h - 2.6} width={w * 0.8} height={2.6} rx={1} fill="#6B4F3D" />);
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

// ------------------------------------------------------------------- pots

function potSize(kind: PotKind, w: number): { pw: number; ph: number } {
  if (kind === 'tub') {
    const pw = Math.min(32, Math.max(16, w * 0.26));
    return { pw, ph: pw * 0.6 };
  }
  const pw = Math.min(22, Math.max(11, w * 0.5));
  return { pw, ph: pw * 0.78 };
}

/** A shelf pot, drawn over the plant's base so the stems come up out of it. */
function pot(c: Ctx, kind: PotKind, pw: number, ph: number, base: number) {
  const x = c.w / 2;
  const top = base - ph;
  if (kind === 'tub') {
    const bw = pw * 0.8;
    c.els.push(
      <Path key={key(c)} d={`M ${x - pw / 2} ${top + 2} Q ${x - pw * 0.56} ${top + ph * 0.55} ${x - bw / 2} ${base} L ${x + bw / 2} ${base} Q ${x + pw * 0.56} ${top + ph * 0.55} ${x + pw / 2} ${top + 2} Z`} fill="#4E392C" />,
    );
    for (const t of [-0.25, 0, 0.25]) {
      c.els.push(<Line key={key(c)} x1={x + pw * t} y1={top + 2} x2={x + bw * t} y2={base} stroke="#3F2D23" strokeWidth={0.8} opacity={0.7} />);
    }
    for (const t of [0.32, 0.74]) {
      c.els.push(<Rect key={key(c)} x={x - pw * 0.53} y={top + ph * t} width={pw * 1.06} height={1.4} fill="#6E5A48" opacity={0.75} />);
    }
    c.els.push(<Rect key={key(c)} x={x - pw / 2 - 1} y={top} width={pw + 2} height={2.8} rx={1.4} fill="#6E5140" />);
    return;
  }
  const bw = pw * 0.72;
  const lip = ph * 0.26;
  c.els.push(<Path key={key(c)} d={`M ${x - pw * 0.45} ${top + lip} L ${x + pw * 0.45} ${top + lip} L ${x + bw / 2} ${base} L ${x - bw / 2} ${base} Z`} fill="#7A4E3D" />);
  c.els.push(<Path key={key(c)} d={`M ${x + pw * 0.1} ${top + lip} L ${x + pw * 0.45} ${top + lip} L ${x + bw / 2} ${base} L ${x + bw * 0.1} ${base} Z`} fill="#5A372B" opacity={0.6} />);
  c.els.push(<Rect key={key(c)} x={x - pw / 2} y={top} width={pw} height={lip} rx={1.2} fill="#966250" />);
  c.els.push(<Line key={key(c)} x1={x - pw / 2 + 1.5} y1={top + 0.7} x2={x + pw / 2 - 1.5} y2={top + 0.7} stroke="#E0A88A" strokeWidth={0.7} opacity={0.35} />);
}

// ------------------------------------------------------------------- entry

export function drawPlant(
  id: string,
  art: PlantArt,
  kind: SpotKind,
  w: number,
  h: number,
  g: Growth,
  grad: string,
  potKind?: PotKind,
): ReactElement[] {
  const c: Ctx = { id, art, w, h, grad, els: [], k: 0, ...g };
  const ps = potKind ? potSize(potKind, w) : null;
  // In a pot, the plant grows from just inside the rim.
  if (ps) c.h = h - ps.ph * 0.8;
  if (g.n <= 0) sprout(c, kind);
  else {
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
  }
  if (g.n > 0 && g.m >= 4) {
    // A twinkle or two for the plants you've grown furthest.
    const r = rngFor(c, 900);
    const count = (g.m >= 5 ? 2 : 1) + (kind === 'up' ? 0 : 1);
    for (let i = 0; i < count; i++) {
      sparkle(c, w * (0.2 + r() * 0.6), kind === 'hang' ? h * (0.45 + r() * 0.45) : c.h * (0.15 + r() * 0.45), 2 + r() * 1.2);
    }
  }
  if (g.n > 0 && g.m >= 5 && kind !== 'hang' && !ps) {
    c.els.unshift(<Ellipse key="gold" cx={w / 2} cy={h - 1} rx={w * (kind === 'carpet' ? 0.5 : 0.36)} ry={2.6} fill="#C9A96A" opacity={0.24} />);
  }
  if (ps && potKind) pot(c, potKind, ps.pw, ps.ph, h);
  return c.els;
}
