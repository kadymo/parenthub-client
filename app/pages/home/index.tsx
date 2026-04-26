import { HomeView } from './view/home.view';
import { useHomeController } from './controller/home.controller';
import type { MetaFunction } from 'react-router';

export const meta: MetaFunction = () => {
  return [
    { title: 'ParentHub | Home' },
    {
      name: 'description',
      content: 'Welcome to ParentHub, a scalable React Router app.',
    },
  ];
};

export default function HomePage() {
  const { resources } = useHomeController();

  return <HomeView resources={resources} />;
}
