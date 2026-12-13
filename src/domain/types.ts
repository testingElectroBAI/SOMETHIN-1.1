export type Priority = 1 | 2 | 3;

export interface Memory {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: Priority;
  /** Local calendar day, YYYY-MM-DD. */
  dueDate: string | null;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export interface Reminder {
  id: string;
  title: string;
  remindAt: number;
  done: boolean;
  /** OS-level scheduled notification id; null when not scheduled. */
  notificationId: string | null;
  createdAt: number;
  updatedAt: number;
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

export interface CountdownTimer {
  id: string;
  name: string;
  durationMs: number;
  status: TimerStatus;
  /** Valid when not running. */
  remainingMs: number;
  /** Absolute wall-clock end; valid only while running. */
  endsAt: number | null;
  notificationId: string | null;
  createdAt: number;
}

export interface Stopwatch {
  elapsedMs: number;
  /** Wall-clock start of the current run; null when stopped. */
  startedAt: number | null;
  /** Cumulative elapsed time at each lap, oldest first. */
  laps: number[];
}

export type TaskFilter = 'all' | 'today' | 'done';
export type CaptureType = 'task' | 'note' | 'reminder';
export type Tab = 'home' | 'memories' | 'tasks' | 'timers';
