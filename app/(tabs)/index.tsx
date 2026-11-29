import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useGame } from '../../src/state/store';
import { Garden } from '../../src/ui/garden/Garden';
import { GoalBar } from '../../src/ui/glasshouse/GoalBar';
import { Header } from '../../src/ui/glasshouse/Header';
import { LampRosePanel } from '../../src/ui/glasshouse/LampRosePanel';
import { PlantList } from '../../src/ui/glasshouse/Plants';
import { UpgradeList } from '../../src/ui/glasshouse/Upgrades';
import { WinterRestCard } from '../../src/ui/league/WinterRestCard';
import { Column, Screen } from '../../src/ui/Screen';
import { setRain } from '../../src/ui/sound';

/** Home: the garden stays pinned at the top while plants and upgrades scroll beneath it. */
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
        <Column>
          <Header />
          <GoalBar />
          <Garden />
        </Column>
      }
    >
      <WinterRestCard />
      <LampRosePanel />
      <PlantList />
      <UpgradeList />
    </Screen>
  );
}
