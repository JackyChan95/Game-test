import { useGame } from '../state/store';
import { Notices } from './Notices';
import { OfflineNote } from './OfflineNote';
import { Results } from './Results';

/** Everything that floats above the tabs: notes, notices, scenes, results. */
export function Overlays() {
  const results = useGame((s) => s.results);
  return (
    <>
      <Results />
      <OfflineNote blocked={!!results} />
      <Notices />
    </>
  );
}
