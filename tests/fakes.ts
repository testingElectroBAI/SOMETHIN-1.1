// In-memory stand-ins for the two native modules the app logic touches. Import this file FIRST in a test.
import Module from 'node:module';

const tick = () => new Promise<void>((r) => setImmediate(r));

export const storageData = new Map<string, string>();
export const storageFail = new Set<string>(); // keys whose reads throw
export const storageWrites: string[] = [];

const AsyncStorage = {
  async getItem(k: string) {
    if (storageFail.has(k)) throw new Error('io error');
    return storageData.has(k) ? (storageData.get(k) as string) : null;
  },
  async setItem(k: string, v: string) {
    storageWrites.push(k);
    storageData.set(k, v);
  },
};

interface Req { content: { data?: { kind?: string; id?: string } }; trigger: { date: Date; channelId: string } }

export const notif = {
  granted: true,
  canAskAgain: true,
  counter: 0,
  scheduled: new Map<string, Req>(),
};

const Notifications = {
  setNotificationHandler() {},
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  async setNotificationChannelAsync() {},
  async getPermissionsAsync() {
    return { granted: notif.granted, canAskAgain: notif.canAskAgain };
  },
  async requestPermissionsAsync() {
    return { granted: notif.granted };
  },
  async scheduleNotificationAsync(req: Req) {
    await tick(); // real scheduling is async; this is what makes the race tests meaningful
    const id = `n${++notif.counter}`;
    notif.scheduled.set(id, req);
    return id;
  },
  async cancelScheduledNotificationAsync(id: string) {
    notif.scheduled.delete(id);
  },
  async getAllScheduledNotificationsAsync() {
    return [...notif.scheduled].map(([identifier, r]) => ({ identifier, content: r.content, trigger: r.trigger }));
  },
};

const stubs: Record<string, unknown> = {
  '@react-native-async-storage/async-storage': { __esModule: true, default: AsyncStorage },
  'expo-notifications': Notifications,
};
const M = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown };
const original = M._load;
M._load = function (request, ...rest) {
  return request in stubs ? stubs[request] : original.call(this, request, ...rest);
};

export const flush = () => new Promise<void>((r) => setTimeout(r, 30));
export const inMinutes = (m: number) => Date.now() + m * 60_000;
