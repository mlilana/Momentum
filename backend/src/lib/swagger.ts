import { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './env';

// Minimal hand-written OpenAPI 3 document describing the PUBLIC API surface.
// The public quotes endpoint requires no auth; everything else uses a bearer JWT.
export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Momentum Habit Tracker API',
    version: '1.0.0',
    description:
      'Public API for the Momentum habit tracker. The /api/quotes endpoint is public; all other endpoints require a Bearer JWT obtained via Google OAuth.',
  },
  servers: [{ url: env.backendUrl }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Quote: {
        type: 'object',
        properties: {
          content: { type: 'string' },
          author: { type: 'string' },
          source: { type: 'string', enum: ['api', 'fallback'] },
        },
      },
      Habit: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          color: { type: 'string' },
          archived: { type: 'boolean' },
        },
      },
    },
  },
  paths: {
    '/api/quotes': {
      get: {
        tags: ['Public'],
        summary: 'Get the motivational quote of the day (public, no auth required)',
        responses: {
          '200': {
            description: 'A motivational quote',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Quote' },
              },
            },
          },
        },
      },
    },
    '/auth/google': {
      get: {
        tags: ['Auth'],
        summary: 'Start Google OAuth sign-in flow (redirects to Google)',
        responses: { '302': { description: 'Redirect to Google consent screen' } },
      },
    },
    '/api/habits': {
      get: {
        tags: ['Habits'],
        summary: 'List the authenticated user\'s habits',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Array of habits',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Habit' } },
              },
            },
          },
          '401': { description: 'Missing or invalid token' },
        },
      },
      post: {
        tags: ['Habits'],
        summary: 'Create a habit',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  color: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Created habit' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/progress': {
      get: {
        tags: ['Progress'],
        summary: 'Get month grid progress data for the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Progress grid' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/leaderboard': {
      get: {
        tags: ['Leaderboard'],
        summary: 'Get streak + completion leaderboard for the user\'s groups',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Leaderboard' }, '401': { description: 'Unauthorized' } },
      },
    },
  },
} as const;

export function mountSwagger(app: Express): void {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument as any));
  // Raw spec for programmatic consumers
  app.get('/api/openapi.json', (_req, res) => res.json(openApiDocument));
}
