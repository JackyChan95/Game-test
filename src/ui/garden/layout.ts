// Where everything sits in the glasshouse, as fractions of the scene's width
// and height. Earlier plants grow in the front planter, later ones in pots on
// the back shelf; Glowmoss spills over the planter's rim and Lantern Gourds
// hang in a swag along the eave beam. Each layer keeps to its own band, so a
// full glasshouse reads as one picture rather than a pile of pieces.

export type SpotKind =
  /** Grows up from (x, y). */
  | 'up'
  /** Hangs down from (x, y). */
  | 'hang'
  /** Spreads along the ground, centred on (x, y). */
  | 'carpet';

/** What a shelf plant grows in: a terracotta pot, or a half-barrel tub. */
export type PotKind = 'pot' | 'tub';

export interface Spot {
  x: number;
  y: number;
  /** Box size: fractions of the scene's width and height. */
  w: number;
  h: number;
  kind: SpotKind;
  /** Drawing order: lower is further back. */
  z: number;
  /** Sway in degrees (0 for none). */
  sway: number;
  /** Shelf plants sit in pots. */
  pot?: PotKind;
}

export const GEOM = {
  left: 0.03,
  right: 0.97,
  ridge: 0.05,
  eave: 0.3,
  shelf: 0.6,
  bed: 0.935,
};

export const SPOTS: Record<string, Spot> = {
  // Back shelf, in pots, left to right (the jar sits at the right-hand end).
  marshCandle: { x: 0.07, y: GEOM.shelf, w: 0.1, h: 0.28, kind: 'up', z: 1, sway: 1.3, pot: 'pot' },
  tidepoolOrchid: { x: 0.19, y: GEOM.shelf, w: 0.17, h: 0.3, kind: 'up', z: 2, sway: 0.9, pot: 'pot' },
  saltglassReed: { x: 0.305, y: GEOM.shelf, w: 0.11, h: 0.3, kind: 'up', z: 1, sway: 1.4, pot: 'pot' },
  foundryFig: { x: 0.395, y: GEOM.shelf, w: 0.12, h: 0.34, kind: 'up', z: 0, sway: 0.6, pot: 'pot' },
  auroraWillow: { x: 0.5, y: GEOM.shelf, w: 0.3, h: 0.47, kind: 'up', z: 1, sway: 0.5, pot: 'tub' },
  cliffThrift: { x: 0.605, y: GEOM.shelf, w: 0.09, h: 0.2, kind: 'up', z: 2, sway: 0.9, pot: 'pot' },
  // Ember Kelp lives in its own glass tank.
  emberKelp: { x: 0.69, y: GEOM.shelf, w: 0.11, h: 0.3, kind: 'up', z: 2, sway: 1.5 },
  fogbell: { x: 0.79, y: GEOM.shelf, w: 0.1, h: 0.28, kind: 'up', z: 2, sway: 1.2, pot: 'pot' },
  // A swag along the eave beam.
  lanternGourd: { x: 0.5, y: GEOM.eave - 0.012, w: 0.88, h: 0.22, kind: 'hang', z: 3, sway: 0.8 },
  // The front planter.
  lampLily: { x: 0.155, y: GEOM.bed, w: 0.22, h: 0.36, kind: 'up', z: 4, sway: 1.4 },
  emberFern: { x: 0.37, y: GEOM.bed, w: 0.24, h: 0.35, kind: 'up', z: 4, sway: 1.1 },
  moonmelon: { x: 0.6, y: GEOM.bed + 0.005, w: 0.24, h: 0.22, kind: 'up', z: 4, sway: 0.4 },
  starthistle: { x: 0.83, y: GEOM.bed, w: 0.2, h: 0.37, kind: 'up', z: 4, sway: 1.3 },
  // Over the planter's rim.
  glowmoss: { x: 0.5, y: 0.965, w: 0.95, h: 0.13, kind: 'carpet', z: 6, sway: 0 },
};

/** Wren's jam jar, in the back corner of the shelf. */
export const JAR = { x: 0.9, y: GEOM.shelf, size: 0.16 };

/** Pixel box for a spot: left/top of the box plus the point the plant grows from. */
export function spotBox(s: Spot, W: number, H: number) {
  const w = s.w * W;
  const h = s.h * H;
  const ax = s.x * W;
  const ay = s.y * H;
  const top = s.kind === 'hang' ? ay : s.kind === 'carpet' ? ay - h : ay - h;
  return { left: ax - w / 2, top, w, h, ax, ay };
}

/** Where a burst for this plant should appear (roughly its middle). */
export function burstPoint(s: Spot, W: number, H: number): { x: number; y: number } {
  const b = spotBox(s, W, H);
  if (s.kind === 'hang') return { x: b.ax, y: b.top + b.h * 0.55 };
  if (s.kind === 'carpet') return { x: b.ax, y: b.top + b.h * 0.4 };
  return { x: b.ax, y: b.top + b.h * 0.45 };
}
