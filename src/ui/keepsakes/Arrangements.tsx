import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { CHARACTERS } from '../../content/characters';
import { STR } from '../../content/strings';
import { eventFor } from '../../core/seasons';
import { evaluateSill } from '../../core/sill';
import { suggestedSill, type Suggestion } from '../../core/suggest';
import { deleteArrangement, loadArrangement, renameArrangement, saveArrangement, setSill } from '../../core/windowsill';
import { act, useGame } from '../../state/store';
import { bondTierName } from '../characters/bondText';
import { Button } from '../Button';
import { Sheet } from '../Sheet';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';

/**
 * Saved sill arrangements, named by you (up to maxArrangements), plus two
 * suggestions worked out from your collection: the most Growth, or the most
 * Pebbles at this season's event.
 */
export function Arrangements() {
  const arrangements = useGame((s) => s.game.arrangements);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const flags = useGame((s) => s.game.flags);
  const sillOpen = useGame((s) => s.game.sillOpen);
  const season = useGame((s) => s.game.season);
  const event = eventFor(season);
  const [naming, setNaming] = useState<{ index: number; rename: boolean } | null>(null);
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const max = BALANCE.sill.maxArrangements;

  // A line under each saved arrangement: how many keepsakes, and its Bonds.
  const summaries = useMemo(() => {
    const g = useGame.getState().game;
    return arrangements.map((a) => {
      const ev = evaluateSill({ ...g, sill: a.sill });
      // Only Bonds this arrangement makes (a friend's always-on Bond is in every one).
      const bonds = ev.synergies.flatMap((x) =>
        x.kind === 'bond' && x.count > 0 ? [STR.windowsill.arrBond(CHARACTERS[x.companion].name, bondTierName(x.tier))] : [],
      );
      const count = a.sill.filter((id) => id && keepsakes[id]).length;
      return [STR.windowsill.arrCount(count), ...bonds].join(' · ');
    });
  }, [arrangements, keepsakes, flags, sillOpen]);

  const suggest = (kind: Suggestion) => act((s) => setSill(s, suggestedSill(s, kind)));
  const openNew = () => {
    setName(STR.windowsill.defaultName(arrangements.length + 1));
    setNaming({ index: arrangements.length, rename: false });
  };
  const finishNaming = () => {
    if (!naming) return;
    const { index, rename } = naming;
    act((s) => (rename ? renameArrangement(s, index, name) : saveArrangement(s, index, name)));
    setNaming(null);
  };
  const closeEditing = () => {
    setEditing(null);
    setConfirmDelete(false);
  };
  const a = editing !== null ? arrangements[editing] : null;

  return (
    <View style={styles.wrap}>
      <Label>{STR.windowsill.arrangements}</Label>
      <Small dim>{STR.windowsill.suggestBlurb}</Small>
      <View style={styles.row}>
        <Button small variant="ghost" label={STR.windowsill.suggestGrowth} onPress={() => suggest('growth')} />
        <Button small variant="ghost" label={STR.windowsill.suggestEvent(event.name)} onPress={() => suggest('event')} />
      </View>

      {arrangements.map((arr, i) => (
        <View key={i} style={styles.item}>
          <Pressable
            style={({ pressed }) => [styles.itemMain, pressed && styles.pressed]}
            onPress={() => act((s) => loadArrangement(s, i))}
            accessibilityRole="button"
            accessibilityLabel={STR.windowsill.loadA11y(arr.name)}
          >
            <Body style={styles.itemName} numberOfLines={1}>
              {arr.name}
            </Body>
            <Small dim numberOfLines={1}>
              {summaries[i]}
            </Small>
          </Pressable>
          <Button small variant="quiet" label="⋯" accessibilityLabel={STR.windowsill.optionsA11y(arr.name)} onPress={() => setEditing(i)} />
        </View>
      ))}
      {arrangements.length < max ? (
        <Button small variant="quiet" label={STR.windowsill.saveNew} onPress={openNew} style={styles.left} />
      ) : (
        <Small dim>{STR.windowsill.arrFull(max)}</Small>
      )}

      {/* Name a new arrangement, or rename one. */}
      <Sheet visible={naming !== null} onClose={() => setNaming(null)} paper={false}>
        <Heading>{naming?.rename ? STR.windowsill.renameTitle : STR.windowsill.saveTitle}</Heading>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          maxLength={BALANCE.sill.arrangementNameMax}
          autoFocus
          selectTextOnFocus
          onSubmitEditing={finishNaming}
          accessibilityLabel={STR.windowsill.nameLabel}
          placeholder={STR.windowsill.namePlaceholder}
          placeholderTextColor={C.paperFaint}
        />
        <View style={styles.row}>
          <Button variant="ghost" label={STR.windowsill.cancel} onPress={() => setNaming(null)} />
          <Button label={naming?.rename ? STR.windowsill.renameDo : STR.windowsill.saveDo} onPress={finishNaming} />
        </View>
      </Sheet>

      {/* One arrangement's options. */}
      <Sheet visible={a !== null} onClose={closeEditing} paper={false}>
        <Heading>{a?.name ?? ''}</Heading>
        <View style={styles.options}>
          <Button
            variant="ghost"
            label={STR.windowsill.optLoad}
            onPress={() => {
              act((s) => loadArrangement(s, editing!));
              closeEditing();
            }}
          />
          <Button
            variant="ghost"
            label={STR.windowsill.optRename}
            onPress={() => {
              setName(a!.name);
              setNaming({ index: editing!, rename: true });
              closeEditing();
            }}
          />
          <Button
            variant="ghost"
            label={STR.windowsill.optOverwrite}
            onPress={() => {
              act((s) => saveArrangement(s, editing!, a!.name));
              closeEditing();
            }}
          />
          {confirmDelete ? (
            <View style={styles.row}>
              <Button variant="ghost" label={STR.windowsill.cancel} onPress={() => setConfirmDelete(false)} />
              <Button
                label={STR.windowsill.optDeleteSure}
                onPress={() => {
                  act((s) => deleteArrangement(s, editing!));
                  closeEditing();
                }}
              />
            </View>
          ) : (
            <Button variant="quiet" label={STR.windowsill.optDelete} onPress={() => setConfirmDelete(true)} />
          )}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 16, gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
    paddingVertical: 4,
  },
  itemMain: { flex: 1, minWidth: 0, minHeight: 44, justifyContent: 'center' },
  itemName: { fontFamily: F.serifBold },
  pressed: { opacity: 0.7 },
  left: { alignSelf: 'flex-start' },
  options: { gap: 8 },
  input: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.lineStrong,
    paddingHorizontal: 12,
    color: C.paper,
    fontFamily: F.sans,
    fontSize: 16,
  },
});
