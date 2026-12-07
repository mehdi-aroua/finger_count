import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useProgress } from '../lib/progress';
import { useT } from '../lib/settings';
import { clayShadow, colors, fonts, motion, radius } from '../theme';
import { ClayButton } from './ClayButton';

export function TopBar({ title, right }: { title?: string; right?: React.ReactNode }) {
  const t = useT();
  return (
    <View style={styles.bar}>
      <ClayButton icon="arrow-back" color={colors.white} dark="#D9CCF5" textColor={colors.primary} size="sm" onPress={() => router.back()} accessibilityLabel={t.back} />
      {title ? <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>{title}</Text> : <View style={{ flex: 1 }} />}
      {right ?? <StarBadge />}
    </View>
  );
}

export function StarBadge() {
  const { progress } = useProgress();
  const t = useT();
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = withSequence(withTiming(1.25, { duration: 120 }), withSpring(1, motion.springPop));
  }, [progress.stars, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[styles.badge, clayShadow('#E8A20C'), st]} accessibilityLabel={t.stars(progress.stars)}>
      <Text style={styles.badgeStar}>⭐</Text>
      <Text style={styles.badgeText}>{progress.stars}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 6 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.ink, textAlign: 'center' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: '#FFE7A8',
  },
  badgeStar: { fontSize: 22 },
  badgeText: { fontFamily: fonts.display, fontSize: 22, color: colors.ink, includeFontPadding: false },
});
