import { useAuth } from '@/context/auth/auth.context';
import { Navigate } from 'react-router';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1b1b1b] px-4 font-sans text-[#808080]">
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-[#292929] bg-opacity-80 backdrop-blur-xl rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-[#808080]/20 flex flex-col items-center">
          <div className="mb-8 shrink-0 flex items-center justify-center">
            <img
              src="/ParentHub.svg"
              alt="Parent Hub Logo"
              className="w-64 object-contain"
            />
          </div>

          <h2 className="text-2xl font-bold mb-2 text-white text-center">
            Bem-vindo ao Parent<span className="text-[#ffa31a]">Hub</span>
          </h2>
          <p className="text-[#808080] text-center mb-8 font-medium">
            Seu pai foi comprar cigarro e não voltou? ParentHub chegou!
          </p>

          <button
            onClick={login}
            disabled={isLoading}
            style={{ cursor: isLoading ? 'wait' : 'pointer' }}
            className={`w-full py-4 px-6 rounded-xl font-bold text-[#1b1b1b] text-lg
              ${isLoading ? 'bg-[#808080] opacity-70' : 'bg-[#ffa31a]'}
            `}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#1b1b1b]"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Carregando...
              </span>
            ) : (
              'Entrar / Registrar'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
