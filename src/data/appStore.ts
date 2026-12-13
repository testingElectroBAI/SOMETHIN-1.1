import { createStore } from './createStore';
import { loadJSON, saveJSON } from './storage';
import { showToast } from './toast';
import { CountdownTimer, Memory, Reminder, Stopwatch, Task } from '../domain/types';
import { DEFAULT_TIMER_MS, EMPTY_STOPWATCH } from '../domain/timers';
import { newId } from '../domain/time';

export interface AppState {
  hydrated: boolean;
  memories: Memory[];
  tasks: Task[];
  reminders: Reminder[];
  timers: CountdownTimer[];
  selectedTimerId: string;
  stopwatch: Stopwatch;
}

export const defaultTimer = (name: string): CountdownTimer => ({
  id: newId(),
  name,
  durationMs: DEFAULT_TIMER_MS,
  status: 'idle',
  remainingMs: DEFAULT_TIMER_MS,
  endsAt: null,
  notificationId: null,
  createdAt: Date.now(),
});

export const appStore = createStore<AppState>({
  hydrated: false,
  memories: [],
  tasks: [],
  reminders: [],
  timers: [],
  selectedTimerId: '',
  stopwatch: EMPTY_STOPWATCH,
});

const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export async function hydrate(): Promise<void> {
  const [memories, tasks, reminders, timers, stopwatch] = await Promise.all([
    loadJSON<Memory[]>('memories', []),
    loadJSON<Task[]>('tasks', []),
    loadJSON<Reminder[]>('reminders', []),
    loadJSON<{ timers: CountdownTimer[]; selectedTimerId: string }>('timers', { timers: [], selectedTimerId: '' }),
    loadJSON<Stopwatch>('stopwatch', EMPTY_STOPWATCH),
  ]);

  // Slices that failed to read are never written back, so a transient read error cannot wipe data.
  const blocked = new Set<string>();
  if (!memories.ok) blocked.add('memories');
  if (!tasks.ok) blocked.add('tasks');
  if (!reminders.ok) blocked.add('reminders');
  if (!timers.ok) blocked.add('timers');
  if (!stopwatch.ok) blocked.add('stopwatch');
  if (blocked.size) showToast('DATA LOAD FAILED');

  const timerList = list<CountdownTimer>(timers.value?.timers);
  if (timerList.length === 0) timerList.push(defaultTimer('Focus Block'));
  const selected = timerList.some((t) => t.id === timers.value?.selectedTimerId)
    ? timers.value.selectedTimerId
    : timerList[0].id;
  const sw = stopwatch.value && typeof stopwatch.value.elapsedMs === 'number' ? stopwatch.value : EMPTY_STOPWATCH;

  appStore.set({
    memories: list<Memory>(memories.value),
    tasks: list<Task>(tasks.value),
    reminders: list<Reminder>(reminders.value),
    timers: timerList,
    selectedTimerId: selected,
    stopwatch: { ...EMPTY_STOPWATCH, ...sw, laps: list<number>(sw.laps) },
    hydrated: true,
  });

  let prev = appStore.get();
  let failedOnce = false;
  const write = (key: string, value: unknown) => {
    if (blocked.has(key)) return;
    saveJSON(key, value).catch(() => {
      if (!failedOnce) showToast('SAVE FAILED');
      failedOnce = true;
    });
  };
  appStore.subscribe(() => {
    const s = appStore.get();
    if (s.memories !== prev.memories) write('memories', s.memories);
    if (s.tasks !== prev.tasks) write('tasks', s.tasks);
    if (s.reminders !== prev.reminders) write('reminders', s.reminders);
    if (s.timers !== prev.timers || s.selectedTimerId !== prev.selectedTimerId) {
      write('timers', { timers: s.timers, selectedTimerId: s.selectedTimerId });
    }
    if (s.stopwatch !== prev.stopwatch) write('stopwatch', s.stopwatch);
    prev = s;
  });
  // shortcut: whole collections are rewritten on every change; move to expo-sqlite if lists reach thousands.
}
