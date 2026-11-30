import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { BunkerKind, Side } from '../../game';

/**
 * Simple map-style glyphs on a 24×24 grid. Pieces face the enemy:
 * player pieces point right, AI pieces are mirrored to point left.
 */
interface IconProps {
  size?: number;
  color: string;
  /** Second colour for cut-outs drawn on top of the glyph. */
  detail?: string;
  facing?: Side;
}

const flip = (facing: Side | undefined, size: number) =>
  facing === 'enemy' ? { transform: [{ scaleX: -1 }], width: size, height: size } : { width: size, height: size };

export function BunkerIcon({ kind, size = 16, color, detail = 'transparent', facing }: IconProps & { kind: BunkerKind }) {
  return (
    <Svg viewBox="0 0 24 24" style={flip(facing, size)}>
      {kind === 'wall' && (
        <>
          {/* Brick courses */}
          <Rect x="3" y="5" width="8.5" height="4" rx="0.8" fill={color} />
          <Rect x="12.5" y="5" width="8.5" height="4" rx="0.8" fill={color} />
          <Rect x="3" y="10" width="4" height="4" rx="0.8" fill={color} />
          <Rect x="8" y="10" width="8" height="4" rx="0.8" fill={color} />
          <Rect x="17" y="10" width="4" height="4" rx="0.8" fill={color} />
          <Rect x="3" y="15" width="8.5" height="4" rx="0.8" fill={color} />
          <Rect x="12.5" y="15" width="8.5" height="4" rx="0.8" fill={color} />
        </>
      )}
      {kind === 'turret' && (
        <>
          {/* Dome on a base with a barrel pointing at the enemy */}
          <Rect x="11" y="9" width="12" height="3.2" rx="1.2" fill={color} />
          <Path d="M3.5 17a7.5 7.5 0 0 1 15 0z" fill={color} />
          <Rect x="2" y="17.5" width="18" height="4" rx="1" fill={color} />
        </>
      )}
      {kind === 'depot' && (
        <>
          {/* Supply crate */}
          <Rect x="3.5" y="6" width="17" height="14" rx="1.5" fill={color} />
          <Path d="M3.5 10.5h17M12 10.5V20" stroke={detail} strokeWidth="1.8" />
          <Rect x="9.5" y="3.5" width="5" height="3" rx="0.8" fill={color} />
        </>
      )}
    </Svg>
  );
}
