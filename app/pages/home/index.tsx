import { HomeView } from './view/home.view';
import type { MetaFunction } from 'react-router';
import i18n from '@/utils/i18n/i18n';
import { useAuth } from '@/context/auth/auth.context';
import { Navigate } from 'react-router';

// eslint-disable-next-line react-refresh/only-export-components
export const meta: MetaFunction = () => {
  return [
    { title: i18n.t('meta.title') },
    {
      name: 'description',
      content: i18n.t('meta.description'),
    },
  ];
};

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isAuthenticated && !isLoading) {
    return <Navigate to="/marketplace" replace />;
  }

  return <HomeView />;
}
