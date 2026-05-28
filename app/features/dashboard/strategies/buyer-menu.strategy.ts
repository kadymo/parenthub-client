import { FiUserPlus } from 'react-icons/fi';
import { BaseMenuStrategy } from './base-menu.strategy';
import { type MenuItem } from '../models/dashboard-menu.model';

export class BuyerMenuStrategy extends BaseMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string
  ): MenuItem[] {
    const items = this.getBaseItems(t);
    items.push({
      to: '/dashboard/become-seller',
      icon: FiUserPlus,
      label: t('buyer.become_seller.menu_label', {
        defaultValue: 'Tornar-se Vendedor',
      }),
      show: true,
    });
    return items;
  }
}
