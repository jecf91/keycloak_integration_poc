import type { KeycloakOnLoad } from 'keycloak-js';

import {
  KeycloakInstance,
  initKeycloak,
  refreshKeycloakToken,
  clearKeycloakToken,
} from './keycloak';

import { useAuthStore } from '../stores/auth-store';

const AUTH_ERROR_MESSAGE =
  'Authentication service unavailable. Please try again later.';

let eventsRegistered = false;

function syncAuthenticatedUser(): void {
  const token = KeycloakInstance.tokenParsed;

  console.log('Syncing authenticated user:', token);

  if (!token?.sub) {
    useAuthStore.getState().setUnauthenticated();
    return;
  }

  useAuthStore.getState().setAuthenticated({
    id: token.sub,
    username: token.preferred_username,
    email: token.email,
    firstName: token.given_name,
    lastName: token.family_name,
    roles: KeycloakInstance.realmAccess?.roles ?? [],
  });
}

function handleAuthLogout(): void {
  useAuthStore.getState().setUnauthenticated();
}

function handleAuthRefreshError(): void {
  console.error('Keycloak token refresh failed.');

  useAuthStore.getState().setUnauthenticated();
  clearKeycloakToken();
}

function registerKeycloakEvents(): void {
  if (eventsRegistered) return;

  if (!KeycloakInstance) {
    throw new Error('Keycloak is not configured.');
  }

  KeycloakInstance.onTokenExpired = () => {
    void refreshKeycloakToken(30).catch((error: unknown) => {
      console.error('Automatic token refresh failed:', error);
      handleAuthRefreshError();
    });
  };

  KeycloakInstance.onAuthRefreshSuccess = () => {
    syncAuthenticatedUser();
  };

  KeycloakInstance.onAuthRefreshError = () => {
    handleAuthRefreshError();
  };

  KeycloakInstance.onAuthLogout = () => {
    handleAuthLogout();
  };

  eventsRegistered = true;
}

export async function initializeAuth(onLoad: KeycloakOnLoad): Promise<boolean> {
  const { setLoading, setUnauthenticated, setError } = useAuthStore.getState();

  setLoading();

  try {
    registerKeycloakEvents();

    const authenticated = await initKeycloak(onLoad);

    if (!authenticated) {
      setUnauthenticated();
      return false;
    }

    syncAuthenticatedUser();

    return true;
  } catch (error: unknown) {
    console.error('Authentication bootstrap failed:', error);

    setError(AUTH_ERROR_MESSAGE);

    throw error;
  }
}
