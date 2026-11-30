import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Side, UnitKind } from '../../game';

/** Darker shade of each side's colour, for helmets, weapons and boots. */
const DARK: Record<Side, string> = { player: '#33505C', enemy: '#723F31' };
const SKIN = '#D9C7AE';
const LIGHT = '#F2EFE6';

interface Props {
  kind: UnitKind;
  side: Side;
  color: string;
  /** Width in px; height is 1.2× width. */
  size?: number;
}

/**
 * A small soldier figure on a 20×24 grid, facing right (the caller mirrors AI
 * units). Each unit type has its own silhouette and kit.
 */
export function UnitFigure({ kind, side, color, size = 16 }: Props) {
  const dark = DARK[side];
  return (
    <Svg viewBox="0 0 20 24" width={size} height={size * 1.2}>
      {kind === 'grunt' && (
        <G>
          <Rect x="6.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="10.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="5.5" y="9" width="9" height="9" rx="2.5" fill={color} />
          <Circle cx="10" cy="6" r="3" fill={SKIN} />
          <Path d="M6.4 6 a3.6 3.6 0 0 1 7.2 0 v0.6 h-7.2z" fill={dark} />
          <Rect x="11" y="11.5" width="8" height="1.8" rx="0.6" fill={dark} />
        </G>
      )}
      {kind === 'sniper' && (
        <G>
          <Rect x="7" y="17" width="2.6" height="6" rx="1" fill={dark} />
          <Rect x="10.4" y="17" width="2.6" height="6" rx="1" fill={dark} />
          <Rect x="6.5" y="9" width="7" height="9" rx="2.5" fill={color} />
          <Circle cx="10" cy="6" r="2.8" fill={SKIN} />
          <Path d="M7 5.2 h6 l2.4 0.9 h-8.4z" fill={dark} />
          <Rect x="8" y="10.5" width="12" height="1.4" rx="0.5" fill={dark} />
          <Rect x="13" y="9.2" width="3" height="1.4" rx="0.5" fill={dark} />
        </G>
      )}
      {kind === 'brute' && (
        <G>
          <Rect x="5" y="17" width="4" height="6" rx="1.2" fill={dark} />
          <Rect x="11" y="17" width="4" height="6" rx="1.2" fill={dark} />
          <Rect x="2.5" y="8.5" width="15" height="10" rx="3" fill={color} />
          <Circle cx="4" cy="9.5" r="2.4" fill={dark} />
          <Circle cx="16" cy="9.5" r="2.4" fill={dark} />
          <Circle cx="10" cy="5.6" r="3.3" fill={SKIN} />
          <Path d="M6.2 5.6 a3.8 3.8 0 0 1 7.6 0 v1.2 h-7.6z" fill={dark} />
          <Rect x="7.5" y="5.6" width="5" height="0.9" fill={LIGHT} opacity={0.5} />
        </G>
      )}
      {kind === 'scout' && (
        <G>
          {/* Leaning forward mid-stride */}
          <Path d="M7 17 l-2 6 h2.6 l2-5z" fill={dark} />
          <Path d="M11 17 l3 6 h2.6 l-3-6.5z" fill={dark} />
          <Path d="M7 9.5 q2-1.5 5 0 l1.2 8 h-7.4z" fill={color} />
          <Circle cx="11" cy="6.2" r="2.7" fill={SKIN} />
          <Path d="M8.3 5.4 h5.4 v1.2 h-5.4z" fill={dark} />
          <Path d="M8.4 5.6 l-3 1.2 l2.8 0.6z" fill={dark} />
        </G>
      )}
      {kind === 'sapper' && (
        <G>
          <Rect x="6.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="10.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="2" y="9.5" width="4.5" height="6.5" rx="1.2" fill={dark} />
          <Rect x="6" y="9" width="8.5" height="9" rx="2.5" fill={color} />
          <Circle cx="10.2" cy="6" r="3" fill={SKIN} />
          <Path d="M6.8 6 a3.4 3.4 0 0 1 6.8 0z" fill={dark} />
          <Circle cx="16.5" cy="13" r="2.4" fill={dark} />
          <Path d="M17.6 11 l1.4-1.6" stroke={dark} strokeWidth="0.9" strokeLinecap="round" />
        </G>
      )}
      {kind === 'medic' && (
        <G>
          <Rect x="6.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="10.5" y="17" width="3" height="6" rx="1" fill={dark} />
          <Rect x="3" y="10" width="4" height="6" rx="1.2" fill={LIGHT} />
          <Rect x="6" y="9" width="8.5" height="9" rx="2.5" fill={color} />
          <Rect x="9.4" y="10.6" width="1.8" height="5" fill={LIGHT} />
          <Rect x="7.8" y="12.2" width="5" height="1.8" fill={LIGHT} />
          <Circle cx="10.2" cy="6" r="3" fill={SKIN} />
          <Path d="M7 5 a3.2 3.2 0 0 1 6.4 0z" fill={LIGHT} />
        </G>
      )}
    </Svg>
  );
}
