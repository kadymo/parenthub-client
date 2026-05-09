import { MarketplaceView } from './view/marketplace.view';
import type { MetaFunction } from 'react-router';
import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';

export const meta: MetaFunction = () => {
  return [{ title: `Marketplace | ParentHub` }];
};

export default function MarketplacePage() {
  return (
    <ProtectedRoute>
      <MarketplaceView />
    </ProtectedRoute>
  );
}
