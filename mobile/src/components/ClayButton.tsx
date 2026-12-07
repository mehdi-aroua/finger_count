import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { playSound } from '../lib/voice';
import { colors, fonts, motion, radius } from '../theme';

type Size = 'sm' | 'md' | 'lg';

type Props = {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  color: string;
  dark: string;
  onPress: () => void;
  size?: Size;
  subtitle?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
  textColor?: string;
};

const DEPTH = { sm: 5, md: 7, lg: 9 } as const;
const HEIGHT = { sm: 56, md: 68, lg: 96 } as const;
const FONT = { sm: 20, md: 24, lg: 30 } as const;

// Chunky "clay" button: a dark base layer with a colored face that sinks on press.
export function ClayButton({ label, icon, color, dark, onPress, size = 'lg', subtitle, accessibilityLabel, style, textColor = colors.white }: Props) {
  const pressed = useSharedValue(0);
  const depth = DEPTH[size];
  const iconOnly = !label;

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * (depth - 1) }, { scale: 1 - pressed.value * (1 - motion.pressScale) * 0.5 }],
  }));
  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * (1 - motion.pressScale) * 0.5 }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={8}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 90 });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, motion.springPop);
      }}
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      style={style}
    >
      <Animated.View style={[{ paddingBottom: depth }, wrapStyle]}>
        <View
          style={[
            styles.base,
            { backgroundColor: dark, top: depth, borderRadius: iconOnly ? radius.pill : radius.lg },
          ]}
        />
        <Animated.View
          style={[
            styles.face,
            {
              backgroundColor: color,
              minHeight: HEIGHT[size],
              borderRadius: iconOnly ? radius.pill : radius.lg,
              paddingHorizontal: iconOnly ? 0 : size === 'lg' ? 28 : 22,
              width: iconOnly ? HEIGHT[size] : undefined,
            },
            faceStyle,
          ]}
        >
          <View style={styles.shine} pointerEvents="none" />
          {icon && <Ionicons name={icon} size={FONT[size] + 6} color={textColor} />}
          {label && (
            <View style={styles.texts}>
              <Text style={[styles.label, { fontSize: FONT[size], color: textColor }]}>{label}</Text>
              {subtitle && <Text style={[styles.subtitle, { color: textColor }]}>{subtitle}</Text>}
            </View>
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.55)',
    overflow: 'hidden',
  },
  shine: {
    position: 'absolute',
    top: 6,
    left: 14,
    right: 14,
    height: '30%',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  texts: { alignItems: 'flex-start', flexShrink: 1 },
  label: { fontFamily: fonts.display, includeFontPadding: false, lineHeight: undefined },
  subtitle: { fontFamily: fonts.body, fontSize: 15, opacity: 0.95, marginTop: -2 },
});
