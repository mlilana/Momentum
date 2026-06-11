/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prisma } from '../lib/prisma';

export interface ProgressDay {
  day: number; // day of month 1..daysInMonth
  date: string; // ISO date (UTC midnight)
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
  month: number; // 1-based
  daysInMonth: number;
  habits: HabitProgress[];
}

// Build a month grid of completion data for all of a user's habits.
export async function getMonthProgress(
  userId: string,
  year: number,
  month: number // 1-based
): Promise<ProgressGrid> {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month - 1, daysInMonth, 23, 59, 59));

  const habits = await prisma.habit.findMany({
    where: { userId, archived: false },
    orderBy: { createdAt: 'asc' },
    include: {
      entries: {
        where: { date: { gte: start, lte: end }, completed: true },
      },
    },
  });

  return {
    year,
    month,
    daysInMonth,
    habits: habits.map((h) => {
      const completedDays = new Set(h.entries.map((e) => new Date(e.date).getUTCDate()));
      const days: ProgressDay[] = [];
      for (let d = 1; d <= daysInMonth; d++) {
        days.push({
          day: d,
          date: new Date(Date.UTC(year, month - 1, d)).toISOString(),
          completed: completedDays.has(d),
        });
      }
      return { habitId: h.id, name: h.name, color: h.color, days };
    }),
  };
}
