/* -----------------------------------------------------------------------
 * <copyright company="Microsoft Corporation">
 *   Copyright (c) Microsoft Corporation.  All rights reserved.
 * </copyright>
 * ----------------------------------------------------------------------- */

import jwt from 'jsonwebtoken';
import { signToken, verifyToken, JwtPayload } from '../../src/auth/jwt';
import { env } from '../../src/lib/env';

describe('auth/jwt', () => {
  const payload: JwtPayload = { sub: 'user-1', email: 'a@b.com', name: 'Alice' };

  it('signs a token that can be verified back to the original payload', () => {
    const token = signToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyToken(token);
    expect(decoded.sub).toBe(payload.sub);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.name).toBe(payload.name);
  });

  it('produces a token signed with the configured secret', () => {
    const token = signToken(payload);
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    expect(decoded.sub).toBe('user-1');
  });

  it('throws when verifying a token signed with a different secret', () => {
    const badToken = jwt.sign(payload, 'a-totally-different-secret');
    expect(() => verifyToken(badToken)).toThrow();
  });

  it('throws when verifying a malformed token', () => {
    expect(() => verifyToken('not-a-real-token')).toThrow();
  });
});
