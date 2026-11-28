import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C } from '../theme';

/** A paper lantern lit by a bloom. Brighter for more Pebbles. */
export const Lantern = memo(function Lantern({
  color,
  brightness,
  size = 36,
  id,
}: {
  color: string;
  brightness: number;
  size?: number;
  id: string;
}) {
  const w = size;
  const h = size * 1.45;
  const b = Math.max(0.15, Math.min(1, brightness));
  return (
    <Svg width={w} height={h} viewBox="0 0 36 52">
      <Defs>
        <RadialGradient id={`lg-${id}`} cx="50%" cy="58%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={color} stopOpacity={0.95} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={18} cy={30} r={17} fill={`url(#lg-${id})`} opacity={b * 0.8} />
      <Path d="M12 9 Q18 1 24 9" stroke={C.paper} strokeOpacity={0.5} strokeWidth={1.2} fill="none" />
      <Rect x={11} y={8} width={14} height={4} rx={1} fill={C.paper} fillOpacity={0.35} />
      <Rect x={8} y={12} width={20} height={30} rx={7} fill={color} fillOpacity={0.12 + b * 0.25} stroke={C.paper} strokeOpacity={0.5} strokeWidth={1} />
      <Path d="M18 13 V41 M12 15 Q10 27 12 39 M24 15 Q26 27 24 39" stroke={C.paper} strokeOpacity={0.18} strokeWidth={0.8} fill="none" />
      <Ellipse cx={18} cy={29} rx={3.2} ry={4.5} fill={color} opacity={0.5 + b * 0.5} />
      <Rect x={12} y={42} width={12} height={3} rx={1} fill={C.paper} fillOpacity={0.35} />
    </Svg>
  );
});
