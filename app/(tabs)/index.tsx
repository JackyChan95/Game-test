import { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useGame } from '../../src/state/store';
import { StruggleCard } from '../../src/ui/characters/StruggleCard';
import { YearCard } from '../../src/ui/glasshouse/YearCard';
import { Restorations } from '../../src/ui/glasshouse/Restorations';
import { Garden } from '../../src/ui/garden/Garden';
import { LampRosePanel } from '../../src/ui/glasshouse/LampRosePanel';
import { PlantList } from '../../src/ui/glasshouse/Plants';
import { CurrencyLine, TopBar } from '../../src/ui/glasshouse/TopBar';
import { UpgradeList } from '../../src/ui/glasshouse/Upgrades';
import { WinterRestCard } from '../../src/ui/league/WinterRestCard';
import { Column, Screen } from '../../src/ui/Screen';
import { setRain } from '../../src/ui/sound';
import { C } from '../../src/ui/theme';

/** Home: a short bar and the garden stay pinned at the top; everything else scrolls beneath. */
export default function GlasshouseScreen() {
  const sound = useGame((s) => s.game.settings.sound);
  // Rain on the glass while the glasshouse is on screen (only with sound on).
  useFocusEffect(
    useCallback(() => {
      setRain(sound);
      return () => setRain(false);
    }, [sound]),
  );
  return (
    <Screen
      header={
        <Column style={styles.pinned}>
          <TopBar />
          <Garden />
        </Column>
      }
    >
      <CurrencyLine />
      <YearCard />
      <StruggleCard />
      <WinterRestCard />
      <LampRosePanel />
      <Restorations />
      <PlantList />
      <UpgradeList />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pinned: { paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.lineStrong },
});
