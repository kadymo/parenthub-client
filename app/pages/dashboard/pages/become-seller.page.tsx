import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/context/auth/auth.context';
import { UserRole } from '@/types/user-role.enum';
import { api } from '@/services/api/api.service';
import { AppError } from '@/services/errors/app-error/app-error.model';
import {
  FiBriefcase,
  FiPhone,
  FiFileText,
  FiCheckCircle,
} from 'react-icons/fi';

export default function BecomeSellerDashboardPage() {
  const { user, getAccessTokenSilently } = useAuth();
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user?.role.includes(UserRole.SELLER)) {
      navigate('/dashboard');
    }
  }, [user?.role, navigate]);

  if (user?.role.includes(UserRole.SELLER)) {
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
        { storeName, description, phoneNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(true);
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
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Tornar-se Vendedor
          </h1>
          <p className="text-surface-400">
            Solicite uma conta de vendedor no marketplace.
          </p>
        </div>
        <div className="max-w-lg bg-white/5 border border-green-500/20 rounded-[32px] p-10 text-center">
          <FiCheckCircle className="mx-auto text-5xl text-green-400 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Solicitação enviada!
          </h2>
          <p className="text-surface-400 mb-6">
            Sua solicitação está sendo analisada. Você será notificado quando um
            administrador tomar uma decisão.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-primary text-secondary font-semibold rounded-2xl hover:opacity-90 transition-all"
          >
            Voltar ao painel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Tornar-se Vendedor
        </h1>
        <p className="text-surface-400">
          Preencha o formulário abaixo para solicitar uma conta de vendedor no
          marketplace.
        </p>
      </div>

      <div className="max-w-lg">
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Store Name */}
            <div>
              <label
                htmlFor="storeName"
                className="flex items-center gap-2 text-sm font-semibold text-surface-300 mb-2"
              >
                <FiBriefcase className="text-primary" />
                Nome da loja *
              </label>
              <input
                id="storeName"
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Ex: Minha Loja Criativa"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="flex items-center gap-2 text-sm font-semibold text-surface-300 mb-2"
              >
                <FiFileText className="text-primary" />
                Descrição
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Descreva os produtos ou serviços que você pretende vender..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phoneNumber"
                className="flex items-center gap-2 text-sm font-semibold text-surface-300 mb-2"
              >
                <FiPhone className="text-primary" />
                Telefone de contato
              </label>
              <input
                id="phoneNumber"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="(00) 00000-0000"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-secondary font-bold rounded-2xl hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Enviando...' : 'Enviar solicitação'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
