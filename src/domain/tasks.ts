import { Task, TaskFilter } from './types';
import { dayMonthKey } from './time';

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.done) return (b.completedAt ?? 0) - (a.completedAt ?? 0);
    if (a.dueDate !== b.dueDate) {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    }
    return a.priority - b.priority || b.createdAt - a.createdAt;
  });
}

/** Today = open tasks due today or overdue, so nothing silently drops off the list. */
export function filterTasks(tasks: Task[], filter: TaskFilter, today: string): Task[] {
  const sorted = sortTasks(tasks);
  if (filter === 'done') return sorted.filter((t) => t.done);
  if (filter === 'today') return sorted.filter((t) => !t.done && t.dueDate !== null && t.dueDate <= today);
  return sorted;
}

/** Home dashboard: everything due today (including finished) plus open overdue tasks. */
export function dashboardTasks(tasks: Task[], today: string): Task[] {
  return sortTasks(
    tasks.filter((t) => t.dueDate === today || (!t.done && t.dueDate !== null && t.dueDate < today)),
  );
}

export function dueLabel(task: Task, today: string): string {
  if (!task.dueDate) return 'NO DATE';
  return task.dueDate === today ? 'TODAY' : dayMonthKey(task.dueDate);
}

export const taskMeta = (task: Task, today: string) => `${dueLabel(task, today)} · P${task.priority}`;

export const openCount = (tasks: Task[]) => tasks.filter((t) => !t.done).length;
