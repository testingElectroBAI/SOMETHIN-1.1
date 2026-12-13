import { appStore } from '../data/appStore';
import { showToast } from '../data/toast';
import { Reminder } from '../domain/types';
import { newId } from '../domain/time';
import { cancelNotification, listScheduled, scheduleAt } from '../services/notifications';

const MAX_TITLE = 200;
let inFlight = 0;

const find = (id: string) => appStore.get().reminders.find((r) => r.id === id);

function patch(id: string, p: Partial<Reminder>) {
  appStore.set((s) => ({ reminders: s.reminders.map((r) => (r.id === id ? { ...r, ...p } : r)) }));
}

/** Schedules the OS notification, then records its id unless the reminder changed meanwhile. */
async function schedule(r: Reminder, prompt: boolean): Promise<void> {
  inFlight++;
  try {
    const { id, denied } = await scheduleAt(
      { title: r.title, body: 'Reminder', at: r.remindAt, channel: 'reminders', data: { kind: 'reminder', id: r.id } },
      prompt,
    );
    if (denied && prompt) showToast('NOTIFICATIONS OFF · SAVED WITHOUT ALERT');
    const cur = find(r.id);
    if (!cur || cur.done || cur.remindAt !== r.remindAt || cur.title !== r.title) {
      await cancelNotification(id);
      return;
    }
    if (id) patch(r.id, { notificationId: id });
  } finally {
    inFlight--;
  }
}

export function addReminder(input: { title: string; remindAt: number }): Reminder | null {
  const title = input.title.trim().slice(0, MAX_TITLE);
  if (!title) return null;
  const now = Date.now();
  const reminder: Reminder = {
    id: newId(),
    title,
    remindAt: input.remindAt,
    done: false,
    notificationId: null,
    createdAt: now,
    updatedAt: now,
  };
  appStore.set((s) => ({ reminders: [reminder, ...s.reminders] }));
  void schedule(reminder, true);
  return reminder;
}

export function updateReminder(id: string, input: { title: string; remindAt: number }): boolean {
  const title = input.title.trim().slice(0, MAX_TITLE);
  const old = find(id);
  if (!title || !old) return false;
  void cancelNotification(old.notificationId);
  const next: Reminder = { ...old, title, remindAt: input.remindAt, notificationId: null, updatedAt: Date.now() };
  patch(id, next);
  if (!next.done) void schedule(next, true);
  return true;
}

export function completeReminder(id: string): void {
  const old = find(id);
  if (!old) return;
  void cancelNotification(old.notificationId);
  patch(id, { done: true, notificationId: null, updatedAt: Date.now() });
}

export function deleteReminder(id: string): void {
  const old = find(id);
  if (!old) return;
  void cancelNotification(old.notificationId);
  appStore.set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));
}

/**
 * Makes the OS schedule match the stored reminders: cancels notifications whose reminder is gone,
 * done or past, and (re)schedules open future reminders that lost theirs (reinstall, cleared
 * notifications, permission granted later). Never prompts.
 */
let syncing = false;

export async function syncReminders(): Promise<void> {
  if (syncing) return;
  syncing = true;
  try {
    await runSync();
  } finally {
    syncing = false;
  }
}

async function runSync(): Promise<void> {
  const scheduled = await listScheduled();
  if (inFlight > 0) return;
  const now = Date.now();
  const byId = new Set(scheduled.map((n) => n.identifier));
  const { reminders } = appStore.get();
  const live = new Set(
    reminders.filter((r) => !r.done && r.remindAt > now && r.notificationId).map((r) => r.notificationId as string),
  );
  for (const n of scheduled) {
    if ((n.content.data as { kind?: string } | undefined)?.kind === 'reminder' && !live.has(n.identifier)) {
      await cancelNotification(n.identifier);
    }
  }
  for (const r of reminders) {
    if (r.done || r.remindAt <= now) {
      if (r.notificationId) patch(r.id, { notificationId: null });
    } else if (!r.notificationId || !byId.has(r.notificationId)) {
      await schedule(r, false);
    }
  }
}
