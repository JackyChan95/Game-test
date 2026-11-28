import { memo, type ReactElement } from 'react';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Keepsake } from '../../core/types';
import { C } from '../theme';
import { seeded, seedOf } from './random';

/** An irregular blob path for the watercolour wash. */
function blob(rnd: () => number, cx: number, cy: number, r: number): string {
  const n = 7;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.7 + rnd() * 0.5);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85]);
  }
  let d = `M ${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  }
  return d + ' Z';
}

/** A pressed flower drawn in thin lines: stem, two leaves, five petals. */
function pressedFlower(rnd: () => number, cx: number, cy: number, s: number, color: string, k: string): ReactElement[] {
  const rot = (rnd() - 0.5) * 50;
  const els: ReactElement[] = [];
  const t = `rotate(${rot.toFixed(1)} ${cx} ${cy})`;
  els.push(
    <G key={`${k}-f`} transform={t}>
      <Path d={`M ${cx} ${cy + s * 0.2} Q ${cx - s * 0.1} ${cy + s * 0.9} ${cx + s * 0.05} ${cy + s * 1.5}`} stroke={color} strokeWidth={1} fill="none" opacity={0.75} />
      <Path d={`M ${cx - s * 0.02} ${cy + s * 0.8} q ${-s * 0.45} ${-s * 0.1} ${-s * 0.55} ${-s * 0.4} q ${s * 0.35} ${s * 0.02} ${s * 0.55} ${s * 0.4} Z`} fill={color} opacity={0.35} />
      <Path d={`M ${cx + s * 0.02} ${cy + s * 1.1} q ${s * 0.45} ${-s * 0.1} ${s * 0.5} ${-s * 0.42} q ${-s * 0.35} ${s * 0.05} ${-s * 0.5} ${s * 0.42} Z`} fill={color} opacity={0.3} />
      {[0, 72, 144, 216, 288].map((a) => {
        const r = (a * Math.PI) / 180;
        return (
          <Path
            key={a}
            d={`M ${cx} ${cy} Q ${cx + Math.cos(r - 0.5) * s * 0.55} ${cy + Math.sin(r - 0.5) * s * 0.55} ${cx + Math.cos(r) * s * 0.6} ${cy + Math.sin(r) * s * 0.6} Q ${cx + Math.cos(r + 0.5) * s * 0.55} ${cy + Math.sin(r + 0.5) * s * 0.55} ${cx} ${cy} Z`}
            fill={color}
            opacity={0.45}
            stroke={color}
            strokeWidth={0.6}
          />
        );
      })}
      <Circle cx={cx} cy={cy} r={s * 0.12} fill={C.ink} opacity={0.35} />
    </G>,
  );
  return els;
}

/**
 * Card art for a keepsake: paper, a watercolour wash in its hue, the empty
 * illustration slot with a pressed-flower motif, and the rarity shown through
 * the medium: pencil (Sketch), wash (Watercolor), thin gold edge (Gilded),
 * stamp and postmark (Postmarked). Text is laid over this by KeepsakeCard.
 */
export const CardFace = memo(function CardFace({ k, width, height }: { k: Keepsake; width: number; height: number }) {
  const W = width;
  const H = height;
  const rnd = seeded(seedOf(k.id));
  const hue = C.hue[k.hue];
  const els: ReactElement[] = [];
  const art = { x: W * 0.08, y: W * 0.08, w: W * 0.84, h: H * 0.56 };

  // Paper speckle.
  for (let i = 0; i < 22; i++) {
    els.push(<Circle key={`sp${i}`} cx={rnd() * W} cy={rnd() * H} r={0.4 + rnd() * 0.6} fill={C.ink} opacity={0.05 + rnd() * 0.05} />);
  }

  // Wash.
  const washes = k.rarity === 'sketch' ? 2 : 4;
  const washOpacity = k.rarity === 'sketch' ? 0.14 : k.rarity === 'postmarked' ? 0.22 : 0.3;
  for (let i = 0; i < washes; i++) {
    els.push(
      <Path
        key={`w${i}`}
        d={blob(rnd, art.x + art.w * (0.3 + rnd() * 0.4), art.y + art.h * (0.3 + rnd() * 0.4), art.w * (0.32 + rnd() * 0.2))}
        fill={hue}
        opacity={washOpacity * (0.6 + rnd() * 0.4)}
      />,
    );
  }
  els.push(...pressedFlower(rnd, art.x + art.w * 0.5, art.y + art.h * 0.36, Math.min(art.w, art.h) * 0.32, k.rarity === 'sketch' ? C.inkSoft : hue, 'pf'));

  // Pencil hatching for Sketches.
  if (k.rarity === 'sketch') {
    for (let i = 0; i < 9; i++) {
      const x = art.x + art.w * 0.1 + i * art.w * 0.09;
      els.push(<Line key={`h${i}`} x1={x} y1={art.y + art.h * 0.86} x2={x + art.w * 0.07} y2={art.y + art.h * 0.7} stroke={C.ink} strokeWidth={0.6} opacity={0.25} />);
    }
  }

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <RadialGradient id={`seal-${k.id}`} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#B4553F" stopOpacity={0.9} />
          <Stop offset="1" stopColor="#7E3324" stopOpacity={0.9} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} rx={W * 0.06} fill={C.paper} />
      {els}
      {/* The illustration slot (empty in v1). */}
      <Rect x={art.x} y={art.y} width={art.w} height={art.h} rx={3} fill="none" stroke={C.ink} strokeOpacity={k.rarity === 'sketch' ? 0.35 : 0.15} strokeWidth={k.rarity === 'sketch' ? 0.8 : 1} strokeDasharray={k.rarity === 'sketch' ? '3 2' : undefined} />
      {k.rarity === 'gilded' && (
        <>
          <Rect x={1.5} y={1.5} width={W - 3} height={H - 3} rx={W * 0.055} fill="none" stroke={C.gold} strokeWidth={1.4} />
          <Rect x={4} y={4} width={W - 8} height={H - 8} rx={W * 0.045} fill="none" stroke={C.gold} strokeOpacity={0.45} strokeWidth={0.6} />
        </>
      )}
      {k.rarity === 'watercolor' && <Rect x={1} y={1} width={W - 2} height={H - 2} rx={W * 0.06} fill="none" stroke={hue} strokeOpacity={0.6} strokeWidth={1} />}
      {k.rarity === 'postmarked' && (
        <G>
          {/* Stamp with perforated edge. */}
          <Rect x={W * 0.66} y={W * 0.1} width={W * 0.22} height={W * 0.27} fill={hue} opacity={0.55} stroke={C.paper} strokeWidth={2} strokeDasharray="2 1.5" />
          <Rect x={W * 0.69} y={W * 0.13} width={W * 0.16} height={W * 0.21} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={0.6} />
          {/* Postmark: rings and wavy cancellation lines. */}
          <Circle cx={W * 0.6} cy={W * 0.3} r={W * 0.13} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={0.8} />
          <Circle cx={W * 0.6} cy={W * 0.3} r={W * 0.09} fill="none" stroke={C.ink} strokeOpacity={0.25} strokeWidth={0.6} />
          {[0, 1, 2].map((i) => (
            <Path
              key={i}
              d={`M ${W * 0.7} ${W * (0.24 + i * 0.05)} q ${W * 0.04} ${-W * 0.025} ${W * 0.08} 0 t ${W * 0.08} 0`}
              stroke={C.ink}
              strokeOpacity={0.3}
              strokeWidth={0.7}
              fill="none"
            />
          ))}
        </G>
      )}
    </Svg>
  );
});
