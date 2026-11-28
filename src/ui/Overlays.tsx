import { useGame } from '../state/store';
import { Notices } from './Notices';
import { OfflineNote } from './OfflineNote';
import { Results } from './Results';
import { Reveal } from './Reveal';

/** Everything that floats above the tabs: notes, notices, scenes, results. */
export function Overlays() {
  const results = useGame((s) => s.results);
  const reveal = useGame((s) => s.reveal);
  return (
    <>
      <Results />
      <Reveal />
      <OfflineNote blocked={!!results || !!reveal} />
      <Notices />
    </>
  );
}
