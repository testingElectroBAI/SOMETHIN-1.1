const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const pad2 = (n: number) => String(n).padStart(2, '0');

export function dateKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Local noon of a day key; keeps pickers away from DST edges at midnight. */
export const keyToNoon = (key: string): number => keyToDate(key).setHours(12, 0, 0, 0);

export function dayMonth(ts: number): string {
  const d = new Date(ts);
  return `${pad2(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

export const dayMonthKey = (key: string) => dayMonth(keyToDate(key).getTime());

export function dayMonthYear(ts: number): string {
  return `${dayMonth(ts)} ${new Date(ts).getFullYear()}`;
}

export function clock(ts: number): string {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

export function headerStamp(ts: number): string {
  const d = new Date(ts);
  return `${DAYS[d.getDay()]} ${dayMonth(ts)} · ${clock(ts)}`;
}

/** Countdown readout. Rounds up so a fresh 25:00 timer shows 00:25:00 and ends exactly at 00:00:00. */
export function fmtHMS(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${pad2(Math.floor(total / 3600))}:${pad2(Math.floor((total % 3600) / 60))}:${pad2(total % 60)}`;
}

export function fmtStopwatch(ms: number): string {
  const cs = Math.floor(Math.max(0, ms) / 10);
  const s = Math.floor(cs / 100);
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}.${pad2(cs % 100)}`;
}

export function reminderLabel(ts: number, now: number): string {
  return dateKey(ts) === dateKey(now) ? clock(ts) : `${dayMonth(ts)} · ${clock(ts)}`;
}

/** Next 5-minute mark at least an hour ahead. */
export const defaultRemindAt = (now: number): number => Math.ceil((now + 3_600_000) / 300_000) * 300_000;

export const newId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
