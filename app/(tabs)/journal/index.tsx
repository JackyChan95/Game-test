import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { STR } from '../../../src/content/strings';
import { Screen } from '../../../src/ui/Screen';
import { Body, Heading, Small, Title } from '../../../src/ui/Text';
import { C } from '../../../src/ui/theme';
import { useJournalEntries } from '../../../src/ui/journal/entries';

export default function JournalScreen() {
  const entries = useJournalEntries();
  return (
    <Screen>
      <View style={styles.head}>
        <Title>{STR.journal.title}</Title>
      </View>
      {entries.map((e) => (
        <Pressable
          key={e.href}
          accessibilityRole="button"
          onPress={() => router.push(e.href as Href)}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
        >
          <Heading>{e.title}</Heading>
          <Small dim>{e.blurb}</Small>
          {e.badge ? <Body style={styles.badge}>{e.badge}</Body> : null}
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 12, paddingBottom: 8 },
  row: { paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line, gap: 4, minHeight: 64 },
  badge: { color: C.glow, fontSize: 14 },
});
