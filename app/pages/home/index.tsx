import { HomeView } from './view/home.view';
import type { MetaFunction } from 'react-router';
import i18n from '@/utils/i18n/i18n';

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
  return <HomeView />;
}
