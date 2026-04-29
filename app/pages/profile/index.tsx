import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';
import { ProfileView } from './view/profile.view';
import type { MetaFunction } from 'react-router';

export const meta: MetaFunction = () => {
  return [
    { title: 'ParentHub | Perfil' },
    { name: 'description', content: 'Informações do seu perfil no ParentHub.' },
  ];
};

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileView />
    </ProtectedRoute>
  );
}
