const DAY_MS = 24 * 60 * 60 * 1000;

export type ChallengePhase = 'upcoming' | 'active' | 'finished';

export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function startOfToday(now: Date = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

export function challengePhase(startDate: string, endDate: string, now: Date = new Date()): ChallengePhase {
  const today = startOfToday(now);
  if (today < parseIsoDate(startDate)) return 'upcoming';
  if (today > parseIsoDate(endDate)) return 'finished';
  return 'active';
}

export function formatShortDate(value: string): string {
  return parseIsoDate(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function challengeTimeLabel(startDate: string, endDate: string, now: Date = new Date()): string {
  switch (challengePhase(startDate, endDate, now)) {
    case 'upcoming':
      return `starts ${formatShortDate(startDate)}`;
    case 'finished':
      return `ended ${formatShortDate(endDate)}`;
    case 'active': {
      const left = daysBetween(startOfToday(now), parseIsoDate(endDate)) + 1;
      return left === 1 ? 'last day' : `${left} days left`;
    }
  }
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}