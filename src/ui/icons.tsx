import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

type IconName = 'glasshouse' | 'windowsill' | 'post' | 'league' | 'journal';

/** Line icons for the bottom tabs. */
export function TabIcon({ name, color, size = 24 }: { name: IconName; color: string; size?: number }) {
  const sw = 1.6;
  const p = { stroke: color, strokeWidth: sw, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'glasshouse' && (
        <>
          <Path d="M3 20 V10 L12 4 L21 10 V20 Z" {...p} />
          <Line x1="12" y1="4" x2="12" y2="20" {...p} />
          <Line x1="3" y1="13" x2="21" y2="13" {...p} />
          <Circle cx="7.5" cy="17" r="1.2" fill={color} stroke="none" />
        </>
      )}
      {name === 'windowsill' && (
        <>
          <Rect x="4" y="3" width="16" height="14" rx="1" {...p} />
          <Line x1="12" y1="3" x2="12" y2="17" {...p} />
          <Line x1="2.5" y1="20" x2="21.5" y2="20" {...p} />
          <Rect x="6" y="13" width="3" height="4" {...p} />
          <Rect x="14.5" y="12" width="3" height="5" {...p} />
        </>
      )}
      {name === 'post' && (
        <>
          <Rect x="3" y="6" width="18" height="13" rx="1.5" {...p} />
          <Path d="M3.5 7 L12 13.5 L20.5 7" {...p} />
        </>
      )}
      {name === 'league' && (
        <>
          <Path d="M9 5 H15 M12 3 V5 M8 8 H16 L15 18 H9 Z M10 21 H14 M12 18 V21" {...p} />
          <Circle cx="12" cy="12.5" r="1.8" fill={color} stroke="none" />
        </>
      )}
      {name === 'journal' && (
        <>
          <Path d="M5 4 H17 A2 2 0 0 1 19 6 V20 H7 A2 2 0 0 1 5 18 Z" {...p} />
          <Path d="M5 18 A2 2 0 0 1 7 16 H19" {...p} />
          <Line x1="9" y1="8" x2="15" y2="8" {...p} />
        </>
      )}
    </Svg>
  );
}
