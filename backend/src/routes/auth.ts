/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { Router, Request, Response } from 'express';
import passport, { configurePassport } from '../auth/passport';
import { signToken } from '../auth/jwt';
import { env, isGoogleConfigured, isMicrosoftConfigured } from '../lib/env';
import { upsertUserFromProfile, NormalizedProfile } from '../auth/providers';

const router = Router();

configurePassport();

// Helper: issue a JWT for a user record and redirect back to the frontend.
function redirectWithToken(res: Response, token: string): void {
  const url = new URL('/auth/callback', env.frontendUrl);
  url.searchParams.set('token', token);
  res.redirect(url.toString());
}

// Helper: upsert a normalized profile, sign a JWT, redirect to the frontend.
async function completeLogin(res: Response, profile: NormalizedProfile): Promise<void> {
  const user = await upsertUserFromProfile(profile);
  const token = signToken({ sub: user.id, email: user.email, name: user.name ?? undefined });
  redirectWithToken(res, token);
}

// Dev-login fallback: signs in (or creates) a demo user. Used for any provider
// that isn't configured so the app stays runnable locally without credentials.
async function devLogin(res: Response): Promise<void> {
  await completeLogin(res, {
    provider: 'seed',
    providerId: 'demo-user',
    email: 'demo@momentum.app',
    name: 'Demo User',
    avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Demo',
  });
}

if (isGoogleConfigured) {
  // Start Google OAuth.
  router.get(
    '/google',
    passport.authenticate('google', { scope: ['profile', 'email'], session: false })
  );

  // OAuth callback: passport hands us a normalized profile, we upsert + issue JWT.
  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${env.frontendUrl}/login?error=oauth` }),
    async (req: Request, res: Response) => {
      await completeLogin(res, req.user as unknown as NormalizedProfile);
    }
  );
} else {
  // Fallback so the app stays runnable locally without Google credentials.
  router.get('/google', async (_req: Request, res: Response) => {
    await devLogin(res);
  });
}

if (isMicrosoftConfigured) {
  // Start Microsoft Entra ID OAuth.
  router.get(
    '/microsoft',
    passport.authenticate('microsoft', { session: false })
  );

  // OAuth callback: passport hands us a normalized profile, we upsert + issue JWT.
  router.get(
    '/microsoft/callback',
    passport.authenticate('microsoft', { session: false, failureRedirect: `${env.frontendUrl}/login?error=oauth` }),
    async (req: Request, res: Response) => {
      await completeLogin(res, req.user as unknown as NormalizedProfile);
    }
  );
} else {
  // Fallback so the app stays runnable locally without Microsoft credentials.
  router.get('/microsoft', async (_req: Request, res: Response) => {
    await devLogin(res);
  });
}

// Tells the frontend which OAuth providers are available (vs. dev login).
router.get('/config', (_req: Request, res: Response) => {
  res.json({
    googleConfigured: isGoogleConfigured,
    microsoftConfigured: isMicrosoftConfigured,
  });
});

export default router;
