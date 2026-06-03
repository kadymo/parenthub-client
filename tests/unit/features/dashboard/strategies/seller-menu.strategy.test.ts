import { expect, it, describe } from '@jest/globals';
import { SellerMenuStrategy } from '@/features/dashboard/strategies/seller-menu.strategy';

describe('SellerMenuStrategy', () => {
  it('should return base items plus listings', () => {
    const strategy = new SellerMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t, ['SELLER']);

    expect(items).toHaveLength(4);
    expect(items[0].to).toBe('/dashboard/profile');
    expect(items[0].label).toBe('dashboard.menu.profile');
    expect(items[1].to).toBe('/dashboard/chats');
    expect(items[1].label).toBe('dashboard.menu.messages');
    expect(items[2].to).toBe('/dashboard/listings');
    expect(items[2].label).toBe('dashboard.listings.title');
    expect(items[3].to).toBe('/dashboard/offers');
    expect(items[3].label).toBe('dashboard.menu.offers');
  });
});
