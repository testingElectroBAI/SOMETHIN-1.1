import { CaptureType } from '../domain/types';
import { dateKey, defaultRemindAt } from '../domain/time';
import { addTask } from './tasks';
import { addMemory } from './memories';
import { addReminder } from './reminders';

export interface CaptureResult {
  ok: boolean;
  message: string;
}

/** Single entry point for creating a task, memory or reminder from free text. */
export function capture(
  type: CaptureType,
  text: string,
  opts: { remindAt?: number; tags?: string[] } = {},
): CaptureResult {
  if (!text.trim()) return { ok: false, message: 'NOTHING TO SAVE' };
  const now = Date.now();
  if (type === 'task') {
    addTask({ title: text, priority: 2, dueDate: dateKey(now) });
    return { ok: true, message: 'TASK ADDED' };
  }
  if (type === 'note') {
    addMemory({ title: text, tags: opts.tags });
    return { ok: true, message: 'SAVED TO MEMORIES' };
  }
  const remindAt = opts.remindAt ?? defaultRemindAt(now);
  if (remindAt <= now) return { ok: false, message: 'PICK A FUTURE TIME' };
  addReminder({ title: text, remindAt });
  return { ok: true, message: 'REMINDER ADDED' };
}
