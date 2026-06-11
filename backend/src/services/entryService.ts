/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prisma } from '../lib/prisma';

// Normalize any date to UTC midnight so a "day" is unambiguous.
export function toUtcDay(input: Date | string): Date {
  const d = new Date(input);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

// Toggle completion for a habit on a given day. Returns the resulting state.
export async function toggleEntry(userId: string, habitId: string, date: Date | string) {
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) return null;

  const day = toUtcDay(date);
  const existing = await prisma.habitEntry.findUnique({
    where: { habitId_date: { habitId, date: day } },
  });

  if (existing) {
    // Flip completed flag; if it would become "uncompleted" we simply delete it.
    if (existing.completed) {
      await prisma.habitEntry.delete({ where: { id: existing.id } });
      return { habitId, date: day, completed: false };
    }
    const updated = await prisma.habitEntry.update({
      where: { id: existing.id },
      data: { completed: true },
    });
    return { habitId, date: day, completed: updated.completed };
  }

  await prisma.habitEntry.create({ data: { habitId, date: day, completed: true } });
  return { habitId, date: day, completed: true };
}
