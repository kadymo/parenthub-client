import { FiUserPlus, FiShoppingBag } from 'react-icons/fi';
import { BaseMenuStrategy } from './base-menu.strategy';
import { type MenuItem } from '../models/dashboard-menu.model';

export class BuyerMenuStrategy extends BaseMenuStrategy {
  getMenuItems(
    t: (key: string, options?: Record<string, unknown>) => string,
    roles: string[] = []
  ): MenuItem[] {
    const items = this.getBaseItems(t);
    items.push({
      to: '/dashboard/orders',
      icon: FiShoppingBag,
      label: t('buyer.orders.menu_label', { defaultValue: 'Meus Pedidos' }),
      show: true,
    });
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
