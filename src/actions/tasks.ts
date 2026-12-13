import { appStore } from '../data/appStore';
import { Priority, Task } from '../domain/types';
import { newId } from '../domain/time';

export const MAX_TITLE = 200;

export function addTask(input: { title: string; priority?: Priority; dueDate?: string | null }): Task | null {
  const title = input.title.trim().slice(0, MAX_TITLE);
  if (!title) return null;
  const now = Date.now();
  const task: Task = {
    id: newId(),
    title,
    done: false,
    priority: input.priority ?? 2,
    dueDate: input.dueDate ?? null,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
  appStore.set((s) => ({ tasks: [task, ...s.tasks] }));
  return task;
}

export function updateTask(
  id: string,
  patch: { title: string; priority: Priority; dueDate: string | null },
): boolean {
  const title = patch.title.trim().slice(0, MAX_TITLE);
  if (!title) return false;
  appStore.set((s) => ({
    tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch, title, updatedAt: Date.now() } : t)),
  }));
  return true;
}

export function toggleTask(id: string): void {
  const now = Date.now();
  appStore.set((s) => ({
    tasks: s.tasks.map((t) =>
      t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : now, updatedAt: now } : t,
    ),
  }));
}

export function deleteTask(id: string): void {
  appStore.set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
}
