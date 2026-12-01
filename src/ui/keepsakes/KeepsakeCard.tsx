import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BALANCE } from '../../content/balance';
import { COMPANION_NAME } from '../../content/keepsakes';
import { STR } from '../../content/strings';
import type { Keepsake, OwnedKeepsake } from '../../core/types';
import { Avatar } from '../art/Avatar';
import { CardFace } from '../art/CardFace';
import { HueGlyph } from '../HueGlyph';
import { C, F } from '../theme';

interface Props {
  k: Keepsake;
  owned?: OwnedKeepsake | null;
  width: number;
  onPress?: () => void;
  selected?: boolean;
  /** Compact: no title (sill slots). */
  compact?: boolean;
  /** Hide story titles until earned (Pressbook silhouettes). */
  hideStoryTitle?: boolean;
}

export const KeepsakeCard = memo(function KeepsakeCard({ k, owned, width, onPress, selected, compact, hideStoryTitle }: Props) {
  const height = Math.round(width * 1.4);
  const has = !!owned;
  const stars = BALANCE.keepsakes.rarity[k.rarity].stars;
  const title = !has && hideStoryTitle && k.source.kind === 'story' ? STR.keepsake.storyHidden : k.title;
  const small = width < 90;
  const label = has ? `${k.title}, ${STR.rarity[k.rarity]}, ${STR.hues[k.hue]}, ${STR.keepsake.levelShort(owned!.level)}` : title;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      style={({ pressed }) => [{ width, height }, styles.wrap, selected && styles.selected, pressed && { opacity: 0.85 }]}
    >
      {has ? (
        <CardFace k={k} width={width} height={height} />
      ) : (
        <View style={[styles.back, { width, height, borderRadius: width * 0.06 }]}>
          <HueGlyph hue={k.hue} size={small ? 14 : 22} color={C.paperFaint} />
        </View>
      )}
      <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none">
        <View style={styles.topRow}>
          <View style={styles.topLeft}>
            <HueGlyph hue={k.hue} size={small ? 11 : 14} color={has ? C.ink : C.paperFaint} />
            {k.pairId && !compact ? (
              <View style={[styles.pair, !has && styles.pairDim]}>
                <Text style={[styles.pairText, { fontSize: small ? 8 : 10 }]}>{STR.keepsake.pairBadge}</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.topLeft}>
            {has && owned!.fresh ? <View style={styles.dot} /> : null}
            <View style={!has && styles.faded}>
              <Avatar who={k.companion} size={compact ? Math.max(12, width * 0.24) : small ? 15 : 20} />
            </View>
          </View>
        </View>
        {!compact && (
          <View style={[styles.bottom, { paddingHorizontal: width * 0.07, paddingBottom: width * 0.06 }]}>
            <Text numberOfLines={2} style={[styles.title, { fontSize: small ? 11 : width > 160 ? 17 : 13, lineHeight: small ? 13 : width > 160 ? 21 : 16, color: has ? C.ink : C.paperDim }]}>
              {title}
            </Text>
            {has && (
              <Text numberOfLines={1} style={[styles.meta, { fontSize: small ? 9 : 11 }]}>
                {k.rarity === 'postmarked' ? STR.keepsake.postmarked : STR.keepsake.rarityStars(stars)}
                {'  '}
                {STR.keepsake.levelShort(owned!.level)}
                {owned!.stars > 0 ? `  ${'✿'.repeat(owned!.stars)}` : ''}
              </Text>
            )}
            {!has && !small && (
              <Text numberOfLines={1} style={[styles.meta, { color: C.paperFaint, fontSize: 11 }]}>
                {COMPANION_NAME[k.companion]}
              </Text>
            )}
          </View>
        )}
        {compact && has && (
          <View style={styles.compactBottom}>
            <Text style={styles.compactLevel}>{owned!.level}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrap: { borderRadius: 8 },
  selected: { shadowColor: C.glow, shadowOpacity: 0.8, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  back: { backgroundColor: C.dusk2, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  overlay: { justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 4 },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pair: { minWidth: 14, height: 14, borderRadius: 7, paddingHorizontal: 2, backgroundColor: '#9A4B3C', alignItems: 'center', justifyContent: 'center' },
  pairDim: { backgroundColor: C.inkFaint },
  pairText: { color: '#FFF6EC', fontFamily: F.sansBold, lineHeight: 12 },
  faded: { opacity: 0.55 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#B4553F' },
  bottom: { gap: 2 },
  title: { fontFamily: F.serifBold },
  meta: { fontFamily: F.sansMedium, color: C.inkSoft, fontVariant: ['tabular-nums'] },
  compactBottom: { alignItems: 'center', paddingBottom: 4 },
  compactLevel: { fontFamily: F.sansBold, fontSize: 12, color: C.ink, fontVariant: ['tabular-nums'] },
});
