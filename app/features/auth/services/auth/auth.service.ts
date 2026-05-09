import { api } from '@/services/api/api.service';

export interface User {
  id: string;
  email: string;
  name: string;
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
