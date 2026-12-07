import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { langMeta, STRINGS, type Lang, type Strings } from '../i18n/strings';

const KEY = 'doigts-magiques:settings:v1';

export type Settings = {
  lang: Lang;
  chosen: boolean; // has the child picked a language at least once?
};

const DEFAULTS: Settings = { lang: 'en', chosen: false };
let current: Settings = { ...DEFAULTS };
let loaded = false;
let loading: Promise<Settings> | null = null;
const listeners = new Set<(s: Settings) => void>();

export function loadSettings(): Promise<Settings> {
  if (!loading) {
    loading = AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) current = { ...DEFAULTS, ...JSON.parse(raw) };
      })
      .catch(() => undefined)
      .then(() => {
        loaded = true;
        listeners.forEach((l) => l(current));
        return current;
      });
  }
  return loading;
}

export function getLang(): Lang {
  return current.lang;
}

export function t(): Strings {
  return STRINGS[current.lang];
}

export async function setLang(lang: Lang) {
  current = { ...current, lang, chosen: true };
  listeners.forEach((l) => l(current));
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // ignore
  }
}

export function useSettings() {
  const [s, setS] = useState<Settings>(current);
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    const l = (next: Settings) => {
      setS(next);
      setReady(true);
    };
    listeners.add(l);
    loadSettings().then(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return { ...s, ready, t: STRINGS[s.lang], meta: langMeta(s.lang) };
}

/** Strings for the current language, re-rendering when it changes. */
export function useT(): Strings {
  return useSettings().t;
}
