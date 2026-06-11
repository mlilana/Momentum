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
import { toUtcDay, toggleEntry } from '../../src/services/entryService';

const habit = {
  id: 'h1',
  userId: 'u1',
  name: 'Read',
  description: null,
  color: '#4f46e5',
  archived: false,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

describe('services/entryService', () => {
  describe('toUtcDay', () => {
    it('normalizes a timestamp to UTC midnight', () => {
      const d = toUtcDay('2026-06-11T15:42:10.000Z');
      expect(d.toISOString()).toBe('2026-06-11T00:00:00.000Z');
    });

    it('accepts a Date instance', () => {
      const d = toUtcDay(new Date('2026-06-11T23:59:59.000Z'));
      expect(d.toISOString()).toBe('2026-06-11T00:00:00.000Z');
    });
  });

  describe('toggleEntry', () => {
    it('returns null when the habit is not owned by the user', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(null);

      const result = await toggleEntry('u1', 'h1', '2026-06-11');

      expect(result).toBeNull();
      expect(prismaMock.habitEntry.findUnique).not.toHaveBeenCalled();
    });

    it('creates a completed entry when none exists', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(habit as never);
      prismaMock.habitEntry.findUnique.mockResolvedValue(null);
      prismaMock.habitEntry.create.mockResolvedValue({} as never);

      const result = await toggleEntry('u1', 'h1', '2026-06-11');

      expect(prismaMock.habitEntry.create).toHaveBeenCalledWith({
        data: { habitId: 'h1', date: new Date('2026-06-11T00:00:00.000Z'), completed: true },
      });
      expect(result).toEqual({
        habitId: 'h1',
        date: new Date('2026-06-11T00:00:00.000Z'),
        completed: true,
      });
    });

    it('deletes an existing completed entry (toggling it off)', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(habit as never);
      prismaMock.habitEntry.findUnique.mockResolvedValue({
        id: 'e1',
        habitId: 'h1',
        date: new Date('2026-06-11T00:00:00.000Z'),
        completed: true,
        createdAt: new Date(),
      } as never);
      prismaMock.habitEntry.delete.mockResolvedValue({} as never);

      const result = await toggleEntry('u1', 'h1', '2026-06-11');

      expect(prismaMock.habitEntry.delete).toHaveBeenCalledWith({ where: { id: 'e1' } });
      expect(result).toMatchObject({ habitId: 'h1', completed: false });
    });

    it('marks an existing incomplete entry as completed', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(habit as never);
      prismaMock.habitEntry.findUnique.mockResolvedValue({
        id: 'e1',
        habitId: 'h1',
        date: new Date('2026-06-11T00:00:00.000Z'),
        completed: false,
        createdAt: new Date(),
      } as never);
      prismaMock.habitEntry.update.mockResolvedValue({
        id: 'e1',
        habitId: 'h1',
        date: new Date('2026-06-11T00:00:00.000Z'),
        completed: true,
        createdAt: new Date(),
      } as never);

      const result = await toggleEntry('u1', 'h1', '2026-06-11');

      expect(prismaMock.habitEntry.update).toHaveBeenCalledWith({
        where: { id: 'e1' },
        data: { completed: true },
      });
      expect(result).toMatchObject({ habitId: 'h1', completed: true });
    });
  });
});
