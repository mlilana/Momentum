import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper: produce a Date at UTC midnight for "today minus n days".
function dayUtc(offset: number): Date {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - offset);
  return d;
}

async function main() {
  console.log('Seeding database...');

  // Demo user (matches the local "dev login" fallback in the backend)
  const user = await prisma.user.upsert({
    where: { email: 'demo@momentum.app' },
    update: {},
    create: {
      email: 'demo@momentum.app',
      name: 'Demo User',
      provider: 'seed',
      providerId: 'demo-user',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Demo',
    },
  });

  const second = await prisma.user.upsert({
    where: { email: 'alex@momentum.app' },
    update: {},
    create: {
      email: 'alex@momentum.app',
      name: 'Alex Rivera',
      provider: 'seed',
      providerId: 'alex-user',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Alex',
    },
  });

  // Habits for the demo user
  const habitSeeds = [
    { name: 'Drink Water', color: '#0ea5e9', description: '8 glasses a day' },
    { name: 'Read 20 min', color: '#f59e0b', description: 'Any book' },
    { name: 'Exercise', color: '#22c55e', description: '30 minutes' },
  ];

  for (const h of habitSeeds) {
    const habit = await prisma.habit.upsert({
      where: { id: `${user.id}-${h.name}` },
      update: {},
      create: {
        id: `${user.id}-${h.name}`,
        userId: user.id,
        name: h.name,
        description: h.description,
        color: h.color,
      },
    });

    // Create completed entries for a handful of recent days to show streaks/progress.
    const completedOffsets = [0, 1, 2, 4, 5, 7, 9];
    for (const offset of completedOffsets) {
      const date = dayUtc(offset);
      await prisma.habitEntry.upsert({
        where: { habitId_date: { habitId: habit.id, date } },
        update: { completed: true },
        create: { habitId: habit.id, date, completed: true },
      });
    }
  }

  // A shared group with both users
  const group = await prisma.group.upsert({
    where: { joinCode: 'MOMENTUM' },
    update: {},
    create: { name: 'Morning Crew', joinCode: 'MOMENTUM' },
  });

  for (const u of [user, second]) {
    await prisma.groupMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId: u.id } },
      update: {},
      create: {
        groupId: group.id,
        userId: u.id,
        role: u.id === user.id ? 'owner' : 'member',
      },
    });
  }

  console.log('Seed complete.');
  console.log(`  Demo user: ${user.email}`);
  console.log(`  Group join code: ${group.joinCode}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
