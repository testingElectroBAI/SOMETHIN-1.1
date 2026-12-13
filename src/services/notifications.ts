import * as Notifications from 'expo-notifications';

export type Channel = 'reminders' | 'timers';

Notifications.setNotificationHandler({
  // A finished timer in the foreground already shows the in-app toast, so skip the system banner for it.
  handleNotification: async (n) => {
    const timer = (n.request.content.data as { kind?: string } | undefined)?.kind === 'timer';
    return { shouldShowBanner: !timer, shouldShowList: !timer, shouldPlaySound: true, shouldSetBadge: false };
  },
});

export async function initNotifications(): Promise<void> {
  try {
    for (const [id, name] of [['reminders', 'Reminders'], ['timers', 'Timers']] as const) {
      await Notifications.setNotificationChannelAsync(id, {
        name,
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#F2F0EC',
      });
    }
  } catch {
    // Channels are best-effort; scheduling falls back to the default channel.
  }
}

export async function hasPermission(): Promise<boolean> {
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Prompts when the system still allows it. */
export async function ensurePermission(): Promise<boolean> {
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!cur.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

export interface ScheduleInput {
  title: string;
  body: string;
  at: number;
  channel: Channel;
  data: Record<string, unknown>;
}

/** `denied` is true only when the permission is what blocked scheduling. */
export async function scheduleAt(
  input: ScheduleInput,
  prompt = true,
): Promise<{ id: string | null; denied: boolean }> {
  if (input.at <= Date.now()) return { id: null, denied: false };
  const allowed = prompt ? await ensurePermission() : await hasPermission();
  if (!allowed) return { id: null, denied: true };
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: input.title, body: input.body, data: input.data, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(input.at),
        channelId: input.channel,
      },
    });
    return { id, denied: false };
  } catch {
    return { id: null, denied: false };
  }
}

export async function cancelNotification(id: string | null): Promise<void> {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Already fired or cleared.
  }
}

export async function listScheduled(): Promise<Notifications.NotificationRequest[]> {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch {
    return [];
  }
}
