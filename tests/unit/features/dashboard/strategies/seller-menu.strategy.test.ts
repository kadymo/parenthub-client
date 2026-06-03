import { expect, it, describe } from '@jest/globals';
import { SellerMenuStrategy } from '@/features/dashboard/strategies/seller-menu.strategy';

describe('SellerMenuStrategy', () => {
  it('should return base items plus listings', () => {
    const strategy = new SellerMenuStrategy();
    const t = (key: string) => key;

    const items = strategy.getMenuItems(t, ['SELLER']);

    expect(items).toHaveLength(8);
    expect(items[0].to).toBe('/dashboard/profile');
    expect(items[0].label).toBe('dashboard.menu.profile');
    expect(items[1].to).toBe('/dashboard/chats');
    expect(items[1].label).toBe('dashboard.menu.messages');
    expect(items[2].isSeparator).toBe(true);
    expect(items[3].to).toBe('/dashboard/listings');
    expect(items[3].label).toBe('dashboard.listings.title');
    expect(items[4].to).toBe('/dashboard/offers-received');
    expect(items[4].label).toBe('dashboard.menu.offers_received');
    expect(items[5].to).toBe('/dashboard/offers-sent');
    expect(items[5].label).toBe('buyer.offers_sent.menu_label');
    expect(items[6].to).toBe('/dashboard/orders');
    expect(items[6].label).toBe('buyer.orders.menu_label');
    expect(items[7].to).toBe('/dashboard/reviews');
    expect(items[7].label).toBe('seller.reviews.menu_label');
  });
});
