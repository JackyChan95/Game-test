import { StyleSheet, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { CHARACTERS, HEARTS, type HeartId } from '../../content/characters';
import { EPILOGUE_SCENE, KEEPSAKE_BY_ID, KEEPSAKES } from '../../content/keepsakes';
import { SCENES } from '../../content/scenes';
import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import { heartSceneIds } from '../../core/hearts';
import { bondLiftNow, bondTierFor, isClose, isFriend, sillCountOf, sweetheartOf, type BondTier } from '../../core/sill';
import type { CompanionId } from '../../core/types';
import { useShallow } from 'zustand/react/shallow';
import { useGame } from '../../state/store';
import { Avatar } from '../art/Avatar';
import { PlantIcon } from '../art/PlantIcon';
import { Button } from '../Button';
import { KeepsakeCard } from '../keepsakes/KeepsakeCard';
import { Sheet } from '../Sheet';
import { playScene } from '../story/playScene';
import { Body, Heading, Label, Small } from '../Text';
import { C, F } from '../theme';
import { bondEffect, bondTierName } from './bondText';

/** One person: who they are, their plant and why, their Bond tiers, their set and pairs. */
export function CharacterSheet({ who, onClose, onKeepsake }: { who: CompanionId | null; onClose: () => void; onKeepsake?: (id: string) => void }) {
  const keepsakes = useGame((s) => s.game.keepsakes);
  const count = useGame((s) => (who ? sillCountOf(s.game, who) : 0));
  const sweet = useGame((s) => (who ? sweetheartOf(s.game) === who : false));
  const friend = useGame((s) => (who ? isFriend(s.game.flags, who) : false));
  const close = useGame((s) => (who ? isClose(s.game.flags, who) : false));
  const trouble = useGame((s) => (who && who !== 'wren' ? s.game.struggles[who]?.status ?? null : null));
  const seen = useGame((s) => s.game.scenesSeen);
  const letterIn = useGame((s) => (who ? !!s.game.flags[`epilogue:${who}`] : false));
  // What each tier would lift their plant to, against your best plant right now.
  const lifts = useGame(
    useShallow((s) => (who && who !== 'wren' ? ([1, 2, 3] as BondTier[]).map((t) => bondLiftNow(s.game, who, t, sweetheartOf(s.game) === who)) : [])),
  );
  if (!who) return null;
  const c = CHARACTERS[who];
  const heart = (HEARTS as string[]).includes(who) ? (who as HeartId) : null;
  const tier = bondTierFor(count, close);
  const set = KEEPSAKES.filter((k) => k.companion === who);
  const pressed = set.filter((k) => keepsakes[k.id]).length;
  const pairs = set.filter((k) => k.pairId && k.pairHalf === 'A');
  // Their letter (Correspondence) comes when both halves of this pair are on the sill together.
  const letterPair = pairs[0] ? ([pairs[0], KEEPSAKE_BY_ID[pairs[0].pairId!]] as const) : null;
  const plant = c.plant ? PLANT_BY_ID[c.plant] : null;
  return (
    <Sheet visible onClose={onClose}>
      <View style={styles.top}>
        <Avatar who={who} size={96} ring={sweet ? C.glow : undefined} />
        <View style={styles.names}>
          <Heading ink>{c.name}</Heading>
          <Small ink dim>
            {c.fullName}
          </Small>
          <Label ink>
            {c.role}
            {c.season ? ` · ${STR.seasons[c.season]}` : ''}
          </Label>
        </View>
      </View>
      <Small ink>{c.blurb}</Small>

      {heart ? (
        <View style={styles.block}>
          <Label ink>{STR.people.relTitle}</Label>
          <Small ink style={sweet || friend ? styles.sweet : styles.status}>
            {sweet ? STR.people.relSweetheart : friend ? STR.people.relFriend : letterIn ? STR.people.relWaiting : STR.people.relNotYet}
          </Small>
          <Small ink>{sweet ? STR.people.sweetheart : friend ? STR.people.friend : STR.people.relWhatItGives}</Small>
          {!letterIn && letterPair ? (
            <Small ink dim>
              {STR.people.relHow(
                letterPair[0].title,
                letterPair[1].title,
                (keepsakes[letterPair[0].id] ? 1 : 0) + (keepsakes[letterPair[1].id] ? 1 : 0),
              )}
            </Small>
          ) : null}
          <Small ink dim>
            {STR.people.relOne}
          </Small>
          {letterIn && EPILOGUE_SCENE[heart] ? (
            <Button
              small
              variant="ink"
              label={STR.people.relReread}
              onPress={() => {
                onClose();
                playScene({ sceneId: EPILOGUE_SCENE[heart]!, kind: 'epilogue' });
              }}
              style={styles.replay}
            />
          ) : null}
        </View>
      ) : null}

      {plant ? (
        <View style={styles.block}>
          <Label ink>{STR.people.theirPlant}</Label>
          <View style={styles.plantRow}>
            <PlantIcon p={plant} owned={40} size={40} />
            <Body ink style={styles.plantName}>
              {plant.name}
            </Body>
          </View>
          <Small ink dim style={styles.italic}>
            {c.plantWhy}
          </Small>
        </View>
      ) : null}

      {heart && plant ? (
        <View style={styles.block}>
          <Label ink>{STR.hearts.sheetTitle}</Label>
          {trouble === 'on' ? (
            <>
              <Small ink style={styles.trouble}>
                {STR.hearts.sheetOn} {STR.hearts.cardDip(plant.name)}
              </Small>
              <Small ink dim>
                {c.trouble}
              </Small>
            </>
          ) : trouble === 'mended' ? (
            <Small ink>{STR.hearts.sheetMended(c.mendedLine, plant.name, BALANCE.hearts.struggle.mended)}</Small>
          ) : (
            <Small ink dim>
              {STR.hearts.sheetLater(STR.seasons[c.season!])}
            </Small>
          )}
        </View>
      ) : null}

      {heart ? (
        <View style={styles.block}>
          <Label ink>{STR.hearts.moments}</Label>
          {heartSceneIds(heart).map((id) =>
            seen[id] ? (
              <Button
                key={id}
                small
                variant="ink"
                label={STR.hearts.replay(SCENES[id].title)}
                onPress={() => {
                  onClose();
                  playScene({ sceneId: id, kind: 'bonus' });
                }}
                style={styles.replay}
              />
            ) : (
              <Small key={id} ink dim>
                · {STR.hearts.momentLocked}
              </Small>
            ),
          )}
        </View>
      ) : null}

      {heart ? (
        <View style={styles.block}>
          <Label ink>{STR.people.tiersTitle}</Label>
          <Small ink>
            {STR.people.onSill(count)}
            {tier ? ` · ${bondTierName(tier)}` : ''}
          </Small>
          {([1, 2, 3] as BondTier[]).map((t) => (
            <Small key={t} ink dim={t !== tier} style={t === tier ? styles.current : undefined}>
              {STR.people.tierRow(
                // Once you're close, tiers come a step sooner: none, two, then four on the sill.
                close ? (t === 1 ? 0 : BALANCE.sill.bonds.tiers[t - 2]) : BALANCE.sill.bonds.tiers[t - 1],
                bondTierName(t),
                bondEffect(heart, t, sweet, lifts[t - 1] ?? 1),
              )}
            </Small>
          ))}

        </View>
      ) : null}

      <View style={styles.block}>
        <Label ink>
          {STR.people.setTitle} · {STR.people.set(pressed, set.length)}
        </Label>
        <View style={styles.grid}>
          {set.map((k) => (
            <KeepsakeCard key={k.id} k={k} owned={keepsakes[k.id]} width={62} hideStoryTitle onPress={onKeepsake ? () => onKeepsake(k.id) : undefined} />
          ))}
        </View>
        {pairs.map((a) => {
          const b = KEEPSAKE_BY_ID[a.pairId!];
          const n = (keepsakes[a.id] ? 1 : 0) + (keepsakes[b.id] ? 1 : 0);
          return (
            <Small key={a.id} ink>
              {STR.people.pairs}: {STR.people.pairRow(a.title, b.title, n === 2 ? STR.people.pairBoth : n === 1 ? STR.people.pairOne : STR.people.pairNone)}
            </Small>
          );
        })}
        {pairs.length ? (
          <Small ink dim>
            {STR.people.pairHow}
          </Small>
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  names: { flex: 1, minWidth: 0, gap: 2 },
  block: { gap: 4, marginTop: 4 },
  plantRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  plantName: { fontFamily: F.serifBold },
  italic: { fontFamily: F.serifItalic },
  current: { fontFamily: F.sansBold },
  sweet: { color: '#9A4B3C', fontFamily: F.sansBold },
  trouble: { color: '#9A4B3C', fontFamily: F.sansBold },
  status: { fontFamily: F.sansBold },
  replay: { alignSelf: 'flex-start' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
