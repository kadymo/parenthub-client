import { expect, it, describe } from '@jest/globals';
import { AdminMenuStrategy } from '@/features/dashboard/strategies/admin-menu.strategy';

describe('AdminMenuStrategy', () => {
  it('should return base items plus admin dashboard', () => {
    const strategy = new AdminMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t);

    expect(items).toHaveLength(8);
    expect(items[0].to).toBe('/dashboard/profile');
    expect(items[0].label).toBe('dashboard.menu.profile');
    expect(items[1].to).toBe('/dashboard/chats');
    expect(items[1].label).toBe('dashboard.menu.messages');
    expect(items[2].to).toBe('/dashboard/admin');
    expect(items[2].label).toBe('admin.dashboard.title');
    expect(items[3].to).toBe('/dashboard/admin/listings');
    expect(items[3].label).toBe('admin.listings.title');
    expect(items[4].to).toBe('/dashboard/admin/seller-requests');
    expect(items[4].label).toBe('admin.seller_requests.title');
    expect(items[5].to).toBe('/dashboard/admin/categories');
    expect(items[5].label).toBe('admin.categories.title');
    expect(items[6].to).toBe('/dashboard/listings');
    expect(items[6].label).toBe('dashboard.listings.title');
    expect(items[7].to).toBe('/dashboard/offers');
    expect(items[7].label).toBe('dashboard.offers.title');
  });
});
