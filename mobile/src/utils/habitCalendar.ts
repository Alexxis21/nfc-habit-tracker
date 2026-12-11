import { parseIsoDate, toIsoDate } from './challengeDates';

export type DayState = 'done' | 'partial' | 'missed' | 'off' | 'empty';

export type CompletionLevel = 'empty' | 'off' | 'none' | 'low' | 'high' | 'full';

export interface CalendarCell {
  date: string | null;      
  dayNumber: number | null;
  scans: number;
  state: DayState;
}

export interface HabitRules {
  dailyTarget: number;
  scheduledDays: number[];  
  createdOn: string;
}

const BLANK: CalendarCell = { date: null, dayNumber: null, scans: 0, state: 'empty' };

export function isoWeekday(date: Date): number {
  return date.getDay() === 0 ? 7 : date.getDay();
}

export function dayState(date: string, scans: number, rules: HabitRules, today: string): DayState {
  if (date > today || date < rules.createdOn) return 'empty';
  if (scans >= rules.dailyTarget) return 'done';
  if (scans > 0) return 'partial';
  if (!rules.scheduledDays.includes(isoWeekday(parseIsoDate(date)))) return 'off';
  if (date === today) return 'empty';
  return 'missed';
}

export function completionLevel(date: string, scheduled: number, completed: number, today: string): CompletionLevel {
  if (date > today) return 'empty';
  if (scheduled === 0) return 'off';
  if (completed === scheduled) return 'full';
  if (completed / scheduled >= 0.5) return 'high';
  if (completed > 0) return 'low';
  return date === today ? 'empty' : 'none';
}

export function monthLayout(month: string): (string | null)[][] {
  const first = parseIsoDate(`${month}-01`);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();

  const cells: (string | null)[] = [];
  for (let i = 1; i < isoWeekday(first); i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toIsoDate(new Date(first.getFullYear(), first.getMonth(), d)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function buildMonthGrid(
  month: string,
  days: { date: string; scans: number }[],
  rules: HabitRules,
  today: string,
): CalendarCell[][] {
    const scansByDate = new Map(days.map((d) => [d.date, d.scans]));
    return monthLayout(month).map((week) =>
    week.map((date) => {
      if (!date) return BLANK;
      const scans = scansByDate.get(date) ?? 0;
      return { date, dayNumber: Number(date.slice(8)), scans, state: dayState(date, scans, rules, today) };
    }),
  );
}

export function shiftMonth(month: string, delta: number): string {
  const first = parseIsoDate(`${month}-01`);
  return toIsoDate(new Date(first.getFullYear(), first.getMonth() + delta, 1)).slice(0, 7);
}

export function monthLabel(month: string): string {
  return parseIsoDate(`${month}-01`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}