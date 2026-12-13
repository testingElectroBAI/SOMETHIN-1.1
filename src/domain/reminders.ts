import { Reminder } from './types';
import { dateKey } from './time';

/** Open reminders, soonest first (overdue ones stay at the top until completed). */
export const openReminders = (items: Reminder[]): Reminder[] =>
  items.filter((r) => !r.done).sort((a, b) => a.remindAt - b.remindAt);

export const todayReminderCount = (items: Reminder[], now: number): number =>
  openReminders(items).filter((r) => dateKey(r.remindAt) === dateKey(now)).length;
