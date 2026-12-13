import test from 'node:test';
import assert from 'node:assert/strict';
import { Task, Memory, CountdownTimer } from './types';
import { filterTasks, dashboardTasks, sortTasks, taskMeta } from './tasks';
import { parseTags, filterMemories, allTags } from './memories';
import {
  startTimer, pauseTimer, resetTimer, completeIfDue, remainingMs, parseMinutes,
  stopwatchToggle, stopwatchLap, stopwatchReset, EMPTY_STOPWATCH, stopwatchElapsed,
} from './timers';
import { fmtHMS, fmtStopwatch, dateKey, defaultRemindAt } from './time';

const task = (o: Partial<Task>): Task => ({
  id: Math.random().toString(), title: 't', done: false, priority: 2, dueDate: null,
  createdAt: 1, updatedAt: 1, completedAt: null, ...o,
});
const mem = (o: Partial<Memory>): Memory => ({
  id: Math.random().toString(), title: 'm', content: '', tags: [], createdAt: 1, updatedAt: 1, ...o,
});
const timer = (o: Partial<CountdownTimer> = {}): CountdownTimer => ({
  id: 'x', name: 'x', durationMs: 60_000, status: 'idle', remainingMs: 60_000, endsAt: null,
  notificationId: null, createdAt: 1, ...o,
});

test('task views and ordering', () => {
  const today = '2026-12-13';
  const tasks = [
    task({ id: 'late', dueDate: '2026-12-20', priority: 1 }),
    task({ id: 'p2', dueDate: today, priority: 2 }),
    task({ id: 'p1', dueDate: today, priority: 1 }),
    task({ id: 'over', dueDate: '2026-12-10' }),
    task({ id: 'none' }),
    task({ id: 'done', done: true, dueDate: today, completedAt: 5 }),
  ];
  assert.deepEqual(sortTasks(tasks).map((t) => t.id), ['over', 'p1', 'p2', 'late', 'none', 'done']);
  assert.deepEqual(filterTasks(tasks, 'today', today).map((t) => t.id), ['over', 'p1', 'p2']);
  assert.deepEqual(filterTasks(tasks, 'done', today).map((t) => t.id), ['done']);
  assert.equal(filterTasks(tasks, 'all', today).length, 6);
  assert.deepEqual(dashboardTasks(tasks, today).map((t) => t.id), ['over', 'p1', 'p2', 'done']);
  assert.equal(taskMeta(tasks[1], today), 'TODAY · P2');
  assert.equal(taskMeta(tasks[0], today), '20 DEC · P1');
  assert.equal(taskMeta(tasks[4], today), 'NO DATE · P2');
});

test('memory tags, search and filter', () => {
  assert.deepEqual(parseTags(' #Tech, studio ,tech,, '), ['tech', 'studio']);
  const items = [
    mem({ id: 'a', title: 'Expo keystore', tags: ['tech'], createdAt: 3 }),
    mem({ id: 'b', title: 'Coffee ratio', content: '15g to 250ml', tags: ['personal'], createdAt: 2 }),
    mem({ id: 'c', title: 'Zine paper', tags: ['studio', 'tech'], createdAt: 1 }),
  ];
  assert.deepEqual(filterMemories(items, '', null).map((m) => m.id), ['a', 'b', 'c']);
  assert.deepEqual(filterMemories(items, '', 'tech').map((m) => m.id), ['a', 'c']);
  assert.deepEqual(filterMemories(items, '250ML', null).map((m) => m.id), ['b']);
  assert.deepEqual(filterMemories(items, 'stud', null).map((m) => m.id), ['c']);
  assert.deepEqual(allTags(items), ['tech', 'personal', 'studio']);
});

test('countdown survives pause, resume, background and completion', () => {
  let t = startTimer(timer(), 1000);
  assert.equal(t.endsAt, 61_000);
  assert.equal(remainingMs(t, 11_000), 50_000);
  t = pauseTimer(t, 11_000);
  assert.equal(t.status, 'paused');
  assert.equal(remainingMs(t, 999_999), 50_000); // paused time does not drain
  t = startTimer(t, 100_000);
  assert.equal(t.endsAt, 150_000);
  assert.equal(completeIfDue(t, 149_999).status, 'running');
  const done = completeIfDue(t, 500_000); // app was closed past the end
  assert.equal(done.status, 'done');
  assert.equal(remainingMs(done, 500_000), 0);
  assert.equal(startTimer(done, 1).endsAt, 60_001); // restart uses full duration
  assert.equal(resetTimer(t).remainingMs, 60_000);
});

test('formatting and input parsing', () => {
  assert.equal(fmtHMS(1_500_000), '00:25:00');
  assert.equal(fmtHMS(1), '00:00:01');
  assert.equal(fmtHMS(0), '00:00:00');
  assert.equal(fmtStopwatch(65_430), '01:05.43');
  assert.equal(parseMinutes(' 90 '), 90);
  for (const bad of ['', '0', '1000', '-5', '1.5', 'ab']) assert.equal(parseMinutes(bad), null);
  assert.equal(dateKey(new Date(2026, 11, 3, 23, 59).getTime()), '2026-12-03');
  const now = Date.now();
  const r = defaultRemindAt(now);
  assert.ok(r >= now + 3_600_000 && r % 300_000 === 0);
});

test('stopwatch laps and reset rules', () => {
  let s = stopwatchToggle(EMPTY_STOPWATCH, 1000);
  s = stopwatchLap(s, 3000);
  s = stopwatchLap(s, 4500);
  assert.deepEqual(s.laps, [2000, 3500]);
  assert.equal(stopwatchReset(s), s); // cannot reset while running
  s = stopwatchToggle(s, 5000);
  assert.equal(s.elapsedMs, 4000);
  assert.equal(stopwatchElapsed(s, 99_999), 4000);
  assert.equal(stopwatchLap(s, 6000).laps.length, 2); // no laps while stopped
  assert.deepEqual(stopwatchReset(s), EMPTY_STOPWATCH);
});
