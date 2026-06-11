/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prisma } from '../lib/prisma';

// Generate a short, readable join code.
function generateJoinCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function createGroup(userId: string, name: string) {
  let joinCode = generateJoinCode();
  // Avoid (unlikely) collisions.
  while (await prisma.group.findUnique({ where: { joinCode } })) {
    joinCode = generateJoinCode();
  }

  return prisma.group.create({
    data: {
      name,
      joinCode,
      members: { create: { userId, role: 'owner' } },
    },
    include: { members: { include: { user: true } } },
  });
}

export async function joinGroup(userId: string, joinCode: string) {
  const group = await prisma.group.findUnique({ where: { joinCode: joinCode.toUpperCase() } });
  if (!group) return null;

  await prisma.groupMember.upsert({
    where: { groupId_userId: { groupId: group.id, userId } },
    update: {},
    create: { groupId: group.id, userId, role: 'member' },
  });

  return prisma.group.findUnique({
    where: { id: group.id },
    include: { members: { include: { user: true } } },
  });
}

export function listGroupsForUser(userId: string) {
  return prisma.group.findMany({
    where: { members: { some: { userId } } },
    include: { members: { include: { user: true } } },
    orderBy: { createdAt: 'asc' },
  });
}
