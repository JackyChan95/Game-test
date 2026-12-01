import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DIFFICULTY, type Difficulty } from '../../game';
import { Button } from '../components/Button';
import { C } from '../theme';

const RULES = [
  'Three lanes, five tiles each. Your base is on the left.',
  'Each round you get 5 supply plus a d4 roll, and the AI gets the same roll. Unspent supply carries over.',
  'Tap a tile to build or train. Units train on your home column (even if the enemy is on it) or on tiles with your bunker. You hold every tile up to your furthest unit.',
  'End the turn: everything in range attacks (each piece has a damage range, like 2–4), then units advance one tile.',
  'Destroy the AI base (25 HP) to win. If both bases survive 20 rounds, whoever holds more tiles wins.',
];

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];

interface Props {
  difficulty: Difficulty;
  onDifficulty: (d: Difficulty) => void;
  onStart: () => void;
}

export function NewGameScreen({ difficulty, onDifficulty, onStart }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.titleBlock}>
        <Text style={styles.kicker}>A SHORT GAME OF LANES</Text>
        <Text style={styles.title}>Bunker Lanes</Text>
      </View>

      <View style={styles.rules}>
        {RULES.map((r, i) => (
          <View key={i} style={styles.rule}>
            <Text style={styles.ruleNum}>{i + 1}</Text>
            <Text style={styles.ruleText}>{r}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.label}>DIFFICULTY</Text>
      <View style={styles.levels} accessibilityRole="radiogroup">
        {LEVELS.map((d) => {
          const on = d === difficulty;
          return (
            <Pressable
              key={d}
              onPress={() => onDifficulty(d)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[styles.level, on && styles.levelOn]}
            >
              <Text style={[styles.levelText, on && styles.levelTextOn]}>{DIFFICULTY[d].name}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>{DIFFICULTY[difficulty].blurb}</Text>

      <Button title="Start" onPress={onStart} style={{ marginTop: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  titleBlock: { marginBottom: 28 },
  kicker: { fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '600' },
  title: { fontSize: 36, fontWeight: '700', color: C.ink, marginTop: 4, letterSpacing: -0.5 },
  rules: { gap: 10, marginBottom: 28 },
  rule: { flexDirection: 'row', gap: 10 },
  ruleNum: { width: 16, fontSize: 13, color: C.faint, fontWeight: '700' },
  ruleText: { flex: 1, fontSize: 14, lineHeight: 20, color: C.ink },
  label: { fontSize: 10, letterSpacing: 1, color: C.muted, fontWeight: '700', marginBottom: 6 },
  levels: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    padding: 3,
    backgroundColor: C.surface,
  },
  level: { flex: 1, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  levelOn: { backgroundColor: C.accent },
  levelText: { fontSize: 15, fontWeight: '600', color: C.ink },
  levelTextOn: { color: C.accentInk },
  hint: { fontSize: 12, color: C.muted, marginTop: 8 },
});
