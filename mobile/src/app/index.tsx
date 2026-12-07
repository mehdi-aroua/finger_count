import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from '../components/Backdrop';
import { ClayButton } from '../components/ClayButton';
import { Mascot } from '../components/Mascot';
import { StarBadge } from '../components/TopBar';
import { useProgress } from '../lib/progress';
import { useSettings } from '../lib/settings';
import { say } from '../lib/voice';
import { clayShadow, colors, fonts, radius } from '../theme';

let greeted = false;
let askedLanguage = false;

const FLOATERS = [
  { e: '⭐', x: '8%', y: '14%', d: 0 },
  { e: '🌈', x: '78%', y: '20%', d: 400 },
  { e: '🎈', x: '86%', y: '48%', d: 900 },
  { e: '✨', x: '6%', y: '46%', d: 600 },
  { e: '🍭', x: '14%', y: '64%', d: 1200 },
  { e: '🦄', x: '80%', y: '66%', d: 300 },
] as const;

export default function Home() {
  const { progress } = useProgress();
  const { t, chosen, ready, meta } = useSettings();

  // First launch: let the child pick a language (English is pre-selected).
  useEffect(() => {
    if (ready && !chosen && !askedLanguage) {
      askedLanguage = true;
      greeted = true; // the settings screen greets instead
      router.push('/settings');
    }
  }, [ready, chosen]);

  useEffect(() => {
    if (greeted || !ready || !chosen) return;
    greeted = true;
    const id = setTimeout(() => say(progress.stars > 0 ? t.greetBack(progress.stars) : t.greet), 600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, chosen]);

  const bubbleText = progress.stars > 0 ? t.greetBack(progress.stars) : t.greet;

  return (
    <View style={styles.root}>
      <Backdrop />
      {FLOATERS.map((f) => (
        <Floater key={f.e} emoji={f.e} left={f.x} top={f.y} delay={f.d} />
      ))}
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <ClayButton
            icon="settings-sharp"
            color={colors.white}
            dark="#D9CCF5"
            textColor={colors.primary}
            size="sm"
            accessibilityLabel={t.settings}
            onPress={() => router.push('/settings')}
          />
          <Text style={styles.flag} accessibilityLabel={meta.name}>
            {meta.flag}
          </Text>
          <View style={{ flex: 1 }} />
          <StarBadge />
        </View>

        <View style={styles.hero}>
          <Animated.View entering={FadeInDown.delay(80).springify().damping(14)} style={[styles.speech, clayShadow()]}>
            <Text style={styles.speechText}>{bubbleText} 💜</Text>
            <View style={styles.speechTail} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(160).springify().damping(12)}>
            <Mascot size={180} mood="happy" />
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(240).springify().damping(14)} style={styles.title}>
            {t.appTitle[0]} <Text style={{ color: colors.pink }}>{t.appTitle[1]}</Text>
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(300).springify().damping(14)} style={styles.tagline}>
            🖐️ {t.tagline}
          </Animated.Text>
        </View>

        <View style={styles.actions}>
          <Animated.View entering={FadeInUp.delay(380).springify().damping(13)}>
            <ClayButton
              label={`${t.play} 🎉`}
              subtitle={t.playSub}
              icon="hand-left"
              color={colors.mint}
              dark={colors.mintDark}
              onPress={() => router.push('/play')}
            />
          </Animated.View>
          <Animated.View entering={FadeInUp.delay(460).springify().damping(13)}>
            <ClayButton
              label={`${t.challenges} 🏆`}
              subtitle={t.challengesSub}
              icon="trophy"
              color={colors.pink}
              dark={colors.pinkDark}
              onPress={() => router.push('/challenge')}
            />
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function Floater({ emoji, left, top, delay }: { emoji: string; left: `${number}%`; top: `${number}%`; delay: number }) {
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    y.value = withDelay(delay, withRepeat(withSequence(withTiming(-10, { duration: 1600 }), withTiming(0, { duration: 1600 })), -1));
  }, [delay, reduce, y]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${y.value}deg` }] }));
  return (
    <Animated.Text pointerEvents="none" importantForAccessibility="no" style={[styles.floater, { left, top }, st]}>
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1, paddingHorizontal: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8 },
  flag: { fontSize: 30 },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  speech: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: 20,
    paddingVertical: 14,
    maxWidth: 300,
    borderWidth: 3,
    borderColor: '#EADFFF',
    marginBottom: 8,
  },
  speechText: { fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.ink, textAlign: 'center' },
  speechTail: {
    position: 'absolute',
    bottom: -12,
    alignSelf: 'center',
    width: 22,
    height: 22,
    backgroundColor: colors.white,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderColor: '#EADFFF',
    transform: [{ rotate: '45deg' }],
  },
  title: { fontFamily: fonts.display, fontSize: 44, lineHeight: 52, color: colors.primary, textAlign: 'center', marginTop: 4 },
  tagline: { fontFamily: fonts.body, fontSize: 18, color: colors.inkSoft, textAlign: 'center' },
  actions: { gap: 18, paddingBottom: 28 },
  floater: { position: 'absolute', fontSize: 30, opacity: 0.9 },
});
