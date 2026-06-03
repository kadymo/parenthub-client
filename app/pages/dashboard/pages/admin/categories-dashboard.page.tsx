import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/auth/auth.context';
import { listingService, type CategoryResponse } from '@/services/listing/listing.service';
import { AdminRoute } from '@/components/common/admin-route/admin-route.component';
import {
  FiPlus,
  FiInbox,
  FiFolder,
  FiAlertCircle,
} from 'react-icons/fi';

export default function AdminCategoriesPage() {
  const { t } = useTranslation();
  const { getToken } = useAuth();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Creation modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listingService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setError(t('error.failed_load_categories', { defaultValue: 'Failed to load categories.' }));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const handleOpenModal = () => {
    setName('');
    setDescription('');
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setSubmitError(t('admin.categories.name_required', { defaultValue: 'Category name is required.' }));
      return;
    }
    if (!description.trim()) {
      setSubmitError(t('admin.categories.description_required', { defaultValue: 'Category description is required.' }));
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const token = await getToken();
      await listingService.createCategory({ name, description }, token);
      await fetchCategories();
      setIsModalOpen(false);
    } catch (err: unknown) {
      console.error('Failed to create category:', err);
      const message = err instanceof Error ? err.message : 'Failed to create category.';
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminRoute>
      <div className="space-y-8 animate-fade-in text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight mb-2">
              Gerenciar <span className="text-primary">categorias</span>
            </h1>
            <p className="text-surface-400">
              {t('admin.categories.subtitle', { defaultValue: 'Gerencie as categorias de habilidades disponíveis na plataforma.' })}
            </p>
          </div>
          <div>
            <button
              onClick={handleOpenModal}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-secondary font-semibold rounded-2xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/20"
            >
              <FiPlus className="text-lg" />
              <span>{t('admin.categories.action.new', { defaultValue: 'Nova Categoria' })}</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-12 bg-white/5 rounded-2xl border border-white/10" />
            {[...Array(4)].map((_, i) => (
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
              onClick={fetchCategories}
              className="mt-4 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
            >
              {t('error.button_retry', { defaultValue: 'Tentar Novamente' })}
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white/5 border border-dashed border-white/10 rounded-[40px] p-20 text-center">
            <FiInbox className="mx-auto text-5xl text-surface-600 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              {t('admin.categories.empty_title', { defaultValue: 'Nenhuma categoria cadastrada' })}
            </h2>
            <p className="text-surface-500">
              {t('admin.categories.empty_text', { defaultValue: 'Não há categorias registradas no sistema.' })}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white/5 border border-white/10 rounded-[32px] backdrop-blur-xl">
            <table className="w-full border-collapse text-left text-sm text-surface-200">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-surface-400">
                  <th className="px-6 py-4">{t('admin.categories.table.name', { defaultValue: 'Nome' })}</th>
                  <th className="px-6 py-4">{t('admin.categories.table.description', { defaultValue: 'Descrição' })}</th>
                  <th className="px-6 py-4 text-right">{t('admin.categories.table.id', { defaultValue: 'ID' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    {/* Category Name */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                          <FiFolder className="text-lg" />
                        </div>
                        <div className="font-semibold text-white">
                          {cat.name}
                        </div>
                      </div>
                    </td>

                    {/* Category Description */}
                    <td className="px-6 py-5 max-w-md">
                      <p className="text-surface-300 line-clamp-2 leading-relaxed">
                        {cat.description || '-'}
                      </p>
                    </td>

                    {/* ID */}
                    <td className="px-6 py-5 text-right text-xs text-surface-500 font-mono">
                      {cat.id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Premium Category Creation Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal Content */}
            <div className="relative w-full max-w-md bg-surface-900 border border-white/10 rounded-[32px] p-6 shadow-2xl animate-scale-up text-white">
              <h3 className="text-xl font-bold text-white mb-2">
                {t('admin.categories.create_modal.title', { defaultValue: 'Criar Nova Categoria' })}
              </h3>
              <p className="text-surface-400 text-sm mb-6">
                {t('admin.categories.create_modal.text', { defaultValue: 'Adicione uma nova categoria de habilidade para os anúncios no marketplace.' })}
              </p>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-surface-300 mb-2">
                    {t('admin.categories.create_modal.name_label', { defaultValue: 'Nome da Categoria' })}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    placeholder={t('admin.categories.create_modal.name_placeholder', { defaultValue: 'Ex: Mentorias, Manutenção, Esportes...' })}
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-surface-300 mb-2">
                    {t('admin.categories.create_modal.description_label', { defaultValue: 'Descrição' })}
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-surface-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                    placeholder={t('admin.categories.create_modal.description_placeholder', { defaultValue: 'Descreva resumidamente do que se trata esta categoria.' })}
                    disabled={submitting}
                  />
                </div>

                {submitError && (
                  <div className="text-red-400 text-sm flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
                    <FiAlertCircle className="flex-shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl transition-all font-semibold"
                    disabled={submitting}
                  >
                    {t('common.cancel', { defaultValue: 'Cancelar' })}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-primary hover:bg-primary/90 text-secondary rounded-2xl transition-all font-semibold disabled:opacity-50"
                    disabled={submitting}
                  >
                    {submitting
                      ? t('common.saving', { defaultValue: 'Salvando...' })
                      : t('admin.categories.create_modal.submit', { defaultValue: 'Criar' })}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminRoute>
  );
}
