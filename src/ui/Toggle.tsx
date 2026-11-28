import { Pressable, StyleSheet, View } from 'react-native';
import { Body } from './Text';
import { C, S } from './theme';

/** A labelled switch row with a 44 pt touch target. */
export function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <Body style={styles.label}>{label}</Body>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

/** A small segmented control (three or so options). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  labels: Record<T, string>;
}) {
  return (
    <View style={styles.seg} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Pressable
          key={o}
          accessibilityRole="radio"
          accessibilityState={{ selected: o === value }}
          onPress={() => onChange(o)}
          style={[styles.segItem, o === value && styles.segOn]}
        >
          <Body style={{ color: o === value ? C.ink : C.paperDim, fontSize: 15 }}>{labels[o]}</Body>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: S.touch + 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  label: { flex: 1 },
  track: { width: 46, height: 28, borderRadius: 14, backgroundColor: C.dusk3, padding: 3 },
  trackOn: { backgroundColor: C.paper },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: C.paperFaint },
  knobOn: { backgroundColor: C.ink, transform: [{ translateX: 18 }] },
  seg: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, borderColor: C.line, padding: 2, alignSelf: 'flex-start' },
  segItem: { minHeight: S.touch, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  segOn: { backgroundColor: C.paper },
});
