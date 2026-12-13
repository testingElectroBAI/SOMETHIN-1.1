import { createStore } from './createStore';
import { Tab, TaskFilter } from '../domain/types';

export type Sheet =
  | { kind: 'quick' }
  | { kind: 'task'; id: string }
  | { kind: 'memory'; id: string }
  | { kind: 'reminder'; id: string }
  | { kind: 'timer'; id: string };

export interface UiState {
  tab: Tab;
  sheet: Sheet | null;
  // Screen state lives here so it survives switching tabs.
  memoryQuery: string;
  memoryTag: string | null;
  taskFilter: TaskFilter;
  timerMode: 'countdown' | 'stopwatch';
}

export const uiStore = createStore<UiState>({
  tab: 'home',
  sheet: null,
  memoryQuery: '',
  memoryTag: null,
  taskFilter: 'all',
  timerMode: 'countdown',
});

export const setUi = (patch: Partial<UiState>) => uiStore.set(patch);
export const go = (tab: Tab) => uiStore.set({ tab, sheet: null });
export const openSheet = (sheet: Sheet) => uiStore.set({ sheet });
export const closeSheet = () => uiStore.set({ sheet: null });
