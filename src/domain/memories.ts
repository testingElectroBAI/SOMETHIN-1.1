import { Memory } from './types';
import { dayMonth } from './time';

export function parseTags(input: string): string[] {
  const tags = input
    .split(/[,\n]/)
    .map((t) => t.trim().replace(/^#+/, '').toLowerCase())
    .filter(Boolean)
    .map((t) => t.slice(0, 24));
  return [...new Set(tags)].slice(0, 8);
}

export const sortMemories = (items: Memory[]): Memory[] => [...items].sort((a, b) => b.createdAt - a.createdAt);

export function filterMemories(items: Memory[], query: string, tag: string | null): Memory[] {
  const q = query.trim().toLowerCase();
  return sortMemories(items).filter((m) => {
    if (tag && !m.tags.includes(tag)) return false;
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      m.content.toLowerCase().includes(q) ||
      m.tags.some((t) => t.includes(q))
    );
  });
}

/** Tags ordered by use, then alphabetically. */
export function allTags(items: Memory[]): string[] {
  const counts = new Map<string, number>();
  for (const m of items) for (const t of m.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

export const memoryMeta = (m: Memory): string =>
  m.tags.length ? `${dayMonth(m.createdAt)} · ${m.tags[0].toUpperCase()}` : dayMonth(m.createdAt);
