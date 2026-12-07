import { apiRequest } from './client';

export type ChallengeParticipantStatus = 'INVITED' | 'JOINED';

export interface ChallengeSummaryDto {
  id: number;
  title: string;
  templateTitle: string;
  templateIcon: string;
  targetValue: number;
  startDate: string; // 'YYYY-MM-DD'
  endDate: string;   // 'YYYY-MM-DD'
  creatorName: string;
  myStatus: ChallengeParticipantStatus;
}

export interface ChallengeStandingDto {
  rank: number;
  userId: number;
  displayName: string;
  scans: number;
  completed: boolean;
  me: boolean;
}

export interface ChallengeDetailsDto {
  challenge: ChallengeSummaryDto;
  standings: ChallengeStandingDto[];
  invitedNames: string[];
}

export interface CreateChallengePayload {
  title: string;
  templateId: number;
  targetValue: number;
  startDate: string;
  endDate: string;
  inviteeIds: number[];
}

export function getChallenges(): Promise<ChallengeDetailsDto[]> {
  return apiRequest<ChallengeDetailsDto[]>('/challenges');
}

export function createChallenge(payload: CreateChallengePayload): Promise<ChallengeSummaryDto> {
  return apiRequest<ChallengeSummaryDto>('/challenges', { method: 'POST', body: payload });
}

export function acceptChallenge(id: number): Promise<ChallengeSummaryDto> {
  return apiRequest<ChallengeSummaryDto>(`/challenges/${id}/accept`, { method: 'PUT' });
}

export function declineChallenge(id: number): Promise<void> {
  return apiRequest<void>(`/challenges/${id}/invitation`, { method: 'DELETE' });
}

export function countChallengeInvitations(challenges: ChallengeDetailsDto[]): number {
  return challenges.filter((c) => c.challenge.myStatus === 'INVITED').length;
}