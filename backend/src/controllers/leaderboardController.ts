/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Request, Response } from 'express';
import * as leaderboardService from '../services/leaderboardService';

export async function get(req: Request, res: Response) {
  const board = await leaderboardService.getLeaderboard(req.user!.sub);
  res.json(board);
}
