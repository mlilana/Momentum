import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: parseInt(process.env.PORT ?? '4000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL ?? 'http://localhost:4000',
  databaseUrl: required('DATABASE_URL', 'sqlserver://localhost;database=momentum;integratedSecurity=true;trustServerCertificate=true'),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-insecure-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  },
  microsoft: {
    clientId: process.env.MICROSOFT_CLIENT_ID ?? '',
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET ?? '',
    // Tenant ID, or 'common' / 'organizations' / 'consumers'. Defaults to
    // 'common' so both work + personal Microsoft accounts can sign in.
    tenantId: process.env.MICROSOFT_TENANT_ID ?? 'common',
  },
  quotesApiUrl: process.env.QUOTES_API_URL ?? 'https://api.quotable.io/random',
};

// True when Google OAuth is fully configured. When false, the backend exposes a
// local "dev login" shortcut so the app remains runnable without credentials.
export const isGoogleConfigured = Boolean(env.google.clientId && env.google.clientSecret);

// True when Microsoft Entra ID OAuth is fully configured. Mirrors
// isGoogleConfigured; when false the dev-login fallback is used instead.
export const isMicrosoftConfigured = Boolean(
  env.microsoft.clientId && env.microsoft.clientSecret
);
