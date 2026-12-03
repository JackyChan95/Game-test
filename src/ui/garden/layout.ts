// Where everything sits in the glasshouse, as fractions of the scene's width
// and height. Earlier plants grow in the front bed, later ones on the back
// shelf; Glowmoss carpets the front edge and Lantern Gourds hang from the eave.

export type SpotKind =
  /** Grows up from (x, y). */
  | 'up'
  /** Hangs down from (x, y). */
  | 'hang'
  /** Spreads along the ground, centred on (x, y). */
  | 'carpet';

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
  // Back shelf.
  tidepoolOrchid: { x: 0.2, y: GEOM.shelf, w: 0.19, h: 0.36, kind: 'up', z: 2, sway: 1 },
  saltglassReed: { x: 0.34, y: GEOM.shelf, w: 0.12, h: 0.32, kind: 'up', z: 1, sway: 1.6 },
  auroraWillow: { x: 0.5, y: GEOM.shelf, w: 0.4, h: 0.52, kind: 'up', z: 1, sway: 0.8 },
  emberKelp: { x: 0.67, y: GEOM.shelf, w: 0.12, h: 0.34, kind: 'up', z: 2, sway: 1.8 },
  fogbell: { x: 0.77, y: GEOM.shelf, w: 0.11, h: 0.3, kind: 'up', z: 2, sway: 1.4 },
  // Act IV's coastal gifts, at the ends of the shelf and behind the willow.
  marshCandle: { x: 0.075, y: GEOM.shelf, w: 0.1, h: 0.3, kind: 'up', z: 1, sway: 1.5 },
  cliffThrift: { x: 0.905, y: GEOM.shelf, w: 0.1, h: 0.22, kind: 'up', z: 2, sway: 1 },
  foundryFig: { x: 0.42, y: GEOM.shelf, w: 0.14, h: 0.42, kind: 'up', z: 0, sway: 0.6 },
  // From the eave beam.
  lanternGourd: { x: 0.5, y: GEOM.eave - 0.01, w: 0.86, h: 0.3, kind: 'hang', z: 3, sway: 1.2 },
  // Front bed.
  lampLily: { x: 0.16, y: GEOM.bed, w: 0.22, h: 0.44, kind: 'up', z: 4, sway: 1.6 },
  emberFern: { x: 0.37, y: GEOM.bed, w: 0.24, h: 0.42, kind: 'up', z: 4, sway: 1.3 },
  moonmelon: { x: 0.6, y: GEOM.bed + 0.01, w: 0.26, h: 0.26, kind: 'up', z: 4, sway: 0.5 },
  starthistle: { x: 0.82, y: GEOM.bed, w: 0.2, h: 0.46, kind: 'up', z: 4, sway: 1.5 },
  // The front edge.
  glowmoss: { x: 0.5, y: 0.995, w: 0.94, h: 0.15, kind: 'carpet', z: 6, sway: 0 },
};

/** Wren's jam jar, in the back corner of the shelf. */
export const JAR = { x: 0.9, y: GEOM.shelf, size: 0.17 };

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
