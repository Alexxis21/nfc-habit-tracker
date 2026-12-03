import { apiRequest } from './client';
import { getDeviceTimeZone } from '../utils/timeZone';

export interface LeaderboardEntryDto {
  rank: number;
  userId: number;
  displayName: string;
  streak: number;
  me: boolean;
}

export interface PointsLeaderboardEntryDto {
  rank: number;
  userId: number;
  displayName: string;
  points: number;
  me: boolean;
}

export function getLeaderboard(): Promise<LeaderboardEntryDto[]> {
  return apiRequest<LeaderboardEntryDto[]>(
    '/leaderboard?timeZone=' + encodeURIComponent(getDeviceTimeZone())
  );
}

export function getPointsLeaderboard(): Promise<PointsLeaderboardEntryDto[]> {
  return apiRequest<PointsLeaderboardEntryDto[]>('/leaderboard/points');
}