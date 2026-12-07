import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import { useT } from '../lib/settings';
import { clayShadow, colors, fonts, motion, numberColors, numberEmoji } from '../theme';

// Big bouncy number badge. `value === null` shows a gently breathing "?".
export function NumberBubble({ value, size = 150 }: { value: number | null; size?: number }) {
  const reduce = useReducedMotion();
  const t = useT();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (value === null && !reduce) {
      pulse.value = withRepeat(withSequence(withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) })), -1);
    } else {
      pulse.value = reduce ? 1 : withSequence(withTiming(1.18, { duration: 110 }), withSpring(1, motion.springPop));
    }
  }, [value, reduce, pulse]);

  const st = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const c = value === null ? { base: colors.white, dark: '#D9CCF5' } : numberColors[Math.min(value, 10)];
  const textColor = value === null ? colors.primary : colors.white;

  return (
    <Animated.View
      style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }, clayShadow(c.dark), st]}
      accessibilityLiveRegion="polite"
      accessibilityLabel={value === null ? t.showYourFingers : t.numberWords[value] ?? String(value)}
    >
      <View style={[styles.base, { borderRadius: size / 2, backgroundColor: c.dark }]} />
      <View style={[styles.face, { borderRadius: size / 2, backgroundColor: c.base }]}>
        <View style={[styles.shine, { borderRadius: size }]} />
        <Animated.Text
          key={value ?? 'none'}
          entering={reduce ? undefined : ZoomIn.springify().damping(10).stiffness(220)}
          exiting={reduce ? undefined : ZoomOut.duration(motion.exitMs * 0.6)}
          style={[styles.digit, { fontSize: size * 0.58, lineHeight: size * 0.72, color: textColor }]}
        >
          {value === null ? '?' : value}
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  base: { ...StyleSheet.absoluteFill, top: 8 },
  face: {
    ...StyleSheet.absoluteFill,
    bottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
  },
  shine: { position: 'absolute', top: '8%', left: '18%', width: '40%', height: '22%', backgroundColor: 'rgba(255,255,255,0.35)', transform: [{ rotate: '-20deg' }] },
  digit: { fontFamily: fonts.display, includeFontPadding: false, textAlign: 'center' },
});

export function NumberWord({ value }: { value: number | null }) {
  const t = useT();
  const text =
    value === null ? `🖐️ ${t.showYourFingers}` : `${numberEmoji[value] ?? '✨'} ${t.numberWords[value] ?? value} ${numberEmoji[value] ?? '✨'}`;
  return (
    <Animated.View key={value ?? 'none'} entering={ZoomIn.springify().damping(12)}>
      <Text style={wordStyles.word}>{text}</Text>
    </Animated.View>
  );
}

const wordStyles = StyleSheet.create({
  word: { fontFamily: fonts.display, fontSize: 30, color: colors.ink, textAlign: 'center' },
});
