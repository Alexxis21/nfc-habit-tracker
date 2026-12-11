import { apiRequest } from './client';
import { getDeviceTimeZone } from '../utils/timeZone';

export type StatsRange = '7d' | '30d' | '90d';

export interface DayStatsDto {
  date: string;
  scans: number;
  completedHabits: number;
}

export interface CategoryStatsDto {
  category: string;
  categoryColor: string;
  scans: number;
}

export interface HabitStatsDto {
  habitId: number;
  title: string;
  icon: string;
  categoryColor: string;
  currentStreak: number;
  completionPercentage: number;
}

export interface StatsDto {
  range: string;
  totalScans: number;
  completionRatePercentage: number;
  days: DayStatsDto[];
  categoryBreakdown: CategoryStatsDto[];
  habits: HabitStatsDto[];
}

export interface DayScansDto {
  date: string;
  scans: number;
}

export interface HabitMonthDto {
  month: string;
  createdOn: string;
  days: DayScansDto[];
}

export interface MonthDayStatsDto {
  date: string;
  scheduled: number;
  completed: number;
}

export interface MonthStatsDto {
  month: string;
  firstHabitOn: string | null;
  days: MonthDayStatsDto[];
}

export function getStats(range: StatsRange): Promise<StatsDto> {
  return apiRequest<StatsDto>(
    `/stats?range=${range}&timeZone=${encodeURIComponent(getDeviceTimeZone())}`
  );
}

export function getHabitMonth(habitId: number, month?: string): Promise<HabitMonthDto> {
  const params = new URLSearchParams({ timeZone: getDeviceTimeZone() });
  if (month) params.set('month', month);
  return apiRequest<HabitMonthDto>(`/stats/habits/${habitId}/month?${params}`);
}

export function getMonthStats(month?: string): Promise<MonthStatsDto> {
  const params = new URLSearchParams({ timeZone: getDeviceTimeZone() });
  if (month) params.set('month', month);
  return apiRequest<MonthStatsDto>(`/stats/month?${params}`);
}