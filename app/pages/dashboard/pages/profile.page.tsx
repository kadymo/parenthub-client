import { useAuth } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import { FiUser, FiMail, FiShield, FiLogOut } from 'react-icons/fi';
import { formatUsername } from '@/utils/format-username';

const ROLE_LABELS: Record<string, string> = {
  [UserRole.ADMIN]: 'Administrador',
  [UserRole.SELLER]: 'Vendedor',
  [UserRole.BUYER]: 'Comprador',
};

const ROLE_COLORS: Record<string, string> = {
  [UserRole.ADMIN]: 'text-red-400 bg-red-400/10 border-red-400/20',
  [UserRole.SELLER]: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  [UserRole.BUYER]: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
};

export default function ProfileDashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight mb-2">
          Meu <span className="text-primary">perfil</span>
        </h1>
        <p className="text-surface-400">
          Informações da sua conta no marketplace.
        </p>
      </div>

      <div className="max-w-lg space-y-6">
        {/* Avatar + Name Card */}
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-primary/20 bg-surface-800 flex items-center justify-center shrink-0 relative">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user?.name ?? 'Avatar'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).classList.add('hidden');
                }}
              />
            ) : null}
            <FiUser className="text-3xl text-surface-400 absolute" />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl font-bold text-white truncate">
              {formatUsername(user?.name) || 'Usuário'}
            </h2>
            {user?.role && (
              <div className="flex flex-wrap gap-2 mt-2">
                {user.role.map((role) => {
                  const label = ROLE_LABELS[role] ?? role;
                  const colorClass = ROLE_COLORS[role] ?? 'text-primary bg-primary/10 border-primary/20';
                  return (
                    <span
                      key={role}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${colorClass}`}
                    >
                      <FiShield className="text-xs" />
                      {label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Info Rows */}
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-xs font-black text-surface-500 uppercase tracking-[0.15em]">
            Informações da conta
          </h3>

          <div className="flex items-center justify-between py-3 px-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-3 text-surface-400">
              <FiMail className="text-lg" />
              <span className="text-sm font-medium">Email</span>
            </div>
            <span className="text-sm text-white font-medium truncate ml-4 max-w-[60%] text-right">
              {user?.email ?? '—'}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 px-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-3 text-surface-400">
              <FiShield className="text-lg" />
              <span className="text-sm font-medium">Funções</span>
            </div>
            <span className="text-sm font-semibold text-white truncate ml-4 max-w-[60%] text-right">
              {user?.role ? user.role.map((role) => ROLE_LABELS[role] ?? role).join(', ') : '—'}
            </span>
          </div>
        </div>

        {/* Logout */}
        <button
          id="logout-button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 py-3 px-6 bg-white/5 border border-white/10 rounded-2xl font-semibold text-error/70 hover:bg-error/10 hover:text-error hover:border-error/20 transition-all"
        >
          <FiLogOut className="text-lg" />
          Sair da conta
        </button>
      </div>
    </div>
  );
}
