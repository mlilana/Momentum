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

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { client, tokenStore } from '../api/client';
import type { User } from '../types';

vi.mock('../api/client', () => {
  const store: { value: string | null } = { value: null };
  return {
    client: {
      me: vi.fn(),
    },
    tokenStore: {
      get: () => store.value,
      set: (t: string) => {
        store.value = t;
      },
      clear: () => {
        store.value = null;
      },
    },
  };
});

const mockedMe = client.me as unknown as ReturnType<typeof vi.fn>;

const sampleUser: User = {
  id: 'u1',
  email: 'u1@example.com',
  name: 'User One',
};

// Small probe component that surfaces the auth state for assertions.
function Probe() {
  const { user, loading, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="authed">{String(isAuthenticated)}</span>
      <span data-testid="name">{user?.name ?? 'none'}</span>
      <button onClick={() => login('new-token')}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );
}

describe('auth/AuthContext', () => {
  beforeEach(() => {
    tokenStore.clear();
    mockedMe.mockReset();
  });

  it('starts unauthenticated when there is no token', async () => {
    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    expect(screen.getByTestId('authed').textContent).toBe('false');
    expect(client.me).not.toHaveBeenCalled();
  });

  it('loads the user when a token already exists', async () => {
    tokenStore.set('existing-token');
    mockedMe.mockResolvedValue(sampleUser);

    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('authed').textContent).toBe('true'));
    expect(screen.getByTestId('name').textContent).toBe('User One');
  });

  it('clears the token when loading the user fails', async () => {
    tokenStore.set('bad-token');
    mockedMe.mockRejectedValue(new Error('401'));

    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('authed').textContent).toBe('false'));
    expect(tokenStore.get()).toBeNull();
  });

  it('authenticates after login() and clears state after logout()', async () => {
    mockedMe.mockResolvedValue(sampleUser);
    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));

    await act(async () => {
      screen.getByText('login').click();
    });

    await waitFor(() => expect(screen.getByTestId('authed').textContent).toBe('true'));
    expect(tokenStore.get()).toBe('new-token');

    await act(async () => {
      screen.getByText('logout').click();
    });

    await waitFor(() => expect(screen.getByTestId('authed').textContent).toBe('false'));
    expect(tokenStore.get()).toBeNull();
  });

  it('throws when useAuth is used outside an AuthProvider', () => {
    // Suppress the expected React error boundary noise for this case.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/useAuth must be used within AuthProvider/);
    spy.mockRestore();
  });
});
