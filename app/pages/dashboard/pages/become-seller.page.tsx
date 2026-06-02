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
  FiClock,
  FiInfo,
  FiCalendar,
} from 'react-icons/fi';

const formatPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

const formatDate = (dateString?: string) => {
  if (!dateString) return '—';
  try {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
};

export default function BecomeSellerDashboardPage() {
  const { user, getAccessTokenSilently } = useAuth();
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<any | null>(null);
  const [fetchingPending, setFetchingPending] = useState(true);

  useEffect(() => {
    if (user?.role.includes(UserRole.SELLER)) {
      navigate('/dashboard');
    }
  }, [user?.role, navigate]);

  useEffect(() => {
    async function fetchPendingRequest() {
      try {
        const token = await getAccessTokenSilently();
        const response = await api.get<any>('/seller-applications/pending', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response && response.id) {
          setPendingRequest(response);
        } else {
          setPendingRequest(null);
        }
      } catch (err) {
        console.error('Erro ao buscar solicitação pendente', err);
      } finally {
        setFetchingPending(false);
      }
    }
    if (user && !user.role.includes(UserRole.SELLER)) {
      fetchPendingRequest();
    } else {
      setFetchingPending(false);
    }
  }, [user, getAccessTokenSilently]);

  useEffect(() => {
    if (pendingRequest) {
      setStoreName(pendingRequest.storeName || '');
      setDescription(pendingRequest.description || '');
      setPhoneNumber(pendingRequest.phoneNumber || '');
    }
  }, [pendingRequest]);

  if (user?.role.includes(UserRole.SELLER)) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      setError('O telefone de contato deve ter 10 ou 11 dígitos (incluindo o DDD).');
      setLoading(false);
      return;
    }

    try {
      const token = await getAccessTokenSilently();
      const response = await api.post<any>(
        '/seller-applications',
        { storeName, description, phoneNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(true);
      if (response && response.id) {
        setPendingRequest(response);
      }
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

  if (fetchingPending) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form Block */}
        <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {pendingRequest && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 text-yellow-400 text-sm flex items-start gap-2.5">
                <FiInfo className="shrink-0 mt-0.5 text-base" />
                <span>
                  Você já possui uma solicitação de vendedor pendente. Não é
                  possível enviar uma nova solicitação no momento.
                </span>
              </div>
            )}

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
                disabled={!!pendingRequest}
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Ex: Minha Loja Criativa"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed transition-all"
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
                disabled={!!pendingRequest}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Descreva os produtos ou serviços que você pretende vender..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed transition-all resize-none"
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
                disabled={!!pendingRequest}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                placeholder="(00) 00000-0000"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !!pendingRequest}
              className="w-full py-3 bg-primary text-secondary font-bold rounded-2xl hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? 'Enviando...' : pendingRequest ? 'Solicitação em análise' : 'Enviar solicitação'}
            </button>
          </form>
        </div>

        {/* Request Status / Marketing Block */}
        {pendingRequest ? (
          <div className="bg-white/5 border border-primary/20 rounded-[32px] p-8 backdrop-blur-xl space-y-6 relative overflow-hidden animate-fade-in">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FiInfo className="text-primary" />
                Status da Solicitação
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                <FiClock className="animate-pulse" />
                Pendente
              </span>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                <span className="text-xs text-surface-500 font-bold uppercase tracking-wider">
                  Nome da Loja
                </span>
                <p className="text-white font-medium">{pendingRequest.storeName}</p>
              </div>

              {pendingRequest.description && (
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                  <span className="text-xs text-surface-500 font-bold uppercase tracking-wider">
                    Descrição
                  </span>
                  <p className="text-white font-medium whitespace-pre-wrap">
                    {pendingRequest.description}
                  </p>
                </div>
              )}

              {pendingRequest.phoneNumber && (
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                  <span className="text-xs text-surface-500 font-bold uppercase tracking-wider">
                    Telefone de Contato
                  </span>
                  <p className="text-white font-medium">{pendingRequest.phoneNumber}</p>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                <span className="text-xs text-surface-500 font-bold uppercase tracking-wider">
                  Data de Envio
                </span>
                <p className="text-white font-medium">
                  {formatDate(pendingRequest.createdAt)}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-start gap-3">
              <FiClock className="text-lg text-primary shrink-0 mt-0.5" />
              <div className="text-xs text-surface-300 space-y-1">
                <p className="font-semibold text-white">Análise em Andamento</p>
                <p>
                  Nossa equipe está revisando suas informações. Esse processo
                  geralmente leva menos de 24 horas.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-primary/10 to-transparent border border-white/5 rounded-[32px] p-8 space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FiBriefcase className="text-primary" />
              Vantagens de ser Vendedor
            </h2>
            <ul className="space-y-4 text-sm text-surface-300">
              <li className="flex gap-3">
                <FiCheckCircle className="text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Acesso a milhares de alunos</p>
                  <p className="text-xs text-surface-400">
                    Divulgue suas mentorias para uma base ativa e engajada de pais e
                    cuidadores.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <FiCheckCircle className="text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Gestão simplificada</p>
                  <p className="text-xs text-surface-400">
                    Receba propostas, gerencie conversas e feche parcerias diretamente
                    no painel.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <FiCheckCircle className="text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Segurança total</p>
                  <p className="text-xs text-surface-400">
                    Garantia de recebimento dos pagamentos e suporte dedicado em todas
                    as etapas.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
