import { appStore } from '../data/appStore';
import { Memory } from '../domain/types';
import { newId } from '../domain/time';

const MAX_TITLE = 200;
const MAX_CONTENT = 10_000;

export function addMemory(input: { title: string; content?: string; tags?: string[] }): Memory | null {
  const title = input.title.trim().slice(0, MAX_TITLE);
  if (!title) return null;
  const now = Date.now();
  const memory: Memory = {
    id: newId(),
    title,
    content: (input.content ?? '').trim().slice(0, MAX_CONTENT),
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
  };
  appStore.set((s) => ({ memories: [memory, ...s.memories] }));
  return memory;
}

export function updateMemory(id: string, patch: { title: string; content: string; tags: string[] }): boolean {
  const title = patch.title.trim().slice(0, MAX_TITLE);
  if (!title) return false;
  const content = patch.content.trim().slice(0, MAX_CONTENT);
  appStore.set((s) => ({
    memories: s.memories.map((m) =>
      m.id === id ? { ...m, title, content, tags: patch.tags, updatedAt: Date.now() } : m,
    ),
  }));
  return true;
}

export function deleteMemory(id: string): void {
  appStore.set((s) => ({ memories: s.memories.filter((m) => m.id !== id) }));
}
