import { FiInbox, FiUser } from 'react-icons/fi';
import {
  type MenuItem,
  type DashboardMenuStrategy,
} from '../models/dashboard-menu.model';

export abstract class BaseMenuStrategy implements DashboardMenuStrategy {
  protected getBaseItems(
    t: (key: string, options?: Record<string, unknown>) => string
  ): MenuItem[] {
    return [
      {
        to: '/dashboard/profile',
        icon: FiUser,
        label: t('dashboard.menu.profile', { defaultValue: 'Perfil' }),
        show: true,
        end: true,
      },
      {
        to: '/dashboard/chats',
        icon: FiInbox,
        label: t('dashboard.menu.messages', { defaultValue: 'Mensagens' }),
        show: true,
        end: false,
      },
    ];
  }

  abstract getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string,
    roles?: string[]
  ): MenuItem[];
}
