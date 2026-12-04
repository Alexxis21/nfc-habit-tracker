import { Habit } from '../types/habit';

export const REMINDER_DAYS_AHEAD = 7;

type Slot = Habit['timeOfDay'];

export const REMINDER_HOURS: Record<Slot, number> = {
  Morning: 8,
  Afternoon: 13,
  Evening: 17,
  'All day': 15,
};

const SLOT_TITLES: Record<Slot, string> = {
  Morning: 'Good morning! Time for your habits',
  Afternoon: 'Afternoon check-in',
  Evening: 'Evening habits',
  'All day': 'Still to do today',
};

export interface PlannedReminder {
  date: Date;
  title: string;
  body: string;
}

// Backend zapisuje dni tygodnia w ISO: 1 = poniedziałek ... 7 = niedziela.
// JavaScript getDay() zwraca 0 = niedziela ... 6 = sobota.
function isoWeekday(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

export function planReminders(habits: Habit[], now: Date): PlannedReminder[] {
  const reminders: PlannedReminder[] = [];
  const slots = Object.keys(REMINDER_HOURS) as Slot[];

  for (let offset = 0; offset < REMINDER_DAYS_AHEAD; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const weekday = isoWeekday(day);

    for (const slot of slots) {
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), REMINDER_HOURS[slot], 0, 0);
      if (at <= now) continue;

      const due = habits.filter(
        (h) =>
          h.remindersEnabled &&
          h.timeOfDay === slot &&
          h.scheduledDays.includes(weekday) &&
          !(offset === 0 && h.completedToday)
      );
      if (due.length === 0) continue;

      reminders.push({
        date: at,
        title: SLOT_TITLES[slot],
        body: due.map((h) => `${h.icon} ${h.title}`).join(', '),
      });
    }
  }

  return reminders.sort((a, b) => a.date.getTime() - b.date.getTime());
}