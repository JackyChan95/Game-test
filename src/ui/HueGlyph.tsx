import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { Hue } from '../core/types';
import { C } from './theme';

/**
 * A glyph for each hue (rising sun, sun, setting sun, moon) so colour is never
 * the only cue.
 */
export function HueGlyph({ hue, size = 16, color }: { hue: Hue; size?: number; color?: string }) {
  const c = color ?? C.hue[hue];
  const sw = 1.6;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" accessibilityElementsHidden importantForAccessibility="no">
      {hue === 'dawn' && (
        <>
          <Path d="M3 11 A5 5 0 0 1 13 11" stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" />
          <Line x1="1.5" y1="13.5" x2="14.5" y2="13.5" stroke={c} strokeWidth={sw} strokeLinecap="round" />
          <Line x1="8" y1="2" x2="8" y2="4" stroke={c} strokeWidth={sw} strokeLinecap="round" />
          <Path d="M8 9.5 L8 6.5 M6.6 7.9 L8 6.5 L9.4 7.9" stroke={c} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </>
      )}
      {hue === 'noon' && (
        <>
          <Circle cx="8" cy="8" r="3.2" stroke={c} strokeWidth={sw} fill="none" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const r = (a * Math.PI) / 180;
            return (
              <Line
                key={a}
                x1={8 + Math.cos(r) * 5.2}
                y1={8 + Math.sin(r) * 5.2}
                x2={8 + Math.cos(r) * 6.8}
                y2={8 + Math.sin(r) * 6.8}
                stroke={c}
                strokeWidth={sw}
                strokeLinecap="round"
              />
            );
          })}
        </>
      )}
      {hue === 'dusk' && (
        <>
          <Path d="M3 11 A5 5 0 0 1 13 11" stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" />
          <Line x1="1.5" y1="13.5" x2="14.5" y2="13.5" stroke={c} strokeWidth={sw} strokeLinecap="round" />
          <Path d="M8 6.5 L8 9.5 M6.6 8.1 L8 9.5 L9.4 8.1" stroke={c} strokeWidth={1.3} fill="none" strokeLinecap="round" />
        </>
      )}
      {hue === 'night' && (
        <Path d="M10.5 2.5 A6 6 0 1 0 13.5 11 A4.6 4.6 0 0 1 10.5 2.5 Z" stroke={c} strokeWidth={sw} fill="none" strokeLinejoin="round" />
      )}
    </Svg>
  );
}
