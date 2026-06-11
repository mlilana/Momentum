/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { env, isGoogleConfigured } from '../lib/env';
import { NormalizedProfile } from './providers';

// Configure the Google strategy only when credentials are present.
// The verify callback normalizes the provider profile so downstream code is
// provider-agnostic.
export function configurePassport(): void {
  if (!isGoogleConfigured) {
    return;
  }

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

export default passport;
