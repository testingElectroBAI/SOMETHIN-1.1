import { storageData, storageFail, storageWrites, flush } from './fakes';
import test from 'node:test';
import assert from 'node:assert/strict';
import { appStore, hydrate } from '../src/data/appStore';
import { toastStore } from '../src/data/toast';

const K = (k: string) => `somethin:v1:${k}`;

test('hydrate loads good data, backs up corrupt data, and never overwrites an unreadable slice', async () => {
  const task = { id: 't1', title: 'kept', done: false, priority: 2, dueDate: null, createdAt: 1, updatedAt: 1, completedAt: null };
  storageData.set(K('tasks'), JSON.stringify([task]));
  storageData.set(K('memories'), '{not json');
  storageData.set(K('reminders'), JSON.stringify([{ id: 'r1' }]));
  storageFail.add(K('reminders')); // transient read failure

  await hydrate();
  const s = appStore.get();
  assert.equal(s.hydrated, true);
  assert.deepEqual(s.tasks.map((t) => t.id), ['t1']);
  assert.deepEqual(s.memories, []);
  assert.equal(storageData.get(K('memories:corrupt')), '{not json'); // raw copy kept
  assert.equal(s.timers.length, 1); // default timer is created on first run
  assert.equal(s.selectedTimerId, s.timers[0].id);
  assert.equal(toastStore.get().message, 'DATA LOAD FAILED');

  storageWrites.length = 0;
  appStore.set({ reminders: [{ id: 'new', title: 'x', remindAt: 1, done: false, notificationId: null, createdAt: 1, updatedAt: 1 }] });
  appStore.set({ tasks: [] });
  appStore.set({ memories: [{ id: 'm', title: 'm', content: '', tags: [], createdAt: 1, updatedAt: 1 }] });
  await flush();

  assert.ok(!storageWrites.includes(K('reminders')), 'unreadable slice must not be written back');
  assert.ok(storageWrites.includes(K('tasks')));
  assert.ok(storageWrites.includes(K('memories')));
  assert.deepEqual(JSON.parse(storageData.get(K('tasks')) as string), []);
  assert.equal(JSON.parse(storageData.get(K('reminders')) as string)[0].id, 'r1'); // original still on disk
});
