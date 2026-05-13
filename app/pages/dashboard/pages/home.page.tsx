import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/common/logo/logo.component';

export default function DashboardHomePage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] animate-fade-in">
      <Logo size="lg" />
      <p className="text-surface-400 text-lg mt-8 font-medium">
        {t('dashboard.buyer_welcome', {
          defaultValue: 'Bem-vindo ao ParentHub!',
        })}
      </p>
    </div>
  );
}
