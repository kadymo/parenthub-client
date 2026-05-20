import { expect, it, describe } from '@jest/globals';
import { SellerMenuStrategy } from '@/features/dashboard/strategies/seller-menu.strategy';

describe('SellerMenuStrategy', () => {
  it('should return base items plus listings', () => {
    const strategy = new SellerMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t);

    expect(items).toHaveLength(2);
    expect(items[0].to).toBe('/dashboard');
    expect(items[1].to).toBe('/dashboard/listings');
    expect(items[1].label).toBe('dashboard.listings.title');
  });
});
