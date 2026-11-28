import { Stack } from 'expo-router';
import { C } from '../../../src/ui/theme';

export default function JournalLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.dusk } }} />;
}
