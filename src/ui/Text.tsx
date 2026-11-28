import type { ReactNode } from 'react';
import { Text as RNText, type TextProps, type TextStyle, type StyleProp } from 'react-native';
import { C, F, TYPE } from './theme';

type P = TextProps & { children?: ReactNode; style?: StyleProp<TextStyle>; ink?: boolean; dim?: boolean };

const color = (ink?: boolean, dim?: boolean) => (ink ? (dim ? C.inkSoft : C.ink) : dim ? C.paperDim : C.paper);

export function Title({ ink, dim, style, ...rest }: P) {
  return <RNText accessibilityRole="header" {...rest} style={[TYPE.title, { color: color(ink, dim) }, style]} />;
}

export function Heading({ ink, dim, style, ...rest }: P) {
  return <RNText accessibilityRole="header" {...rest} style={[TYPE.heading, { color: color(ink, dim) }, style]} />;
}

export function Body({ ink, dim, style, ...rest }: P) {
  return <RNText {...rest} style={[TYPE.body, { color: color(ink, dim) }, style]} />;
}

export function Small({ ink, dim, style, ...rest }: P) {
  return <RNText {...rest} style={[TYPE.small, { color: color(ink, dim) }, style]} />;
}

/** Small caps style label (speaker names, section labels). */
export function Label({ ink, dim, style, children, ...rest }: P) {
  return (
    <RNText {...rest} style={[TYPE.label, { color: color(ink, dim ?? true), textTransform: 'uppercase' }, style]}>
      {children}
    </RNText>
  );
}

/** Numbers use tabular figures so they don't jiggle as they count. */
export function Num({ ink, dim, style, ...rest }: P) {
  return (
    <RNText
      {...rest}
      style={[TYPE.body, { color: color(ink, dim), fontVariant: ['tabular-nums'], fontFamily: F.sansMedium }, style]}
    />
  );
}

export function SceneText({ ink, dim, style, ...rest }: P) {
  return <RNText {...rest} style={[TYPE.scene, { color: color(ink ?? true, dim) }, style]} />;
}
