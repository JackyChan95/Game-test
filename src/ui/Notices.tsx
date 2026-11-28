import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../state/store';
import { useReduceMotion } from './hooks';
import { Small } from './Text';
import { C, F, S } from './theme';

const SHOW_MS = 2600;

/** Quiet one-liners ("A petal fell."), one at a time near the top. */
export function Notices() {
  const insets = useSafeAreaInsets();
  const notices = useGame((s) => s.game.notices);
  const hydrated = useGame((s) => s.hydrated);
  const reduce = useReduceMotion();
  const seen = useRef<number | null>(null);
  const [queue, setQueue] = useState<{ id: number; text: string }[]>([]);
  const [current, setCurrent] = useState<{ id: number; text: string } | null>(null);

  // On first load, skip notices that were already in the save.
  useEffect(() => {
    if (!hydrated) return;
    if (seen.current === null) {
      seen.current = notices.length ? notices[notices.length - 1].id : 0;
      return;
    }
    const fresh = notices.filter((n) => n.id > (seen.current ?? 0));
    if (fresh.length) {
      seen.current = fresh[fresh.length - 1].id;
      // Collapse bursts of identical lines ("A petal fell." ×3).
      setQueue((q) => {
        const next = [...q];
        for (const n of fresh) if (!next.some((x) => x.text === n.text)) next.push(n);
        return next.slice(-4);
      });
    }
  }, [notices, hydrated]);

  useEffect(() => {
    if (current || queue.length === 0) return;
    const [head, ...rest] = queue;
    setCurrent(head);
    setQueue(rest);
  }, [queue, current]);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => setCurrent(null), SHOW_MS);
    return () => clearTimeout(t);
  }, [current]);

  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + 72 }]}>
      {current ? (
        <Animated.View
          key={current.id}
          entering={reduce ? undefined : FadeIn.duration(300)}
          exiting={reduce ? undefined : FadeOut.duration(400)}
          style={styles.pill}
          accessibilityLiveRegion="polite"
        >
          <Small style={styles.text}>{current.text}</Small>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: S.gutter },
  pill: {
    maxWidth: S.maxWidth - 32,
    backgroundColor: C.dusk3,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: C.line,
  },
  text: { color: C.paper, fontFamily: F.serifItalic, textAlign: 'center' },
});
