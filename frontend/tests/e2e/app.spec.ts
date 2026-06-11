/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import { test, expect, Page } from '@playwright/test';

// Stub every backend API call the app makes so the e2e suite is self-contained
// (no real backend or database required).
async function mockApi(page: Page) {
  await page.route('**/api/me', (route) =>
    route.fulfill({
      json: { id: 'u1', email: 'demo@example.com', name: 'Demo User', provider: 'google' },
    })
  );

  await page.route('**/api/quotes', (route) =>
    route.fulfill({
      json: { content: 'Stay consistent.', author: 'Coach', source: 'fallback' },
    })
  );

  await page.route('**/api/habits', (route) =>
    route.fulfill({
      json: [
        {
          id: 'h1',
          name: 'Read 20 minutes',
          description: 'Daily reading',
          color: '#4f46e5',
          archived: false,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    })
  );

  await page.route('**/api/leaderboard', (route) =>
    route.fulfill({
      json: [
        { userId: 'u1', name: 'Demo User', avatarUrl: null, completedCount: 12, currentStreak: 5 },
      ],
    })
  );
}

test.describe('Momentum app', () => {
  test('shows the login screen when unauthenticated', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Momentum' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Sign in with Google/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Sign in with Microsoft/i })).toBeVisible();
  });

  test('redirects protected routes to login when unauthenticated', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('signs in via the OAuth callback and shows the dashboard', async ({ page }) => {
    await mockApi(page);

    // Simulate the backend redirect that carries the issued JWT.
    await page.goto('/auth/callback?token=fake-jwt-token');

    // Lands on the dashboard.
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Mocked content is rendered.
    await expect(page.getByText('Stay consistent.')).toBeVisible();
    await expect(page.getByText('Read 20 minutes')).toBeVisible();
    await expect(page.getByText('5 🔥')).toBeVisible();
  });

  test('navigates to the Habits page after signing in', async ({ page }) => {
    await mockApi(page);
    await page.goto('/auth/callback?token=fake-jwt-token');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    await page.getByRole('link', { name: /Habits/i }).first().click();
    await expect(page).toHaveURL(/\/habits$/);
  });
});
