// Level map: a winding path of 20 levels. Each level unlocks the next one.
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from '../components/Backdrop';
import { Mascot } from '../components/Mascot';
import { TopBar } from '../components/TopBar';
import { LEVELS, type Level } from '../lib/levels';
import { isUnlocked, useProgress } from '../lib/progress';
import { useT } from '../lib/settings';
import { playSound, say } from '../lib/voice';
import { clayShadow, colors, fonts, motion, numberColors, radius } from '../theme';

const ROW = 118;
const NODE = 84;
const PALETTE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => numberColors[n]);

export default function Challenges() {
  const t = useT();
  const { progress } = useProgress();
  const { width } = useWindowDimensions();
  const amp = Math.min(110, width / 2 - NODE / 2 - 24);
  const offset = (i: number) => Math.sin(i * 0.95) * amp;

  const total = LEVELS.reduce((s, l) => s + (progress.levels[l.id] ?? 0), 0);
  const current = LEVELS.find((l) => isUnlocked(progress, l.id) && !progress.levels[l.id])?.id;
  const allDone = LEVELS.every((l) => (progress.levels[l.id] ?? 0) > 0);

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <TopBar title={`${t.challenges} 🏆`} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.springify().damping(14)} style={[styles.summary, clayShadow()]}>
            <Mascot size={70} mood={allDone ? 'excited' : 'happy'} />
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryBig}>
                ⭐ {total} / {LEVELS.length * 3}
              </Text>
              <Text style={styles.summarySmall}>{allDone ? `👑 ${t.allLevels}` : `🗺️ ${t.challengesSub}`}</Text>
            </View>
          </Animated.View>

          <View>
            {LEVELS.map((l, i) => (
              <View key={l.id} style={styles.row}>
                {i > 0 && <Trail from={offset(i - 1)} to={offset(i)} done={(progress.levels[l.id - 1] ?? 0) > 0} />}
                <View style={[styles.nodeWrap, { transform: [{ translateX: offset(i) }] }]}>
                  <LevelNode
                    level={l}
                    color={PALETTE[i % PALETTE.length]}
                    stars={progress.levels[l.id] ?? 0}
                    unlocked={isUnlocked(progress, l.id)}
                    current={l.id === current}
                    index={i}
                  />
                </View>
              </View>
            ))}
          </View>
          <Text style={styles.finish}>🏰 👑 🎉</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Trail({ from, to, done }: { from: number; to: number; done: boolean }) {
  // A few dots between the previous node and this one.
  return (
    <>
      {[0.25, 0.5, 0.75].map((f) => (
        <View
          key={f}
          style={[
            styles.trailDot,
            {
              top: -ROW * (1 - f) + NODE / 2 - 6,
              transform: [{ translateX: from + (to - from) * f }],
              backgroundColor: done ? colors.sun : '#DCD0F5',
            },
          ]}
        />
      ))}
    </>
  );
}

function LevelNode({
  level,
  color,
  stars,
  unlocked,
  current,
  index,
}: {
  level: Level;
  color: { base: string; dark: string };
  stars: number;
  unlocked: boolean;
  current: boolean;
  index: number;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const press = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (current && !reduce) {
      bob.value = withRepeat(withSequence(withTiming(-8, { duration: 520 }), withTiming(0, { duration: 520 })), -1);
    } else bob.value = 0;
  }, [current, reduce, bob]);

  const st = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value + press.value * 5 }, { scale: 1 - press.value * 0.06 }],
  }));

  const c = unlocked ? color : { base: '#CFC6E4', dark: '#A99DC8' };

  const open = () => {
    if (!unlocked) {
      playSound('pop');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
      say(t.locked);
      return;
    }
    router.push({ pathname: '/level', params: { id: String(level.id) } });
  };

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 50).springify().damping(14)} style={styles.nodeCol}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.level(level.id)}${unlocked ? `, ${t.stars(stars)}` : `, ${t.locked}`}`}
        onPressIn={() => (press.value = withTiming(1, { duration: 90 }))}
        onPressOut={() => (press.value = withSpring(0, motion.springPop))}
        onPress={open}
        hitSlop={6}
      >
        <Animated.View style={st}>
          <View style={[styles.nodeBase, { backgroundColor: c.dark }]} />
          <View style={[styles.node, { backgroundColor: c.base }, current && styles.nodeCurrent]}>
            <Text style={styles.nodeEmoji}>{unlocked ? level.emoji : '🔒'}</Text>
            <Text style={styles.nodeNum}>{level.id}</Text>
          </View>
        </Animated.View>
      </Pressable>
      <Text style={styles.nodeStars} accessibilityElementsHidden>
        {unlocked ? [1, 2, 3].map((s) => (s <= stars ? '⭐' : '☆')).join('') : ' '}
      </Text>
      {current && <Text style={styles.here}>👆</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 48 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 12,
    borderWidth: 3,
    borderColor: '#EADFFF',
    marginBottom: 18,
  },
  summaryBig: { fontFamily: fonts.display, fontSize: 26, color: colors.ink, includeFontPadding: false },
  summarySmall: { fontFamily: fonts.body, fontSize: 15, color: colors.inkSoft },
  row: { height: ROW, alignItems: 'center' },
  nodeWrap: { alignItems: 'center' },
  nodeCol: { alignItems: 'center' },
  trailDot: { position: 'absolute', width: 12, height: 12, borderRadius: 6 },
  nodeBase: { position: 'absolute', top: 7, width: NODE, height: NODE, borderRadius: NODE / 2 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.75)',
    marginBottom: 7,
  },
  nodeCurrent: { borderColor: colors.white, borderWidth: 5 },
  nodeEmoji: { fontSize: 30, marginTop: -4 },
  nodeNum: { fontFamily: fonts.display, fontSize: 18, color: colors.white, marginTop: -8, includeFontPadding: false },
  nodeStars: { fontSize: 13, marginTop: 1, color: colors.sunDark, letterSpacing: 1 },
  here: { position: 'absolute', right: -34, top: 26, fontSize: 28 },
  finish: { fontSize: 40, textAlign: 'center', marginTop: 8 },
});
