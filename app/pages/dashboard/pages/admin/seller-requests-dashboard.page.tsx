import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { adminService, type SellerApplicationResponse } from '@/services/admin/admin.service';
import {
  FiCheck,
  FiX,
  FiInbox,
  FiPhone,
  FiBriefcase,
  FiCalendar,
  FiAlertCircle,
} from 'react-icons/fi';

export default function AdminSellerRequestsPage() {
  const { t } = useTranslation();
  const { getToken } = useAuth();

  const [applications, setApplications] = useState<SellerApplicationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Rejection modal state
  const [rejectingAppId, setRejectingAppId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submittingReject, setSubmittingReject] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      const token = await getToken();
      setLoading(true);
      setError(null);
      const data = await adminService.getPendingSellerApplications(token);
      setApplications(data);
    } catch (err) {
      console.error('Failed to fetch seller applications:', err);
      setError(t('error.failed_load_applications', { defaultValue: 'Failed to load seller applications.' }));
    } finally {
      setLoading(false);
    }
  }, [getToken, t]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchApplications();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [fetchApplications]);

  const handleApprove = async (id: string) => {
    if (!window.confirm(t('admin.applications.confirm_approve', { defaultValue: 'Are you sure you want to approve this application?' }))) {
      return;
    }
    try {
      const token = await getToken();
      await adminService.approveSellerApplication(id, token);
      setApplications((prev) => prev.filter((app) => app.id !== id));
    } catch (err) {
      console.error('Failed to approve application:', err);
      alert(t('error.failed_approve', { defaultValue: 'Failed to approve application.' }));
    }
  };

  const handleRejectClick = (id: string) => {
    setRejectingAppId(id);
    setRejectionReason('');
    setRejectError(null);
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingAppId) return;

    if (!rejectionReason.trim()) {
      setRejectError(t('admin.applications.reason_required', { defaultValue: 'Rejection reason is required.' }));
      return;
    }

    setSubmittingReject(true);
    setRejectError(null);
    try {
      const token = await getToken();
      await adminService.rejectSellerApplication(rejectingAppId, rejectionReason, token);
      setApplications((prev) => prev.filter((app) => app.id !== rejectingAppId));
      setRejectingAppId(null);
    } catch (err) {
      console.error('Failed to reject application:', err);
      setRejectError(t('error.failed_reject', { defaultValue: 'Failed to reject application.' }));
    } finally {
      setSubmittingReject(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight mb-2">
          Solicitações <span className="text-primary">pendentes</span>
        </h1>
        <p className="text-surface-400">
          {t('admin.applications.subtitle', { defaultValue: 'Revise e aprove as solicitações de usuários para se tornarem vendedores no marketplace.' })}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-12 bg-white/5 rounded-2xl border border-white/10" />
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="bg-white/5 h-20 rounded-2xl border border-white/10"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-center">
          <FiAlertCircle className="mx-auto text-4xl text-red-400 mb-3" />
          <p className="text-red-400 font-medium">{error}</p>
          <button
            onClick={fetchApplications}
            className="mt-4 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
          >
            {t('error.button_retry', { defaultValue: 'Tentar Novamente' })}
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white/5 border border-dashed border-white/10 rounded-[40px] p-20 text-center">
          <FiInbox className="mx-auto text-5xl text-surface-600 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            {t('admin.applications.empty_title', { defaultValue: 'Nenhuma solicitação pendente' })}
          </h2>
          <p className="text-surface-500">
            {t('admin.applications.empty_text', { defaultValue: 'Não há novas solicitações de vendedores para revisão no momento.' })}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white/5 border border-white/10 rounded-[32px] backdrop-blur-xl">
          <table className="w-full border-collapse text-left text-sm text-surface-200">
            <thead>
              <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-surface-400">
                <th className="px-6 py-4">{t('admin.applications.table.store', { defaultValue: 'Loja' })}</th>
                <th className="px-6 py-4">{t('admin.applications.table.contact', { defaultValue: 'Contato' })}</th>
                <th className="px-6 py-4">{t('admin.applications.table.description', { defaultValue: 'Descrição' })}</th>
                <th className="px-6 py-4">{t('admin.applications.table.date', { defaultValue: 'Data' })}</th>
                <th className="px-6 py-4 text-right">{t('admin.applications.table.actions', { defaultValue: 'Ações' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {applications.map((app) => (
                <tr
                  key={app.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  {/* Store Info */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                        <FiBriefcase className="text-lg" />
                      </div>
                      <div>
                        <div className="font-semibold text-white">
                          {app.storeName}
                        </div>
                        <div className="text-xs text-surface-400">
                          ID: {app.id.substring(0, 8)}...
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Contact Info */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-surface-300">
                      <FiPhone className="text-surface-400" />
                      <span>{app.phoneNumber}</span>
                    </div>
                  </td>

                  {/* Description */}
                  <td className="px-6 py-5 max-w-xs">
                    <p className="text-surface-300 line-clamp-2 leading-relaxed">
                      {app.description || '-'}
                    </p>
                  </td>

                  {/* Date Created */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-surface-400">
                      <FiCalendar />
                      <span>
                        {app.createdAt
                          ? new Date(app.createdAt).toLocaleDateString()
                          : '-'}
                      </span>
                    </div>
                  </td>

                  {/* Action Buttons */}
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleApprove(app.id)}
                        className="p-2 rounded-xl bg-green-500/15 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all font-semibold"
                        title={t('admin.applications.action.approve', { defaultValue: 'Aprovar' })}
                      >
                        <FiCheck className="text-lg" />
                      </button>

                      <button
                        onClick={() => handleRejectClick(app.id)}
                        className="p-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all font-semibold"
                        title={t('admin.applications.action.reject', { defaultValue: 'Rejeitar' })}
                      >
                        <FiX className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Premium Rejection Modal */}
      {rejectingAppId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setRejectingAppId(null)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md bg-surface-900 border border-white/10 rounded-[32px] p-6 shadow-2xl animate-scale-up">
            <h3 className="text-xl font-bold text-white mb-2">
              {t('admin.applications.reject_modal.title', { defaultValue: 'Rejeitar Solicitação' })}
            </h3>
            <p className="text-surface-400 text-sm mb-6">
              {t('admin.applications.reject_modal.text', { defaultValue: 'Insira o motivo da rejeição. O usuário será notificado sobre esta decisão.' })}
            </p>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-surface-300 mb-2">
                  {t('admin.applications.reject_modal.reason_label', { defaultValue: 'Motivo da Rejeição' })}
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                  placeholder={t('admin.applications.reject_modal.placeholder', { defaultValue: 'Ex: Descrição muito vaga ou informações de contato inválidas.' })}
                  disabled={submittingReject}
                />
              </div>

              {rejectError && (
                <div className="text-red-400 text-sm flex items-center gap-1.5">
                  <FiAlertCircle />
                  <span>{rejectError}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingAppId(null)}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl transition-all font-semibold"
                  disabled={submittingReject}
                >
                  {t('common.cancel', { defaultValue: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl transition-all font-semibold disabled:opacity-50"
                  disabled={submittingReject}
                >
                  {submittingReject
                    ? t('common.saving', { defaultValue: 'Salvando...' })
                    : t('admin.applications.action.reject', { defaultValue: 'Rejeitar' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
