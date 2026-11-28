import { memo, type ReactElement } from 'react';
import { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import type { PlantArt as Art } from '../../core/types';
import { seeded, seedOf } from './random';

/** How full a plant looks for a given count (0 → bare, 200 → lush). */
export function fullness(owned: number): number {
  if (owned <= 0) return 0;
  return Math.min(1, Math.log(1 + owned) / Math.log(201));
}

interface Props {
  id: string;
  art: Art;
  owned: number;
  /** Bottom-centre of the plant. */
  x: number;
  y: number;
  /** Size of the plant's box. */
  w: number;
  h: number;
  /** Extra warmth from the windowsill (0 = none). */
  warmth?: number;
}

/**
 * Simple procedural plants: stems, leaves and glowing bulbs that fill in and
 * brighten as you own more. Bulbs use the scene's radial gradient `g-<id>`.
 */
export const PlantArt = memo(function PlantArt({ id, art, owned, x, y, w, h, warmth = 0 }: Props) {
  const f = fullness(owned);
  const rnd = seeded(seedOf(id));
  const glowOpacity = owned > 0 ? Math.min(1, 0.45 + 0.55 * f + warmth * 0.4) : 0;
  const stemOpacity = owned > 0 ? 0.85 : 0.35;
  const fill = `url(#g-${id})`;
  const els: ReactElement[] = [];
  let k = 0;
  const key = () => `${id}-${k++}`;

  const bulb = (cx: number, cy: number, r: number, strength = 1) => {
    els.push(<Circle key={key()} cx={cx} cy={cy} r={r * 2.4} fill={fill} opacity={glowOpacity * 0.55 * strength} />);
    els.push(<Circle key={key()} cx={cx} cy={cy} r={r} fill={art.glow} opacity={glowOpacity * strength} />);
  };
  const stem = (d: string, width = 1.4) =>
    els.push(
      <Path key={key()} d={d} stroke={art.leaf} strokeWidth={width} fill="none" strokeLinecap="round" opacity={stemOpacity} />,
    );
  const leaf = (cx: number, cy: number, rx: number, ry: number, rot: number) =>
    els.push(
      <Ellipse
        key={key()}
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={art.leaf}
        opacity={stemOpacity * 0.9}
        transform={`rotate(${rot} ${cx} ${cy})`}
      />,
    );

  // Unowned plants show a faint sprout so the bench never looks broken.
  if (owned <= 0) {
    stem(`M ${x} ${y} q 2 ${-h * 0.12} 0 ${-h * 0.2}`);
    leaf(x + 3, y - h * 0.16, 3, 1.4, -30);
    return <G>{els}</G>;
  }

  const n = (min: number, max: number) => Math.round(min + (max - min) * f);
  const jitter = (a: number) => (rnd() - 0.5) * a;

  switch (art.form) {
    case 'moss': {
      const count = n(4, 18);
      for (let i = 0; i < count; i++) {
        const cx = x + jitter(w * 0.9);
        const cy = y - 2 - rnd() * h * 0.18 * (0.4 + f);
        leaf(cx, cy + 1.5, 3 + rnd() * 3, 1.6 + rnd() * 1.5, jitter(40));
        if (i % 2 === 0 || f > 0.6) bulb(cx, cy - 1, 1 + rnd() * 1.4, 0.85);
      }
      break;
    }
    case 'lily': {
      const stems = n(1, 5);
      for (let i = 0; i < stems; i++) {
        const sx = x + (stems === 1 ? 0 : (i / (stems - 1) - 0.5) * w * 0.7) + jitter(4);
        const top = y - h * (0.45 + rnd() * 0.4) * (0.6 + 0.4 * f);
        stem(`M ${sx} ${y} Q ${sx + jitter(12)} ${(y + top) / 2} ${sx} ${top}`);
        leaf(sx + 4, y - (y - top) * 0.35, 5, 1.8, -35);
        els.push(
          <Path
            key={key()}
            d={`M ${sx - 6} ${top} Q ${sx} ${top + 9} ${sx + 6} ${top} Q ${sx} ${top + 3} ${sx - 6} ${top} Z`}
            fill={art.leaf}
            opacity={0.9}
          />,
        );
        bulb(sx, top + 1, 3.2);
      }
      break;
    }
    case 'fern': {
      const fronds = n(2, 7);
      for (let i = 0; i < fronds; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const len = h * (0.45 + rnd() * 0.4) * (0.6 + 0.4 * f);
        const ex = x + dir * (w * 0.25 + rnd() * w * 0.25);
        const ey = y - len;
        stem(`M ${x} ${y} Q ${x + dir * 2} ${y - len * 0.8} ${ex} ${ey}`, 1.6);
        for (let j = 1; j < 5; j++) {
          const t = j / 5;
          const px = x + (ex - x) * t * t;
          const py = y - len * t;
          leaf(px + dir * 3, py, 4, 1.3, dir * -40);
        }
        bulb(ex, ey, 2.2);
      }
      break;
    }
    case 'melon': {
      stem(`M ${x - w * 0.4} ${y - 2} Q ${x} ${y - h * 0.25} ${x + w * 0.4} ${y - 3}`);
      const melons = n(1, 4);
      for (let i = 0; i < melons; i++) {
        const cx = x + (melons === 1 ? 0 : (i / (melons - 1) - 0.5) * w * 0.7);
        const r = 5 + rnd() * 3 * (0.5 + f);
        leaf(cx + 6, y - r * 1.4, 5, 2, 30);
        bulb(cx, y - r, r, 0.9);
      }
      break;
    }
    case 'gourd': {
      const top = y - h * 0.85;
      stem(`M ${x - w * 0.35} ${y} L ${x - w * 0.35} ${top} Q ${x} ${top - 8} ${x + w * 0.35} ${top}`);
      const gourds = n(1, 4);
      for (let i = 0; i < gourds; i++) {
        const gx = x - w * 0.25 + (gourds === 1 ? w * 0.25 : (i / (gourds - 1)) * w * 0.5);
        const gy = top + 10 + rnd() * h * 0.25;
        els.push(<Line key={key()} x1={gx} y1={top} x2={gx} y2={gy - 6} stroke={art.leaf} strokeWidth={1} opacity={0.8} />);
        bulb(gx, gy, 4 + rnd() * 1.5);
      }
      break;
    }
    case 'thistle': {
      const heads = n(1, 5);
      for (let i = 0; i < heads; i++) {
        const sx = x + (heads === 1 ? 0 : (i / (heads - 1) - 0.5) * w * 0.7);
        const top = y - h * (0.5 + rnd() * 0.35);
        stem(`M ${sx} ${y} L ${sx + jitter(6)} ${top}`);
        leaf(sx - 4, y - (y - top) * 0.4, 5, 1.4, 40);
        for (let a = 0; a < 8; a++) {
          const r = (a / 8) * Math.PI * 2;
          els.push(
            <Line
              key={key()}
              x1={sx}
              y1={top}
              x2={sx + Math.cos(r) * 6}
              y2={top + Math.sin(r) * 6}
              stroke={art.glow}
              strokeWidth={1.1}
              opacity={glowOpacity * 0.85}
            />,
          );
        }
        bulb(sx, top, 2.4);
      }
      break;
    }
    case 'orchid': {
      const sx = x - w * 0.2;
      const top = y - h * 0.8;
      stem(`M ${sx} ${y} Q ${sx - 4} ${top + 10} ${x + w * 0.3} ${top}`);
      leaf(x - 2, y - 4, 8, 2.6, -10);
      leaf(x - 8, y - 6, 7, 2.2, 20);
      const flowers = n(2, 7);
      for (let i = 0; i < flowers; i++) {
        const t = 0.35 + (i / Math.max(1, flowers - 1)) * 0.65;
        const fx = sx + (x + w * 0.3 - sx) * t;
        const fy = y - (y - top) * (0.55 + t * 0.45) + 4;
        bulb(fx, fy, 2.6);
      }
      break;
    }
    case 'willow': {
      const top = y - h * 0.9;
      stem(`M ${x} ${y} Q ${x - 3} ${(y + top) / 2} ${x} ${top}`, 2.2);
      const strands = n(3, 9);
      for (let i = 0; i < strands; i++) {
        const dir = (i / Math.max(1, strands - 1)) * 2 - 1;
        const ex = x + dir * w * 0.45;
        const ey = top + h * (0.35 + rnd() * 0.3);
        stem(`M ${x} ${top} Q ${x + dir * w * 0.3} ${top - 6} ${ex} ${ey}`, 1);
        for (let j = 1; j <= 3; j++) {
          const t = j / 3.4;
          bulb(x + (ex - x) * t + dir * 2, top + (ey - top) * t * t + 2, 1.5, 0.8);
        }
      }
      break;
    }
    case 'reed':
    case 'bell':
    case 'kelp': {
      const count = n(2, 6);
      for (let i = 0; i < count; i++) {
        const sx = x + (count === 1 ? 0 : (i / (count - 1) - 0.5) * w * 0.7);
        const top = y - h * (0.55 + rnd() * 0.35);
        if (art.form === 'kelp') stem(`M ${sx} ${y} C ${sx + 6} ${y - 10} ${sx - 6} ${top + 10} ${sx} ${top}`, 1.8);
        else stem(`M ${sx} ${y} L ${sx + jitter(4)} ${top}`, 1.2);
        if (art.form === 'bell') {
          els.push(
            <Path key={key()} d={`M ${sx - 4} ${top + 7} Q ${sx} ${top - 2} ${sx + 4} ${top + 7} Z`} fill={art.leaf} opacity={0.9} />,
          );
          bulb(sx, top + 6, 2);
        } else bulb(sx, top, 2.2);
      }
      break;
    }
  }
  return <G>{els}</G>;
});
