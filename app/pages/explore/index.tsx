import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';
import { ExploreView } from './view/explore.view';

export default function ExplorePage() {
  return (
    <ProtectedRoute>
      <ExploreView />
    </ProtectedRoute>
  );
}
