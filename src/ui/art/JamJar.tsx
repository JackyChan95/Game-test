import { memo } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

/** Wren's jam jar with the twig. Stage 0 is bare; 1 leaf, 2 bud, 3 the Lamp Rose. */
export const JamJar = memo(function JamJar({ x, y, size, stage }: { x: number; y: number; size: number; stage: number }) {
  const w = size * 0.55;
  const h = size * 0.6;
  const top = y - h;
  const twigTop = y - size * 1.25;
  return (
    <G>
      {stage >= 1 && (
        <Circle cx={x} cy={twigTop + size * 0.25} r={size * (0.35 + stage * 0.2)} fill="url(#g-jar)" opacity={0.25 + stage * 0.2} />
      )}
      {/* Twig */}
      <Path
        d={`M ${x} ${y - 2} L ${x} ${twigTop} M ${x} ${top - size * 0.15} L ${x + size * 0.14} ${top - size * 0.32} M ${x} ${twigTop + size * 0.18} L ${x - size * 0.12} ${twigTop + size * 0.05}`}
        stroke="#8C7A66"
        strokeWidth={1.2}
        strokeLinecap="round"
        fill="none"
      />
      {stage >= 1 && (
        <Ellipse
          cx={x + size * 0.17}
          cy={top - size * 0.34}
          rx={size * 0.09}
          ry={size * 0.045}
          fill="#F6C99A"
          transform={`rotate(-30 ${x + size * 0.17} ${top - size * 0.34})`}
        />
      )}
      {stage === 2 && <Ellipse cx={x} cy={twigTop - size * 0.02} rx={size * 0.06} ry={size * 0.09} fill="#F6C99A" />}
      {stage >= 3 && (
        <G>
          {[0, 72, 144, 216, 288].map((a) => {
            const r = (a * Math.PI) / 180;
            return (
              <Circle
                key={a}
                cx={x + Math.cos(r) * size * 0.08}
                cy={twigTop + Math.sin(r) * size * 0.08}
                r={size * 0.08}
                fill="#F8D3A6"
              />
            );
          })}
          <Circle cx={x} cy={twigTop} r={size * 0.06} fill="#FFF1D8" />
        </G>
      )}
      {/* Jar */}
      <Rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.18} fill={C.paper} fillOpacity={0.06} stroke={C.paper} strokeOpacity={0.45} strokeWidth={1} />
      <Rect x={x - w * 0.42} y={top - h * 0.12} width={w * 0.84} height={h * 0.12} rx={1.5} fill={C.paper} fillOpacity={0.12} stroke={C.paper} strokeOpacity={0.4} strokeWidth={0.8} />
      <Path d={`M ${x - w * 0.3} ${top + h * 0.2} L ${x - w * 0.3} ${top + h * 0.7}`} stroke={C.paper} strokeOpacity={0.35} strokeWidth={1} />
    </G>
  );
});
