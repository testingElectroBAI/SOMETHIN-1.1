import { notif, flush } from './fakes';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { appStore } from '../src/data/appStore';
import { capture } from '../src/actions/capture';
import { dateKey } from '../src/domain/time';

beforeEach(() => {
  appStore.set({ tasks: [], memories: [], reminders: [] });
  notif.scheduled.clear();
  notif.granted = true;
});

test('empty text is rejected everywhere', () => {
  for (const type of ['task', 'note', 'reminder'] as const) assert.equal(capture(type, '   ').ok, false);
  assert.equal(appStore.get().tasks.length + appStore.get().memories.length + appStore.get().reminders.length, 0);
});

test('task capture is due today at P2', () => {
  assert.ok(capture('task', '  buy milk ').ok);
  const t = appStore.get().tasks[0];
  assert.equal(t.title, 'buy milk');
  assert.equal(t.priority, 2);
  assert.equal(t.dueDate, dateKey(Date.now()));
});

test('note capture keeps the supplied tags and is untagged otherwise', () => {
  capture('note', 'idea', { tags: ['tech'] });
  capture('note', 'plain');
  const [plain, tagged] = appStore.get().memories;
  assert.deepEqual(tagged.tags, ['tech']);
  assert.deepEqual(plain.tags, []);
});

test('reminder capture needs a future time and schedules a notification', async () => {
  const past = capture('reminder', 'late', { remindAt: Date.now() - 1000 });
  assert.equal(past.ok, false);
  assert.equal(past.message, 'PICK A FUTURE TIME');
  assert.equal(appStore.get().reminders.length, 0);

  assert.ok(capture('reminder', 'soon', { remindAt: Date.now() + 3_600_000 }).ok);
  await flush();
  assert.equal(notif.scheduled.size, 1);
});
