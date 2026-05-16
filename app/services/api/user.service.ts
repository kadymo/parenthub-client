import { apiClient } from '@/services/api/api-client';
import type { UserResponse } from '@/types/api';

export class UserService {
  /**
   * Get current user using the type-safe API client.
   */
  static async getMe() {
    const { data, error } = await apiClient.GET('/users/me');

    if (error) {
      throw new Error('Failed to fetch current user');
    }

    return data as UserResponse;
  }

  /**
   * Get user by ID.
   */
  static async getUserById(userId: string) {
    const { data, error } = await apiClient.GET('/users/{userId}', {
      params: {
        path: { userId },
      },
    });

    if (error) {
      throw new Error(`Failed to fetch user with ID ${userId}`);
    }

    return data as UserResponse;
  }
}
