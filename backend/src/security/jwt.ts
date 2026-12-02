import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

import { env } from '../config/env.js';

const JWKS = createRemoteJWKSet(new URL(env.keycloakJwksUri));

export interface AuthenticatedUser extends JWTPayload {
  sub: string;
  preferred_username?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: {
    roles: string[];
  };
}

export async function verifyAccessToken(
  token: string,
): Promise<AuthenticatedUser> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: env.keycloakIssuer,
    audience: env.keycloakAudience,
    algorithms: ['RS256'],
  });

  if (!payload.sub) {
    throw new Error('Token subject is missing.');
  }

  return payload as AuthenticatedUser;
}
