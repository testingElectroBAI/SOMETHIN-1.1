import { appStore, defaultTimer } from '../data/appStore';
import { showToast } from '../data/toast';
import { CountdownTimer } from '../domain/types';
import {
  completeIfDue, pauseTimer, resetTimer, startTimer, withDuration,
  stopwatchLap, stopwatchReset, stopwatchToggle,
} from '../domain/timers';
import { cancelNotification, scheduleAt } from '../services/notifications';

const find = (id: string) => appStore.get().timers.find((t) => t.id === id);

function patch(id: string, fn: (t: CountdownTimer) => CountdownTimer) {
  appStore.set((s) => ({ timers: s.timers.map((t) => (t.id === id ? fn(t) : t)) }));
}

async function scheduleEnd(t: CountdownTimer): Promise<void> {
  if (t.endsAt === null) return;
  const { id, denied } = await scheduleAt({
    title: t.name,
    body: 'Timer complete',
    at: t.endsAt,
    channel: 'timers',
    data: { kind: 'timer', id: t.id },
  });
  if (denied) showToast('NOTIFICATIONS OFF');
  const cur = find(t.id);
  if (!cur || cur.status !== 'running' || cur.endsAt !== t.endsAt) {
    await cancelNotification(id);
    return;
  }
  if (id) patch(t.id, (x) => ({ ...x, notificationId: id }));
}

export function start(id: string): void {
  const t = find(id);
  if (!t || t.status === 'running') return;
  const next = startTimer(t, Date.now());
  patch(id, () => next);
  void scheduleEnd(next);
}

export function pause(id: string): void {
  const t = find(id);
  if (!t) return;
  void cancelNotification(t.notificationId);
  patch(id, (x) => pauseTimer(x, Date.now()));
}

export function reset(id: string): void {
  const t = find(id);
  if (!t) return;
  void cancelNotification(t.notificationId);
  patch(id, resetTimer);
}

export function setDuration(id: string, durationMs: number): void {
  const t = find(id);
  if (!t) return;
  void cancelNotification(t.notificationId);
  patch(id, (x) => withDuration(x, durationMs));
}

export function rename(id: string, name: string): void {
  const clean = name.trim().slice(0, 24);
  if (clean) patch(id, (t) => ({ ...t, name: clean }));
}

export function selectTimer(id: string): void {
  const { timers, selectedTimerId } = appStore.get();
  if (id === selectedTimerId || !find(id)) return;
  // The panel's previous timer is a blank draft when idle; drop it so it does not pile up in the list.
  const prev = find(selectedTimerId);
  appStore.set({
    timers: prev && prev.status === 'idle' ? timers.filter((t) => t.id !== prev.id) : timers,
    selectedTimerId: id,
  });
}

export function addTimer(): void {
  const { timers } = appStore.get();
  const t = defaultTimer(`Timer ${timers.length + 1}`);
  appStore.set({ timers: [...timers, t], selectedTimerId: t.id });
}

export function removeTimer(id: string): void {
  const t = find(id);
  if (!t) return;
  void cancelNotification(t.notificationId);
  appStore.set((s) => {
    const timers = s.timers.filter((x) => x.id !== id);
    if (timers.length === 0) {
      const fresh = defaultTimer('Focus Block');
      return { timers: [fresh], selectedTimerId: fresh.id };
    }
    return {
      timers,
      selectedTimerId: s.selectedTimerId === id ? timers[timers.length - 1].id : s.selectedTimerId,
    };
  });
}

/** Marks timers whose end time has passed (also covers time spent backgrounded or closed). */
export function completeDueTimers(announce: boolean): void {
  const now = Date.now();
  const { timers } = appStore.get();
  const next = timers.map((t) => completeIfDue(t, now));
  const finished = next.filter((t, i) => t !== timers[i]);
  if (finished.length === 0) return;
  appStore.set({ timers: next });
  if (announce) showToast('TIMER COMPLETE');
}

export const toggleStopwatch = () => appStore.set((s) => ({ stopwatch: stopwatchToggle(s.stopwatch, Date.now()) }));
export const lapStopwatch = () => appStore.set((s) => ({ stopwatch: stopwatchLap(s.stopwatch, Date.now()) }));
export const resetStopwatch = () => appStore.set((s) => ({ stopwatch: stopwatchReset(s.stopwatch) }));
