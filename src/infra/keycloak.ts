import Keycloak, { type KeycloakOnLoad } from 'keycloak-js';

const url = import.meta.env.VITE_KEYCLOAK_URL;
const realm = import.meta.env.VITE_KEYCLOAK_REALM;
const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID;

export const KeycloakInstance =
  url && realm && clientId
    ? new Keycloak({ url, realm, clientId })
    : (null as unknown as Keycloak);

let initPromise: Promise<boolean> | null = null;

export const initKeycloak = (onLoad: KeycloakOnLoad): Promise<boolean> => {
  if (!initPromise) {
    initPromise = Promise.resolve()
      .then(() => {
        if (!KeycloakInstance || !url || !realm || !clientId) {
          throw new Error(
            'Keycloak instance is not initialized. Please check your environment variables.',
          );
        }
        return KeycloakInstance.init({
          onLoad,
          pkceMethod: 'S256',
          checkLoginIframe: false,
        });
      })
      .catch((err) => {
        initPromise = null;
        if (err instanceof Error) throw err;

        const message =
          (err as { error_description?: string; error?: string })
            ?.error_description ||
          (err as { error_description?: string; error?: string })?.error ||
          'Auth Service unavailable';

        throw new Error(message);
      });
  }

  return initPromise;
};

export const refreshKeycloakToken = (minValidity = 30): Promise<boolean> => {
  if (!KeycloakInstance?.authenticated) {
    return Promise.resolve(false);
  }

  return KeycloakInstance.updateToken(minValidity);
};

export const clearKeycloakToken = (): void => {
  KeycloakInstance.clearToken();
};
