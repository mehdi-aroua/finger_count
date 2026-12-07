import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY = 'doigts-magiques:progress:v2';

export type Progress = {
  stars: number; // total stars (free play + levels)
  levels: Record<number, number>; // best stars (1–3) per level id
  sessions: number;
};

const EMPTY: Progress = { stars: 0, levels: {}, sessions: 0 };
let cache: Progress | null = null;
const listeners = new Set<(p: Progress) => void>();

async function load(): Promise<Progress> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    cache = { ...EMPTY };
  }
  return cache!;
}

async function save(next: Progress) {
  cache = next;
  listeners.forEach((l) => l(next));
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // progress is a nice-to-have; never crash the game over it
  }
}

export async function addStars(n: number) {
  const p = await load();
  await save({ ...p, stars: p.stars + n });
}

/** Saves the best result of a level; only stars above the previous best are added to the total. */
export async function completeLevel(level: number, stars: number) {
  const p = await load();
  const best = p.levels[level] ?? 0;
  await save({
    ...p,
    stars: p.stars + Math.max(0, stars - best),
    levels: { ...p.levels, [level]: Math.max(best, stars) },
    sessions: p.sessions + 1,
  });
}

export function isUnlocked(p: Progress, level: number) {
  return level === 1 || (p.levels[level - 1] ?? 0) > 0;
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(cache ?? EMPTY);
  useEffect(() => {
    let alive = true;
    load().then((p) => alive && setProgress(p));
    listeners.add(setProgress);
    return () => {
      alive = false;
      listeners.delete(setProgress);
    };
  }, []);
  const reset = useCallback(() => save({ ...EMPTY }), []);
  return { progress, reset };
}
