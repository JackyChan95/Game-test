import type { Hue } from '../core/types';

// Paper, ink and dusk. The only bright things on screen are the plants.
export const C = {
  dusk: '#1E2433',
  dusk2: '#2A3247',
  dusk3: '#343D55',
  paper: '#F3EDE2',
  paperDim: '#CEC7BB',
  paperFaint: '#9A968F',
  ink: '#2B2B2B',
  inkSoft: '#5E584F',
  inkFaint: '#8A8378',
  line: 'rgba(243,237,226,0.14)',
  lineStrong: 'rgba(243,237,226,0.3)',
  inkLine: 'rgba(43,43,43,0.16)',
  glow: '#F4E3B0',
  glowSoft: 'rgba(244,227,176,0.18)',
  gold: '#C9A96A',
  scrim: 'rgba(16,19,28,0.72)',
  hue: {
    dawn: '#E8B4A0',
    noon: '#E3C16F',
    dusk: '#A99BC8',
    night: '#5B6BA8',
  } as Record<Hue, string>,
};

/** Time-of-day gradients for the story overlay and results. */
export const HUE_GRADIENT: Record<Hue, [string, string, string]> = {
  dawn: ['#3A3550', '#7D6170', '#E8B4A0'],
  noon: ['#3C4A63', '#7E8C93', '#E3C16F'],
  dusk: ['#262C44', '#57507A', '#A99BC8'],
  night: ['#12162A', '#1E2433', '#5B6BA8'],
};

export const F = {
  serif: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_400Regular_Italic',
  serifBold: 'Fraunces_600SemiBold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansBold: 'Inter_600SemiBold',
};

export const S = {
  gutter: 16,
  gap: 12,
  radius: 10,
  touch: 44,
  maxWidth: 480,
};

export const TYPE = {
  title: { fontFamily: F.serifBold, fontSize: 26, lineHeight: 32 },
  heading: { fontFamily: F.serifBold, fontSize: 20, lineHeight: 26 },
  scene: { fontFamily: F.serif, fontSize: 19, lineHeight: 28 },
  body: { fontFamily: F.sans, fontSize: 16, lineHeight: 23 },
  label: { fontFamily: F.sansMedium, fontSize: 13, lineHeight: 18, letterSpacing: 1.2 },
  small: { fontFamily: F.sans, fontSize: 14, lineHeight: 20 },
} as const;
