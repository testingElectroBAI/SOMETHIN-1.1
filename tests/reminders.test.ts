import { notif, flush, inMinutes } from './fakes';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { appStore } from '../src/data/appStore';
import { addReminder, completeReminder, deleteReminder, syncReminders, updateReminder } from '../src/actions/reminders';

const reminders = () => appStore.get().reminders;

beforeEach(() => {
  appStore.set({ reminders: [] });
  notif.scheduled.clear();
  notif.granted = true;
  notif.canAskAgain = true;
});

test('add schedules one notification and records its id', async () => {
  const r = addReminder({ title: 'call', remindAt: inMinutes(60) });
  assert.ok(r);
  await flush();
  assert.equal(notif.scheduled.size, 1);
  assert.equal(reminders()[0].notificationId, [...notif.scheduled.keys()][0]);
});

test('editing reschedules: old notification is cancelled, exactly one remains', async () => {
  const r = addReminder({ title: 'a', remindAt: inMinutes(60) })!;
  await flush();
  const oldId = reminders()[0].notificationId;
  const later = inMinutes(120);
  assert.ok(updateReminder(r.id, { title: 'a', remindAt: later }));
  await flush();
  assert.equal(notif.scheduled.size, 1);
  assert.notEqual(reminders()[0].notificationId, oldId);
  assert.equal([...notif.scheduled.values()][0].trigger.date.getTime(), later);
});

test('an edit made while scheduling is still in flight leaves only the new schedule', async () => {
  const r = addReminder({ title: 'a', remindAt: inMinutes(60) })!;
  const later = inMinutes(90);
  updateReminder(r.id, { title: 'a', remindAt: later }); // before the first schedule resolves
  await flush();
  assert.equal(notif.scheduled.size, 1);
  assert.equal([...notif.scheduled.values()][0].trigger.date.getTime(), later);
});

test('complete and delete cancel the notification', async () => {
  const a = addReminder({ title: 'a', remindAt: inMinutes(60) })!;
  const b = addReminder({ title: 'b', remindAt: inMinutes(61) })!;
  await flush();
  assert.equal(notif.scheduled.size, 2);
  completeReminder(a.id);
  deleteReminder(b.id);
  await flush();
  assert.equal(notif.scheduled.size, 0);
  assert.equal(reminders().find((r) => r.id === a.id)?.done, true);
  assert.equal(reminders().find((r) => r.id === b.id), undefined);
});

test('denied permission still saves the reminder; sync schedules it once permission is granted', async () => {
  notif.granted = false;
  notif.canAskAgain = false;
  addReminder({ title: 'a', remindAt: inMinutes(60) });
  await flush();
  assert.equal(reminders().length, 1);
  assert.equal(reminders()[0].notificationId, null);
  assert.equal(notif.scheduled.size, 0);

  notif.granted = true;
  await syncReminders();
  assert.equal(notif.scheduled.size, 1);
  assert.ok(reminders()[0].notificationId);
});

test('sync repairs a cleared OS schedule and cancels orphans, leaving other notifications alone', async () => {
  addReminder({ title: 'a', remindAt: inMinutes(60) });
  await flush();
  notif.scheduled.clear(); // e.g. the OS dropped it
  notif.scheduled.set('orphan', { content: { data: { kind: 'reminder', id: 'gone' } }, trigger: { date: new Date(), channelId: 'reminders' } });
  notif.scheduled.set('timer', { content: { data: { kind: 'timer', id: 'x' } }, trigger: { date: new Date(), channelId: 'timers' } });
  await syncReminders();
  assert.ok(!notif.scheduled.has('orphan'));
  assert.ok(notif.scheduled.has('timer'));
  assert.equal([...notif.scheduled.values()].filter((r) => r.content.data?.kind === 'reminder').length, 1);
});

test('two overlapping syncs schedule a reminder only once', async () => {
  addReminder({ title: 'a', remindAt: inMinutes(60) });
  await flush();
  notif.scheduled.clear();
  await Promise.all([syncReminders(), syncReminders()]);
  await flush();
  assert.equal(notif.scheduled.size, 1);
});
