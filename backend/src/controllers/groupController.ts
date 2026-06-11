/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Request, Response } from 'express';
import * as groupService from '../services/groupService';

export async function list(req: Request, res: Response) {
  const groups = await groupService.listGroupsForUser(req.user!.sub);
  res.json(groups);
}

export async function create(req: Request, res: Response) {
  const { name } = req.body ?? {};
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'name is required' });
  }
  const group = await groupService.createGroup(req.user!.sub, name);
  res.status(201).json(group);
}

export async function join(req: Request, res: Response) {
  const { joinCode } = req.body ?? {};
  if (!joinCode || typeof joinCode !== 'string') {
    return res.status(400).json({ error: 'joinCode is required' });
  }
  const group = await groupService.joinGroup(req.user!.sub, joinCode);
  if (!group) return res.status(404).json({ error: 'Group not found' });
  res.json(group);
}
