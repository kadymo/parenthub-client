import { ProtectedRoute } from '../../components/common/protected-route/protected-route.component';
import { DashboardView } from './view/dashboard.view';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardView />
    </ProtectedRoute>
  );
}
