import { challengePhase, challengeTimeLabel } from '../challengeDates';

// Monday, 7 Dec 2026, 10:00 local time
const NOW = new Date(2026, 11, 7, 10, 0);

describe('challengePhase', () => {
  it('is upcoming before the start date', () => {
    expect(challengePhase('2026-12-10', '2026-12-20', NOW)).toBe('upcoming');
  });

  it('is active on the start and end day', () => {
    expect(challengePhase('2026-12-07', '2026-12-20', NOW)).toBe('active');
    expect(challengePhase('2026-12-01', '2026-12-07', NOW)).toBe('active');
  });

  it('is finished after the end date', () => {
    expect(challengePhase('2026-12-01', '2026-12-06', NOW)).toBe('finished');
  });
});

describe('challengeTimeLabel', () => {
  it('counts today as a day left', () => {
    expect(challengeTimeLabel('2026-12-06', '2026-12-20', NOW)).toBe('14 days left');
  });

  it('says last day on the end date', () => {
    expect(challengeTimeLabel('2026-12-01', '2026-12-07', NOW)).toBe('last day');
  });

  it('shows the start date for upcoming challenges', () => {
    expect(challengeTimeLabel('2026-12-10', '2026-12-20', NOW)).toBe('starts Dec 10');
  });

  it('shows the end date for finished challenges', () => {
    expect(challengeTimeLabel('2026-12-01', '2026-12-06', NOW)).toBe('ended Dec 6');
  });
});