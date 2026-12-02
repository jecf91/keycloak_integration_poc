import {
  KeycloakInstance,
  refreshKeycloakToken,
  clearKeycloakToken,
} from './keycloak';
import { useAuthStore } from '../stores/auth-store';

const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  if (!KeycloakInstance.authenticated) {
    throw new ApiError(401, 'Authentication required.');
  }

  // Renovar o token se estiver prestes a expirar.
  try {
    await refreshKeycloakToken(30);
  } catch {
    clearKeycloakToken();
    useAuthStore.getState().setUnauthenticated();

    throw new ApiError(401, 'Authentication expired.');
  }

  const token = KeycloakInstance.token;

  if (!token) {
    useAuthStore.getState().setUnauthenticated();
    throw new ApiError(401, 'Authentication token unavailable.');
  }

  const headers = new Headers(options.headers);

  headers.set('Authorization', `Bearer ${token}`);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  headers.set('Accept', 'application/json');

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearKeycloakToken();
    useAuthStore.getState().setUnauthenticated();

    throw new ApiError(401, 'Unauthorized.');
  }

  if (response.status === 403) {
    throw new ApiError(403, 'Access forbidden.');
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `API request failed with status ${response.status}.`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string, options?: RequestInit) =>
    request<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: RequestInit) =>
    request<T>(path, {
      ...options,
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  put: <T>(path: string, body?: unknown, options?: RequestInit) =>
    request<T>(path, {
      ...options,
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  patch: <T>(path: string, body?: unknown, options?: RequestInit) =>
    request<T>(path, {
      ...options,
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  delete: <T>(path: string, options?: RequestInit) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
