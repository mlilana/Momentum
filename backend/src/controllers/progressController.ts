/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Request, Response } from 'express';
import * as progressService from '../services/progressService';

export async function getMonth(req: Request, res: Response) {
  const now = new Date();
  const year = parseInt((req.query.year as string) ?? '', 10) || now.getUTCFullYear();
  const month = parseInt((req.query.month as string) ?? '', 10) || now.getUTCMonth() + 1;
  const grid = await progressService.getMonthProgress(req.user!.sub, year, month);
  res.json(grid);
}
