import { Screen } from '../../src/ui/Screen';
import { Body } from '../../src/ui/Text';

export default function Placeholder() {
  return (
    <Screen>
      <Body dim style={{ marginTop: 40, textAlign: 'center' }}>…</Body>
    </Screen>
  );
}
