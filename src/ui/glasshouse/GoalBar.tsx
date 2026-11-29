import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { currentGoal, eventFor } from '../../core/seasons';
import { useGame } from '../../state/store';
import { useFmt } from '../hooks';
import { ProgressBar } from '../ProgressBar';
import { Small } from '../Text';
import { C } from '../theme';

export function GoalBar() {
  const f = useFmt();
  const season = useGame((s) => s.game.season);
  const goal = useGame((s) => currentGoal(s.game));
  const earned = useGame((s) => Math.floor(s.game.glowThisSeason));
  const reached = useGame((s) => s.game.goalReached);
  const fairDone = useGame((s) => s.game.season === 'winter' && s.game.fairDone);
  const ev = eventFor(season);
  return (
    <View style={styles.wrap}>
      {fairDone ? (
        <Small dim>{STR.glasshouse.fairDone}</Small>
      ) : reached ? (
        <Small style={{ color: C.glow }}>{STR.glasshouse.goalDone(ev.name)}</Small>
      ) : (
        <>
          <View style={styles.row}>
            <Small dim>{STR.glasshouse.goalLabel(STR.seasons[season])}</Small>
            <Small dim style={styles.num}>
              {STR.glasshouse.goalProgress(f.n(earned), f.n(goal))}
            </Small>
          </View>
          <ProgressBar value={earned / goal} color={C.hue[ev.hue]} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, paddingVertical: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  num: { fontVariant: ['tabular-nums'] },
});
