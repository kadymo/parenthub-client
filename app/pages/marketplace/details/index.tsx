import { ListingDetailsView } from './view/listing-details.view';
import type { MetaFunction } from 'react-router';
import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';

// eslint-disable-next-line react-refresh/only-export-components
export const meta: MetaFunction = () => {
  return [{ title: `Detalhes do Serviço | ParentHub` }];
};

export default function ListingDetailsPage() {
  return (
    <ProtectedRoute>
      <ListingDetailsView />
    </ProtectedRoute>
  );
}
