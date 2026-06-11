/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import express from 'express';
import cors from 'cors';
import passport from 'passport';
import { env } from './lib/env';
import { mountSwagger } from './lib/swagger';
import authRouter from './routes/auth';
import apiRouter from './routes/index';

const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(passport.initialize());

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Public API docs (Swagger UI + raw OpenAPI spec)
mountSwagger(app);

// Auth (Google OAuth + JWT issuance)
app.use('/auth', authRouter);

// API (mostly authenticated; /api/quotes is public)
app.use('/api', apiRouter);

// 404 + error handlers
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(env.port, () => {
  console.log(`Momentum API listening on ${env.backendUrl} (port ${env.port})`);
  console.log(`API docs: ${env.backendUrl}/api/docs`);
});

export default app;
