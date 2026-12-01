import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { UNIT_KINDS, type Bunker, type Hit, type PlayerState, type Side, type Strike, type Tile, type Unit, type UnitKind } from '../../game';
import { C, sideColor, sideTint } from '../theme';
import { BunkerIcon } from './Icons';
import { UnitFigure } from './Figures';

// Board geometry. Units are drawn in an overlay so they can walk between tiles,
// so their positions are computed from these numbers rather than from layout.
const LABEL_W = 10;
const GAP = 4;
/** Default tile height; the game screen passes a different one in landscape. */
export const TILE_H = 100;
const LANE_GAP = 6;
const COLS = 5;
/** A squad: up to three figures in formation, in a SQUAD×SQUAD box, plus an HP bar. */
const SQUAD = 24;
const SQUAD_GAP = 2;
const ROW_H = SQUAD + 5;
const FIGURE = 13;
const BASE_W = 30;
/** Height reserved at the top of a tile for its bunker. */
const BUNKER_AREA = 38;
/** Squad sizes to try, largest first: squads are drawn as big as the tile allows. */
const SCALES = [2.6, 2.3, 2, 1.8, 1.6, 1.4, 1.25, 1.1, 1, 0.85, 0.72, 0.62];

const tileWidth = (w: number) => (w - LABEL_W - COLS * GAP) / COLS;
const tileX = (w: number, col: number) => LABEL_W + GAP + col * (tileWidth(w) + GAP);
const laneY = (lane: number, tileH: number) => lane * (tileH + LANE_GAP);
/** Centre of a base, relative to the lane grid (the bases sit just outside it). */
const baseX = (w: number, side: Side) => (side === 'player' ? -(6 + BASE_W / 2) : w + 6 + BASE_W / 2);

const perRowAt = (width: number, scale: number) =>
  Math.max(1, Math.floor((width + SQUAD_GAP * scale) / ((SQUAD + SQUAD_GAP) * scale)));

/** Largest scale at which every group of `counts` squads fits in a width × height area. */
function fitScale(width: number, height: number, counts: number[]): number {
  for (const scale of SCALES) {
    if (SQUAD * scale > width) continue; // a squad must fit the tile's width
    const perRow = perRowAt(width, scale);
    if (counts.every((n) => Math.ceil(n / perRow) * ROW_H * scale <= height)) return scale;
  }
  return SCALES[SCALES.length - 1];
}

/**
 * Top-left of the (unscaled) box for squad `index` of `count`, laid out in rows
 * along the bottom of an area starting at x0 and `width` wide.
 */
function place(x0: number, width: number, bottom: number, index: number, count: number, scale: number) {
  const size = SQUAD * scale;
  const gap = SQUAD_GAP * scale;
  const perRow = perRowAt(width, scale);
  const rows = Math.ceil(count / perRow);
  const row = Math.floor(index / perRow);
  const inRow = Math.min(perRow, count - row * perRow);
  const total = inRow * size + (inRow - 1) * gap;
  const left = x0 + (width - total) / 2 + (index % perRow) * (size + gap);
  const top = bottom - (rows - row) * ROW_H * scale;
  // Scaling happens around the box's centre, so shift the unscaled box to match.
  return { x: left - (SQUAD - size) / 2, y: top - (ROW_H - ROW_H * scale) / 2, scale };
}

/**
 * Positions for every squad on a tile. Squads are as large as the tile allows;
 * on a contested tile your squads take the left half and the AI's the right.
 */
function layoutTile(w: number, tileH: number, lane: number, col: number, stacks: Stack[]) {
  const tw = tileWidth(w);
  const x0 = tileX(w, col) + 2;
  const bottom = laneY(lane, tileH) + tileH - 4;
  const areaH = tileH - BUNKER_AREA - 4;
  const mine = stacks.filter((s) => s.side === 'player');
  const theirs = stacks.filter((s) => s.side === 'enemy');
  if (mine.length && theirs.length) {
    const half = (tw - 4 - 4) / 2;
    const scale = fitScale(half, areaH, [mine.length, theirs.length]);
    return [
      ...mine.map((_, i) => place(x0, half, bottom, i, mine.length, scale)),
      ...theirs.map((_, i) => place(x0 + half + 4, half, bottom, i, theirs.length, scale)),
    ];
  }
  const scale = fitScale(tw - 4, areaH, [stacks.length]);
  return stacks.map((_, i) => place(x0, tw - 4, bottom, i, stacks.length, scale));
}

interface Stack {
  kind: UnitKind;
  side: Side;
  units: Unit[];
  alive: Unit[];
}

/** One squad per side and kind; on a contested tile your squads come first. */
function stacksOf(tile: Tile): Stack[] {
  return (['player', 'enemy'] as Side[]).flatMap((side) =>
    UNIT_KINDS.map((kind) => {
      const units = tile.units.filter((u) => u.kind === kind && u.owner === side);
      return { kind, side, units, alive: units.filter((u) => u.hp > 0) };
    }),
  ).filter((s) => s.units.length > 0);
}

/** Scales a piece in when it first appears on the board. */
function PopIn({ children }: { children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true }).start();
  }, [v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  return <Animated.View style={{ opacity: v, transform: [{ scale }] }}>{children}</Animated.View>;
}

/** A damage number (or a green +heal) that drifts up and fades out, after the blow lands. */
function DamageFloat({ damage, x, y }: { damage: number; x: number; y: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1, duration: 1000, delay: damage > 0 ? 250 : 0, easing: Easing.out(Easing.quad), useNativeDriver: true,
    }).start();
  }, [v, damage]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  const opacity = v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] });
  return (
    <Animated.View pointerEvents="none" style={[styles.float, { left: x - 20, top: y - 18, opacity, transform: [{ translateY }] }]}>
      <Text style={[styles.floatText, damage < 0 && styles.healText]}>{damage < 0 ? `+${-damage}` : `−${damage}`}</Text>
    </Animated.View>
  );
}

/** A shot in flight: a small round travelling from the shooter to the target. */
function Tracer({ x1, y1, x2, y2, delay }: { x1: number; y1: number; x2: number; y2: number; delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 230, delay, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
  }, [v, delay]);
  const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [x1 - 2, x2 - 2] });
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [y1 - 2, y2 - 2] });
  const opacity = v.interpolate({ inputRange: [0, 0.05, 0.9, 1], outputRange: [0, 1, 1, 0] });
  return <Animated.View pointerEvents="none" style={[styles.tracer, { opacity, transform: [{ translateX }, { translateY }] }]} />;
}

function HpBar({ hp, max, color, width }: { hp: number; max: number; color: string; width: number }) {
  return (
    <View style={[styles.hpTrack, { width }]}>
      <View style={[styles.hpFill, { width: `${Math.max(0, (hp / max) * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

/** A quick side-to-side flinch, replayed whenever `hitKey` changes to a new value. */
function useShake(hitKey: string | null) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hitKey) return;
    const step = (to: number) => Animated.timing(v, { toValue: to, duration: 45, useNativeDriver: true });
    Animated.sequence([Animated.delay(230), step(1), step(-1), step(0.6), step(-0.4), step(0)]).start();
  }, [hitKey, v]);
  return v.interpolate({ inputRange: [-1, 1], outputRange: [-2.5, 2.5] });
}

function BunkerChip({ b, hitKey }: { b: Bunker; hitKey: string | null }) {
  const color = sideColor(b.owner);
  const shake = useShake(hitKey);
  return (
    <PopIn>
      <Animated.View style={[styles.bunkerWrap, b.hp <= 0 && styles.destroyed, { transform: [{ translateX: shake }] }]}>
        <View style={[styles.bunker, { borderColor: color }]}>
          <BunkerIcon kind={b.kind} color={color} detail={C.surface} facing={b.owner} size={17} />
          {b.upgraded && <View style={[styles.upgradePip, { backgroundColor: color }]} />}
        </View>
        <HpBar hp={b.hp} max={b.maxHp} color={color} width={26} />
      </Animated.View>
    </PopIn>
  );
}

/** Formation offsets (top-left of each figure) for 1–3 figures, back row first. */
const FORMATION: Record<number, [number, number][]> = {
  1: [[5.5, 4]],
  2: [[1, 2], [10, 7]],
  3: [[0, 1], [11, 1], [5.5, 8]],
};

/** What a squad is doing during the current replay frame. */
export interface SquadAction {
  /** Changes for each new action so the animation replays. */
  key: string;
  kind: 'lunge' | 'fire';
  /** Unit vector toward the target. */
  dx: number;
  dy: number;
}

/**
 * A unit in the overlay. Every unit in a squad sits at the same spot; only the
 * squad's leader is drawn, as up to three figures with the squad's count and
 * combined HP. Each unit keeps its own animated position, so a unit that splits
 * off walks from where its squad stood.
 */
function UnitSprite({
  u, x, y, scale, stack, upgraded, action, hitKey, healKey,
}: {
  u: Unit; x: number; y: number; scale: number; stack: Stack | null; upgraded: boolean;
  action: SquadAction | null; hitKey: string | null; healKey: string | null;
}) {
  const leader = stack !== null;
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  const step = useRef(new Animated.Value(0)).current; // walking bounce
  const breath = useRef(new Animated.Value(0)).current; // idle
  const act = useRef(new Animated.Value(0)).current; // lunge / recoil
  const flash = useRef(new Animated.Value(0)).current; // muzzle flash
  const fall = useRef(new Animated.Value(0)).current; // death
  const pulse = useRef(new Animated.Value(0)).current; // heal ring
  const first = useRef(true);
  const shake = useShake(hitKey);
  const dead = stack ? stack.alive.length === 0 : u.hp <= 0;

  // Walk to the new spot with a few steps.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.timing(pos, { toValue: { x, y }, duration: 520, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    const hop = (to: number) => Animated.timing(step, { toValue: to, duration: 87, useNativeDriver: true });
    Animated.sequence([hop(1), hop(0), hop(1), hop(0), hop(1), hop(0)]).start();
  }, [x, y, pos, step]);

  // Idle breathing, slightly out of phase between squads.
  useEffect(() => {
    if (!leader || dead) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1100 + (u.id % 5) * 90, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 1100 + (u.id % 5) * 90, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [leader, dead, breath, u.id]);

  // Attack: melee units lunge at the target; shooters recoil with a muzzle flash.
  useEffect(() => {
    if (!action) return;
    act.setValue(0);
    Animated.sequence([
      Animated.timing(act, { toValue: 1, duration: action.kind === 'lunge' ? 150 : 70, useNativeDriver: true }),
      Animated.timing(act, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
    if (action.kind === 'fire') {
      flash.setValue(1);
      Animated.timing(flash, { toValue: 0, duration: 180, useNativeDriver: true }).start();
    }
  }, [action?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Topple over when the whole squad is destroyed.
  useEffect(() => {
    Animated.timing(fall, { toValue: dead ? 1 : 0, duration: 380, delay: dead ? 280 : 0, useNativeDriver: true }).start();
  }, [dead, fall]);

  // Green ring when healed.
  useEffect(() => {
    if (!healKey) return;
    pulse.setValue(0);
    Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [healKey, pulse]);

  if (!leader) {
    // Hidden squad member: keep its position animated, draw nothing.
    return <Animated.View pointerEvents="none" style={[styles.sprite, { transform: [{ translateX: pos.x }, { translateY: pos.y }] }]} />;
  }

  const color = sideColor(u.owner);
  const facing = u.owner === 'player' ? 1 : -1;
  const reach = action?.kind === 'lunge' ? 6 : -2;
  const actX = act.interpolate({ inputRange: [0, 1], outputRange: [0, (action?.dx ?? facing) * reach] });
  const actY = act.interpolate({ inputRange: [0, 1], outputRange: [0, (action?.dy ?? 0) * reach] });
  const bob = step.interpolate({ inputRange: [0, 1], outputRange: [0, -2] });
  const breathe = breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${-80 * facing}deg`] });
  const fade = fall.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.5] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.7, 0] });

  const shown = stack.alive.length || 1;
  const figures = FORMATION[Math.min(3, shown)];
  const hp = stack.alive.reduce((n, x) => n + x.hp, 0);
  const max = Math.max(1, stack.alive.reduce((n, x) => n + x.maxHp, 0));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.sprite,
        { zIndex: 2 },
        {
          transform: [
            { translateX: Animated.add(pos.x, Animated.add(actX, shake)) },
            { translateY: Animated.add(pos.y, Animated.add(actY, bob)) },
            { scale },
          ],
        },
      ]}
    >
      <PopIn>
        <Animated.View style={[styles.ring, { borderColor: C.accent, opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
        <View style={styles.shadow} />
        <Animated.View style={[styles.squad, { opacity: fade, transform: [{ rotate }] }]}>
          <Animated.View style={{ flex: 1, transform: [{ scaleX: facing }, { scaleY: breathe }] }}>
            {figures.map(([fx, fy], i) => (
              <View key={i} style={{ position: 'absolute', left: fx, top: fy }}>
                <UnitFigure kind={u.kind} side={u.owner} color={color} size={FIGURE} />
              </View>
            ))}
            <Animated.View style={[styles.flash, { opacity: flash }]} />
          </Animated.View>
        </Animated.View>
        <HpBar hp={hp} max={max} color={color} width={SQUAD - 2} />
        {upgraded && <View style={[styles.upPip, { borderColor: color }]} />}
        {stack.alive.length > 3 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{stack.alive.length}</Text>
          </View>
        )}
      </PopIn>
    </Animated.View>
  );
}

function TileView({
  tile, spawn, selected, onPress, label, bunkerHitKey, tileH,
}: {
  tile: Tile; spawn: boolean; selected: boolean; onPress: () => void; label: string; bunkerHitKey: string | null; tileH: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.tile,
        { height: tileH, backgroundColor: sideTint(tile.owner) },
        spawn && styles.spawn,
        selected && styles.selected,
        pressed && { opacity: 0.75 },
      ]}
    >
      <View style={styles.bunkerSlot}>
        {tile.bunker && <BunkerChip key={tile.bunker.id} b={tile.bunker} hitKey={bunkerHitKey} />}
      </View>
    </Pressable>
  );
}

function Base({ side, hp, hit, hitKey, tileH }: { side: Side; hp: number; hit?: Hit; hitKey: string; tileH: number }) {
  const shake = useShake(hit ? hitKey : null);
  return (
    <Animated.View
      style={[styles.base, { height: tileH * 3 + LANE_GAP * 2, backgroundColor: sideColor(side), transform: [{ translateX: shake }] }]}
    >
      <Text style={styles.baseText}>{side === 'player' ? 'YOU' : 'AI'}</Text>
      <Text style={styles.baseHp}>{Math.max(0, hp)}</Text>
      {hit && <DamageFloat key={hitKey} damage={hit.damage} x={15} y={tileH * 1.5 - 4} />}
    </Animated.View>
  );
}

interface Props {
  lanes: Tile[][];
  players: Record<Side, PlayerState>;
  /** Damage numbers to show; `hitKey` changes whenever a new set should animate. */
  hits: Hit[];
  /** Attacks to act out (who hit whom) in the current replay frame. */
  strikes: Strike[];
  hitKey: string;
  isSpawn: (lane: number, col: number) => boolean;
  selected: { lane: number; col: number } | null;
  onSelect: (lane: number, col: number) => void;
  /** Tile height; smaller in landscape so the board fits the screen. */
  tileH?: number;
}

/** At most this many shots are drawn per frame, so big battles stay readable and smooth. */
const MAX_TRACERS = 24;

export function Board({ lanes, players, hits, strikes, hitKey, isSpawn, selected, onSelect, tileH = TILE_H }: Props) {
  const [width, setWidth] = useState(0);

  const sprites: { u: Unit; x: number; y: number; scale: number; stack: Stack | null }[] = [];
  /** Squad box top-left for every unit, and the id of the unit that draws its squad. */
  const unitAt = new Map<number, { x: number; y: number }>();
  const leaderOf = new Map<number, number>();
  const ownerOf = new Map<number, Side>();
  if (width > 0) {
    lanes.forEach((lane, l) =>
      lane.forEach((tile, c) => {
        const stacks = stacksOf(tile);
        const spots = layoutTile(width, tileH, l, c, stacks);
        // layoutTile lists your squads first, then the AI's; match that order.
        const ordered = [...stacks.filter((s) => s.side === 'player'), ...stacks.filter((s) => s.side === 'enemy')];
        ordered.forEach((st, i) => {
          const p = spots[i];
          const leader = st.alive[0] ?? st.units[0];
          for (const u of st.units) {
            sprites.push({ u, ...p, stack: u === leader ? st : null });
            unitAt.set(u.id, p);
            leaderOf.set(u.id, leader.id);
            ownerOf.set(u.id, u.owner);
          }
        });
      }),
    );
  }
  // Stable order so React keeps each sprite mounted while it moves.
  sprites.sort((a, b) => a.u.id - b.u.id);

  /** Centre of whatever a strike endpoint points at. */
  const centre = (e: Strike['from']): { x: number; y: number } | null => {
    if (e.base) return { x: baseX(width, e.base), y: laneY(e.lane, tileH) + tileH / 2 };
    if (e.unitId !== null) {
      const at = unitAt.get(e.unitId);
      return at ? { x: at.x + SQUAD / 2, y: at.y + SQUAD / 2 } : null;
    }
    return { x: tileX(width, e.col) + tileWidth(width) / 2, y: laneY(e.lane, tileH) + 18 };
  };

  // Turn this frame's strikes into squad actions, flinches and shots.
  const actions = new Map<number, SquadAction>();
  const flinch = new Set<number>();
  const bunkerHits = new Set<string>();
  const tracers: { x1: number; y1: number; x2: number; y2: number; delay: number }[] = [];
  if (width > 0) {
    strikes.forEach((st, i) => {
      const from = centre(st.from);
      const to = centre(st.to);
      if (!from || !to) return;
      let dx = to.x - from.x;
      let dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) {
        // Same spot (a fight on a contested tile): lunge the way the attacker faces.
        dx = st.from.unitId !== null && ownerOf.get(st.from.unitId) === 'enemy' ? -1 : 1;
        dy = 0;
      } else {
        dx /= len;
        dy /= len;
      }
      if (st.from.unitId !== null) {
        const leader = leaderOf.get(st.from.unitId);
        if (leader !== undefined && !actions.has(leader)) {
          actions.set(leader, { key: `${hitKey}-${i}`, kind: st.projectile ? 'fire' : 'lunge', dx, dy });
        }
      }
      if (st.projectile && tracers.length < MAX_TRACERS) {
        tracers.push({ x1: from.x, y1: from.y, x2: to.x, y2: to.y, delay: (i % 8) * 25 });
      }
      if (st.to.unitId !== null) {
        const leader = leaderOf.get(st.to.unitId);
        if (leader !== undefined) flinch.add(leader);
      } else if (!st.to.base) {
        bunkerHits.add(`${st.to.lane}-${st.to.col}`);
      }
    });
  }
  const healed = new Set<number>();
  for (const h of hits) {
    if (h.damage < 0 && h.unitId !== null) {
      const leader = leaderOf.get(h.unitId);
      if (leader !== undefined) healed.add(leader);
    }
  }

  // One damage number per spot: hits on units in the same squad are added up.
  const floatAt = new Map<string, { x: number; y: number; damage: number }>();
  if (width > 0) {
    for (const h of hits) {
      if (h.base) continue;
      let p: { x: number; y: number } | undefined;
      if (h.unitId !== null) {
        const at = unitAt.get(h.unitId);
        if (at) p = { x: at.x + SQUAD / 2, y: at.y + 2 };
      } else if (h.lane !== null && h.col !== null) {
        p = { x: tileX(width, h.col) + tileWidth(width) / 2, y: laneY(h.lane, tileH) + 30 };
      }
      if (!p) continue;
      const k = `${p.x}-${p.y}`;
      const f = floatAt.get(k) ?? { ...p, damage: 0 };
      f.damage += h.damage;
      floatAt.set(k, f);
    }
  }
  const floats = [...floatAt.entries()].map(([k, f]) => (
    <DamageFloat key={`${hitKey}-${k}`} damage={f.damage} x={f.x} y={f.y} />
  ));

  return (
    <View style={styles.board}>
      <Base side="player" hp={players.player.baseHp} hit={hits.find((h) => h.base === 'player')} hitKey={hitKey} tileH={tileH} />
      <View style={styles.lanes}>
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.grid}>
          {lanes.map((lane, l) => (
            <View key={l} style={styles.lane}>
              <Text style={styles.laneLabel}>{l + 1}</Text>
              {lane.map((tile, c) => (
                <TileView
                  key={c}
                  tile={tile}
                  label={`Lane ${l + 1}, tile ${c + 1}`}
                  spawn={isSpawn(l, c)}
                  selected={selected?.lane === l && selected?.col === c}
                  onPress={() => onSelect(l, c)}
                  bunkerHitKey={bunkerHits.has(`${l}-${c}`) ? hitKey : null}
                  tileH={tileH}
                />
              ))}
            </View>
          ))}
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {sprites.map((s) => (
              <UnitSprite
                key={s.u.id}
                u={s.u}
                x={s.x}
                y={s.y}
                scale={s.scale}
                stack={s.stack}
                upgraded={players[s.u.owner].upgrades[s.u.kind]}
                action={actions.get(s.u.id) ?? null}
                hitKey={flinch.has(s.u.id) ? hitKey : null}
                healKey={healed.has(s.u.id) ? hitKey : null}
              />
            ))}
            {tracers.map((t, i) => (
              <Tracer key={`${hitKey}-t${i}`} {...t} />
            ))}
            {floats}
          </View>
        </View>
        <View style={styles.colLabels}>
          <Text style={styles.laneLabel}> </Text>
          {[1, 2, 3, 4, 5].map((n) => (
            <Text key={n} style={styles.colLabel}>{n}</Text>
          ))}
        </View>
      </View>
      <Base side="enemy" hp={players.enemy.baseHp} hit={hits.find((h) => h.base === 'enemy')} hitKey={hitKey} tileH={tileH} />
    </View>
  );
}

const styles = StyleSheet.create({
  board: { flexDirection: 'row', paddingHorizontal: 12, gap: 6 },
  base: {
    width: BASE_W,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  baseText: { color: C.accentInk, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  baseHp: { color: C.accentInk, fontSize: 14, fontWeight: '700', marginTop: 4 },
  lanes: { flex: 1, gap: 6 },
  grid: { gap: LANE_GAP },
  lane: { flexDirection: 'row', gap: GAP, alignItems: 'stretch' },
  laneLabel: { width: LABEL_W, fontSize: 10, color: C.faint, alignSelf: 'center', textAlign: 'center' },
  colLabels: { flexDirection: 'row', gap: GAP },
  colLabel: { flex: 1, textAlign: 'center', fontSize: 10, color: C.faint },
  tile: {
    flex: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingTop: 4,
    alignItems: 'center',
  },
  spawn: { borderColor: C.faint, borderStyle: 'dashed' },
  selected: { borderColor: C.ink, borderWidth: 2, borderStyle: 'solid' },
  bunkerSlot: { height: 32, justifyContent: 'center' },
  bunkerWrap: { alignItems: 'center', gap: 2 },
  bunker: {
    width: 26,
    height: 24,
    borderWidth: 1.5,
    borderRadius: 3,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradePip: { position: 'absolute', top: -3, right: -3, width: 6, height: 6, borderRadius: 3 },
  sprite: { position: 'absolute', left: 0, top: 0, width: SQUAD, alignItems: 'center' },
  squad: { width: SQUAD, height: SQUAD, marginBottom: 2 },
  // Soft ground shadow that sets each squad apart from its neighbours.
  shadow: {
    position: 'absolute',
    left: 4,
    top: SQUAD - 4,
    width: SQUAD - 8,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(40,44,40,0.09)',
  },
  ring: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SQUAD,
    height: SQUAD,
    borderRadius: SQUAD / 2,
    borderWidth: 2,
  },
  flash: {
    position: 'absolute',
    right: -3,
    top: 9,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.warn,
  },
  tracer: { position: 'absolute', left: 0, top: 0, width: 4, height: 4, borderRadius: 2, backgroundColor: C.ink },
  destroyed: { opacity: 0.3 },
  // Marks a unit type whose upgrade has been researched.
  upPip: {
    position: 'absolute',
    top: -3,
    left: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    backgroundColor: C.surface,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    minWidth: 13,
    height: 13,
    borderRadius: 6.5,
    paddingHorizontal: 2,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: C.surface, fontSize: 9, fontWeight: '700' },
  hpTrack: { height: 3, borderRadius: 1.5, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden' },
  hpFill: { height: 3 },
  float: { position: 'absolute', width: 40, alignItems: 'center' },
  healText: { color: C.accent },
  floatText: { fontSize: 13, fontWeight: '700', color: C.ink, textShadowColor: C.surface, textShadowRadius: 3 },
});
