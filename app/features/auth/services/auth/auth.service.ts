import { api } from '@/services/api/api.service';
import { type User } from '../../models/user.model';

export class AuthService {
  static async syncUser(token: string): Promise<User> {
    return api.post<User>('/users/sync', undefined, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
