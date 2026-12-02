import { create } from 'zustand';

export type AuthStatus =
  | 'idle'
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'error';

interface AuthUser {
  id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  error: string | null;

  setLoading: () => void;
  setAuthenticated: (user: AuthUser) => void;
  setUnauthenticated: () => void;
  setError: (message: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'idle',
  user: null,
  error: null,

  setLoading: () =>
    set({
      status: 'loading',
      error: null,
    }),

  setAuthenticated: (user) =>
    set({
      status: 'authenticated',
      user,
      error: null,
    }),

  setUnauthenticated: () =>
    set({
      status: 'unauthenticated',
      user: null,
      error: null,
    }),

  setError: (message) =>
    set({
      status: 'error',
      user: null,
      error: message,
    }),
}));
