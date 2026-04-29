import { HomeView } from './view/home.view';
import { ProtectedRoute } from '@/components/common/protected-route/protected-route.component';
import type { MetaFunction } from 'react-router';

export const meta: MetaFunction = () => {
  return [
    { title: 'ParentHub | Home' },
    { name: 'description', content: 'Seu pai foi comprar cigarro e não voltou? ParentHub chegou!' },
  ];
};

export default function HomePage() {
  return (
    <ProtectedRoute>
      <HomeView />
    </ProtectedRoute>
  );
}

