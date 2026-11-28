import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { C, F, S } from './theme';

type Variant = 'primary' | 'ghost' | 'quiet' | 'ink';

interface Props {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: Variant;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  right?: ReactNode;
  testID?: string;
  onLongPress?: () => void;
}

export function Button({
  label,
  onPress,
  disabled,
  variant = 'primary',
  small,
  style,
  accessibilityLabel,
  accessibilityHint,
  right,
  testID,
  onLongPress,
}: Props) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <View style={styles.row}>
        <Text
          numberOfLines={1}
          style={[styles.text, small && styles.textSmall, textColor[variant], disabled && styles.textDisabled]}
        >
          {label}
        </Text>
        {right}
      </View>
    </Pressable>
  );
}

const textColor = StyleSheet.create({
  primary: { color: C.ink },
  ghost: { color: C.paper },
  quiet: { color: C.paperDim },
  ink: { color: C.paper },
});

const styles = StyleSheet.create({
  base: {
    minHeight: S.touch,
    minWidth: S.touch,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  primary: { backgroundColor: C.paper },
  ghost: { borderWidth: 1, borderColor: C.lineStrong },
  quiet: {},
  ink: { backgroundColor: C.ink },
  disabled: { opacity: 0.38 },
  pressed: { opacity: 0.75 },
  text: { fontFamily: F.sansBold, fontSize: 16, fontVariant: ['tabular-nums'] },
  textSmall: { fontSize: 15 },
  textDisabled: {},
});
