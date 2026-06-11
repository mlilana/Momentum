import { prisma } from '../lib/prisma';

// Provider-agnostic profile shape. Adding GitHub or Azure AD B2C later only
// requires producing this shape from the new strategy — routes/middleware
// remain untouched.
export interface NormalizedProfile {
  provider: string;
  providerId: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}

// Upsert a user from any auth provider and return the persisted record.
export async function upsertUserFromProfile(profile: NormalizedProfile) {
  return prisma.user.upsert({
    where: {
      provider_providerId: {
        provider: profile.provider,
        providerId: profile.providerId,
      },
    },
    update: {
      email: profile.email,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
    },
    create: {
      provider: profile.provider,
      providerId: profile.providerId,
      email: profile.email,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
    },
  });
}
