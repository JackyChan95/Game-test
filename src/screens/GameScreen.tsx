import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BUNKERS, UNIT_KINDS, UNITS, isSpawnTile, type Action, type GameState, type TurnFrame } from '../../game';
import { Board, TILE_H } from '../components/Board';
import { Button } from '../components/Button';
import { CombatLog } from '../components/CombatLog';
import { DiceTray } from '../components/DiceTray';
import { BunkerIcon } from '../components/Icons';
import { UnitFigure } from '../components/Figures';
import { TileSheet } from '../components/TileSheet';
import { TopBar } from '../components/TopBar';
import { C } from '../theme';

/** How long each stage of the end-of-turn replay stays on screen (ms). */
const STAGE_MS: Record<TurnFrame['stage'], number> = { aiBuild: 800, move: 800, attack: 1200 };
const STAGE_CAPTION: Record<TurnFrame['stage'], string> = {
  aiBuild: 'AI builds',
  move: 'Units advance',
  attack: 'Combat',
};

interface Props {
  game: GameState;
  dispatch: (a: Action) => void;
  onQuit: () => void;
  onGameOver: () => void;
}

export function GameScreen({ game, dispatch, onQuit, onGameOver }: Props) {
  const { width, height } = useWindowDimensions();
  const [selected, setSelected] = useState<{ lane: number; col: number } | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);

  // Replay of the last End Turn. `pb` records how far a given replay has played,
  // so a new replay starts at frame 0 on the very first render after End Turn.
  const [pb, setPb] = useState({ replay: game.replay, idx: game.replay.length });
  const idx = pb.replay === game.replay ? pb.idx : 0;
  const playing = idx < game.replay.length;
  const frame = playing ? game.replay[idx] : null;
  const skip = () => setPb({ replay: game.replay, idx: game.replay.length });

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setPb({ replay: game.replay, idx: idx + 1 }), STAGE_MS[game.replay[idx].stage]);
    return () => clearTimeout(t);
  }, [playing, idx, game.replay]);

  // Leave the final board up briefly before showing the results.
  useEffect(() => {
    if (playing || game.phase !== 'gameOver') return;
    const t = setTimeout(onGameOver, 1400);
    return () => clearTimeout(t);
  }, [playing, game.phase, onGameOver]);

  // What the board shows: a replay frame while playing, otherwise the live state.
  const view: GameState = frame ? { ...game, round: frame.round, lanes: frame.lanes, players: frame.players } : game;
  const canBuild = !playing && game.phase === 'build';

  // Wide screens (landscape phones, tablets, desktop) get a side-by-side layout:
  // board on the left with more room per tile, controls in a side panel.
  const wide = width >= 700 && width > height;
  const tileH = wide ? Math.max(70, Math.min(170, Math.floor((height - 150) / 3) - 6)) : TILE_H;

  const board = (
    <Board
      lanes={view.lanes}
      players={view.players}
      hits={frame?.hits ?? []}
      strikes={frame?.strikes ?? []}
      hitKey={`${game.round}-${idx}`}
      isSpawn={(l, c) => canBuild && isSpawnTile(game, 'player', l, c)}
      selected={selected}
      onSelect={(lane, col) => (playing ? skip() : setSelected({ lane, col }))}
      tileH={tileH}
    />
  );
  const legend = (
    <View style={styles.legend}>
      <View style={styles.legendRow}>
        {(['wall', 'turret', 'depot'] as const).map((k) => (
          <View key={k} style={styles.legendItem}>
            <BunkerIcon kind={k} color={C.muted} detail={C.bg} size={13} />
            <Text style={styles.legendText}>{BUNKERS[k].name}</Text>
          </View>
        ))}
        {UNIT_KINDS.map((k) => (
          <View key={k} style={styles.legendItem}>
            <UnitFigure kind={k} side="player" color={C.player} size={11} />
            <Text style={styles.legendText}>{UNITS[k].name}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.legendText}>Dashed tiles: you can train units there. Ring on a unit: upgraded.</Text>
    </View>
  );
  const dice = <DiceTray game={game} rollKey={game.round} caption={frame ? STAGE_CAPTION[frame.stage] : undefined} />;
  const footer = confirmQuit ? (
    <View style={styles.footer}>
      <Text style={styles.confirmText}>Leave this game?</Text>
      <Button title="Stay" variant="quiet" onPress={() => setConfirmQuit(false)} />
      <Button title="Leave" onPress={onQuit} />
    </View>
  ) : (
    <View style={styles.footer}>
      <Pressable onPress={() => setConfirmQuit(true)} hitSlop={8} style={styles.menu}>
        <Text style={styles.menuText}>Menu</Text>
      </Pressable>
      <Button
        title={playing ? 'Resolving…' : game.phase === 'build' ? `End Turn ${game.round}` : 'Game over'}
        onPress={() => {
          setSelected(null);
          dispatch({ type: 'endTurn' });
        }}
        disabled={!canBuild}
        style={{ flex: 1 }}
      />
    </View>
  );
  const sheet = selected && canBuild && (
    <TileSheet
      game={game}
      lane={selected.lane}
      col={selected.col}
      onAction={dispatch}
      onClose={() => setSelected(null)}
    />
  );

  if (wide) {
    return (
      <View style={[styles.screen, styles.wideRow]}>
        <View style={styles.wideMain}>
          <TopBar game={view} />
          <View style={styles.wideBoard}>{board}</View>
          {legend}
        </View>
        <View style={styles.widePanel}>
          {dice}
          <CombatLog lines={game.log} />
          {footer}
        </View>
        {sheet}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <TopBar game={view} />
      {dice}
      {board}
      {legend}
      <CombatLog lines={game.log} />
      {footer}
      {sheet}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  wideRow: { flexDirection: 'row' },
  wideMain: { flex: 1 },
  wideBoard: { paddingTop: 10 },
  widePanel: { width: 320, borderLeftWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  legend: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4, gap: 4, alignItems: 'center' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 10, rowGap: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  legendText: { fontSize: 10, color: C.faint, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  menu: { paddingHorizontal: 6, paddingVertical: 14 },
  menuText: { fontSize: 14, color: C.muted, fontWeight: '600' },
  confirmText: { flex: 1, fontSize: 15, color: C.ink, fontWeight: '600' },
});
