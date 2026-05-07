import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/context/auth/auth.context';
import { api } from '@/services/api/api.service';
import { AppError } from '@/services/errors/app-error/app-error.model';

export default function BecomeSellerPage() {
  const { user, getAccessTokenSilently } = useAuth();
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

// PARA DE USAR IA MERMÃO TRABALHA NA VIVO E NÃO SABE MANIPULAR O NAVIGATE AAAAAAAAAAA
  useEffect(() => {
    if (user?.role === 'SELLER') {
      navigate('/profile');
    }
  }, [user?.role, navigate]);

  if (user?.role === 'SELLER') {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessTokenSilently();
      await api.post(
          '/seller-applications',
          {
            storeName,
            description,
            phoneNumber,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
      );
      setSuccess(true);
      setTimeout(() => navigate('/profile'), 2000);
    } catch (err) {
      let message = 'Erro ao enviar solicitação.';
      if (err instanceof AppError) {
        message = err.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#1b1b1b] font-sans text-[#808080]">
          <div className="max-w-md w-full bg-[#292929] rounded-3xl border border-[#808080]/20 p-8 text-center">
            <h2 className="text-xl font-semibold text-green-400">
              Solicitação enviada!
            </h2>
            <p className="text-gray-300 mt-2">
              Aguardando aprovação do administrador.
            </p>
            <p className="text-gray-400 text-sm mt-4">
              Redirecionando para o perfil...
            </p>
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen flex flex-col bg-[#1b1b1b] font-sans text-[#808080]">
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
                to="/profile"
                className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors duration-200"
            >
              Voltar ao perfil
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-[#292929] rounded-3xl border border-[#808080]/20 shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-10">
            <h1 className="text-2xl font-bold text-white text-center mb-6">
              Solicitar conta de vendedor
            </h1>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="storeName" className="block text-sm font-medium text-gray-300">
                  Nome da loja *
                </label>
                <input
                    id="storeName"
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="mt-1 block w-full rounded-md bg-[#1b1b1b] border border-[#808080]/30 text-white px-3 py-2 focus:ring-[#ffa31a] focus:border-[#ffa31a]"
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300">
                  Descrição
                </label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="mt-1 block w-full rounded-md bg-[#1b1b1b] border border-[#808080]/30 text-white px-3 py-2 focus:ring-[#ffa31a] focus:border-[#ffa31a]"
                />
              </div>
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-300">
                  Telefone
                </label>
                <input
                    id="phoneNumber"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="mt-1 block w-full rounded-md bg-[#1b1b1b] border border-[#808080]/30 text-white px-3 py-2 focus:ring-[#ffa31a] focus:border-[#ffa31a]"
                />
              </div>
              {error && (
                  <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-red-400 text-sm">
                    {error}
                  </div>
              )}
              <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#ffa31a] text-gray-900 font-bold py-2 px-4 rounded-md hover:bg-[#e69500] disabled:opacity-50 transition-colors"
              >
                {loading ? 'Enviando...' : 'Enviar solicitação'}
              </button>
            </form>
          </div>
        </main>
      </div>
  );
}