import { expect, it, describe } from '@jest/globals';
import { BuyerMenuStrategy } from '@/features/dashboard/strategies/buyer-menu.strategy';

describe('BuyerMenuStrategy', () => {
  it('should return base menu items', () => {
    const strategy = new BuyerMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t);

    expect(items).toHaveLength(1);
    expect(items[0].to).toBe('/dashboard');
    expect(items[0].label).toBe('dashboard.menu.home');
  });
});
