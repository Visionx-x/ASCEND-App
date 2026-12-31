import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { completionPct, dayKey, scheduledOn, shiftDay } from './game.js';

export const canRemind = () => Capacitor.isNativePlatform();

export async function askPermission() {
  const res = await LocalNotifications.requestPermissions();
  return res.display === 'granted';
}

// Books the next 7 days; called again whenever missions change
export async function syncReminders(state) {
  if (!canRemind()) return;
  try {
    await LocalNotifications.cancel({ notifications: Array.from({ length: 7 }, (_, i) => ({ id: i + 1 })) });
    if (!state.reminder.on) return;
    const [hour, minute] = state.reminder.time.split(':').map(Number);
    const notifications = [];
    for (let i = 0; i < 7; i++) {
      const key = shiftDay(dayKey(), i);
      if (i === 0 && completionPct(state) === 100) continue;
      if (!state.missions.some((m) => scheduledOn(m, key))) continue;
      const [y, mo, d] = key.split('-').map(Number);
      const at = new Date(y, mo - 1, d, hour, minute);
      if (at > new Date()) notifications.push({ id: i + 1, title: 'ASCEND', body: 'Your missions are waiting, warrior.', schedule: { at, allowWhileIdle: true } });
    }
    if (notifications.length) await LocalNotifications.schedule({ notifications });
  } catch (e) {
    console.warn('Reminder not scheduled', e);
  }
}
