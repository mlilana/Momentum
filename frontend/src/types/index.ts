/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

export interface User {
  id: string;
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
  provider?: string;
}

export interface Habit {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  archived: boolean;
  createdAt: string;
}

export interface Quote {
  content: string;
  author: string;
  source: 'api' | 'fallback';
}

export interface ProgressDay {
  day: number;
  date: string;
  completed: boolean;
}

export interface HabitProgress {
  habitId: string;
  name: string;
  color: string;
  days: ProgressDay[];
}

export interface ProgressGrid {
  year: number;
  month: number;
  daysInMonth: number;
  habits: HabitProgress[];
}

export interface GroupMember {
  id: string;
  userId: string;
  role: string;
  user: User;
}

export interface Group {
  id: string;
  name: string;
  joinCode: string;
  members: GroupMember[];
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  completedCount: number;
  currentStreak: number;
}
