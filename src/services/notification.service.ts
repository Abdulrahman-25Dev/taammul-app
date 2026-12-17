import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const REMINDER_TYPE = "daily-reflection-reminder";
const CHANNEL_ID = "daily-reminders";

const DAILY_REMINDERS = [
  {
    hour: 8,
    minute: 0,
    title: "صباح التأمل 🌿",
    body: "ابدأ يومك بآية من كتاب الله، وتأمل في معانيها.",
  },
  {
    hour: 14,
    minute: 0,
    title: "وقفة تأمل",
    body: "خذ استراحة قصيرة، لعل آية واحدة تغيّر نظرتك ليومك.",
  },
  {
    hour: 20,
    minute: 0,
    title: "مساؤك تدبر",
    body: "اختم يومك بخاطرة قرآنية أو فائدة تستحق التدوين.",
  },
];

async function setupNotificationChannel() {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "التذكيرات اليومية",
    description: "تذكيرات يومية للتأمل والتدبر",
    importance: 3,
    vibrationPattern: [0, 250, 250, 250],
  });
}

async function hasNotificationPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();

  if (settings.granted) return true;

  const result = await Notifications.requestPermissionsAsync();
  return result.granted;
}

export async function enableDailyReminders(): Promise<boolean> {
  try {
    await setupNotificationChannel();

    const hasPermission = await hasNotificationPermission();

    if (!hasPermission) return false;

    // إزالة أي تذكيرات سابقة تابعة لهذه الخدمة
    await cancelDailyReminders();

    for (const reminder of DAILY_REMINDERS) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: reminder.body,
          data: { type: REMINDER_TYPE },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: reminder.hour,
          minute: reminder.minute,
          ...(Platform.OS === "android" && {
            channelId: CHANNEL_ID,
          }),
        },
      });
    }

    return true;
  } catch (error) {
    console.error("Failed to enable daily reminders:", error);
    return false;
  }
}

export async function cancelDailyReminders(): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();

    const ourReminders = scheduled.filter(
      (notification) => notification.content.data?.type === REMINDER_TYPE,
    );

    await Promise.all(
      ourReminders.map((notification) =>
        Notifications.cancelScheduledNotificationAsync(notification.identifier),
      ),
    );
  } catch (error) {
    console.error("Failed to cancel daily reminders:", error);
    throw error;
  }
}
