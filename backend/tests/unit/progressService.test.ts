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
import { getMonthProgress } from '../../src/services/progressService';

describe('services/progressService', () => {
  it('builds a full month grid with completion flags per day', async () => {
    // June 2026 has 30 days. One habit completed on the 11th.
    prismaMock.habit.findMany.mockResolvedValue([
      {
        id: 'h1',
        name: 'Read',
        color: '#abc',
        entries: [{ date: new Date('2026-06-11T00:00:00.000Z') }],
      },
    ] as never);

    const grid = await getMonthProgress('u1', 2026, 6);

    expect(grid.year).toBe(2026);
    expect(grid.month).toBe(6);
    expect(grid.daysInMonth).toBe(30);
    expect(grid.habits).toHaveLength(1);

    const habit = grid.habits[0];
    expect(habit.habitId).toBe('h1');
    expect(habit.days).toHaveLength(30);

    const day11 = habit.days.find((d) => d.day === 11);
    expect(day11?.completed).toBe(true);
    expect(day11?.date).toBe('2026-06-11T00:00:00.000Z');

    const day10 = habit.days.find((d) => d.day === 10);
    expect(day10?.completed).toBe(false);
  });

  it('queries only active habits within the month boundaries', async () => {
    prismaMock.habit.findMany.mockResolvedValue([] as never);

    await getMonthProgress('u1', 2026, 2); // February 2026 -> 28 days

    const callArg = prismaMock.habit.findMany.mock.calls[0][0] as any;
    expect(callArg.where.userId).toBe('u1');
    expect(callArg.where.archived).toBe(false);
    expect(callArg.include.entries.where.date.gte).toEqual(
      new Date(Date.UTC(2026, 1, 1))
    );
    expect(callArg.include.entries.where.completed).toBe(true);
  });

  it('returns an empty habits array when the user has no habits', async () => {
    prismaMock.habit.findMany.mockResolvedValue([] as never);

    const grid = await getMonthProgress('u1', 2026, 6);

    expect(grid.habits).toEqual([]);
    expect(grid.daysInMonth).toBe(30);
  });
});
