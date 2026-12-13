import { CountdownTimer, Stopwatch } from './types';
import { fmtHMS } from './time';

export const PRESET_MINUTES = [10, 25, 45, 60] as const;
export const DEFAULT_TIMER_MS = 25 * 60_000;
export const MAX_MINUTES = 999;

export const remainingMs = (t: CountdownTimer, now: number): number =>
  t.status === 'running' && t.endsAt !== null ? Math.max(0, t.endsAt - now) : t.remainingMs;

export function startTimer(t: CountdownTimer, now: number): CountdownTimer {
  if (t.status === 'running') return t;
  const left = t.status === 'done' || t.remainingMs <= 0 ? t.durationMs : t.remainingMs;
  return { ...t, status: 'running', remainingMs: left, endsAt: now + left };
}

export function pauseTimer(t: CountdownTimer, now: number): CountdownTimer {
  if (t.status !== 'running') return t;
  return { ...t, status: 'paused', remainingMs: remainingMs(t, now), endsAt: null, notificationId: null };
}

export const resetTimer = (t: CountdownTimer): CountdownTimer => ({
  ...t,
  status: 'idle',
  remainingMs: t.durationMs,
  endsAt: null,
  notificationId: null,
});

export function completeIfDue(t: CountdownTimer, now: number): CountdownTimer {
  if (t.status !== 'running' || t.endsAt === null || t.endsAt > now) return t;
  return { ...t, status: 'done', remainingMs: 0, endsAt: null, notificationId: null };
}

export const withDuration = (t: CountdownTimer, durationMs: number): CountdownTimer =>
  resetTimer({ ...t, durationMs });

export const STATUS_LABEL = { idle: 'READY', running: 'RUNNING', paused: 'PAUSED', done: 'DONE' } as const;

export const timerLine = (t: CountdownTimer, now: number): string =>
  `${fmtHMS(remainingMs(t, now))} · ${STATUS_LABEL[t.status]}`;

/** Whole minutes, 1..999. Anything else is rejected. */
export function parseMinutes(input: string): number | null {
  const s = input.trim();
  if (!/^\d{1,3}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX_MINUTES ? n : null;
}

export const stopwatchElapsed = (s: Stopwatch, now: number): number =>
  s.elapsedMs + (s.startedAt !== null ? Math.max(0, now - s.startedAt) : 0);

export function stopwatchToggle(s: Stopwatch, now: number): Stopwatch {
  return s.startedAt === null
    ? { ...s, startedAt: now }
    : { ...s, elapsedMs: stopwatchElapsed(s, now), startedAt: null };
}

export const stopwatchLap = (s: Stopwatch, now: number): Stopwatch =>
  s.startedAt === null ? s : { ...s, laps: [...s.laps, stopwatchElapsed(s, now)] };

export const stopwatchReset = (s: Stopwatch): Stopwatch =>
  s.startedAt === null ? { elapsedMs: 0, startedAt: null, laps: [] } : s;

export const EMPTY_STOPWATCH: Stopwatch = { elapsedMs: 0, startedAt: null, laps: [] };
