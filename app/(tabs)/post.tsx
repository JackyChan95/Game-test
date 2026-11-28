import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BALANCE } from '../../src/content/balance';
import { COMPANION_NAME, KEEPSAKE_BY_ID } from '../../src/content/keepsakes';
import { DAILY_POST } from '../../src/content/dailyPost';
import { STR } from '../../src/content/strings';
import {
  buyEnvelopes,
  canBuy,
  claimDailyPost,
  currentRates,
  dailyPostAvailable,
  featuredCompanion,
  localDay,
  openGifts,
  specialOrderOptions,
  specialOrderProgress,
  useSpecialOrder,
  type DailyPostLetter,
  type PullResult,
} from '../../src/core/post';
import { act, useGame } from '../../src/state/store';
import { Button } from '../../src/ui/Button';
import { useFmt } from '../../src/ui/hooks';
import { KeepsakeCard } from '../../src/ui/keepsakes/KeepsakeCard';
import { Screen } from '../../src/ui/Screen';
import { Sheet } from '../../src/ui/Sheet';
import { Body, Heading, Label, SceneText, Small, Title } from '../../src/ui/Text';
import { C, F } from '../../src/ui/theme';
import { playSound } from '../../src/ui/sound';

const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;

function useToday(): string {
  const [today, setToday] = useState(() => localDay(Date.now()));
  useEffect(() => {
    const t = setInterval(() => setToday(localDay(Date.now())), 60_000);
    return () => clearInterval(t);
  }, []);
  return today;
}

export default function PostScreen() {
  const f = useFmt();
  const today = useToday();
  const [letter, setLetter] = useState<DailyPostLetter | null>(null);
  const [ordering, setOrdering] = useState(false);
  const stamps = useGame((s) => s.game.stamps);
  const pity = useGame((s) => s.game.pity);
  const chapter = useGame((s) => s.game.chapter);
  const slips = useGame((s) => s.game.specialOrderSlips);
  const opened = useGame((s) => s.game.envelopesOpened);
  const gifts = useGame((s) => s.game.giftBundles * BALANCE.post.bundleSize + s.game.freeEnvelopes);
  const featured = useGame((s) => featuredCompanion(s.game));
  const daily = useGame((s) => dailyPostAvailable(s.game, today));
  const canOne = useGame((s) => canBuy(s.game, 1));
  const canTen = useGame((s) => canBuy(s.game, 10));
  const sweetheart = useGame((s) => s.game.flags.sweetheart);
  const keepsakes = useGame((s) => s.game.keepsakes);
  const rates = currentRates({ pity });
  const prog = specialOrderProgress(useGame.getState().game);
  const counter = STR.post.counter[(opened + chapter) % STR.post.counter.length];
  const pullsOpen = chapter >= 2;

  const reveal = (rs: PullResult[]) => {
    if (rs.length) useGame.getState().setReveal(rs);
  };
  const signOff = () => {
    const sh = sweetheart ? DAILY_POST.sweetheart[sweetheart as keyof typeof DAILY_POST.sweetheart] : undefined;
    const list = sh && sweetheart === 'dilly' ? sh : DAILY_POST.signOff;
    return { line: list[useGame.getState().game.dailyPostCount % list.length], ps: sh && sweetheart !== 'dilly' ? sh[useGame.getState().game.dailyPostCount % sh.length] : null };
  };
  const sign = letter ? signOff() : null;

  return (
    <Screen>
      <View style={styles.head}>
        <Title>{STR.post.title}</Title>
        <Small dim style={styles.counter}>
          {counter}
        </Small>
        <Body style={styles.stamps}>{STR.post.stamps(f.int(stamps))}</Body>
      </View>

      {daily && (
        <View style={styles.card}>
          <Body>{STR.post.daily}</Body>
          <Button
            label={STR.post.dailyOpen}
            onPress={() => {
              setLetter(act((s) => claimDailyPost(s, today)));
              playSound('kettle');
            }}
            style={styles.left}
          />
        </View>
      )}
      {!daily && chapter >= 1 && <Small dim style={styles.dailyDone}>{STR.post.dailyDone}</Small>}

      {gifts > 0 && (
        <View style={styles.card}>
          <Body>{STR.post.gifts(gifts)}</Body>
          <Button label={STR.post.openGifts} onPress={() => reveal(act(openGifts))} style={styles.left} />
        </View>
      )}

      {pullsOpen ? (
        <>
          <View style={styles.buyRow}>
            <Button variant="ghost" label={STR.post.openOne(f.int(BALANCE.post.envelopeCost))} disabled={!canOne} onPress={() => reveal(act((s) => buyEnvelopes(s, 1)))} style={styles.buy} />
            <Button label={STR.post.openTen(f.int(BALANCE.post.bundleCost))} disabled={!canTen} onPress={() => reveal(act((s) => buyEnvelopes(s, 10)))} style={styles.buy} />
          </View>
          <Small dim>{STR.post.tenNote}</Small>

          <View style={styles.info}>
            <Label>{STR.rarity.sketch} · {STR.rarity.watercolor} · {STR.rarity.gilded}</Label>
            <Body>{STR.post.rates(pct(rates.sketch), pct(rates.watercolor), pct(rates.gilded))}</Body>
            <Small dim>{STR.post.pity(pity)}</Small>
            <Small dim>{STR.post.pityRule}</Small>
            {featured && <Small style={styles.featured}>{STR.post.featured(COMPANION_NAME[featured])}</Small>}
            <Small dim>{STR.post.pairRule}</Small>
          </View>

          <View style={styles.info}>
            <Label>{STR.post.specialOrder}</Label>
            <Body>{STR.post.slips(slips)}</Body>
            <Small dim>{STR.post.slipProgress(prog.opened, prog.every)}</Small>
            <Small dim>{STR.post.slipRule}</Small>
            {slips > 0 && <Button variant="ghost" label={STR.post.placeOrder} onPress={() => setOrdering(true)} style={styles.left} />}
          </View>
        </>
      ) : (
        <Small dim style={styles.dailyDone}>
          {STR.post.notYet}
        </Small>
      )}

      <Sheet visible={!!letter} onClose={() => setLetter(null)}>
        <SceneText>{DAILY_POST.greeting}</SceneText>
        <SceneText>{letter?.news}</SceneText>
        <Small ink dim>
          {letter ? STR.post.letterStamps(f.int(letter.stamps)) : ''}
        </Small>
        <Small ink style={styles.signOff}>
          {sign?.line}
        </Small>
        {sign?.ps ? <Small ink dim>{sign.ps}</Small> : null}
        <Button variant="ink" label={STR.common.close} onPress={() => setLetter(null)} style={styles.right} />
      </Sheet>

      <Sheet visible={ordering} onClose={() => setOrdering(false)} paper={false}>
        <Heading>{STR.post.orderTitle}</Heading>
        <SpecialOrderList
          onPick={(id) => {
            const r = act((s) => useSpecialOrder(s, id));
            setOrdering(false);
            if (r) reveal([r]);
          }}
          keepsakes={keepsakes}
        />
      </Sheet>
    </Screen>
  );
}

function SpecialOrderList({ onPick }: { onPick: (id: string) => void; keepsakes: unknown }) {
  const options = specialOrderOptions(useGame.getState().game);
  if (!options.length) return <Small dim>{STR.post.orderNone}</Small>;
  return (
    <View style={styles.orderGrid}>
      {options.map((k) => (
        <View key={k.id} style={styles.orderItem}>
          <KeepsakeCard k={KEEPSAKE_BY_ID[k.id]} owned={{ level: 1, stars: 0, n: 0 }} width={110} onPress={() => onPick(k.id)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 12, gap: 6 },
  counter: { fontFamily: F.serifItalic, fontSize: 15 },
  stamps: { fontFamily: F.serifBold, fontSize: 22, color: C.glow, marginTop: 4 },
  card: { marginTop: 14, padding: 16, borderRadius: 12, backgroundColor: C.dusk2, gap: 10 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end' },
  dailyDone: { marginTop: 12 },
  buyRow: { flexDirection: 'row', gap: 10, marginTop: 18, marginBottom: 6, flexWrap: 'wrap' },
  buy: { flexGrow: 1 },
  info: { marginTop: 20, gap: 4 },
  featured: { color: C.glow },
  signOff: { textAlign: 'right', fontFamily: F.serifItalic },
  orderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  orderItem: { alignItems: 'center' },
});
