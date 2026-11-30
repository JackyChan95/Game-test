import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { STR } from '../../../src/content/strings';
import { startNewGame } from '../../../src/core/lifecycle';
import { exportSave, importSave } from '../../../src/core/save';
import { addVisitor, makeShareCode, parseShareCode, removeVisitor } from '../../../src/core/share';
import { createNewGame } from '../../../src/core/state';
import type { Settings } from '../../../src/core/types';
import { useCloudStatus } from '../../../src/state/cloud';
import { clearSave } from '../../../src/state/persistence';
import { saveNow } from '../../../src/state/runtime';
import { act, useGame } from '../../../src/state/store';
import { BackHeader } from '../../../src/ui/BackHeader';
import { Button } from '../../../src/ui/Button';
import { useFmt } from '../../../src/ui/hooks';
import { Screen } from '../../../src/ui/Screen';
import { Sheet } from '../../../src/ui/Sheet';
import { Body, Heading, Label, Small } from '../../../src/ui/Text';
import { Segmented, ToggleRow } from '../../../src/ui/Toggle';
import { C, F } from '../../../src/ui/theme';

const set = <K extends keyof Settings>(key: K, value: Settings[K]) => act((s) => void (s.settings[key] = value));

function copy(text: string, then: () => void) {
  Clipboard.setStringAsync(text)
    .then(then)
    .catch(() => {});
}

export default function SettingsScreen() {
  const f = useFmt();
  const settings = useGame((s) => s.game.settings);
  const visitors = useGame((s) => s.game.visitors);
  const shareCode = useGame((s) => makeShareCode(s.game));
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [exportCode, setExportCode] = useState<string | null>(null);
  const [importing, setImporting] = useState<string | null>(null);
  const [importError, setImportError] = useState(false);
  const [resetting, setResetting] = useState(false);
  const cloud = useCloudStatus();

  const addCode = () => {
    try {
      const v = parseShareCode(code);
      act((s) => addVisitor(s, v));
      setMsg(STR.settings.added(v.name));
      setCode('');
    } catch {
      setMsg(STR.settings.badCode);
    }
  };

  const doImport = () => {
    try {
      const g = importSave(importing ?? '', Date.now());
      useGame.getState().replace(g);
      saveNow({ cloud: 'now' });
      setImporting(null);
      setImportError(false);
    } catch {
      setImportError(true);
    }
  };

  const doReset = async () => {
    setResetting(false);
    await clearSave();
    const fresh = createNewGame(Date.now());
    startNewGame(fresh);
    useGame.getState().replace(fresh);
    saveNow({ cloud: 'now' });
    router.replace('/');
  };

  return (
    <Screen>
      <BackHeader title={STR.settings.title} />
      <Small dim>{STR.settings.blurb}</Small>

      <View style={styles.section}>
        <ToggleRow label={STR.settings.haptics} value={settings.haptics} onChange={(v) => set('haptics', v)} />
        <ToggleRow label={STR.settings.sound} value={settings.sound} onChange={(v) => set('sound', v)} />
        <ToggleRow label={STR.settings.sci} value={settings.sci} onChange={(v) => set('sci', v)} />
        <ToggleRow label={STR.settings.autoAdvance} value={settings.autoAdvance} onChange={(v) => set('autoAdvance', v)} />
        <View style={styles.motion}>
          <Label>{STR.settings.motion}</Label>
          <Segmented
            options={['system', 'on', 'off']}
            value={settings.reduceMotion}
            labels={STR.settings.motionOptions}
            onChange={(v) => set('reduceMotion', v)}
          />
        </View>
      </View>

      <Heading style={styles.heading}>{STR.settings.names}</Heading>
      <Small dim>{STR.settings.namesBlurb}</Small>
      <Label style={styles.fieldLabel}>{STR.settings.growerName}</Label>
      <TextInput
        style={styles.input}
        defaultValue={settings.growerName}
        maxLength={32}
        onChangeText={(t) => set('growerName', t)}
        accessibilityLabel={STR.settings.growerName}
        placeholderTextColor={C.paperFaint}
      />
      <Label style={styles.fieldLabel}>{STR.settings.glasshouseName}</Label>
      <TextInput
        style={styles.input}
        defaultValue={settings.glasshouseName}
        maxLength={40}
        onChangeText={(t) => set('glasshouseName', t)}
        accessibilityLabel={STR.settings.glasshouseName}
      />

      <Heading style={styles.heading}>{STR.settings.visitors}</Heading>
      <Small dim>{STR.settings.visitorsBlurb}</Small>
      {shareCode ? (
        <View style={styles.codeBox}>
          <Label>{STR.settings.yourCode}</Label>
          <Body selectable style={styles.code}>
            {shareCode}
          </Body>
          <Button small variant="ghost" label={STR.settings.copy} onPress={() => copy(shareCode, () => setMsg(STR.settings.copied))} style={styles.left} />
        </View>
      ) : (
        <Small dim style={styles.gap}>
          {STR.settings.shareNone}
        </Small>
      )}
      <Label style={styles.fieldLabel}>{STR.settings.addCode}</Label>
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, styles.flex]}
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={STR.settings.addCode}
        />
        <Button small label={STR.settings.add} onPress={addCode} disabled={!code.trim()} />
      </View>
      {msg ? <Small style={styles.msg}>{msg}</Small> : null}
      {visitors.map((v) => (
        <View key={v.id} style={styles.visitor}>
          <Small style={styles.flex}>{STR.settings.visitorRow(v.name, v.glasshouse, v.year, f.int(v.pebbles))}</Small>
          <Button small variant="quiet" label={STR.settings.remove} onPress={() => act((s) => removeVisitor(s, v.id))} />
        </View>
      ))}

      <Heading style={styles.heading}>{STR.settings.save}</Heading>
      <Small dim>{STR.settings.saveBlurb}</Small>
      <Small style={[styles.gap, cloud === 'on' && styles.cloudOn]}>
        {cloud === 'on' ? STR.settings.cloudOn : cloud === 'connecting' ? STR.settings.cloudChecking : STR.settings.cloudOff}
      </Small>
      <View style={styles.buttons}>
        <Button variant="ghost" label={STR.settings.exportSave} onPress={() => setExportCode(exportSave(useGame.getState().game, Date.now()))} />
        <Button variant="ghost" label={STR.settings.importSave} onPress={() => setImporting('')} />
        <Button variant="quiet" label={STR.settings.reset} onPress={() => setResetting(true)} />
      </View>
      {__DEV__ ? <Button variant="quiet" label={STR.settings.debug} onPress={() => router.push('/debug')} style={styles.left} /> : null}

      <Sheet visible={exportCode !== null} onClose={() => setExportCode(null)} paper={false}>
        <Heading>{STR.settings.exportSave}</Heading>
        <Small dim>{STR.settings.exportBlurb}</Small>
        <TextInput style={[styles.input, styles.big]} value={exportCode ?? ''} multiline editable={false} selectTextOnFocus />
        <View style={styles.buttons}>
          <Button label={STR.settings.copy} onPress={() => copy(exportCode ?? '', () => setMsg(STR.settings.copied))} />
          <Button variant="ghost" label={STR.common.close} onPress={() => setExportCode(null)} />
        </View>
      </Sheet>

      <Sheet visible={importing !== null} onClose={() => setImporting(null)} paper={false}>
        <Heading>{STR.settings.importSave}</Heading>
        <Small dim>{STR.settings.importConfirm}</Small>
        <TextInput
          style={[styles.input, styles.big]}
          value={importing ?? ''}
          onChangeText={setImporting}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={STR.settings.importSave}
        />
        {importError ? <Small style={styles.msg}>{STR.notices.importFailed}</Small> : null}
        <View style={styles.buttons}>
          <Button label={STR.settings.load} onPress={doImport} disabled={!importing?.trim()} />
          <Button variant="ghost" label={STR.common.cancel} onPress={() => setImporting(null)} />
        </View>
      </Sheet>

      <Sheet visible={resetting} onClose={() => setResetting(false)} paper={false}>
        <Heading>{STR.settings.reset}</Heading>
        <Body>{STR.settings.resetConfirm}</Body>
        <View style={styles.buttons}>
          <Button variant="ghost" label={STR.common.cancel} onPress={() => setResetting(false)} />
          <Button label={STR.settings.resetYes} onPress={doReset} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 12 },
  motion: { paddingVertical: 12, gap: 8 },
  heading: { marginTop: 26, marginBottom: 4 },
  fieldLabel: { marginTop: 12, marginBottom: 6 },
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
  big: { minHeight: 120, paddingVertical: 10, textAlignVertical: 'top' },
  codeBox: { marginTop: 10, padding: 12, borderRadius: 10, backgroundColor: C.dusk2, gap: 6 },
  code: { fontSize: 14, fontVariant: ['tabular-nums'] },
  left: { alignSelf: 'flex-start' },
  gap: { marginTop: 8 },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
  msg: { color: C.glow, marginTop: 6 },
  cloudOn: { color: C.glow },
  visitor: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
});
