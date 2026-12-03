import { apiRequest } from './client';
import { getDeviceTimeZone } from '../utils/timeZone';

export interface LeaderboardEntryDto {
  rank: number;
  userId: number;
  displayName: string;
  streak: number;
  me: boolean;
}

export function getLeaderboard(): Promise<LeaderboardEntryDto[]> {
  return apiRequest<LeaderboardEntryDto[]>(
    '/leaderboard?timeZone=' + encodeURIComponent(getDeviceTimeZone())
  );
}