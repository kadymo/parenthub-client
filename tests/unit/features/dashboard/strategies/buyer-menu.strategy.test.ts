import { expect, it, describe } from '@jest/globals';
import { BuyerMenuStrategy } from '@/features/dashboard/strategies/buyer-menu.strategy';

describe('BuyerMenuStrategy', () => {
  it('should return base menu items', () => {
    const strategy = new BuyerMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t, ['BUYER']);

    expect(items).toHaveLength(4);
    expect(items[0].to).toBe('/dashboard/profile');
    expect(items[0].label).toBe('dashboard.menu.profile');
    expect(items[1].to).toBe('/dashboard/chats');
    expect(items[1].label).toBe('dashboard.menu.messages');
    expect(items[2].to).toBe('/dashboard/orders');
    expect(items[2].label).toBe('buyer.orders.menu_label');
    expect(items[3].to).toBe('/dashboard/become-seller');
    expect(items[3].label).toBe('buyer.become_seller.menu_label');
  });
});
