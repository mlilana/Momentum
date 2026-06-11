/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

// Return the authenticated user's profile.
export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.sub },
    select: { id: true, email: true, name: true, avatarUrl: true, provider: true },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
}
