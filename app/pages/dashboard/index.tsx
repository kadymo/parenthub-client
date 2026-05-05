import { DashboardView } from './view/dashboard.view';
import type { MetaFunction } from 'react-router';
import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';

export const meta: MetaFunction = () => {
  return [{ title: `Dashboard | ParentHub` }];
};

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardView />
    </ProtectedRoute>
  );
}
