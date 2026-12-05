import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CHARACTERS, HEARTS, type HeartId } from '../../../src/content/characters';
import { PLANT_BY_ID } from '../../../src/content/plants';
import { RESTORATIONS } from '../../../src/content/restorations';
import { STR } from '../../../src/content/strings';
import { activeStruggle } from '../../../src/core/hearts';
import { restorationsOpen, stageStatus } from '../../../src/core/restorations';
import { bondTierFor, isClose, isFriend, sillCountOf, sweetheartOf } from '../../../src/core/sill';
import type { CompanionId } from '../../../src/core/types';
import { useGame } from '../../../src/state/store';
import { Avatar } from '../../../src/ui/art/Avatar';
import { BackHeader } from '../../../src/ui/BackHeader';
import { CharacterSheet } from '../../../src/ui/characters/CharacterSheet';
import { bondTierName } from '../../../src/ui/characters/bondText';
import { KeepsakeDetail } from '../../../src/ui/keepsakes/KeepsakeDetail';
import { ProjectRow, RestorationSheet, TownTotals } from '../../../src/ui/people/Projects';
import { Screen } from '../../../src/ui/Screen';
import { Body, Label, Small } from '../../../src/ui/Text';
import { C, F } from '../../../src/ui/theme';

const P = STR.people;
const R = STR.restorations;

const SEASON_TINT: Record<string, string> = {
  spring: 'rgba(230,169,190,0.10)',
  summer: 'rgba(233,180,85,0.10)',
  autumn: 'rgba(185,100,58,0.12)',
  winter: 'rgba(91,107,168,0.16)',
};

/** Whose project is whose: one each, and Wren's Lantern Walk. */
const PROJECT_OF: Partial<Record<CompanionId, string>> = Object.fromEntries(RESTORATIONS.map((r) => [r.who, r.id]));

/** One person: how things stand between you, their Bond, and their town project. */
function PersonCard({ who, onPerson, onProject }: { who: HeartId; onPerson: (w: CompanionId) => void; onProject: (id: string) => void }) {
  const c = CHARACTERS[who];
  const key = useGame((s) => {
    const g = s.game;
    const n = sillCountOf(g, who);
    const tier = bondTierFor(n, isClose(g.flags, who));
    const rel = sweetheartOf(g) === who ? 'sweet' : isFriend(g.flags, who) ? 'friend' : g.flags[`epilogue:${who}`] ? 'waiting' : 'none';
    return `${n}|${tier}|${rel}|${activeStruggle(g) === who}`;
  });
  const open = useGame((s) => restorationsOpen(s.game));
  const [n, tier, rel, troubled] = key.split('|');
  const count = Number(n);
  const t = Number(tier) as 0 | 1 | 2 | 3;
  const relText = rel === 'sweet' ? P.relSweetheart : rel === 'friend' ? P.relFriend : rel === 'waiting' ? P.relWaiting : P.relNotYet;
  const project = PROJECT_OF[who];
  return (
    <View style={[styles.card, { backgroundColor: SEASON_TINT[c.season!] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${P.open(c.name)}. ${relText}`}
        onPress={() => onPerson(who)}
        style={({ pressed }) => [styles.top, pressed && styles.pressed]}
      >
        <Avatar who={who} size={52} ring={rel === 'sweet' ? C.glow : undefined} />
        <View style={styles.text}>
          <Body style={styles.name}>
            {c.name}
            {rel === 'sweet' ? ' ♥' : rel === 'friend' ? ' ✦' : ''}
          </Body>
          <Small dim numberOfLines={1}>
            {STR.seasons[c.season!]} · {PLANT_BY_ID[c.plant!].name}
          </Small>
          <Small style={rel === 'sweet' || rel === 'friend' ? styles.close : rel === 'waiting' ? styles.waiting : styles.dimLine}>{relText}</Small>
          <Small dim>{t ? P.bondNow(bondTierName(t), count) : P.noBondShort(count)}</Small>
          {troubled === 'true' ? <Small style={styles.troubled}>{STR.hearts.cardTitle(c.name)}</Small> : null}
        </View>
        <Small dim style={styles.chev}>
          ›
        </Small>
      </Pressable>
      {open && project ? <ProjectRow id={project} onOpen={onProject} /> : null}
    </View>
  );
}

/** Wren is away at sea, but the Lantern Walk is hers. */
function WrenCard({ onPerson, onProject }: { onPerson: (w: CompanionId) => void; onProject: (id: string) => void }) {
  const open = useGame((s) => restorationsOpen(s.game));
  const c = CHARACTERS.wren;
  const project = PROJECT_OF.wren;
  return (
    <View style={[styles.card, styles.wren]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={P.open(c.name)}
        onPress={() => onPerson('wren')}
        style={({ pressed }) => [styles.top, pressed && styles.pressed]}
      >
        <Avatar who="wren" size={52} />
        <View style={styles.text}>
          <Body style={styles.name}>{c.name}</Body>
          <Small dim numberOfLines={1}>
            {P.wrenRole}
          </Small>
          <Small dim>{P.wrenNote}</Small>
        </View>
        <Small dim style={styles.chev}>
          ›
        </Small>
      </Pressable>
      {open && project ? <ProjectRow id={project} onOpen={onProject} /> : null}
    </View>
  );
}

export default function PeopleScreen() {
  const [person, setPerson] = useState<CompanionId | null>(null);
  const [project, setProject] = useState<string | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const open = useGame((s) => restorationsOpen(s.game));
  const ready = useGame((s) => (restorationsOpen(s.game) ? RESTORATIONS.filter((r) => stageStatus(s.game, r.id).ready).length : 0));
  return (
    <Screen>
      <BackHeader title={P.title} />
      <Small dim>{P.pageBlurb}</Small>
      {open ? (
        <View style={styles.town}>
          <Label>{R.title}</Label>
          <Small dim>{R.blurb}</Small>
          {ready > 0 ? <Small style={styles.readyLine}>{R.readyCount(ready)}</Small> : null}
        </View>
      ) : (
        <Small dim style={styles.teaser}>
          {R.teaser}
        </Small>
      )}
      <View style={styles.list}>
        {HEARTS.map((h) => (
          <PersonCard key={h} who={h} onPerson={setPerson} onProject={setProject} />
        ))}
        <WrenCard onPerson={setPerson} onProject={setProject} />
      </View>
      {open ? <TownTotals /> : null}
      <Small dim style={styles.legend}>
        {P.legend}
      </Small>
      <CharacterSheet
        who={person}
        onClose={() => setPerson(null)}
        onKeepsake={(id) => {
          setPerson(null);
          if (useGame.getState().game.keepsakes[id]) setDetail(id);
        }}
      />
      <RestorationSheet id={project} onClose={() => setProject(null)} />
      <KeepsakeDetail id={detail} onClose={() => setDetail(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  town: { marginTop: 14, gap: 4 },
  teaser: { marginTop: 10, fontFamily: F.serifItalic },
  readyLine: { color: C.glow, fontFamily: F.sansBold },
  list: { marginTop: 14, gap: 10 },
  card: { borderRadius: 14, padding: 10, gap: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  wren: { backgroundColor: 'rgba(243,237,226,0.04)' },
  top: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  pressed: { opacity: 0.8 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: F.serifBold },
  close: { color: C.glow, fontFamily: F.sansBold },
  waiting: { color: C.paper, fontFamily: F.sansBold },
  dimLine: { color: C.paperDim },
  troubled: { color: C.hue.dawn, fontFamily: F.sansBold },
  chev: { fontSize: 22, lineHeight: 26, paddingHorizontal: 2 },
  legend: { marginTop: 16 },
});
