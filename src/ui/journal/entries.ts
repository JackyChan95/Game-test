import { KEEPSAKES } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import { useGame } from '../../state/store';

export interface JournalEntry {
  href: string;
  title: string;
  blurb: string;
  badge?: string;
}

/** The Journal's pages, appearing as the story opens them. */
export function useJournalEntries(): JournalEntry[] {
  const owned = useGame((s) => Object.keys(s.game.keepsakes).length);
  const chapter = useGame((s) => s.game.chapter);
  return [
    {
      href: '/journal/chapters',
      title: STR.journal.chapters,
      blurb: STR.journal.chaptersBlurb,
      badge: STR.chapters.locked(chapter),
    },
    {
      href: '/journal/pressbook',
      title: STR.journal.pressbook,
      blurb: STR.journal.pressbookBlurb,
      badge: STR.pressbook.count(owned, KEEPSAKES.length),
    },
  ];
}
