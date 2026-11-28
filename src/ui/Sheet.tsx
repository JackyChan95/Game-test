import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useReduceMotion } from './hooks';
import { STR } from '../content/strings';
import { C, S } from './theme';

/**
 * A paper card over a dimmed scrim. Used for notes, keepsake details and
 * confirmations. Tapping the scrim closes it when onClose is given.
 */
export function Sheet({
  visible,
  onClose,
  children,
  paper = true,
  style,
  scroll = true,
}: {
  visible: boolean;
  onClose?: () => void;
  children: ReactNode;
  paper?: boolean;
  style?: StyleProp<ViewStyle>;
  scroll?: boolean;
}) {
  const reduce = useReduceMotion();
  if (!visible) return null;
  return (
    <Modal transparent animationType="none" visible onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={reduce ? undefined : FadeIn.duration(250)} style={styles.scrim}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={STR.common.closeA11y} disabled={!onClose} />
        <View style={[styles.card, paper ? styles.paper : styles.dusk, style]}>
          {scroll ? (
            <ScrollView contentContainerStyle={styles.inner} bounces={false}>
              {children}
            </ScrollView>
          ) : (
            <View style={styles.inner}>{children}</View>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: C.scrim, alignItems: 'center', justifyContent: 'center', padding: S.gutter },
  card: { width: '100%', maxWidth: S.maxWidth - 16, maxHeight: '88%', borderRadius: 14, overflow: 'hidden' },
  paper: { backgroundColor: C.paper },
  dusk: { backgroundColor: C.dusk2, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  inner: { padding: 20, gap: 12 },
});
