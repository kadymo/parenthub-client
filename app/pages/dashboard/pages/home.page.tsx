import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { useAuth } from '@/context/auth/auth.context';
import { Logo } from '@/components/common/logo/logo.component';
import { UserRole } from '@/types/user-role.enum';

export default function DashboardHomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (user?.role.includes(UserRole.ADMIN)) {
    return <Navigate to="/dashboard/admin" replace />;
  }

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
