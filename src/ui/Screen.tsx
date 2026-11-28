import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, S } from './theme';

/** A centered, phone-width column that also looks right on desktop web. */
export function Screen({
  children,
  scroll = true,
  style,
  header,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  header?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const body = <View style={[styles.column, style]}>{children}</View>;
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {header ? <View style={styles.headerWrap}>{header}</View> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </View>
  );
}

export function Column({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.column, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.dusk },
  headerWrap: { width: '100%', maxWidth: S.maxWidth, alignSelf: 'center' },
  scroll: { paddingBottom: 32, flexGrow: 1 },
  column: {
    width: '100%',
    maxWidth: S.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: S.gutter,
  },
});
