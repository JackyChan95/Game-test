import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SeasonId } from '../../core/types';
import { seeded } from '../art/random';
import { C } from '../theme';
import { GEOM } from './layout';

// The still layers of the garden: the sky over Wickhaven (it changes with the
// season), the glasshouse itself, and the things you've bought for it.

export const SKY: Record<SeasonId, { top: string; bottom: string; horizon: string; glow: number; hills: string; ridge: string; stars: number; moon: boolean }> = {
  spring: { top: '#2A2C4A', bottom: '#5A4A6A', horizon: '#E8B4A0', glow: 0.34, hills: '#1D2134', ridge: '#2B3048', stars: 9, moon: false },
  summer: { top: '#1C2643', bottom: '#3C4C70', horizon: '#E3C16F', glow: 0.3, hills: '#172031', ridge: '#243049', stars: 12, moon: false },
  autumn: { top: '#241E34', bottom: '#5C4236', horizon: '#E89A5E', glow: 0.32, hills: '#1A1824', ridge: '#2C2533', stars: 14, moon: true },
  winter: { top: '#111628', bottom: '#2A3553', horizon: '#9FB8E0', glow: 0.22, hills: '#2B344D', ridge: '#C9D4E6', stars: 22, moon: true },
};

export const Sky = memo(function Sky({ W, H, season }: { W: number; H: number; season: SeasonId }) {
  const s = SKY[season];
  const r = seeded(4242);
  const stars = Array.from({ length: s.stars }, () => ({ x: r() * W, y: r() * H * 0.42, a: 0.25 + r() * 0.6, rad: 0.5 + r() * 0.8 }));
  const hillY = H * 0.64;
  const lights = Array.from({ length: 9 }, (_, i) => ({ x: W * (0.08 + i * 0.105 + r() * 0.04), y: hillY + H * (0.02 + r() * 0.07) }));
  return (
    <Svg width={W} height={H}>
      <Defs>
        <LinearGradient id={`sky-${season}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={s.top} />
          <Stop offset="1" stopColor={s.bottom} />
        </LinearGradient>
        <RadialGradient id={`hz-${season}`} cx="50%" cy="100%" rx="70%" ry="45%">
          <Stop offset="0" stopColor={s.horizon} stopOpacity={s.glow} />
          <Stop offset="1" stopColor={s.horizon} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill={`url(#sky-${season})`} />
      <Rect x={0} y={H * 0.25} width={W} height={H * 0.5} fill={`url(#hz-${season})`} />
      {stars.map((st, i) => (
        <Circle key={i} cx={st.x} cy={st.y} r={st.rad} fill="#F3EDE2" opacity={st.a} />
      ))}
      {s.moon && (
        <G>
          <Circle cx={W * 0.86} cy={H * 0.13} r={H * 0.05} fill="#F3EDE2" opacity={0.85} />
          <Circle cx={W * 0.86 + H * 0.02} cy={H * 0.13 - H * 0.012} r={H * 0.047} fill={s.top} />
        </G>
      )}
      {/* The hills behind Wickhaven, and its windows. */}
      <Path
        d={`M 0 ${hillY + H * 0.05} Q ${W * 0.18} ${hillY - H * 0.06} ${W * 0.38} ${hillY + H * 0.01} T ${W * 0.72} ${hillY - H * 0.02} T ${W} ${hillY + H * 0.03} L ${W} ${H} L 0 ${H} Z`}
        fill={s.hills}
      />
      {season === 'winter' && (
        <Path
          d={`M 0 ${hillY + H * 0.05} Q ${W * 0.18} ${hillY - H * 0.06} ${W * 0.38} ${hillY + H * 0.01} T ${W * 0.72} ${hillY - H * 0.02} T ${W} ${hillY + H * 0.03}`}
          stroke={s.ridge}
          strokeWidth={1.2}
          opacity={0.3}
          fill="none"
        />
      )}
      {lights.map((l, i) => (
        <Rect key={i} x={l.x} y={l.y} width={1.8} height={1.8} fill="#F6D58C" opacity={0.75} />
      ))}
    </Svg>
  );
});

const CRACKS = [
  // One fixed per Mend the Panes tier, as fractions of the scene.
  'M0.12 0.40 l0.03 0.05 l-0.015 0.04 l0.03 0.06',
  'M0.88 0.36 l-0.03 0.05 l0.02 0.03 l-0.03 0.05',
  'M0.36 0.16 l0.025 0.04 l-0.01 0.05',
  'M0.64 0.44 l-0.02 0.05 l0.03 0.03 l-0.01 0.06',
  'M0.24 0.22 l0.02 0.06 l0.025 0.02',
  'M0.74 0.15 l-0.015 0.05 l0.03 0.04',
];

function scalePath(d: string, w: number, h: number): string {
  return d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, a, b) => `${(+a * w).toFixed(1)} ${(+b * h).toFixed(1)}`);
}

/** The glasshouse: glass, frame, the back shelf and the front planter. */
export const Frame = memo(function Frame({
  W,
  H,
  panes,
  rainChain,
  season,
}: {
  W: number;
  H: number;
  panes: number;
  rainChain: boolean;
  season: SeasonId;
}) {
  const L = W * GEOM.left;
  const R = W * GEOM.right;
  const mid = W / 2;
  const ridge = H * GEOM.ridge;
  const eave = H * GEOM.eave;
  const shelf = H * GEOM.shelf;
  const bed = H * GEOM.bed;
  const mullions: number[] = [];
  for (let i = 1; i < 8; i++) mullions.push(L + ((R - L) * i) / 8);
  const outline = `M ${L} ${H} L ${L} ${eave} L ${mid} ${ridge} L ${R} ${eave} L ${R} ${H} Z`;
  return (
    <Svg width={W} height={H}>
      <Defs>
        <LinearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#B9CCF0" stopOpacity={0.09} />
          <Stop offset="1" stopColor="#B9CCF0" stopOpacity={0.03} />
        </LinearGradient>
        <LinearGradient id="under-shelf" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0C0F1C" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#0C0F1C" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="behind-bed" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0C0F1C" stopOpacity={0} />
          <Stop offset="1" stopColor="#0C0F1C" stopOpacity={0.3} />
        </LinearGradient>
        <LinearGradient id="planter" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#4A3529" />
          <Stop offset="1" stopColor="#2C201A" />
        </LinearGradient>
      </Defs>
      <Path d={outline} fill="url(#glass)" />
      {/* Light catching the roof glass. */}
      <Path d={`M ${mid - W * 0.14} ${ridge + H * 0.05} L ${mid - W * 0.06} ${ridge + H * 0.02} L ${mid - W * 0.22} ${eave - H * 0.02} L ${mid - W * 0.3} ${eave - H * 0.04} Z`} fill="#FFFFFF" opacity={0.035} />
      <Path d={`M ${mid + W * 0.2} ${ridge + H * 0.1} L ${mid + W * 0.25} ${ridge + H * 0.09} L ${mid + W * 0.33} ${eave - H * 0.03} L ${mid + W * 0.29} ${eave - H * 0.03} Z`} fill="#FFFFFF" opacity={0.03} />
      <G stroke={C.paper} fill="none">
        <Path d={`M ${L} ${bed} L ${L} ${eave} L ${mid} ${ridge} L ${R} ${eave} L ${R} ${bed}`} strokeOpacity={0.3} strokeWidth={1.6} />
        <Line x1={L} y1={eave} x2={R} y2={eave} strokeOpacity={0.26} strokeWidth={1.3} />
        {mullions.map((x) => (
          <Line key={x} x1={x} y1={eave} x2={x} y2={bed} strokeOpacity={0.1} strokeWidth={1} />
        ))}
        {mullions.map((x) => {
          const t = Math.abs(x - mid) / (mid - L);
          return <Line key={`r${x}`} x1={x} y1={ridge + (eave - ridge) * t} x2={x} y2={eave} strokeOpacity={0.12} strokeWidth={1} />;
        })}
      </G>
      <G stroke={C.paper} strokeOpacity={0.4} strokeWidth={0.9} fill="none">
        {CRACKS.slice(panes).map((d) => (
          <Path key={d} d={scalePath(d, W, H)} />
        ))}
      </G>
      {season === 'winter' && (
        <G>
          <Path d={`M ${L - 2} ${eave + 1} L ${mid} ${ridge - 1} L ${R + 2} ${eave + 1}`} stroke="#EEF3FA" strokeWidth={3} strokeLinecap="round" opacity={0.75} fill="none" />
          <Ellipse cx={L + 6} cy={bed - 1} rx={9} ry={3} fill="#EEF3FA" opacity={0.35} />
          <Ellipse cx={R - 6} cy={bed - 1} rx={9} ry={3} fill="#EEF3FA" opacity={0.35} />
        </G>
      )}
      {rainChain && (
        <G>
          <Line x1={L + 5} y1={eave} x2={L + 5} y2={bed - 4} stroke="#B87333" strokeWidth={0.8} opacity={0.8} />
          {Array.from({ length: Math.floor((bed - eave) / (H * 0.07)) }, (_, i) => (
            <Path
              key={i}
              d={`M ${L + 2} ${eave + 6 + i * H * 0.07} q 3 4 6 0 Z`}
              fill="#B87333"
              opacity={0.85}
            />
          ))}
        </G>
      )}
      {/* The back shelf, with a shadow under it. */}
      <Rect x={L + 2} y={shelf + 5} width={R - L - 4} height={H * 0.05} fill="url(#under-shelf)" />
      <Rect x={L + 2} y={shelf} width={R - L - 4} height={5} fill="#4A3A30" />
      <Line x1={L + 2} y1={shelf + 0.6} x2={R - 2} y2={shelf + 0.6} stroke="#8A6C55" strokeWidth={1.2} />
      {[0.15, 0.5, 0.85].map((t) => (
        <Path key={t} d={`M ${L + (R - L) * t - 4} ${shelf + 5} l 4 7 l 4 -7`} stroke="#4A3A30" strokeWidth={1.5} fill="none" />
      ))}
      {/* Shade where the floor meets the planter. */}
      <Rect x={L} y={bed - H * 0.09} width={R - L} height={H * 0.09} fill="url(#behind-bed)" />
      {/* The front planter: timber boards, the soil just showing above the rim. */}
      <Rect x={L} y={bed} width={R - L} height={H - bed} fill="url(#planter)" />
      <Line x1={L} y1={bed + (H - bed) * 0.52} x2={R} y2={bed + (H - bed) * 0.52} stroke="#1E1612" strokeWidth={1} opacity={0.7} />
      {[0.16, 0.41, 0.66, 0.88].map((t, i) => {
        const x = L + (R - L) * t;
        const y0 = i % 2 === 0 ? bed + 2 : bed + (H - bed) * 0.52;
        return <Line key={t} x1={x} y1={y0} x2={x} y2={y0 + (H - bed) * 0.5} stroke="#1E1612" strokeWidth={0.8} opacity={0.6} />;
      })}
      <Rect x={L - 1} y={bed - 1.5} width={R - L + 2} height={3.4} rx={1.4} fill="#6B4F3D" />
      <Line x1={L} y1={bed - 0.9} x2={R} y2={bed - 0.9} stroke="#A88568" strokeWidth={0.8} opacity={0.55} />
    </Svg>
  );
});

/** Bought tools that sit in front: the watering can and the rain barrel. */
export const Props = memo(function Props({ W, H, can, barrel }: { W: number; H: number; can: boolean; barrel: boolean }) {
  if (!can && !barrel) return null;
  const s = Math.min(W, H * 1.8) * 0.055;
  const cx = W * 0.07;
  const by = H * 0.99;
  const bx = W * 0.945;
  return (
    <Svg width={W} height={H}>
      {can && (
        <G opacity={0.95}>
          <Path d={`M ${cx - s * 0.5} ${by} L ${cx - s * 0.42} ${by - s * 0.8} L ${cx + s * 0.42} ${by - s * 0.8} L ${cx + s * 0.5} ${by} Z`} fill="#B87333" />
          <Path d={`M ${cx + s * 0.4} ${by - s * 0.55} L ${cx + s * 1.05} ${by - s * 1.05}`} stroke="#B87333" strokeWidth={s * 0.14} strokeLinecap="round" />
          <Ellipse cx={cx + s * 1.1} cy={by - s * 1.1} rx={s * 0.14} ry={s * 0.08} fill="#D08A4A" />
          <Path d={`M ${cx - s * 0.3} ${by - s * 0.8} Q ${cx} ${by - s * 1.35} ${cx + s * 0.3} ${by - s * 0.8}`} stroke="#8E5A2C" strokeWidth={s * 0.1} fill="none" />
          <Line x1={cx - s * 0.36} y1={by - s * 0.5} x2={cx + s * 0.36} y2={by - s * 0.5} stroke="#D08A4A" strokeWidth={0.8} opacity={0.6} />
        </G>
      )}
      {barrel && (
        <G opacity={0.95}>
          <Path d={`M ${bx - s * 0.6} ${by} Q ${bx - s * 0.75} ${by - s * 1.1} ${bx - s * 0.6} ${by - s * 2.2} L ${bx + s * 0.6} ${by - s * 2.2} Q ${bx + s * 0.75} ${by - s * 1.1} ${bx + s * 0.6} ${by} Z`} fill="#6B4A3A" />
          {[0.35, 1.1, 1.85].map((t) => (
            <Line key={t} x1={bx - s * 0.68} y1={by - s * t} x2={bx + s * 0.68} y2={by - s * t} stroke="#3A2E28" strokeWidth={1.4} />
          ))}
          <Ellipse cx={bx} cy={by - s * 2.2} rx={s * 0.6} ry={s * 0.14} fill="#2E3D52" />
          <Ellipse cx={bx - s * 0.15} cy={by - s * 2.22} rx={s * 0.25} ry={s * 0.05} fill="#9FB8E0" opacity={0.35} />
        </G>
      )}
    </Svg>
  );
});
