import { StyleSheet, View } from 'react-native';
import { STR } from '../../content/strings';
import { Small } from '../Text';
import { C } from '../theme';

/** Shown after the Fair. Winter Rest itself arrives with the Almanac. */
export function WinterRestCard() {
  return (
    <View style={styles.card}>
      <Small dim>{STR.league.fairDone}</Small>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, padding: 16, borderRadius: 12, backgroundColor: C.dusk2, gap: 10 },
});
