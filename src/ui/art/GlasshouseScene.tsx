import { memo } from 'react';
import Svg, { Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { PlantDef } from '../../core/types';
import { C } from '../theme';
import { PlantArt } from './PlantArt';
import { JamJar } from './JamJar';

interface Props {
  width: number;
  height: number;
  plants: PlantDef[];
  owned: Record<string, number>;
  /** Mend the Panes tiers owned (0–6). Each one fixes a crack. */
  panes: number;
  /** Sill Growth fraction; warms the moss and the air. */
  warmth: number;
  /** log10 of Glow/s, for the ambient light. */
  brightness: number;
  lampRose: number;
}

const CRACKS = [
  // Cracks as fractions of the scene, one fixed per Mend the Panes tier.
  'M0.16 0.42 l0.03 0.05 l-0.015 0.04 l0.03 0.06',
  'M0.83 0.30 l-0.03 0.05 l0.02 0.03 l-0.03 0.05',
  'M0.42 0.18 l0.025 0.04 l-0.01 0.05',
  'M0.62 0.48 l-0.02 0.05 l0.03 0.03 l-0.01 0.06',
  'M0.27 0.25 l0.02 0.06 l0.025 0.02',
  'M0.72 0.16 l-0.015 0.05 l0.03 0.04',
];

function scalePath(d: string, w: number, h: number): string {
  // Convert "M x y l dx dy …" (fractions) into absolute pixels.
  return d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, a, b) => `${(+a * w).toFixed(1)} ${(+b * h).toFixed(1)}`);
}

/**
 * The glasshouse at dusk: a gabled frame with mullions, a back shelf and a
 * front bench of plants, and Wren's jam jar in the back corner.
 */
export const GlasshouseScene = memo(function GlasshouseScene({
  width: W,
  height: H,
  plants,
  owned,
  panes,
  warmth,
  brightness,
  lampRose,
}: Props) {
  const left = W * 0.04;
  const right = W * 0.96;
  const eave = H * 0.3;
  const ridge = H * 0.05;
  const mid = W / 2;
  const shelfY = H * 0.62;
  const benchY = H * 0.93;
  const ambient = Math.min(0.55, 0.08 + brightness * 0.05 + warmth * 0.25);

  // Lay plants out: earlier tiers on the front bench, later on the back shelf.
  const front = plants.slice(0, 4);
  const back = plants.slice(4);
  const slot = (row: PlantDef[], i: number, y: number, inset: number) => {
    const span = right - left - inset * 2;
    return { x: left + inset + span * ((i + 0.5) / Math.max(row.length, 1)), y };
  };

  const mullions: number[] = [];
  for (let i = 1; i < 8; i++) mullions.push(left + ((right - left) * i) / 8);

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#262E45" />
          <Stop offset="1" stopColor="#1B2030" />
        </LinearGradient>
        <RadialGradient id="ambient" cx="50%" cy="85%" rx="60%" ry="55%">
          <Stop offset="0" stopColor={C.glow} stopOpacity={ambient} />
          <Stop offset="1" stopColor={C.glow} stopOpacity={0} />
        </RadialGradient>
        {plants.map((p) => (
          <RadialGradient key={p.id} id={`g-${p.id}`} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={p.art.glow} stopOpacity={0.9} />
            <Stop offset="1" stopColor={p.art.glow} stopOpacity={0} />
          </RadialGradient>
        ))}
        <RadialGradient id="g-jar" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#F6C99A" stopOpacity={0.95} />
          <Stop offset="1" stopColor="#F6C99A" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Rect x={0} y={0} width={W} height={H} rx={12} fill="url(#sky)" />
      <Rect x={0} y={0} width={W} height={H} rx={12} fill="url(#ambient)" />

      {/* Frame */}
      <G stroke={C.paper} strokeOpacity={0.22} strokeWidth={1.2} fill="none">
        <Path d={`M ${left} ${benchY} L ${left} ${eave} L ${mid} ${ridge} L ${right} ${eave} L ${right} ${benchY}`} />
        <Line x1={left} y1={eave} x2={right} y2={eave} />
        {mullions.map((x) => (
          <Line key={x} x1={x} y1={eave} x2={x} y2={benchY} strokeOpacity={0.12} />
        ))}
        {mullions.map((x) => {
          const t = Math.abs(x - mid) / (mid - left);
          return <Line key={`r${x}`} x1={x} y1={ridge + (eave - ridge) * t} x2={x} y2={eave} strokeOpacity={0.12} />;
        })}
        <Line x1={left} y1={shelfY + 2} x2={right} y2={shelfY + 2} strokeOpacity={0.3} />
      </G>
      <G stroke={C.paper} strokeOpacity={0.35} strokeWidth={0.9} fill="none">
        {CRACKS.slice(panes).map((d) => (
          <Path key={d} d={scalePath(d, W, H)} />
        ))}
      </G>

      {/* Back shelf */}
      {back.map((p, i) => {
        const s = slot(back, i, shelfY, W * 0.08);
        return (
          <PlantArt
            key={p.id}
            id={p.id}
            art={p.art}
            owned={owned[p.id] ?? 0}
            x={s.x}
            y={s.y}
            w={W * 0.11}
            h={H * 0.3}
            warmth={p.id === 'glowmoss' ? warmth : warmth * 0.3}
          />
        );
      })}
      <JamJar x={right - W * 0.035} y={shelfY} size={H * 0.16} stage={lampRose} />

      {/* Front bench */}
      <Rect x={left} y={benchY} width={right - left} height={3} fill={C.paper} opacity={0.18} />
      {front.map((p, i) => {
        const s = slot(front, i, benchY, W * 0.04);
        return (
          <PlantArt
            key={p.id}
            id={p.id}
            art={p.art}
            owned={owned[p.id] ?? 0}
            x={s.x}
            y={s.y}
            w={W * 0.17}
            h={H * 0.3}
            warmth={p.id === 'glowmoss' ? warmth : warmth * 0.3}
          />
        );
      })}
    </Svg>
  );
});
