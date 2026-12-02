function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 8000),
  keycloakIssuer: requiredEnv('KEYCLOAK_ISSUER'),
  keycloakJwksUri: requiredEnv('KEYCLOAK_JWKS_URI'),
  keycloakAudience: requiredEnv('KEYCLOAK_AUDIENCE'),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
};
