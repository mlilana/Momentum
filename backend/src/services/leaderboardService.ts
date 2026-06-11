/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prisma } from '../lib/prisma';

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  completedCount: number;
  currentStreak: number;
}

// Compute the longest current daily streak across all of a user's habits.
// A "streak day" = any habit completed that day. Counts back from today.
function computeCurrentStreak(completedDayKeys: Set<string>): number {
  let streak = 0;
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  // Allow the streak to start today OR yesterday (so it doesn't break before
  // the user logs today's habit).
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!completedDayKeys.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (completedDayKeys.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

async function statsForUser(userId: string): Promise<{ completedCount: number; currentStreak: number }> {
  const entries = await prisma.habitEntry.findMany({
    where: { completed: true, habit: { userId } },
    select: { date: true },
  });

  const dayKeys = new Set(entries.map((e) => new Date(e.date).toISOString().slice(0, 10)));
  return {
    completedCount: entries.length,
    currentStreak: computeCurrentStreak(dayKeys),
  };
}

// Leaderboard across all members of the groups a user belongs to.
export async function getLeaderboard(userId: string): Promise<LeaderboardEntry[]> {
  const memberships = await prisma.groupMember.findMany({
    where: { group: { members: { some: { userId } } } },
    include: { user: true },
  });

  // Deduplicate users across multiple shared groups.
  const uniqueUsers = new Map<string, { name: string; avatarUrl?: string | null }>();
  for (const m of memberships) {
    uniqueUsers.set(m.userId, { name: m.user.name ?? m.user.email, avatarUrl: m.user.avatarUrl });
  }
  // Always include the requesting user even if they're in no group.
  if (!uniqueUsers.has(userId)) {
    const me = await prisma.user.findUnique({ where: { id: userId } });
    if (me) uniqueUsers.set(userId, { name: me.name ?? me.email, avatarUrl: me.avatarUrl });
  }

  const results: LeaderboardEntry[] = [];
  for (const [uid, info] of uniqueUsers) {
    const stats = await statsForUser(uid);
    results.push({ userId: uid, name: info.name, avatarUrl: info.avatarUrl, ...stats });
  }

  // Rank by streak, then total completions.
  results.sort((a, b) => b.currentStreak - a.currentStreak || b.completedCount - a.completedCount);
  return results;
}
