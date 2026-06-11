/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import * as habitController from '../controllers/habitController';
import * as entryController from '../controllers/entryController';
import * as progressController from '../controllers/progressController';
import * as groupController from '../controllers/groupController';
import * as leaderboardController from '../controllers/leaderboardController';
import * as userController from '../controllers/userController';
import { getQuote } from '../controllers/quoteController';

const router = Router();

// ---- Public (no auth) ----
router.get('/quotes', getQuote);

// ---- Authenticated ----
router.get('/me', requireAuth, userController.me);

router.get('/habits', requireAuth, habitController.list);
router.post('/habits', requireAuth, habitController.create);
router.put('/habits/:id', requireAuth, habitController.update);
router.delete('/habits/:id', requireAuth, habitController.remove);

router.post('/entries/toggle', requireAuth, entryController.toggle);

router.get('/progress', requireAuth, progressController.getMonth);

router.get('/groups', requireAuth, groupController.list);
router.post('/groups', requireAuth, groupController.create);
router.post('/groups/join', requireAuth, groupController.join);

router.get('/leaderboard', requireAuth, leaderboardController.get);

export default router;
