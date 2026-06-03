import { expect, it, describe } from '@jest/globals';
import { AdminMenuStrategy } from '@/features/dashboard/strategies/admin-menu.strategy';

describe('AdminMenuStrategy', () => {
  const strategy = new AdminMenuStrategy();
  const t = (key: string) => key;

  it('should return ONLY admin items when user is ONLY admin', () => {
    const items = strategy.getMenuItems(t, ['ADMIN']);

    expect(items).toHaveLength(5);
    expect(items[2].to).toBe('/dashboard/admin');
    expect(items[3].to).toBe('/dashboard/admin/listings');
    expect(items[4].to).toBe('/dashboard/admin/seller-requests');
  });

  it('should return ONLY seller items when user is ONLY seller (using admin strategy)', () => {
    const items = strategy.getMenuItems(t, ['SELLER']);

    expect(items).toHaveLength(4);
    expect(items[2].to).toBe('/dashboard/listings');
    expect(items[3].to).toBe('/dashboard/offers');
  });

  it('should return base, seller AND admin items when user is admin AND seller', () => {
    const items = strategy.getMenuItems(t, ['ADMIN', 'SELLER']);

    expect(items).toHaveLength(7);
    expect(items[0].to).toBe('/dashboard/profile');
    expect(items[1].to).toBe('/dashboard/chats');
    expect(items[2].to).toBe('/dashboard/listings');
    expect(items[3].to).toBe('/dashboard/offers');
    expect(items[4].to).toBe('/dashboard/admin');
    expect(items[5].to).toBe('/dashboard/admin/listings');
    expect(items[6].to).toBe('/dashboard/admin/seller-requests');
  });
});
