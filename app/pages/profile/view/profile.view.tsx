import { Link } from 'react-router';
import { useAuth } from '@/context/auth/auth.context';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  SELLER: 'Vendedor',
  BUYER: 'Comprador',
};

export function ProfileView() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#1b1b1b] font-sans text-[#808080]">
      {/* Header */}
      <header className="w-full border-b border-[#808080]/10 bg-[#1b1b1b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <img
              src="/ParentHub.svg"
              alt="ParentHub Logo"
              className="h-8 object-contain"
            />
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors duration-200"
          >
            Voltar
          </Link>
        </div>
      </header>

      {/* Profile card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#292929] rounded-3xl border border-[#808080]/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-10 flex flex-col items-center gap-6">
          {/* Name */}
          <h1 className="text-2xl font-bold text-white text-center">
            {user?.name ?? 'Usuário'}
          </h1>

          {/* Info rows */}
          <div className="w-full space-y-4 mt-2">
            <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#1b1b1b] border border-[#808080]/10">
              <span className="text-sm text-[#808080]">Email</span>
              <span className="text-sm text-white font-medium truncate ml-4">
                {user?.email ?? '—'}
              </span>
            </div>

            <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#1b1b1b] border border-[#808080]/10">
              <span className="text-sm text-[#808080]">Função</span>
              <span className="text-sm font-medium text-[#ffa31a]">
                {user?.role ? (ROLE_LABELS[user.role] ?? user.role) : '—'}
              </span>
            </div>
          </div>
          {user?.role === 'BUYER' && (
            <div className="mt-4 text-center">
              <Link
                to="/become-seller"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#ffa31a] text-gray-900 rounded-xl font-semibold hover:bg-[#e69500] transition-colors"
              >
                Quero ser um vendedor
              </Link>
            </div>
          )}

          {/* Logout button */}
          <button
            id="logout-button"
            onClick={logout}
            className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-[#1b1b1b] bg-[#ffa31a] hover:brightness-110 transition-all duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sair da conta
          </button>
        </div>
      </main>
    </div>
  );
}
