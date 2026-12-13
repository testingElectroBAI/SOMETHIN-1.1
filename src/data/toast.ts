import { createStore } from './createStore';

export const toastStore = createStore<{ message: string | null; n: number }>({ message: null, n: 0 });

let timeout: ReturnType<typeof setTimeout> | null = null;

export function showToast(message: string) {
  toastStore.set((s) => ({ message, n: s.n + 1 }));
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(() => toastStore.set({ message: null }), 2200);
}
