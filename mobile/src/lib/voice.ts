import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { langMeta, type Lang } from '../i18n/strings';
import { getLang } from './settings';

// ---------- "Little girl" voice ----------
// We pick the best *female* system voice for the chosen language and speak a
// bit faster and higher than normal, so Lili sounds bright and excited rather
// than slow and sleepy. Every spoken line goes through `say()`; to use real
// recordings instead, play audio clips there.

const GIRL_PITCH = 1.55; // higher = younger
const GIRL_RATE = 1.12; // a touch faster = more energy

const voiceIds: Partial<Record<Lang, string | null>> = {};
let voicesPromise: Promise<Speech.Voice[]> | null = null;

function allVoices() {
  if (!voicesPromise) voicesPromise = Speech.getAvailableVoicesAsync().catch(() => []);
  return voicesPromise;
}

function scoreVoice(v: Speech.Voice, lang: Lang): number {
  const meta = langMeta(lang);
  const name = `${v.name} ${v.identifier}`.toLowerCase();
  const vl = v.language?.toLowerCase() ?? '';
  let score = 0;
  if (vl === meta.tts.toLowerCase()) score += 4;
  if (meta.femaleHints.some((h) => name.includes(h))) score += 5;
  if (meta.maleHints.some((h) => name.includes(h))) score -= 10;
  if (v.quality === Speech.VoiceQuality.Enhanced) score += 2;
  // Speed first: a network voice (Android "…-network") is fetched from Google
  // on every sentence, which adds a long delay before Lili speaks. English has
  // many of them, so they must lose against any on-device voice.
  if (name.includes('network')) score -= 20;
  if (name.includes('local')) score += 3;
  if (name.includes('compact')) score -= 1;
  return score;
}

async function voiceFor(lang: Lang): Promise<string | undefined> {
  if (voiceIds[lang] !== undefined) return voiceIds[lang] ?? undefined;
  const voices = await allVoices();
  const list = voices.filter((v) => v.language?.toLowerCase().startsWith(lang));
  list.sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang));
  voiceIds[lang] = list[0]?.identifier ?? null;
  return voiceIds[lang] ?? undefined;
}

export async function say(text: string, opts: { onDone?: () => void; interrupt?: boolean } = {}) {
  const lang = getLang();
  const voice = await voiceFor(lang);
  if (opts.interrupt !== false) await Speech.stop();
  Speech.speak(text, {
    language: langMeta(lang).tts,
    voice,
    pitch: GIRL_PITCH,
    rate: GIRL_RATE,
    onDone: opts.onDone,
  });
}

export function stopVoice() {
  return Speech.stop();
}

/** Warm up the voice list for a language so the first word is instant. */
export function prepareVoice(lang: Lang = getLang()) {
  voiceFor(lang).catch(() => undefined);
}

// ---------- Sound effects ----------
const SOURCES = {
  pop: require('../../assets/sounds/pop.wav'),
  success: require('../../assets/sounds/success.wav'),
  prompt: require('../../assets/sounds/prompt.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  fanfare: require('../../assets/sounds/fanfare.wav'),
} as const;

export type SoundName = keyof typeof SOURCES;

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let audioReady = false;

export function initAudio() {
  if (audioReady) return;
  audioReady = true;
  setAudioModeAsync({ playsInSilentMode: true }).catch(() => undefined);
  (Object.keys(SOURCES) as SoundName[]).forEach((name) => {
    const p = createAudioPlayer(SOURCES[name]);
    p.volume = name === 'tap' ? 0.5 : 0.8;
    players[name] = p;
  });
  prepareVoice();
}

export function playSound(name: SoundName) {
  const p = players[name];
  if (!p) return;
  p.seekTo(0)
    .then(() => p.play())
    .catch(() => p.play());
}
