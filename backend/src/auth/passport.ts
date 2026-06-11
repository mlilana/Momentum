/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';
import { env, isGoogleConfigured, isMicrosoftConfigured } from '../lib/env';
import { NormalizedProfile } from './providers';

// Configure the available OAuth strategies. Each strategy's verify callback
// normalizes the provider profile into a NormalizedProfile so downstream code
// (routes/middleware) stays provider-agnostic.
export function configurePassport(): void {
  if (isGoogleConfigured) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: env.google.clientId,
          clientSecret: env.google.clientSecret,
          callbackURL: `${env.backendUrl}/auth/google/callback`,
        },
        (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
          const normalized: NormalizedProfile = {
            provider: 'google',
            providerId: profile.id,
            email: profile.emails?.[0]?.value ?? `${profile.id}@google.local`,
            name: profile.displayName,
            avatarUrl: profile.photos?.[0]?.value,
          };
          // Pass the normalized provider profile through; the callback route
          // converts it into a user record + JWT.
          done(null, normalized as unknown as Express.User);
        }
      )
    );
  }

  if (isMicrosoftConfigured) {
    passport.use(
      new MicrosoftStrategy(
        {
          clientID: env.microsoft.clientId,
          clientSecret: env.microsoft.clientSecret,
          callbackURL: `${env.backendUrl}/auth/microsoft/callback`,
          // Restrict to a specific Entra tenant, or use 'common' for multi-tenant
          // + personal accounts.
          tenant: env.microsoft.tenantId,
          scope: ['user.read'],
        },
        (
          _accessToken: string,
          _refreshToken: string,
          profile: any,
          done: (error: unknown, user?: Express.User) => void
        ) => {
          // passport-microsoft exposes the Graph profile; emails may live on
          // `emails`, `_json.mail`, or `_json.userPrincipalName`.
          const email =
            profile.emails?.[0]?.value ??
            profile._json?.mail ??
            profile._json?.userPrincipalName ??
            `${profile.id}@microsoft.local`;
          const normalized: NormalizedProfile = {
            provider: 'microsoft',
            providerId: profile.id,
            email,
            name: profile.displayName ?? profile._json?.displayName,
          };
          done(null, normalized as unknown as Express.User);
        }
      )
    );
  }
}

export default passport;
