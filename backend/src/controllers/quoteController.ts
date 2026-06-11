/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Request, Response } from 'express';
import { getQuoteOfTheDay } from '../services/quoteService';

// PUBLIC endpoint — intentionally requires no authentication.
export async function getQuote(_req: Request, res: Response) {
  const quote = await getQuoteOfTheDay();
  res.json(quote);
}
