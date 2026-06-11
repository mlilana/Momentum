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
import {
  listHabits,
  createHabit,
  updateHabit,
  deleteHabit,
} from '../../src/services/habitService';

const baseHabit = {
  id: 'h1',
  userId: 'u1',
  name: 'Read',
  description: null,
  color: '#4f46e5',
  archived: false,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

describe('services/habitService', () => {
  describe('listHabits', () => {
    it('returns only the active habits for the user, ordered by createdAt', async () => {
      prismaMock.habit.findMany.mockResolvedValue([baseHabit] as never);

      const result = await listHabits('u1');

      expect(prismaMock.habit.findMany).toHaveBeenCalledWith({
        where: { userId: 'u1', archived: false },
        orderBy: { createdAt: 'asc' },
      });
      expect(result).toEqual([baseHabit]);
    });
  });

  describe('createHabit', () => {
    it('creates a habit with the provided fields', async () => {
      prismaMock.habit.create.mockResolvedValue(baseHabit as never);

      await createHabit('u1', { name: 'Read', description: 'books', color: '#fff' });

      expect(prismaMock.habit.create).toHaveBeenCalledWith({
        data: { userId: 'u1', name: 'Read', description: 'books', color: '#fff' },
      });
    });

    it('falls back to the default color when none is provided', async () => {
      prismaMock.habit.create.mockResolvedValue(baseHabit as never);

      await createHabit('u1', { name: 'Read' });

      expect(prismaMock.habit.create).toHaveBeenCalledWith({
        data: {
          userId: 'u1',
          name: 'Read',
          description: undefined,
          color: '#4f46e5',
        },
      });
    });
  });

  describe('updateHabit', () => {
    it('returns null and does not update when the habit is not owned', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(null);

      const result = await updateHabit('u1', 'h1', { name: 'New' });

      expect(result).toBeNull();
      expect(prismaMock.habit.update).not.toHaveBeenCalled();
    });

    it('updates the habit when ownership is verified', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(baseHabit as never);
      prismaMock.habit.update.mockResolvedValue({ ...baseHabit, name: 'New' } as never);

      const result = await updateHabit('u1', 'h1', { name: 'New' });

      expect(prismaMock.habit.findFirst).toHaveBeenCalledWith({
        where: { id: 'h1', userId: 'u1' },
      });
      expect(prismaMock.habit.update).toHaveBeenCalledWith({
        where: { id: 'h1' },
        data: { name: 'New' },
      });
      expect(result).toMatchObject({ name: 'New' });
    });
  });

  describe('deleteHabit', () => {
    it('returns false and does not delete when the habit is not owned', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(null);

      const result = await deleteHabit('u1', 'h1');

      expect(result).toBe(false);
      expect(prismaMock.habit.delete).not.toHaveBeenCalled();
    });

    it('deletes the habit and returns true when ownership is verified', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(baseHabit as never);
      prismaMock.habit.delete.mockResolvedValue(baseHabit as never);

      const result = await deleteHabit('u1', 'h1');

      expect(prismaMock.habit.delete).toHaveBeenCalledWith({ where: { id: 'h1' } });
      expect(result).toBe(true);
    });
  });
});
