/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prismaMock } from '../singleton';
import { getLeaderboard } from '../../src/services/leaderboardService';

// Helper: build an entry on a day offset (in days) from a fixed "today".
const TODAY = new Date('2026-06-11T12:00:00.000Z');

function dayOffset(days: number): Date {
  const d = new Date(Date.UTC(2026, 5, 11));
  d.setUTCDate(d.getUTCDate() - days);
  return d;
}

describe('services/leaderboardService', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(TODAY);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('ranks members by current streak then by total completions', async () => {
    prismaMock.groupMember.findMany.mockResolvedValue([
      { userId: 'u1', user: { id: 'u1', name: 'Alice', email: 'a@x.com', avatarUrl: null } },
      { userId: 'u2', user: { id: 'u2', name: 'Bob', email: 'b@x.com', avatarUrl: null } },
    ] as never);

    // u1: 3-day streak (today, -1, -2). u2: only today (1-day streak).
    prismaMock.habitEntry.findMany
      .mockResolvedValueOnce([
        { date: dayOffset(0) },
        { date: dayOffset(1) },
        { date: dayOffset(2) },
      ] as never)
      .mockResolvedValueOnce([{ date: dayOffset(0) }] as never);

    const board = await getLeaderboard('u1');

    expect(board).toHaveLength(2);
    expect(board[0].userId).toBe('u1');
    expect(board[0].currentStreak).toBe(3);
    expect(board[0].completedCount).toBe(3);
    expect(board[1].userId).toBe('u2');
    expect(board[1].currentStreak).toBe(1);
  });

  it('counts a streak that started yesterday (today not yet logged)', async () => {
    prismaMock.groupMember.findMany.mockResolvedValue([
      { userId: 'u1', user: { id: 'u1', name: 'Alice', email: 'a@x.com', avatarUrl: null } },
    ] as never);

    prismaMock.habitEntry.findMany.mockResolvedValue([
      { date: dayOffset(1) },
      { date: dayOffset(2) },
    ] as never);

    const board = await getLeaderboard('u1');

    expect(board[0].currentStreak).toBe(2);
  });

  it('includes the requesting user even when they belong to no group', async () => {
    prismaMock.groupMember.findMany.mockResolvedValue([] as never);
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'u1',
      name: 'Solo',
      email: 's@x.com',
      avatarUrl: null,
    } as never);
    prismaMock.habitEntry.findMany.mockResolvedValue([] as never);

    const board = await getLeaderboard('u1');

    expect(board).toHaveLength(1);
    expect(board[0].userId).toBe('u1');
    expect(board[0].currentStreak).toBe(0);
    expect(board[0].completedCount).toBe(0);
  });

  it('falls back to email when a user has no name', async () => {
    prismaMock.groupMember.findMany.mockResolvedValue([
      { userId: 'u1', user: { id: 'u1', name: null, email: 'noname@x.com', avatarUrl: null } },
    ] as never);
    prismaMock.habitEntry.findMany.mockResolvedValue([] as never);

    const board = await getLeaderboard('u1');

    expect(board[0].name).toBe('noname@x.com');
  });
});
