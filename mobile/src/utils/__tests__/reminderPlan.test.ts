import { planReminders } from '../reminderPlan';
import { Habit } from '../../types/habit';

const NOW = new Date(2026, 11, 2, 10, 0);

function habit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 1,
    templateId: 1,
    scheduledDays: [1, 2, 3, 4, 5, 6, 7],
    remindersEnabled: true,
    title: 'Water',
    category: 'Health',
    categoryColor: '#0EA5E9',
    streak: 0,
    targetDaysPerWeek: 7,
    icon: '💧',
    timeOfDay: 'Evening',
    dailyTargetCount: 1,
    todayCount: 0,
    completedToday: false,
    ...overrides,
  };
}

describe('planReminders', () => {
  it('planuje codzienny wieczorny nawyk na 7 kolejnych dni o 17:00, zaczynając od dziś', () => {
    const result = planReminders([habit()], NOW);

    expect(result).toHaveLength(7);
    expect(result[0].date).toEqual(new Date(2026, 11, 2, 17, 0));
    expect(result[6].date).toEqual(new Date(2026, 11, 8, 17, 0));
  });

  it('pomija dzisiejszą porę, która już minęła', () => {
    const result = planReminders([habit({ timeOfDay: 'Morning' })], NOW);

    expect(result).toHaveLength(6);
    expect(result[0].date).toEqual(new Date(2026, 11, 3, 8, 0));
  });

  it('nie przypomina dziś o nawyku już zaliczonym, ale przypomina od jutra', () => {
    const result = planReminders([habit({ completedToday: true })], NOW);

    expect(result).toHaveLength(6);
    expect(result[0].date).toEqual(new Date(2026, 11, 3, 17, 0));
  });

  it('przypomina tylko w zaplanowane dni (dni tygodnia w formacie ISO)', () => {
    const result = planReminders([habit({ scheduledDays: [1] })], NOW);

    expect(result).toHaveLength(1);
    expect(result[0].date).toEqual(new Date(2026, 11, 7, 17, 0));
  });

  it('niedziela (7) w ISO trafia na niedzielę w kalendarzu', () => {
    const result = planReminders([habit({ scheduledDays: [7] })], NOW);

    expect(result).toHaveLength(1);
    expect(result[0].date.getDay()).toBe(0); 
  });

  it('nie przypomina o nawyku z wyłączonymi przypomnieniami', () => {
    expect(planReminders([habit({ remindersEnabled: false })], NOW)).toEqual([]);
  });

  it('łączy nawyki z tej samej pory w jedno powiadomienie', () => {
    const result = planReminders(
      [habit({ id: 1, title: 'Water', icon: '💧' }), habit({ id: 2, title: 'Reading', icon: '📖' })],
      NOW
    );

    expect(result).toHaveLength(7);
    expect(result[0].body).toBe('💧 Water, 📖 Reading');
  });

  it('nawyk „All day” przypomina o 15:00, przed wieczornym o 17:00', () => {
    const result = planReminders(
      [habit({ id: 1, timeOfDay: 'Evening' }), habit({ id: 2, timeOfDay: 'All day', title: 'Steps', icon: '👟' })],
      NOW
    );

    expect(result[0].date).toEqual(new Date(2026, 11, 2, 15, 0));
    expect(result[0].title).toBe('Still to do today');
    expect(result[1].date).toEqual(new Date(2026, 11, 2, 17, 0));
  });
});