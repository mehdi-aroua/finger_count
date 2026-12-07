import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from '../components/Backdrop';
import { ClayButton } from '../components/ClayButton';
import { Confetti } from '../components/Confetti';
import { FingerDots } from '../components/FingerDots';
import { HandCamera } from '../components/HandCamera';
import { NumberBubble, NumberWord } from '../components/NumberBubble';
import { TopBar } from '../components/TopBar';
import { capitalize, randomFrom } from '../i18n/strings';
import { addStars } from '../lib/progress';
import { t as strings, useT } from '../lib/settings';
import { playSound, say, stopVoice } from '../lib/voice';
import { colors, fonts, motion, numberColors, numberEmoji, radius } from '../theme';

const ALL = Array.from({ length: 11 }, (_, i) => i);

export default function Play() {
  const t = useT();
  const [count, setCount] = useState<number | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [found, setFound] = useState<Set<number>>(new Set());
  const [burst, setBurst] = useState(0);
  const lastCheer = useRef<string | undefined>(undefined);
  const foundRef = useRef(found);
  foundRef.current = found;

  useEffect(() => () => void stopVoice(), []);

  const onCount = useCallback((n: number | null) => {
    setCount(n);
    if (n === null) return;
    const s = strings();
    const word = capitalize(s.numberWords[n]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);

    if (!foundRef.current.has(n)) {
      const next = new Set(foundRef.current).add(n);
      setFound(next);
      addStars(1);
      setBurst((b) => b + 1);
      if (next.size === ALL.length) {
        playSound('fanfare');
        say(`${word}! ${s.allFound}`);
        return;
      }
      playSound('success');
      const c = randomFrom(s.cheers, lastCheer.current);
      lastCheer.current = c;
      say(`${word}! ${c}`);
    } else {
      playSound('pop');
      say(`${word}!`);
    }
  }, []);

  // Drawn on top of the live camera (see DetectorProvider).
  const overlay = useMemo(
    () => (
      <>
        <View style={styles.flip}>
          <ClayButton
            icon="camera-reverse"
            color={colors.white}
            dark="#D9CCF5"
            textColor={colors.primary}
            size="sm"
            accessibilityLabel={t.flipCamera}
            onPress={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
          />
        </View>
        <View style={styles.bubble} pointerEvents="none">
          <NumberBubble value={count} size={132} />
        </View>
      </>
    ),
    [count, t],
  );

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <TopBar title={`${t.freeTitle} 🖐️`} />

        <View style={styles.stage}>
          <HandCamera onCount={onCount} facing={facing} style={styles.camera} overlay={overlay} />
        </View>

        <View style={styles.panel}>
          <NumberWord value={count} />
          <FingerDots count={count} />
          <Animated.View entering={FadeInDown.delay(200)} style={styles.collection}>
            <Text style={styles.collectionTitle}>
              🏅 {t.found(found.size, ALL.length)} {found.size === ALL.length ? '🎉' : ''}
            </Text>
            <View style={styles.chips}>
              {ALL.map((n) => (
                <Chip key={n} n={n} on={found.has(n)} />
              ))}
            </View>
          </Animated.View>
        </View>
      </SafeAreaView>
      <Confetti burst={burst} />
    </View>
  );
}

function Chip({ n, on }: { n: number; on: boolean }) {
  const t = useT();
  const s = useSharedValue(1);
  useEffect(() => {
    if (on) s.value = withSequence(withTiming(1.35, { duration: 140 }), withSpring(1, motion.springPop));
  }, [on, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const c = numberColors[n];
  return (
    <Animated.View
      style={[styles.chip, on ? { backgroundColor: c.base, borderColor: c.dark } : null, st]}
      accessibilityLabel={`${t.numberWords[n]}${on ? ' ✓' : ''}`}
    >
      <Text style={[styles.chipText, on && { color: colors.white }]}>{n}</Text>
      {on && <Text style={styles.chipEmoji}>{numberEmoji[n]}</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1 },
  stage: { flex: 1, marginHorizontal: 16, marginTop: 14, marginBottom: 50 },
  camera: { flex: 1 },
  flip: { position: 'absolute', top: 12, right: 12 },
  bubble: { position: 'absolute', bottom: -56, left: 0, right: 0, alignItems: 'center' },
  panel: { alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12 },
  collection: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: radius.md,
    padding: 12,
    gap: 10,
    borderWidth: 3,
    borderColor: '#EADFFF',
  },
  collectionTitle: { fontFamily: fonts.body, fontSize: 16, color: colors.inkSoft, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 },
  chip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1EBFC',
    borderWidth: 2,
    borderColor: '#E2D7F7',
  },
  chipEmoji: { position: 'absolute', top: -10, right: -8, fontSize: 14 },
  chipText: { fontFamily: fonts.display, fontSize: 17, color: colors.inkSoft, includeFontPadding: false },
});
