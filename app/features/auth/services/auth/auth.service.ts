import { api } from '@/services/api/api.service';
import type { UserResponse } from '@/types/api';
import { UserRole } from '@/types/user-role.enum';

export interface User extends UserResponse {
  id: string;
  email: string;
  name: string;
  picture: string;
  role: UserRole[];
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
