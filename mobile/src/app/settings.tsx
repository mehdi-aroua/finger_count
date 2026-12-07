import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Backdrop } from '../components/Backdrop';
import { ClayButton } from '../components/ClayButton';
import { Mascot } from '../components/Mascot';
import { LANGS, STRINGS, type Lang, type LangMeta } from '../i18n/strings';
import { setLang, useSettings } from '../lib/settings';
import { playSound, say } from '../lib/voice';
import { clayShadow, colors, fonts, motion, radius } from '../theme';

const CARD_COLORS = [colors.sky, colors.pink, colors.sun, colors.mint, colors.primary];

export default function Settings() {
  const { lang, t } = useSettings();

  const pick = async (code: Lang) => {
    Haptics.selectionAsync().catch(() => undefined);
    playSound('pop');
    await setLang(code);
    say(STRINGS[code].greet);
  };

  const done = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.springify().damping(13)} style={styles.head}>
            <Mascot size={120} mood="excited" />
            <Text style={styles.emojiRow}>🌍 🗣️ 🎈</Text>
            <Text style={styles.question}>{STRINGS.en.languageQuestion}</Text>
            {lang !== 'en' && <Text style={styles.translated}>{t.languageQuestion}</Text>}
            <Text style={styles.hint}>{t.languageHint}</Text>
          </Animated.View>

          <View style={styles.list} accessibilityRole="radiogroup">
            {LANGS.map((l, i) => (
              <Animated.View key={l.code} entering={FadeInDown.delay(80 + i * 60).springify().damping(14)}>
                <LangCard meta={l} color={CARD_COLORS[i % CARD_COLORS.length]} selected={l.code === lang} onPress={() => pick(l.code)} />
              </Animated.View>
            ))}
          </View>

          <ClayButton label={`${t.done} 🚀`} color={colors.mint} dark={colors.mintDark} size="lg" onPress={done} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function LangCard({ meta, color, selected, onPress }: { meta: LangMeta; color: string; selected: boolean; onPress: () => void }) {
  const s = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={meta.name}
      onPressIn={() => (s.value = withTiming(0.95, { duration: 90 }))}
      onPressOut={() => (s.value = withSpring(1, motion.springPop))}
      onPress={onPress}
    >
      <Animated.View
        style={[
          styles.card,
          selected ? { backgroundColor: color, borderColor: colors.white } : null,
          selected ? clayShadow(color) : null,
          st,
        ]}
      >
        <Text style={styles.flag}>{meta.flag}</Text>
        <Text style={[styles.langName, selected && { color: colors.white }]}>{meta.name}</Text>
        <Text style={styles.check}>{selected ? '✅' : '⚪️'}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, gap: 20 },
  head: { alignItems: 'center', gap: 6 },
  emojiRow: { fontSize: 26 },
  question: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: colors.ink, textAlign: 'center' },
  translated: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.primary, textAlign: 'center' },
  hint: { fontFamily: fonts.body, fontSize: 16, color: colors.inkSoft, textAlign: 'center' },
  list: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: '#EADFFF',
  },
  flag: { fontSize: 36 },
  langName: { flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.ink, includeFontPadding: false, textAlign: 'left', writingDirection: 'ltr' },
  check: { fontSize: 24 },
});
