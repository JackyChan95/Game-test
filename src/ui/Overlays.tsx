import { useGame } from '../state/store';
import { Notices } from './Notices';
import { OfflineNote } from './OfflineNote';
import { Results } from './Results';
import { Reveal } from './Reveal';
import { StoryOverlay } from './story/StoryOverlay';

/**
 * Everything that floats above the tabs. Order: the harbor walk and envelope
 * reveals first, then the offline note, then any scenes waiting in the save.
 */
export function Overlays() {
  const results = useGame((s) => s.results);
  const reveal = useGame((s) => s.reveal);
  const offline = useGame((s) => s.game.offlineReport);
  return (
    <>
      <Results />
      <Reveal />
      <OfflineNote blocked={!!results || !!reveal} />
      <StoryOverlay blocked={!!results || !!reveal || !!offline} />
      <Notices />
    </>
  );
}
