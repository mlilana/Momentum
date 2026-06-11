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

import { describe, it, expect, beforeEach } from 'vitest';
import { tokenStore, apiUrls } from './client';

describe('api/client tokenStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when no token is stored', () => {
    expect(tokenStore.get()).toBeNull();
  });

  it('stores and retrieves a token', () => {
    tokenStore.set('abc123');
    expect(tokenStore.get()).toBe('abc123');
  });

  it('clears a stored token', () => {
    tokenStore.set('abc123');
    tokenStore.clear();
    expect(tokenStore.get()).toBeNull();
  });

  it('persists the token under a stable key', () => {
    tokenStore.set('xyz');
    expect(localStorage.getItem('momentum_token')).toBe('xyz');
  });
});

describe('api/client apiUrls', () => {
  it('builds OAuth and config URLs from the base URL', () => {
    expect(apiUrls.googleLogin).toMatch(/\/auth\/google$/);
    expect(apiUrls.microsoftLogin).toMatch(/\/auth\/microsoft$/);
    expect(apiUrls.authConfig).toMatch(/\/auth\/config$/);
  });
});
