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
  const almanac = useGame((s) => !!s.game.features.almanac);
  const seeds = useGame((s) => s.game.seeds);
  const entries: JournalEntry[] = [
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
  if (almanac) {
    entries.push({ href: '/journal/almanac', title: STR.journal.almanac, blurb: STR.journal.almanacBlurb, badge: STR.almanac.seeds(String(seeds)) });
  }
  entries.push({ href: '/journal/settings', title: STR.journal.settings, blurb: STR.journal.settingsBlurb });
  return entries;
}
