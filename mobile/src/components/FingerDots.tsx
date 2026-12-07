import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { motion, numberColors } from '../theme';

// Ten dots in two "hands" of five that light up one by one — a visual
// counting aid so kids can see quantities, not just digits.
export function FingerDots({ count, max = 10 }: { count: number | null; max?: 5 | 10 }) {
  const color = numberColors[Math.min(count ?? 0, 10)].base;
  const groups = max === 10 ? [0, 5] : [0];
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {groups.map((start) => (
        <View key={start} style={styles.group}>
          {Array.from({ length: 5 }, (_, i) => (
            <Dot key={i} on={count !== null && start + i < count} color={color} delay={(start + i) * 40} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Dot({ on, color, delay }: { on: boolean; color: string; delay: number }) {
  const v = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    v.value = on ? withDelay(delay, withSpring(1, motion.springPop)) : withTiming(0, { duration: 160 });
  }, [on, delay, v]);
  const fill = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ scale: 0.4 + v.value * 0.6 }] }));
  return (
    <View style={styles.dot}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, justifyContent: 'center' },
  group: { flexDirection: 'row', gap: 6, padding: 7, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.75)' },
  dot: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#E9E1FA', overflow: 'hidden' },
  fill: { flex: 1, borderRadius: 11 },
});
