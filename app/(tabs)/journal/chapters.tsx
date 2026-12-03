import { StyleSheet, View } from 'react-native';
import { CHAPTERS } from '../../../src/content/chapters';
import { COMPANION_NAME, EPILOGUE_SCENE } from '../../../src/content/keepsakes';
import { SCENES } from '../../../src/content/scenes';
import { STR } from '../../../src/content/strings';
import type { CompanionId } from '../../../src/core/types';
import { useGame } from '../../../src/state/store';
import { BackHeader } from '../../../src/ui/BackHeader';
import { Button } from '../../../src/ui/Button';
import { HueGlyph } from '../../../src/ui/HueGlyph';
import { Screen } from '../../../src/ui/Screen';
import { playScene } from '../../../src/ui/story/playScene';
import { Body, Heading, Label, Small } from '../../../src/ui/Text';
import { C, F } from '../../../src/ui/theme';

/** Every chapter played so far, replayable; the next one's hint; bonus scenes and epilogues. */
export default function ChaptersScreen() {
  const chapter = useGame((s) => s.game.chapter);
  const flags = useGame((s) => s.game.flags);
  const epilogues = (Object.keys(EPILOGUE_SCENE) as CompanionId[]).filter((c) => flags[`epilogue:${c}`]);
  return (
    <Screen>
      <BackHeader title={STR.chapters.title} />
      <Small dim>{STR.chapters.blurb}</Small>
      {CHAPTERS.map((ch) => {
        const seen = ch.id <= chapter;
        const next = ch.id === chapter + 1;
        const sc = SCENES[ch.sceneId];
        return (
          <View key={ch.id} style={[styles.row, !seen && styles.locked]}>
            <View style={styles.text}>
              <Label>
                {STR.chapters.locked(ch.id)} · {STR.chapters.year(ch.year)}
              </Label>
              {seen ? (
                <View style={styles.titleRow}>
                  {sc ? <HueGlyph hue={sc.hue} size={16} /> : null}
                  <Body style={styles.title}>{ch.title}</Body>
                </View>
              ) : (
                <Small dim>{next ? ch.hint : '…'}</Small>
              )}
            </View>
            {seen && sc ? (
              <Button small variant="ghost" label={STR.chapters.replay} onPress={() => playScene({ sceneId: ch.sceneId, kind: 'chapter', chapter: ch.id })} />
            ) : null}
          </View>
        );
      })}
      {(flags.upset || epilogues.length > 0) && <Heading style={styles.section}>{STR.chapters.bonus}</Heading>}
      {flags.upset && SCENES.upset ? (
        <View style={styles.row}>
          <Body style={[styles.title, styles.text]}>{SCENES.upset.title}</Body>
          <Button small variant="ghost" label={STR.chapters.replay} onPress={() => playScene({ sceneId: 'upset', kind: 'bonus' })} />
        </View>
      ) : null}
      {epilogues.length > 0 ? <Small dim>{STR.chapters.epiloguesNote}</Small> : null}
      {epilogues.map((c) => {
        const id = EPILOGUE_SCENE[c]!;
        if (!SCENES[id]) return null;
        return (
          <View key={c} style={styles.row}>
            <Body style={[styles.title, styles.text]}>{`${STR.chapters.epilogues}: ${COMPANION_NAME[c]}`}</Body>
            <Button small variant="ghost" label={STR.chapters.replay} onPress={() => playScene({ sceneId: id, kind: 'epilogue' })} />
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line, minHeight: 60 },
  locked: { opacity: 0.6 },
  text: { flex: 1, gap: 4, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontFamily: F.serifBold },
  section: { marginTop: 24 },
});
