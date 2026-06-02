import { UserRole } from '@/types/user-role.enum';

export interface User {
  id: string;
  email: string;
  name: string;
  picture: string;
  role: UserRole[];
}
