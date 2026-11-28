import { GoalBar } from '../../src/ui/glasshouse/GoalBar';
import { Header } from '../../src/ui/glasshouse/Header';
import { PlantList } from '../../src/ui/glasshouse/Plants';
import { TendScene } from '../../src/ui/glasshouse/TendScene';
import { UpgradeList } from '../../src/ui/glasshouse/Upgrades';
import { LampRosePanel } from '../../src/ui/glasshouse/LampRosePanel';
import { WinterRestCard } from '../../src/ui/league/WinterRestCard';
import { Screen } from '../../src/ui/Screen';

export default function GlasshouseScreen() {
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
