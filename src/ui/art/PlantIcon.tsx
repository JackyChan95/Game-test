import { memo } from 'react';
import Svg, { Defs, RadialGradient, Stop } from 'react-native-svg';
import type { PlantDef } from '../../core/types';
import { fullness, PlantArt } from './PlantArt';

/** A small sprite of a plant for its row; redraws only when it visibly fills in. */
export const PlantIcon = memo(
  function PlantIcon({ p, owned, size = 44 }: { p: PlantDef; owned: number; size?: number }) {
    return (
      <Svg width={size} height={size} viewBox="0 0 44 44" accessibilityElementsHidden importantForAccessibility="no">
        <Defs>
          <RadialGradient id={`g-${p.id}`} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={p.art.glow} stopOpacity={0.9} />
            <Stop offset="1" stopColor={p.art.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <PlantArt id={p.id} art={p.art} owned={owned} x={22} y={41} w={34} h={36} />
      </Svg>
    );
  },
  (a, b) => a.p.id === b.p.id && a.size === b.size && bucket(a.owned) === bucket(b.owned),
);

function bucket(owned: number): number {
  return owned <= 0 ? 0 : Math.ceil(fullness(owned) * 10);
}
