import type { KeycloakOnLoad } from 'keycloak-js';

export const AUTH_CONFIG = {
  mode: 'login-required' as KeycloakOnLoad,
} as const;
