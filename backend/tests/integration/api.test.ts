/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { prismaMock } from '../singleton';

jest.mock('../../src/services/quoteService', () => ({
  getQuoteOfTheDay: jest.fn().mockResolvedValue({
    content: 'Test quote',
    author: 'Tester',
    source: 'fallback',
  }),
}));

import request from 'supertest';
import app from '../../src/app';
import { signToken } from '../../src/auth/jwt';

const token = signToken({ sub: 'u1', email: 'u1@example.com', name: 'User One' });
const auth = { Authorization: `Bearer ${token}` };

const habitRow = {
  id: 'h1',
  userId: 'u1',
  name: 'Read',
  description: null,
  color: '#4f46e5',
  archived: false,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

describe('API integration', () => {
  describe('public routes', () => {
    it('GET /health returns ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });

    it('GET /api/quotes returns a quote without auth', async () => {
      const res = await request(app).get('/api/quotes');
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ content: 'Test quote', author: 'Tester' });
    });

    it('returns 404 for an unknown route', async () => {
      const res = await request(app).get('/api/does-not-exist');
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Not found' });
    });
  });

  describe('authentication enforcement', () => {
    it('rejects protected routes without a token', async () => {
      const res = await request(app).get('/api/habits');
      expect(res.status).toBe(401);
    });

    it('rejects protected routes with an invalid token', async () => {
      const res = await request(app)
        .get('/api/habits')
        .set('Authorization', 'Bearer garbage');
      expect(res.status).toBe(401);
    });
  });

  describe('habits', () => {
    it('GET /api/habits lists the user habits', async () => {
      prismaMock.habit.findMany.mockResolvedValue([habitRow] as never);

      const res = await request(app).get('/api/habits').set(auth);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({ id: 'h1', name: 'Read' });
    });

    it('POST /api/habits validates that name is required', async () => {
      const res = await request(app).post('/api/habits').set(auth).send({});
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'name is required' });
    });

    it('POST /api/habits creates a habit', async () => {
      prismaMock.habit.create.mockResolvedValue(habitRow as never);

      const res = await request(app)
        .post('/api/habits')
        .set(auth)
        .send({ name: 'Read' });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ id: 'h1', name: 'Read' });
    });

    it('PUT /api/habits/:id returns 404 when the habit is not owned', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .put('/api/habits/h1')
        .set(auth)
        .send({ name: 'New' });

      expect(res.status).toBe(404);
    });

    it('DELETE /api/habits/:id returns 204 on success', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(habitRow as never);
      prismaMock.habit.delete.mockResolvedValue(habitRow as never);

      const res = await request(app).delete('/api/habits/h1').set(auth);

      expect(res.status).toBe(204);
    });
  });

  describe('entries', () => {
    it('POST /api/entries/toggle validates required fields', async () => {
      const res = await request(app).post('/api/entries/toggle').set(auth).send({});
      expect(res.status).toBe(400);
    });

    it('POST /api/entries/toggle returns 404 when habit not found', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/entries/toggle')
        .set(auth)
        .send({ habitId: 'h1', date: '2026-06-11' });

      expect(res.status).toBe(404);
    });

    it('POST /api/entries/toggle creates a completed entry', async () => {
      prismaMock.habit.findFirst.mockResolvedValue(habitRow as never);
      prismaMock.habitEntry.findUnique.mockResolvedValue(null);
      prismaMock.habitEntry.create.mockResolvedValue({} as never);

      const res = await request(app)
        .post('/api/entries/toggle')
        .set(auth)
        .send({ habitId: 'h1', date: '2026-06-11' });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ habitId: 'h1', completed: true });
    });
  });

  describe('me', () => {
    it('GET /api/me returns the authenticated user profile', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'u1@example.com',
        name: 'User One',
        avatarUrl: null,
        provider: 'google',
      } as never);

      const res = await request(app).get('/api/me').set(auth);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: 'u1', email: 'u1@example.com' });
    });

    it('GET /api/me returns 404 when the user no longer exists', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const res = await request(app).get('/api/me').set(auth);

      expect(res.status).toBe(404);
    });
  });

  describe('progress', () => {
    it('GET /api/progress returns a month grid', async () => {
      prismaMock.habit.findMany.mockResolvedValue([
        { id: 'h1', name: 'Read', color: '#abc', entries: [] },
      ] as never);

      const res = await request(app)
        .get('/api/progress')
        .query({ year: 2026, month: 6 })
        .set(auth);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ year: 2026, month: 6, daysInMonth: 30 });
      expect(res.body.habits).toHaveLength(1);
    });
  });

  describe('groups', () => {
    it('GET /api/groups lists the user groups', async () => {
      prismaMock.group.findMany.mockResolvedValue([
        { id: 'g1', name: 'Team', joinCode: 'ABC123', members: [] },
      ] as never);

      const res = await request(app).get('/api/groups').set(auth);

      expect(res.status).toBe(200);
      expect(res.body[0]).toMatchObject({ id: 'g1', name: 'Team' });
    });

    it('POST /api/groups validates name', async () => {
      const res = await request(app).post('/api/groups').set(auth).send({});
      expect(res.status).toBe(400);
    });

    it('POST /api/groups/join returns 404 for an unknown code', async () => {
      prismaMock.group.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/groups/join')
        .set(auth)
        .send({ joinCode: 'NOPE12' });

      expect(res.status).toBe(404);
    });
  });

  describe('leaderboard', () => {
    it('GET /api/leaderboard returns ranked entries', async () => {
      prismaMock.groupMember.findMany.mockResolvedValue([
        { userId: 'u1', user: { id: 'u1', name: 'Alice', email: 'a@x.com', avatarUrl: null } },
      ] as never);
      prismaMock.habitEntry.findMany.mockResolvedValue([] as never);

      const res = await request(app).get('/api/leaderboard').set(auth);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0]).toMatchObject({ userId: 'u1', name: 'Alice' });
    });
  });
});
