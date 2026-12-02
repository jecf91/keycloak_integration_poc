import { apiClient } from '../infra/api-client';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
}

export const userService = {
  getProfile: () => apiClient.get<UserProfile>('/users/me'),
};
