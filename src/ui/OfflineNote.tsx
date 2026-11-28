import { useEffect } from 'react';
import { STR } from '../content/strings';
import { playSound } from './sound';
import { formatDuration } from '../core/num';
import { act, useGame } from '../state/store';
import { Button } from './Button';
import { useFmt } from './hooks';
import { SceneText, Small } from './Text';
import { Sheet } from './Sheet';
import { C, F } from './theme';

/** "Kept an eye on the place. It glowed 1.2M while you were out." */
export function OfflineNote({ blocked }: { blocked: boolean }) {
  const f = useFmt();
  const report = useGame((s) => s.game.offlineReport);
  const showing = !!report && !blocked;
  useEffect(() => {
    if (showing) playSound('kettle');
  }, [showing]);
  if (!report || blocked) return null;
  const lines = STR.offline[report.writer];
  const line = lines[Math.floor(report.awayMs / 60_000) % lines.length](f.n(report.glow));
  const capped = report.creditedMs < report.awayMs;
  return (
    <Sheet visible onClose={() => act((s) => void (s.offlineReport = null))}>
      <SceneText style={{ fontFamily: F.serifItalic }}>{line}</SceneText>
      <Small ink dim style={{ textAlign: 'right' }}>
        {STR.offline.signOff[report.writer]}
      </Small>
      <Small ink dim>
        {STR.offline.away(formatDuration(report.awayMs))}{' '}
        {STR.offline.efficiency(`${Math.round(report.efficiency * 100)}%`)}
        {capped ? ` ${STR.offline.capped(formatDuration(report.creditedMs))}` : ''}
      </Small>
      <Button
        variant="ink"
        label={STR.offline.ok}
        onPress={() => act((s) => void (s.offlineReport = null))}
        style={{ alignSelf: 'flex-end', backgroundColor: C.ink }}
      />
    </Sheet>
  );
}
