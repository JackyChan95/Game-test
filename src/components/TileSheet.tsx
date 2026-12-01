import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated, Easing, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import {
  BARRAGE, BUNKERS, HOME_COL, UNIT_KINDS, UNIT_UPGRADES, UNITS, unitStats, validateAction,
  type Action, type BunkerKind, type GameState, type UnitKind,
} from '../../game';
import { C, sideColor } from '../theme';
import { BunkerIcon } from './Icons';
import { UnitFigure } from './Figures';

interface Props {
  game: GameState;
  lane: number;
  col: number;
  onAction: (a: Action) => void;
  onClose: () => void;
}

function Option({
  title, detail, cost, reason, onPress, icon,
}: { title: string; detail: string; cost: number; reason: string | null; onPress: () => void; icon: ReactNode }) {
  const disabled = reason !== null;
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.option, disabled && styles.optionDisabled, pressed && styles.optionPressed]}
    >
      <View style={[styles.optionIcon, disabled && { opacity: 0.4 }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionTitle, disabled && styles.dim]}>{title}</Text>
        <Text style={styles.optionDetail}>{disabled ? reason : detail}</Text>
      </View>
      <Text style={[styles.cost, disabled && styles.dim]}>{cost}</Text>
    </Pressable>
  );
}

const BUNKER_KINDS: BunkerKind[] = ['wall', 'turret', 'depot'];

export function TileSheet({ game, lane, col, onAction, onClose }: Props) {
  const tile = game.lanes[lane][col];
  const owner = tile.owner === 'player' ? 'Held by you' : tile.owner === 'enemy' ? 'Held by AI' : 'Neutral';
  const shelter = tile.bunker && tile.units.length > 0 ? ' · units sheltered by the building' : '';
  const b = tile.bunker;

  const bunkerStats = (k: BunkerKind) => {
    const s = BUNKERS[k];
    const atk = s.damage === null ? 'no attack' : `${s.damage[0]}–${s.damage[1]} dmg, range ${s.range}`;
    return `${s.hp} HP · ${atk} · ${s.blurb}`;
  };
  const unitDetail = (k: UnitKind) => {
    const s = unitStats(game, 'player', k);
    const parts = [`${s.hp} HP`];
    parts.push(s.damage[1] > 0 ? `${s.damage[0]}–${s.damage[1]} dmg, range ${s.range}` : 'no attack');
    if (s.armor) parts.push(`armor ${s.armor}`);
    if (UNITS[k].pierce) parts.push('ignores armor');
    if (s.speed > 1) parts.push(`moves ${s.speed}`);
    if (s.vsStructures) parts.push(`+${s.vsStructures} vs buildings & bases`);
    if (s.heal) parts.push(`heals ${s.heal} on its tile`);
    if (game.players.player.upgrades[k]) parts.push('upgraded');
    return parts.join(' · ');
  };

  // The sheet opens half-height. Drag the handle up to expand it, down to
  // shrink it or (from half-height) close it; tap the handle to toggle.
  const { width: screenW, height: screenH } = useWindowDimensions();
  const fullH = Math.round(screenH * 0.88);
  const halfH = Math.round(Math.min(screenH * 0.5, fullH));
  // `height` is how much of the sheet is showing. The sheet itself keeps a fixed
  // (full) height and slides down, because resizing it fires scroll events that
  // cancel the drag on web. Hidden list items stay reachable via bottom padding.
  const height = useRef(new Animated.Value(0)).current;
  const current = useRef(0);
  const [expanded, setExpanded] = useState(false);
  const [hiddenPad, setHiddenPad] = useState(fullH - halfH);
  useEffect(() => {
    const id = height.addListener(({ value }) => (current.current = value));
    return () => height.removeListener(id);
  }, [height]);
  const slide = Animated.subtract(fullH, height);

  const snapTo = (to: number, then?: () => void) => {
    setExpanded(to >= fullH - 1);
    Animated.timing(height, { toValue: to, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(
      () => {
        setHiddenPad(Math.max(0, fullH - to));
        then?.();
      },
    );
  };
  const close = () => snapTo(0, onClose);
  useEffect(() => {
    snapTo(halfH);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useMemo(() => {
    let start = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        height.stopAnimation();
        start = current.current;
      },
      onPanResponderMove: (_, g) => height.setValue(Math.max(60, Math.min(fullH, start - g.dy))),
      onPanResponderTerminationRequest: () => false,
      // If the system cancels the drag anyway, settle at the nearest height.
      onPanResponderTerminate: () => snapTo(current.current > (halfH + fullH) / 2 ? fullH : halfH),
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dy) < 6) {
          // A tap: toggle between half and full height.
          snapTo(start >= fullH - 1 ? halfH : fullH);
          return;
        }
        // Snap by where the drag ended; a quick flick only counts in the direction dragged.
        const end = start - g.dy;
        const flickDown = g.dy > 0 && g.vy > 1.2;
        const flickUp = g.dy < 0 && g.vy < -1.2;
        if (end < halfH * 0.65 || (flickDown && start <= halfH + 1)) close();
        else if (flickDown) snapTo(halfH);
        else if (flickUp || end > (halfH + fullH) / 2) snapTo(fullH);
        else snapTo(halfH);
      },
    });
  }, [fullH, halfH]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close} />
      <Animated.View style={[styles.sheet, { height: fullH, width: Math.min(screenW, 560), transform: [{ translateY: slide }] }]}>
        <View {...pan.panHandlers} style={styles.grab} accessibilityRole="adjustable" accessibilityLabel="Drag to resize the menu">
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Lane {lane + 1} · Tile {col + 1}</Text>
              <Text style={styles.subtitle}>{owner}{shelter}</Text>
              <Text style={styles.hintText}>{expanded ? 'Drag the handle down to shrink' : 'Drag the handle up for more'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Pressable onPress={close} hitSlop={10}>
                <Text style={styles.doneText}>Done</Text>
              </Pressable>
              <Text style={styles.supply}>Supply {game.players.player.supply}</Text>
            </View>
          </View>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: hiddenPad + 16 }} showsVerticalScrollIndicator={false}>
        {(b || tile.units.length > 0) && (
          <View style={styles.contents}>
            {b && (
              <Text style={[styles.contentLine, { color: sideColor(b.owner) }]}>
                {BUNKERS[b.kind].name}{b.upgraded ? ' (upgraded)' : ''} — {b.hp}/{b.maxHp} HP
              </Text>
            )}
            {tile.units.map((u) => (
              <Text key={u.id} style={[styles.contentLine, { color: sideColor(u.owner) }]}>
                {UNITS[u.kind].name} — {u.hp}/{u.maxHp} HP
              </Text>
            ))}
          </View>
        )}

        {col === HOME_COL.player && tile.owner === 'enemy' && (
          <>
            <Text style={styles.section}>DEFEND BASE</Text>
            <Option
              title="Barrage"
              detail={`${BARRAGE.damage} damage to every enemy unit and building here, now. Once per lane per round.`}
              cost={BARRAGE.cost}
              icon={<BunkerIcon kind="turret" color={C.enemy} detail={C.bg} size={22} />}
              reason={validateAction(game, { type: 'barrage', lane })}
              onPress={() => onAction({ type: 'barrage', lane })}
            />
          </>
        )}

        {b && b.owner === 'player' ? (
          <>
            <Text style={styles.section}>UPGRADE</Text>
            <Option
              title={`Upgrade ${BUNKERS[b.kind].name}`}
              detail={`+${BUNKERS[b.kind].upgradeHp} HP${BUNKERS[b.kind].upgradeDamage ? `, +${BUNKERS[b.kind].upgradeDamage} damage` : ''}${BUNKERS[b.kind].upgradeIncome ? `, +${BUNKERS[b.kind].upgradeIncome} supply/round` : ''}`}
              cost={BUNKERS[b.kind].upgradeCost}
              icon={<BunkerIcon kind={b.kind} color={C.player} detail={C.bg} size={22} />}
              reason={validateAction(game, { type: 'upgradeBunker', lane, col })}
              onPress={() => onAction({ type: 'upgradeBunker', lane, col })}
            />
          </>
        ) : (
          <>
            <Text style={styles.section}>BUILD BUNKER</Text>
            {BUNKER_KINDS.map((k) => {
              const a: Action = { type: 'buildBunker', lane, col, kind: k };
              return (
                <Option key={k} title={BUNKERS[k].name} detail={bunkerStats(k)} cost={BUNKERS[k].cost}
                  icon={<BunkerIcon kind={k} color={C.player} detail={C.bg} size={22} />}
                  reason={validateAction(game, a)} onPress={() => onAction(a)} />
              );
            })}
          </>
        )}

        <Text style={styles.section}>TRAIN UNIT</Text>
        <Text style={styles.note}>Train on your home column or on one of your bunkers. No limit per tile.</Text>
        {UNIT_KINDS.map((k) => {
          const a: Action = { type: 'trainUnit', lane, col, kind: k };
          return (
            <Option key={k} title={UNITS[k].name} detail={unitDetail(k)} cost={UNITS[k].cost}
              icon={<UnitFigure kind={k} side="player" color={C.player} size={20} />}
              reason={validateAction(game, a)} onPress={() => onAction(a)} />
          );
        })}

        <Text style={styles.section}>UNIT UPGRADES</Text>
        <Text style={styles.note}>Research once. Applies to all your units of that type, including those already fielded.</Text>
        {UNIT_KINDS.map((k) => {
          const a: Action = { type: 'upgradeUnit', kind: k };
          const u = UNIT_UPGRADES[k];
          return (
            <Option key={k} title={u.name} detail={`${UNITS[k].name}s: ${u.blurb}`} cost={u.cost}
              icon={<UnitFigure kind={k} side="player" color={C.player} size={20} />}
              reason={validateAction(game, a)} onPress={() => onAction(a)} />
          );
        })}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(30,34,31,0.25)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: C.surface,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  // The handle and header together are the drag area. Text in it can't be
  // selected: on web a selection change mid-drag would cancel the gesture.
  grab: { paddingTop: 8, paddingBottom: 4, userSelect: 'none' },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 2.5, backgroundColor: C.faint, marginBottom: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 17, fontWeight: '600', color: C.ink },
  subtitle: { fontSize: 12, color: C.muted, marginTop: 2 },
  supply: { fontSize: 14, fontWeight: '600', color: C.ink, fontVariant: ['tabular-nums'] },
  contents: { marginTop: 10, gap: 2 },
  contentLine: { fontSize: 13, fontWeight: '500' },
  section: { fontSize: 10, letterSpacing: 1, color: C.muted, fontWeight: '700', marginTop: 14, marginBottom: 6 },
  note: { fontSize: 11, color: C.muted, marginTop: -2, marginBottom: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 6,
    backgroundColor: C.bg,
  },
  optionIcon: { width: 26, marginRight: 10, alignItems: 'center' },
  optionDisabled: { backgroundColor: 'transparent' },
  optionPressed: { backgroundColor: C.neutral },
  optionTitle: { fontSize: 14, fontWeight: '600', color: C.ink },
  optionDetail: { fontSize: 11, color: C.muted, marginTop: 1 },
  cost: { fontSize: 16, fontWeight: '700', color: C.ink, marginLeft: 12, fontVariant: ['tabular-nums'] },
  dim: { color: C.faint },
  scroll: { flex: 1 },
  doneText: { fontSize: 15, fontWeight: '700', color: C.accent, paddingBottom: 4 },
  hintText: { fontSize: 11, color: C.faint, marginTop: 2 },
});
