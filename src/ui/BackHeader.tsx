import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { STR } from '../content/strings';
import { Small, Title } from './Text';
import { C } from './theme';

export function BackHeader({ title }: { title: string }) {
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={STR.common.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/journal'))}
        style={styles.back}
        hitSlop={8}
      >
        <Svg width={18} height={18} viewBox="0 0 18 18">
          <Path d="M11 3 L5 9 L11 15" stroke={C.paperDim} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <Small dim>{STR.common.back}</Small>
      </Pressable>
      <Title>{title}</Title>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8, gap: 4 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, alignSelf: 'flex-start' },
});
