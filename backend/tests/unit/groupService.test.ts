/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prismaMock } from '../singleton';
import {
  createGroup,
  joinGroup,
  listGroupsForUser,
} from '../../src/services/groupService';

describe('services/groupService', () => {
  describe('createGroup', () => {
    it('creates a group with the user as owner and a unique join code', async () => {
      prismaMock.group.findUnique.mockResolvedValue(null); // no collision
      prismaMock.group.create.mockResolvedValue({ id: 'g1', name: 'Team' } as never);

      await createGroup('u1', 'Team');

      const callArg = prismaMock.group.create.mock.calls[0][0] as any;
      expect(callArg.data.name).toBe('Team');
      expect(typeof callArg.data.joinCode).toBe('string');
      expect(callArg.data.joinCode).toHaveLength(6);
      expect(callArg.data.members.create).toEqual({ userId: 'u1', role: 'owner' });
    });
  });

  describe('joinGroup', () => {
    it('returns null when no group matches the join code', async () => {
      prismaMock.group.findUnique.mockResolvedValue(null);

      const result = await joinGroup('u1', 'ABCDEF');

      expect(result).toBeNull();
      expect(prismaMock.groupMember.upsert).not.toHaveBeenCalled();
    });

    it('upserts membership (uppercasing the code) and returns the group', async () => {
      prismaMock.group.findUnique
        .mockResolvedValueOnce({ id: 'g1', joinCode: 'ABCDEF' } as never)
        .mockResolvedValueOnce({ id: 'g1', name: 'Team', members: [] } as never);
      prismaMock.groupMember.upsert.mockResolvedValue({} as never);

      const result = await joinGroup('u1', 'abcdef');

      expect(prismaMock.group.findUnique).toHaveBeenCalledWith({
        where: { joinCode: 'ABCDEF' },
      });
      expect(prismaMock.groupMember.upsert).toHaveBeenCalledWith({
        where: { groupId_userId: { groupId: 'g1', userId: 'u1' } },
        update: {},
        create: { groupId: 'g1', userId: 'u1', role: 'member' },
      });
      expect(result).toMatchObject({ id: 'g1' });
    });
  });

  describe('listGroupsForUser', () => {
    it('queries groups the user is a member of, ordered by creation', async () => {
      prismaMock.group.findMany.mockResolvedValue([] as never);

      await listGroupsForUser('u1');

      expect(prismaMock.group.findMany).toHaveBeenCalledWith({
        where: { members: { some: { userId: 'u1' } } },
        include: { members: { include: { user: true } } },
        orderBy: { createdAt: 'asc' },
      });
    });
  });
});
