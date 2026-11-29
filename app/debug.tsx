import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { KEEPSAKES } from '../src/content/keepsakes';
import { ALL_SCENES } from '../src/content/scenes';
import { STR } from '../src/content/strings';
import { cloneState, runBotYear } from '../src/core/bot';
import { addGlow } from '../src/core/currency';
import { checkGoal } from '../src/core/game';
import { grantKeepsake } from '../src/core/keepsakes';
import { checkChapters } from '../src/core/story';
import { currentGoal } from '../src/core/seasons';
import { SEASONS, type SeasonId } from '../src/core/types';
import { act, useGame } from '../src/state/store';
import { BackHeader } from '../src/ui/BackHeader';
import { Button } from '../src/ui/Button';
import { Screen } from '../src/ui/Screen';
import { playScene } from '../src/ui/story/playScene';
import { Heading, Small } from '../src/ui/Text';
import { Segmented } from '../src/ui/Toggle';

const HOUR = 3600_000;

/** Development-only tools: currencies, time skips, jumps, keepsakes, scenes, the sim bot. */
export default function DebugScreen() {
  const [year, setYear] = useState(useGame.getState().game.year);
  const [season, setSeason] = useState<SeasonId>(useGame.getState().game.season);
  const [botMsg, setBotMsg] = useState<string | null>(null);
  const chapter = useGame((s) => s.game.chapter);
  const lamp = useGame((s) => s.game.lampRose);
  if (!__DEV__) {
    return (
      <Screen>
        <BackHeader title={STR.debug.title} />
        <Small dim>{STR.debug.devOnly}</Small>
      </Screen>
    );
  }
  const seasonLabels = STR.seasons as Record<SeasonId, string>;

  const runYear = () => {
    setBotMsg(STR.debug.running);
    setTimeout(() => {
      const g = cloneState(useGame.getState().game);
      g.pendingScenes = [];
      const log = runBotYear(g);
      useGame.getState().replace(g);
      const fair = log.events.find((e) => e.season === 'winter');
      setBotMsg(
        STR.debug.botResult(log.enterMinute.winter?.toFixed(0) ?? '—', fair ? STR.league.ordinal(fair.place) : '—', log.seeds),
      );
    }, 30);
  };

  return (
    <Screen>
      <BackHeader title={STR.debug.title} />

      <Heading style={styles.h}>{STR.debug.currencies}</Heading>
      <View style={styles.row}>
        <Button small variant="ghost" label={STR.debug.addGlow} onPress={() => act((s) => {
          const need = Math.max(0, currentGoal(s) - s.glowThisSeason);
          addGlow(s, need + 1);
          checkGoal(s);
          checkChapters(s);
        })} />
        <Button small variant="ghost" label={STR.debug.addGlowTen} onPress={() => act((s) => addGlow(s, Math.max(100, s.glow * 9)))} />
        <Button small variant="ghost" label={STR.debug.addPetals} onPress={() => act((s) => void (s.petals += 1000))} />
        <Button small variant="ghost" label={STR.debug.addStamps} onPress={() => act((s) => void (s.stamps += 1000))} />
        <Button small variant="ghost" label={STR.debug.addSeeds} onPress={() => act((s) => {
          s.seeds += 10;
          s.seedsLifetime += 10;
        })} />
      </View>

      <Heading style={styles.h}>{STR.debug.time}</Heading>
      <View style={styles.row}>
        {[60_000, HOUR, 8 * HOUR].map((ms, i) => [STR.debug.skipLabels[i], ms] as const).map(([label, ms]) => (
          <Button
            key={label as string}
            small
            variant="ghost"
            label={STR.debug.skip(label as string)}
            onPress={() => {
              useGame.getState().away(ms as number, Date.now());
              router.back();
            }}
          />
        ))}
      </View>

      <Heading style={styles.h}>{STR.debug.jump}</Heading>
      <View style={styles.row}>
        <Button small variant="ghost" label={STR.debug.yearDown} accessibilityLabel={STR.debug.yearDownA11y} onPress={() => setYear((y) => Math.max(1, y - 1))} />
        <Small style={styles.center}>{STR.debug.jumpTo(year, seasonLabels[season])}</Small>
        <Button small variant="ghost" label={STR.debug.yearUp} accessibilityLabel={STR.debug.yearUpA11y} onPress={() => setYear((y) => Math.min(9, y + 1))} />
      </View>
      <Segmented options={SEASONS} value={season} onChange={setSeason} labels={seasonLabels} />
      <Button
        small
        label={STR.debug.jumpTo(year, seasonLabels[season])}
        onPress={() =>
          act((s) => {
            s.year = year;
            s.season = season;
            s.fairDone = false;
            s.goalReached = false;
            s.seasonPlayMs = 0;
            s.glowThisSeason = 0;
            checkGoal(s);
          })
        }
        style={styles.gapTop}
      />

      <Heading style={styles.h}>{STR.debug.chapter}</Heading>
      <View style={styles.row}>
        {Array.from({ length: 13 }, (_, n) => (
          <Button key={n} small variant={n === chapter ? 'primary' : 'ghost'} label={String(n)} accessibilityLabel={STR.debug.chapterTo(n)} onPress={() => act((s) => {
            s.chapter = n;
            if (n >= 2) s.sillOpen = Math.max(s.sillOpen, 4);
            if (n >= 4) s.sillOpen = Math.max(s.sillOpen, 5);
            if (n >= 5) s.sillOpen = 6;
            s.features = { ...s.features, league: n >= 2 || undefined, winterRest: n >= 4 || undefined, almanac: n >= 5 || undefined, lampRose: n >= 9 || undefined, almanacLamp: n >= 9 || undefined, endless: n >= 12 || undefined };
            s.endless = n >= 12;
          })} />
        ))}
      </View>

      <Heading style={styles.h}>{STR.debug.lamp}</Heading>
      <View style={styles.row}>
        {[0, 1, 2, 3].map((n) => (
          <Button key={n} small variant={n === lamp ? 'primary' : 'ghost'} label={STR.debug.lampStage(n)} onPress={() => act((s) => void (s.lampRose = n))} />
        ))}
      </View>

      <Heading style={styles.h}>{STR.debug.keepsakes}</Heading>
      <Button small label={STR.debug.grantAll} onPress={() => act((s) => KEEPSAKES.forEach((k) => grantKeepsake(s, k.id)))} style={styles.left} />
      <View style={[styles.row, styles.gapTop]}>
        {KEEPSAKES.map((k) => (
          <Button key={k.id} small variant="ghost" label={STR.debug.grantOne(k.title)} onPress={() => act((s) => void grantKeepsake(s, k.id))} />
        ))}
      </View>

      <Heading style={styles.h}>{STR.debug.scenes}</Heading>
      <View style={styles.row}>
        {ALL_SCENES.map((sc) => (
          <Button key={sc.id} small variant="ghost" label={sc.title} onPress={() => playScene({ sceneId: sc.id, kind: sc.id.startsWith('ch') ? 'chapter' : 'keepsake', chapter: sc.id.startsWith('ch') ? Number(sc.id.slice(2)) || undefined : undefined })} />
        ))}
      </View>

      <Heading style={styles.h}>{STR.debug.bot}</Heading>
      <Button label={STR.debug.runYear} onPress={runYear} style={styles.left} />
      {botMsg ? <Small style={styles.gapTop}>{botMsg}</Small> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { marginTop: 20, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  center: { minWidth: 120, textAlign: 'center' },
  left: { alignSelf: 'flex-start' },
  gapTop: { marginTop: 8 },
});
