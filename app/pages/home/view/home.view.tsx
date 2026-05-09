import { Link } from 'react-router';
import { useAuth } from '@/context/auth/auth.context';

export function HomeView() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#1b1b1b] font-sans text-[#808080]">

      {/* Header */}
      <header className="relative z-10 w-full border-b border-[#808080]/10 bg-[#1b1b1b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <img
            src="/ParentHub.svg"
            alt="ParentHub Logo"
            className="h-8 object-contain"
          />
          <div className="flex items-center gap-4">
            {user?.role === 'SELLER' && (
              <Link to="/dashboard" className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors">
                Dashboard
              </Link>
            )}
            <Link
              to="/profile"
              id="profile-link"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-[#292929] transition-colors duration-200"
            >
              <span className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors">
                {user?.name ?? 'Usuário'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center">
        <img
          src="/ParentHub.svg"
          alt="ParentHub"
          className="w-52 mb-8 object-contain"
        />
        <p className="text-[#808080] text-lg max-w-sm leading-relaxed">
          Seu pai foi comprar cigarro e não voltou? ParentHub chegou!
        </p>
      </main>

    </div>
  );
}
