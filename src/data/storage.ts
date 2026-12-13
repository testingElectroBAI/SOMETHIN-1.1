import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'somethin:v1:';

export type LoadResult<T> = { value: T; ok: boolean };

/**
 * ok=false means the stored data could not be trusted. Corrupt JSON is copied aside before
 * the caller overwrites it; an unreadable store must not be overwritten (caller checks ok).
 */
export async function loadJSON<T>(key: string, fallback: T): Promise<LoadResult<T>> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(PREFIX + key);
  } catch {
    return { value: fallback, ok: false };
  }
  if (raw === null) return { value: fallback, ok: true };
  try {
    return { value: JSON.parse(raw) as T, ok: true };
  } catch {
    await AsyncStorage.setItem(`${PREFIX}${key}:corrupt`, raw).catch(() => {});
    return { value: fallback, ok: true };
  }
}

// One write at a time per key so a slow write can never land after a newer one.
const queues = new Map<string, Promise<unknown>>();

export function saveJSON(key: string, value: unknown): Promise<void> {
  const prev = queues.get(key) ?? Promise.resolve();
  const next = prev.catch(() => {}).then(() => AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)));
  queues.set(key, next);
  return next;
}
