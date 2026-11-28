import { GoalBar } from '../../src/ui/glasshouse/GoalBar';
import { Header } from '../../src/ui/glasshouse/Header';
import { PlantList } from '../../src/ui/glasshouse/Plants';
import { TendScene } from '../../src/ui/glasshouse/TendScene';
import { UpgradeList } from '../../src/ui/glasshouse/Upgrades';
import { LampRosePanel } from '../../src/ui/glasshouse/LampRosePanel';
import { WinterRestCard } from '../../src/ui/league/WinterRestCard';
import { Screen } from '../../src/ui/Screen';
import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { useGame } from '../../src/state/store';
import { setRain } from '../../src/ui/sound';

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
    <Screen>
      <Header />
      <GoalBar />
      <TendScene />
      <WinterRestCard />
      <LampRosePanel />
      <PlantList />
      <UpgradeList />
    </Screen>
  );
}
