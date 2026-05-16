import { api } from '@/services/api/api.service';
import type { UserResponse } from '@/types/api';

export interface User extends UserResponse {
  picture: string;
  role: string;
}

export class AuthService {
  static async syncUser(token: string): Promise<User> {
    return api.post<User>('/users/sync', undefined, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
