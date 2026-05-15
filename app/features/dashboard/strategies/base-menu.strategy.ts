import { FiHome } from 'react-icons/fi';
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
        to: '/dashboard',
        icon: FiHome,
        label: t('dashboard.menu.home', { defaultValue: 'Início' }),
        show: true,
        end: true,
      },
    ];
  }

  abstract getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string
  ): MenuItem[];
}
