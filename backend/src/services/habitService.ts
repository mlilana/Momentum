import { prisma } from '../lib/prisma';

export function listHabits(userId: string) {
  return prisma.habit.findMany({
    where: { userId, archived: false },
    orderBy: { createdAt: 'asc' },
  });
}

export function createHabit(
  userId: string,
  data: { name: string; description?: string; color?: string }
) {
  return prisma.habit.create({
    data: {
      userId,
      name: data.name,
      description: data.description,
      color: data.color ?? '#4f46e5',
    },
  });
}

export async function updateHabit(
  userId: string,
  habitId: string,
  data: { name?: string; description?: string; color?: string; archived?: boolean }
) {
  // Ensure ownership before updating.
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) return null;
  return prisma.habit.update({ where: { id: habitId }, data });
}

export async function deleteHabit(userId: string, habitId: string) {
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) return false;
  await prisma.habit.delete({ where: { id: habitId } });
  return true;
}
