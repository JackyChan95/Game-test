import { Notices } from './Notices';
import { OfflineNote } from './OfflineNote';

/** Everything that floats above the tabs: notes, notices, scenes, results. */
export function Overlays() {
  return (
    <>
      <OfflineNote blocked={false} />
      <Notices />
    </>
  );
}
