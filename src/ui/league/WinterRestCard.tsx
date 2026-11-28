import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { winterRestAction } from '../../core/game';
import { pushNotice } from '../../core/notices';
import { canWinterRest, seedsForRest } from '../../core/winter';
import { act, useGame } from '../../state/store';
import { Button } from '../Button';
import { Body, Heading, Small } from '../Text';
import { C, F } from '../theme';

/** After the Fair: stay in Winter as long as you like, then put the glasshouse to bed. */
export function WinterRestCard() {
  const [confirming, setConfirming] = useState(false);
  const can = useGame((s) => canWinterRest(s.game));
  const unlocked = useGame((s) => !!s.game.features.winterRest);
  const seeds = useGame((s) => seedsForRest(s.game));
  const year = useGame((s) => s.game.year);
  if (!can) return null;
  return (
    <View style={styles.card}>
      <Heading>{STR.winterRest.title}</Heading>
      <Small dim>{STR.league.fairDone}</Small>
      {unlocked ? (
        <>
          <Small dim>{STR.winterRest.blurb}</Small>
          <Body style={styles.seeds}>{STR.winterRest.seeds(seeds)}</Body>
          <Small dim>{STR.winterRest.seedRule}</Small>
          <Small dim style={styles.italic}>
            {STR.winterRest.waiting}
          </Small>
          <Small dim>{STR.winterRest.keeps}</Small>
          {confirming ? (
            <View style={styles.confirm}>
              <Small>{STR.winterRest.confirm(year + 1)}</Small>
              <View style={styles.row}>
                <Button variant="ghost" label={STR.winterRest.no} onPress={() => setConfirming(false)} />
                <Button
                  label={STR.winterRest.yes}
                  onPress={() => {
                    setConfirming(false);
                    act((s) => {
                      const got = winterRestAction(s);
                      pushNotice(s, STR.winterRest.done(got, s.year));
                    });
                  }}
                />
              </View>
            </View>
          ) : (
            <Button label={STR.winterRest.button} onPress={() => setConfirming(true)} style={styles.left} />
          )}
        </>
      ) : (
        <Small dim>{STR.winterRest.locked}</Small>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, padding: 16, borderRadius: 12, backgroundColor: C.dusk2, gap: 8 },
  seeds: { fontFamily: F.serifBold, color: C.glow, fontSize: 18 },
  italic: { fontFamily: F.serifItalic },
  confirm: { gap: 10 },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  left: { alignSelf: 'flex-start', marginTop: 4 },
});
