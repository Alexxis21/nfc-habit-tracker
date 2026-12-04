import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Habit } from '../types/habit';
import { planReminders } from '../utils/reminderPlan';

const ENABLED_KEY = 'reminders_enabled';
const ANDROID_CHANNEL_ID = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function areRemindersEnabled(): Promise<boolean> {
  return (await SecureStore.getItemAsync(ENABLED_KEY)) !== 'false';
}

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Habit reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function doSync(habits: Habit[]): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!(await areRemindersEnabled())) return;
  if (!(await ensurePermission())) return;

  for (const reminder of planReminders(habits, new Date())) {
    await Notifications.scheduleNotificationAsync({
      content: { title: reminder.title, body: reminder.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.date,
        channelId: ANDROID_CHANNEL_ID,
      },
    });
  }
}

let queue: Promise<void> = Promise.resolve();

export function syncReminders(habits: Habit[]): Promise<void> {
  queue = queue
    .then(() => doSync(habits))
    .catch((err) => console.warn('Could not sync reminders', err));
  return queue;
}

export async function setRemindersEnabled(enabled: boolean): Promise<boolean> {
  if (enabled && !(await ensurePermission())) {
    return false;
  }
  await SecureStore.setItemAsync(ENABLED_KEY, String(enabled));
  if (!enabled) {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
  return enabled;
}

export function clearReminders(): Promise<void> {
  return Notifications.cancelAllScheduledNotificationsAsync();
}