import { notif, flush } from './fakes';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { appStore, defaultTimer } from '../src/data/appStore';
import { toastStore } from '../src/data/toast';
import {
  addTimer, completeDueTimers, pause, removeTimer, reset, selectTimer, setDuration, start,
} from '../src/actions/timers';

const timers = () => appStore.get().timers;
let id: string;

beforeEach(() => {
  const t = defaultTimer('A');
  id = t.id;
  appStore.set({ timers: [t], selectedTimerId: id });
  notif.scheduled.clear();
  notif.granted = true;
  toastStore.set({ message: null });
});

test('start schedules the end alert; pause cancels it and keeps the remaining time', async () => {
  start(id);
  await flush();
  assert.equal(notif.scheduled.size, 1);
  const t = timers()[0];
  assert.equal(t.status, 'running');
  assert.equal([...notif.scheduled.values()][0].trigger.date.getTime(), t.endsAt);

  pause(id);
  await flush();
  assert.equal(notif.scheduled.size, 0);
  assert.equal(timers()[0].status, 'paused');
  assert.ok(timers()[0].remainingMs > 0 && timers()[0].remainingMs <= t.durationMs);
});

test('pausing before the alert finished scheduling leaves nothing scheduled', async () => {
  start(id);
  pause(id);
  await flush();
  assert.equal(notif.scheduled.size, 0);
});

test('reset and duration changes cancel the alert', async () => {
  start(id);
  await flush();
  reset(id);
  await flush();
  assert.equal(notif.scheduled.size, 0);
  assert.equal(timers()[0].status, 'idle');

  start(id);
  await flush();
  setDuration(id, 10 * 60_000);
  await flush();
  assert.equal(notif.scheduled.size, 0);
  assert.equal(timers()[0].durationMs, 600_000);
});

test('a timer that ended while the app was closed is marked done, with a toast only when announced', () => {
  appStore.set({ timers: [{ ...timers()[0], status: 'running', endsAt: Date.now() - 5000 }] });
  completeDueTimers(false);
  assert.equal(timers()[0].status, 'done');
  assert.equal(timers()[0].remainingMs, 0);
  assert.equal(toastStore.get().message, null);

  appStore.set({ timers: [{ ...timers()[0], status: 'running', endsAt: Date.now() - 1 }] });
  completeDueTimers(true);
  assert.equal(toastStore.get().message, 'TIMER COMPLETE');
});

test('selecting another timer drops an untouched blank draft but keeps a running one', () => {
  start(id);
  addTimer(); // new blank draft becomes selected; the running one stays
  assert.equal(timers().length, 2);
  const draft = appStore.get().selectedTimerId;
  selectTimer(id);
  assert.equal(timers().length, 1);
  assert.equal(appStore.get().selectedTimerId, id);
  assert.ok(!timers().some((t) => t.id === draft));

  addTimer();
  const second = appStore.get().selectedTimerId;
  start(second);
  selectTimer(id); // previous selection is running, so it stays
  assert.equal(timers().length, 2);
});

test('removing the last timer leaves a fresh one selected', () => {
  removeTimer(id);
  assert.equal(timers().length, 1);
  assert.notEqual(timers()[0].id, id);
  assert.equal(appStore.get().selectedTimerId, timers()[0].id);
});
