import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { COMPANION_NAME, KEEPSAKE_BY_ID, KEEPSAKES } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import { levelUpAction } from '../../core/game';
import { canLevelUp, keepsakeStats, levelCost, maxLevel } from '../../core/keepsakes';
import { formatPct } from '../../core/num';
import { firstEmptySlot, moveOnSill, placeKeepsake, removeFromSill } from '../../core/windowsill';
import { hasScene } from '../../content/scenes';
import { act, useGame } from '../../state/store';
import { Button } from '../Button';
import { HueGlyph } from '../HueGlyph';
import { useFmt } from '../hooks';
import { Sheet } from '../Sheet';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';
import { KeepsakeCard } from './KeepsakeCard';
import { knackText } from './knackText';
import { playScene } from '../story/playScene';

export function KeepsakeDetail({ id, onClose }: { id: string | null; onClose: () => void }) {
  const f = useFmt();
  const [choosing, setChoosing] = useState(false);
  const owned = useGame((s) => (id ? s.game.keepsakes[id] ?? null : null));
  const slot = useGame((s) => (id ? s.game.sill.indexOf(id) : -1));
  const sillOpen = useGame((s) => s.game.sillOpen);
  const sill = useGame((s) => s.game.sill);
  const canLevel = useGame((s) => (id ? canLevelUp(s.game, id) : false));
  const keepsakes = useGame((s) => s.game.keepsakes);
  const cost = useGame((s) => (owned ? levelCost(s.game, owned.level) : 0));
  const almanac = useGame((s) => s.game.almanac);
  // Every hook above this line: the sheet renders nothing until a keepsake is picked.
  if (!id) return null;
  const k = KEEPSAKE_BY_ID[id];
  const st = owned ? keepsakeStats(k, owned.level, owned.stars) : keepsakeStats(k, 1, 0);
  const cap = maxLevel(k, { almanac });
  const next = owned && owned.level < cap ? keepsakeStats(k, owned.level + 1, owned.stars) : null;
  const close = () => {
    setChoosing(false);
    onClose();
  };

  const place = () => {
    const empty = act((s) => firstEmptySlot(s));
    if (empty >= 0) act((s) => placeKeepsake(s, id, empty));
    else setChoosing(true);
  };

  return (
    <Sheet visible onClose={close}>
      <View style={styles.top}>
        <KeepsakeCard k={k} owned={owned} width={150} hideStoryTitle />
        <View style={styles.side}>
          <Heading ink>{owned || k.source.kind === 'pull' ? k.title : STR.keepsake.storyHidden}</Heading>
          <Label ink>{COMPANION_NAME[k.companion]}</Label>
          <Small ink dim>
            {STR.keepsake.setLine(
              COMPANION_NAME[k.companion],
              KEEPSAKES.filter((x) => x.companion === k.companion && keepsakes[x.id]).length,
              KEEPSAKES.filter((x) => x.companion === k.companion).length,
            )}
          </Small>
          {k.pairId ? (
            <Small ink style={styles.pairLine}>
              {STR.keepsake.pairLine(KEEPSAKE_BY_ID[k.pairId].title, !!keepsakes[k.pairId])}
            </Small>
          ) : null}
          <View style={styles.hueRow}>
            <HueGlyph hue={k.hue} size={16} color={C.ink} />
            <Small ink dim>
              {STR.hues[k.hue]}
            </Small>
          </View>
          <Small ink dim>
            {STR.rarity[k.rarity]} · {STR.lean[k.lean]}
          </Small>
          {owned ? (
            <>
              <Small ink>{STR.keepsake.level(owned.level, cap)}</Small>
              <Small ink dim>
                {k.rarity === 'postmarked' ? STR.keepsake.postcardNoBloom : STR.keepsake.bloom(owned.stars)}
              </Small>
            </>
          ) : (
            <Small ink dim>
              {k.source.kind === 'story' ? STR.keepsake.storyHint : STR.keepsake.pullHint}
            </Small>
          )}
        </View>
      </View>

      {(owned || k.source.kind === 'pull') && (
        <Small ink dim style={styles.seed}>
          {k.seed}
        </Small>
      )}

      <View style={styles.stats}>
        <Body ink>
          {STR.keepsake.growth(formatPct(st.growth))}
          {next ? <Small ink dim>{`  → ${formatPct(next.growth)}`}</Small> : null}
        </Body>
        <Body ink>
          {STR.keepsake.charm(st.charm.toFixed(1).replace(/\.0$/, ''))}
          {next ? <Small ink dim>{`  → ${next.charm.toFixed(1).replace(/\.0$/, '')}`}</Small> : null}
        </Body>
        <Label ink style={styles.knackLabel}>
          {STR.keepsake.knack}
        </Label>
        <Small ink>{k.knack ? knackText(k.knack) : STR.keepsake.noKnack}</Small>
      </View>

      {owned && (
        <View style={styles.actions}>
          {next ? (
            <Button variant="ink" label={STR.keepsake.levelUp(f.int(cost))} disabled={!canLevel} onPress={() => act((s) => levelUpAction(s, id))} />
          ) : (
            <Small ink dim>{STR.keepsake.maxLevel}</Small>
          )}
          {slot >= 0 ? (
            <>
              <Button
                variant="ink"
                small
                label={STR.keepsake.moveLeft}
                accessibilityLabel={STR.keepsake.moveLeftA11y}
                disabled={slot === 0}
                onPress={() => act((s) => moveOnSill(s, slot, -1))}
              />
              <Button
                variant="ink"
                small
                label={STR.keepsake.moveRight}
                accessibilityLabel={STR.keepsake.moveRightA11y}
                disabled={slot >= sillOpen - 1}
                onPress={() => act((s) => moveOnSill(s, slot, 1))}
              />
              <Button variant="ink" label={STR.keepsake.remove} onPress={() => act((s) => removeFromSill(s, slot))} />
            </>
          ) : (
            <Button variant="ink" label={STR.keepsake.place} onPress={place} />
          )}
          {hasScene(k.sceneId) && (
            <Button
              variant="ink"
              label={owned.fresh ? STR.keepsake.unread : STR.keepsake.read}
              onPress={() => {
                close();
                playScene({ sceneId: k.sceneId, kind: 'keepsake' });
              }}
            />
          )}
        </View>
      )}

      {choosing && (
        <View style={styles.choose}>
          <Small ink>{STR.keepsake.chooseSlot}</Small>
          <View style={styles.slotRow}>
            {Array.from({ length: sillOpen }, (_, i) => {
              const other = sill[i] ? KEEPSAKE_BY_ID[sill[i]!] : null;
              return (
                <Button
                  key={i}
                  small
                  variant="ink"
                  label={`${i + 1}`}
                  accessibilityLabel={STR.windowsill.slotA11y(i + 1, other?.title ?? null)}
                  onPress={() => {
                    act((s) => placeKeepsake(s, id, i));
                    setChoosing(false);
                  }}
                />
              );
            })}
          </View>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 14 },
  side: { flex: 1, gap: 4, minWidth: 0 },
  hueRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pairLine: { color: '#9A4B3C' },
  seed: { fontFamily: F.serifItalic, fontSize: 15 },
  stats: { gap: 2 },
  knackLabel: { marginTop: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  choose: { gap: 8 },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
