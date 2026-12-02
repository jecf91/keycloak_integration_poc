import { useState } from 'react';
import { userService, type UserProfile } from '../services/userService';

export const useUserProfile = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchUser() {
    setLoading(true);
    setError(null);
    setUser(null);

    try {
      const result = await userService.getProfile();
      setUser(result);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return { user, loading, error, fetchUser };
};
