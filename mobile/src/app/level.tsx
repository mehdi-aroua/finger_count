// One challenge level: Lili asks a question (show, count objects, listen,
// what comes next, add, take away) and the child answers with their fingers.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from '../components/Backdrop';
import { ClayButton } from '../components/ClayButton';
import { Confetti } from '../components/Confetti';
import { HandCamera } from '../components/HandCamera';
import { Mascot } from '../components/Mascot';
import { TopBar } from '../components/TopBar';
import { capitalize, randomFrom } from '../i18n/strings';
import { buildRounds, levelById, LEVELS, starsFor, type Level, type Round } from '../lib/levels';
import { completeLevel } from '../lib/progress';
import { t as strings, useT } from '../lib/settings';
import { playSound, say, stopVoice } from '../lib/voice';
import { clayShadow, colors, fonts, numberColors, numberEmoji, radius } from '../theme';

const HOLD_MS = 200; // the right answer must stay visible this long
const HINT_AFTER_MS = 7000;
const NEXT_AFTER_MS = 1700;

export default function LevelScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const level = levelById(Number(id)) ?? LEVELS[0];
  const [playKey, setPlayKey] = useState(0);
  return <LevelGame key={`${level.id}-${playKey}`} level={level} onAgain={() => setPlayKey((k) => k + 1)} />;
}

function promptSpeech(r: Round) {
  const s = strings();
  switch (r.kind) {
    case 'show':
      return s.showMeSpeech(r.answer);
    case 'objects':
      return s.howManySpeech;
    case 'listen':
      return `${s.listen} ${capitalize(s.numberWords[r.answer])}! ${s.showYourFingers}`;
    case 'after':
      return s.afterSpeech(r.a);
    case 'add':
      return capitalize(s.plus(r.a, r.b));
    case 'sub':
      return capitalize(s.minus(r.a, r.b));
  }
}

function LevelGame({ level, onAgain }: { level: Level; onAgain: () => void }) {
  const t = useT();
  const rounds = useMemo(() => buildRounds(level), [level]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<'play' | 'win' | 'done'>('play');
  const [seen, setSeen] = useState<number | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [praiseText, setPraiseText] = useState('');
  const [earned, setEarned] = useState(0);

  const roundRef = useRef(0);
  const solvedRef = useRef(false);
  const hintsRef = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPraise = useRef<string | undefined>(undefined);

  const round = rounds[roundIdx];

  const clearTimers = () => {
    [holdTimer, hintTimer, nextTimer].forEach((r) => {
      if (r.current) clearTimeout(r.current);
      r.current = null;
    });
  };

  const ask = useCallback(
    (r: Round) => {
      playSound('prompt');
      say(promptSpeech(r));
    },
    [],
  );

  // Start each round: ask, then offer a hint if the child is stuck.
  useEffect(() => {
    if (phase !== 'play' || !round) return;
    roundRef.current = roundIdx;
    solvedRef.current = false;
    setHint(null);
    const askTimer = setTimeout(() => ask(round), roundIdx === 0 ? 450 : 150);
    let hinted = false;
    const scheduleHint = () => {
      hintTimer.current = setTimeout(() => {
        if (solvedRef.current) return;
        const s = strings();
        const counting = Array.from({ length: Math.max(1, round.answer) }, (_, i) => s.numberWords[round.answer === 0 ? 0 : i + 1]).join(', ');
        const h = s.hint(counting);
        if (!hinted) hintsRef.current += 1;
        hinted = true;
        setHint(h);
        say(h);
        scheduleHint();
      }, HINT_AFTER_MS);
    };
    scheduleHint();
    return () => {
      clearTimeout(askTimer);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, phase === 'play']);

  useEffect(
    () => () => {
      clearTimers();
      stopVoice();
    },
    [],
  );

  const finishLevel = useCallback(() => {
    const stars = starsFor(hintsRef.current);
    setEarned(stars);
    setPhase('done');
    setBurst((b) => b + 1);
    completeLevel(level.id, stars);
    playSound('fanfare');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    const s = strings();
    say(level.id === LEVELS.length ? `${s.levelWonSpeech(stars)} ${s.allLevels}` : s.levelWonSpeech(stars));
  }, [level.id]);

  const win = useCallback(() => {
    solvedRef.current = true;
    if (hintTimer.current) clearTimeout(hintTimer.current);
    const s = strings();
    const p = randomFrom(s.praise, lastPraise.current);
    lastPraise.current = p;
    setPraiseText(p);
    setPhase('win');
    setBurst((b) => b + 1);
    playSound('success');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    const r = rounds[roundRef.current];
    say(`${capitalize(s.numberWords[r.answer])}! ${p}`);
    nextTimer.current = setTimeout(() => {
      if (roundRef.current + 1 >= rounds.length) finishLevel();
      else {
        setSeen(null);
        setRoundIdx(roundRef.current + 1);
        setPhase('play');
      }
    }, NEXT_AFTER_MS);
  }, [rounds, finishLevel]);

  const onCount = useCallback(
    (n: number | null) => {
      setSeen(n);
      if (holdTimer.current) {
        clearTimeout(holdTimer.current);
        holdTimer.current = null;
      }
      if (solvedRef.current || n === null) return;
      if (n === rounds[roundRef.current]?.answer) holdTimer.current = setTimeout(win, HOLD_MS);
    },
    [rounds, win],
  );

  const overlay = useMemo(() => {
    const ok = round && seen === round.answer;
    return (
      <>
        {phase === 'play' && (
          <View style={styles.pillWrap} pointerEvents="none">
            <Animated.View
              key={seen ?? 'none'}
              entering={ZoomIn.springify().damping(12)}
              style={[styles.pill, ok ? { backgroundColor: colors.mint } : null]}
            >
              <Text style={styles.pillText}>
                {seen === null ? `👀 ${t.looking}` : `${t.iSee(seen)} ${numberEmoji[seen] ?? ''}`}
              </Text>
            </Animated.View>
          </View>
        )}
        {phase === 'win' && (
          <Animated.View entering={ZoomIn.springify().damping(10)} exiting={ZoomOut.duration(180)} style={styles.winCover} pointerEvents="none">
            <Text style={styles.winEmoji}>🎉</Text>
            <Text style={styles.winText}>{praiseText}</Text>
            <Text style={styles.winEmojiSmall}>⭐ 🌟 ⭐</Text>
          </Animated.View>
        )}
      </>
    );
  }, [phase, seen, round, praiseText, t]);

  if (phase === 'done') {
    const next = LEVELS.find((l) => l.id === level.id + 1);
    return (
      <View style={styles.root}>
        <Backdrop />
        <SafeAreaView style={styles.doneSafe}>
          <Animated.View entering={FadeInDown.springify().damping(12)} style={styles.doneCard}>
            <Mascot size={150} mood="excited" />
            <Text style={styles.doneTitle}>{level.id === LEVELS.length ? `👑 ${t.allLevels}` : `${t.bravo} 🎉`}</Text>
            <View style={styles.doneStars}>
              {[1, 2, 3].map((s) => (
                <Animated.Text key={s} entering={ZoomIn.delay(250 + s * 220).springify().damping(8)} style={[styles.bigStar, s > earned && styles.starOff]}>
                  ⭐
                </Animated.Text>
              ))}
            </View>
            <Text style={styles.doneText}>{t.levelWon(earned)}</Text>
          </Animated.View>
          <View style={styles.doneActions}>
            {next && (
              <ClayButton
                label={`${t.nextLevel} ${next.emoji}`}
                icon="arrow-forward"
                color={colors.mint}
                dark={colors.mintDark}
                onPress={() => router.replace({ pathname: '/level', params: { id: String(next.id) } })}
              />
            )}
            <View style={styles.doneRow}>
              <ClayButton label={`${t.again} 🔁`} color={colors.sky} dark={colors.skyDark} size="md" onPress={onAgain} style={{ flex: 1 }} />
              <ClayButton label="🗺️" accessibilityLabel={t.challenges} color={colors.pink} dark={colors.pinkDark} size="md" onPress={() => router.back()} />
            </View>
          </View>
        </SafeAreaView>
        <Confetti burst={burst} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <TopBar title={`${level.emoji} ${t.level(level.id)}`} />

        <View style={styles.dotsRow} accessibilityLabel={`${roundIdx + 1} / ${rounds.length}`}>
          {rounds.map((_, i) => (
            <Text key={i} style={[styles.roundDot, i === roundIdx && styles.roundDotNow]}>
              {i < roundIdx || (i === roundIdx && phase === 'win') ? level.emoji : i === roundIdx ? '🔵' : '⚪️'}
            </Text>
          ))}
        </View>

        {round && (
          <Animated.View key={roundIdx} entering={FadeInDown.springify().damping(14)} exiting={FadeOut.duration(150)} style={[styles.card, clayShadow()]}>
            <Question round={round} />
            <View style={styles.replay}>
              <ClayButton
                icon="volume-high"
                color={colors.sun}
                dark={colors.sunDark}
                textColor={colors.ink}
                size="sm"
                accessibilityLabel={t.replayInstruction}
                onPress={() => ask(round)}
              />
            </View>
            {hint && (
              <Animated.Text entering={FadeIn} style={styles.hint}>
                💡 {hint}
              </Animated.Text>
            )}
          </Animated.View>
        )}

        <View style={styles.stage}>
          <HandCamera onCount={onCount} style={styles.camera} overlay={overlay} />
        </View>
      </SafeAreaView>
      <Confetti burst={burst} />
    </View>
  );
}

// ---------------- question cards ----------------

function Question({ round }: { round: Round }) {
  const t = useT();
  switch (round.kind) {
    case 'show':
      return (
        <View style={styles.qRow}>
          <Text style={styles.qLabel}>{t.showMe} 🖐️</Text>
          <Digit n={round.answer} />
        </View>
      );
    case 'objects':
      return (
        <View style={styles.qCol}>
          <Text style={styles.qLabel}>{t.howMany} 🤔</Text>
          <Emojis emoji={round.emoji} count={round.answer} />
        </View>
      );
    case 'listen':
      return (
        <View style={styles.qRow}>
          <Text style={styles.qLabel}>{t.listen}</Text>
          <Text style={styles.qBigEmoji}>👂🔊</Text>
        </View>
      );
    case 'after':
      return (
        <View style={styles.qCol}>
          <Text style={styles.qLabel}>{t.after(round.a)} 🚂</Text>
          <View style={styles.qRow}>
            <Digit n={round.a} small />
            <Text style={styles.qOp}>➡️</Text>
            <Digit n={null} small />
          </View>
        </View>
      );
    case 'add':
      return (
        <View style={styles.qCol}>
          <View style={styles.qRow}>
            <Emojis emoji={round.emoji} count={round.a} compact />
            <Text style={styles.qOp}>➕</Text>
            <Emojis emoji={round.emoji} count={round.b} compact />
          </View>
          <Text style={styles.qMath}>
            {round.a} + {round.b} = ?
          </Text>
        </View>
      );
    case 'sub':
      return (
        <View style={styles.qCol}>
          <Emojis emoji={round.emoji} count={round.a} gone={round.b} />
          <Text style={styles.qMath}>
            {round.a} − {round.b} = ?
          </Text>
        </View>
      );
  }
}

function Digit({ n, small }: { n: number | null; small?: boolean }) {
  const size = small ? 54 : 70;
  const c = n === null ? { base: colors.white, dark: '#D9CCF5' } : numberColors[n];
  return (
    <View style={[styles.digit, { width: size, height: size, borderRadius: size / 2, backgroundColor: c.base, borderColor: c.dark }]}>
      <Text style={[styles.digitText, { fontSize: size * 0.56, color: n === null ? colors.primary : colors.white }]}>{n ?? '?'}</Text>
    </View>
  );
}

function Emojis({ emoji, count, gone = 0, compact }: { emoji: string; count: number; gone?: number; compact?: boolean }) {
  const size = compact ? 22 : count > 5 ? 26 : 32;
  // Rows of 5 (like a ten-frame) so objects are easy to count.
  const perRow = compact ? 3 : 5;
  const rows = Array.from({ length: Math.ceil(count / perRow) }, (_, r) =>
    Array.from({ length: Math.min(perRow, count - r * perRow) }, (_, c) => r * perRow + c),
  );
  return (
    <View style={styles.emojis}>
      {rows.map((row, r) => (
        <View key={r} style={styles.emojiRow}>
          {row.map((i) => {
            const isGone = i >= count - gone;
            return (
              <Animated.View key={i} entering={ZoomIn.delay(i * 60).springify().damping(10)}>
                <Text style={[{ fontSize: size }, isGone && styles.gone]}>{emoji}</Text>
                {isGone && <Text style={[styles.cross, { fontSize: size * 0.8 }]}>❌</Text>}
              </Animated.View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  safe: { flex: 1 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  roundDot: { fontSize: 16, opacity: 0.85 },
  roundDotNow: { opacity: 1 },
  card: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: '#EADFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    paddingRight: 64,
    minHeight: 112,
    justifyContent: 'center',
  },
  replay: { position: 'absolute', right: 8, top: 8 },
  hint: { fontFamily: fonts.body, fontSize: 15, color: colors.primary, marginTop: 8 },
  qRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  qCol: { gap: 8 },
  qLabel: { fontFamily: fonts.display, fontSize: 26, color: colors.ink, includeFontPadding: false, flexShrink: 1 },
  qBigEmoji: { fontSize: 40 },
  qOp: { fontSize: 24 },
  qMath: { fontFamily: fonts.display, fontSize: 30, color: colors.primary, includeFontPadding: false },
  digit: { alignItems: 'center', justifyContent: 'center', borderWidth: 4 },
  digitText: { fontFamily: fonts.display, includeFontPadding: false },
  emojis: { gap: 2 },
  emojiRow: { flexDirection: 'row', gap: 4 },
  gone: { opacity: 0.35 },
  cross: { position: 'absolute', top: 2, left: 2 },
  stage: { flex: 1, margin: 16, marginTop: 14 },
  camera: { flex: 1 },
  pillWrap: { position: 'absolute', bottom: 14, left: 0, right: 0, alignItems: 'center' },
  pill: {
    backgroundColor: 'rgba(42,27,92,0.82)',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.white,
  },
  pillText: { fontFamily: fonts.display, fontSize: 22, color: colors.white, includeFontPadding: false },
  winCover: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(34,201,147,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  winEmoji: { fontSize: 80 },
  winEmojiSmall: { fontSize: 30 },
  winText: { fontFamily: fonts.display, fontSize: 38, color: colors.white, textAlign: 'center', paddingHorizontal: 16 },
  doneSafe: { flex: 1, padding: 24, justifyContent: 'space-between' },
  doneCard: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  doneTitle: { fontFamily: fonts.display, fontSize: 36, color: colors.primary, textAlign: 'center' },
  doneStars: { flexDirection: 'row', gap: 10 },
  bigStar: { fontSize: 64 },
  starOff: { opacity: 0.2 },
  doneText: { fontFamily: fonts.body, fontSize: 20, color: colors.ink, textAlign: 'center' },
  doneActions: { gap: 14, paddingBottom: 8 },
  doneRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});
