import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import type { BoardEntry } from '../../core/types';
import { Avatar } from '../art/Avatar';
import { HueGlyph } from '../HueGlyph';
import { useFmt } from '../hooks';
import { Body, Num, Small } from '../Text';
import { C, F } from '../theme';

/** All glasshouses ranked by their score for the event, the player slotted in. */
export function Board({ board, playerNote }: { board: BoardEntry[]; playerNote?: string }) {
  const f = useFmt();
  return (
    <View style={styles.board} accessibilityRole="list">
      {board.map((e, i) => (
        <View
          key={e.id}
          style={[styles.row, e.isPlayer && styles.player]}
          accessibilityLabel={`${STR.league.ordinal(i + 1)}: ${e.isPlayer ? STR.league.you : e.name}, ${e.pebbles} ${STR.currency.pebbles}`}
        >
          <Num dim style={styles.place}>
            {i + 1}
          </Num>
          {e.isPlayer ? (
            <View style={styles.youMark}>
              <HueGlyph hue={e.hue} size={18} />
            </View>
          ) : (
            <Avatar who={e.id} size={32} />
          )}
          <View style={styles.names}>
            <Body numberOfLines={1} style={[styles.name, e.isPlayer && styles.playerName]}>
              {e.isPlayer ? STR.league.you : e.name}
              {e.visiting ? <Small dim>{`  ${STR.league.visiting}`}</Small> : null}
              {e.coastal ? <Small dim>{`  ${STR.league.coastal}`}</Small> : null}
            </Body>
            <Small dim numberOfLines={1}>
              {e.isPlayer ? playerNote ?? e.glasshouse : e.glasshouse}
            </Small>
          </View>
          {e.isPlayer ? null : <HueGlyph hue={e.hue} size={14} />}
          <Num style={[styles.pebbles, e.isPlayer && styles.playerName]}>{f.int(e.pebbles)}</Num>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  player: { backgroundColor: C.dusk2, borderRadius: 8, borderBottomColor: 'transparent' },
  place: { width: 22, textAlign: 'right' },
  youMark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: C.dusk3 },
  names: { flex: 1, minWidth: 0 },
  name: { fontFamily: F.serifBold, fontSize: 16 },
  playerName: { color: C.glow },
  pebbles: { minWidth: 56, textAlign: 'right' },
});
