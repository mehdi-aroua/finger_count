import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

const BUBBLES = [
  { x: 0.08, y: 0.1, r: 70, c: '#FFC83D', d: 0 },
  { x: 0.82, y: 0.06, r: 90, c: '#FF4F9A', d: 600 },
  { x: 0.9, y: 0.42, r: 54, c: '#3BA3FF', d: 1200 },
  { x: 0.02, y: 0.55, r: 80, c: '#22C993', d: 300 },
  { x: 0.7, y: 0.82, r: 110, c: '#8B5CF6', d: 900 },
  { x: 0.15, y: 0.9, r: 60, c: '#FF7A59', d: 1500 },
];

// Soft pastel gradient with slow floating blobs behind every screen.
export function Backdrop() {
  const { width, height } = useWindowDimensions();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={[colors.backgroundTop, colors.background, '#E8F4FF']} style={StyleSheet.absoluteFill} />
      {BUBBLES.map((b, i) => (
        <Blob key={i} left={b.x * width - b.r} top={b.y * height - b.r} r={b.r} color={b.c} delay={b.d} />
      ))}
    </View>
  );
}

function Blob({ left, top, r, color, delay }: { left: number; top: number; r: number; color: string; delay: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 4200, easing: Easing.inOut(Easing.sin) })), -1));
  }, [reduce, delay, t]);
  const st = useAnimatedStyle(() => ({
    transform: [{ translateY: t.value * -22 }, { translateX: t.value * 10 }, { scale: 1 + t.value * 0.08 }],
  }));
  return <Animated.View style={[{ position: 'absolute', left, top, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color, opacity: 0.16 }, st]} />;
}
