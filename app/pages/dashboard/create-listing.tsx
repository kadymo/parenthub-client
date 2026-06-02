import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import { useNavigate } from 'react-router';
import { ProtectedRoute } from '../../components/common/protected-route/protected-route.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { useTranslation } from 'react-i18next';

import listingService from '../../services/listing/listing.service';
import type { CategoryResponse } from '../../services/listing/listing.service';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

function CreateListingContent() {
  const { t } = useTranslation();
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [modality, setModality] = useState<'ONLINE' | 'IN_PERSON'>('ONLINE');
  const [pricingModel, setPricingModel] = useState<'FIXED' | 'HOURLY'>('FIXED');
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const cats = await listingService.getCategories();
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
      } catch (err) {
        console.error('Could not fetch categories', err);
      } finally {
        setPageLoading(false);
      }
    };
    fetchCats();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (images.length + selectedFiles.length > 5) {
        setErrorMsg('Maximum 5 images allowed.');
        return;
      }

      const validFiles = selectedFiles.filter((file) => {
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg('One or more images exceed 5MB limit.');
          return false;
        }
        return true;
      });

      const newImages = [...images, ...validFiles].slice(0, 5);
      setImages(newImages);

      const urls = newImages.map((file) => URL.createObjectURL(file));
      setPreviewUrls(urls);
      if (validFiles.length === selectedFiles.length) {
        setErrorMsg('');
      }
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);

    const newUrls = [...previewUrls];
    URL.revokeObjectURL(newUrls[index]);
    newUrls.splice(index, 1);
    setPreviewUrls(newUrls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (title.length > 100)
      return setErrorMsg('Title must be under 100 characters');
    if (description.length > 5000)
      return setErrorMsg('Description must be under 5000 characters');
    if (parseFloat(price) <= 0)
      return setErrorMsg('Price must be greater than zero');
    if (!categoryId) return setErrorMsg('Please select a category');

    setSubmitting(true);
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('categoryId', categoryId);
      formData.append('modality', modality);
      formData.append('pricingModel', pricingModel);

      images.forEach((img) => formData.append('images', img));

      await listingService.createListing(formData, token);
      toast.success('Anúncio criado com sucesso! O anúncio está em revisão.');
      setSuccessMsg('Listing created successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard/listings'), 2000);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to create listing. Ensure you are an authenticated seller.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-80px)] bg-secondary text-white">
        <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-10 mt-8">
          <h1 className="text-3xl font-bold text-white mb-8">
            Criar novo <span className="text-primary">anúncio</span>
          </h1>

          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6">
              {successMsg}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10"
            data-testid="create-listing-form"
          >
            <div className="mb-6">
              <label className="block text-surface-300 font-semibold mb-2">
                Title
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors text-white placeholder-surface-500"
                placeholder="E.g. Vintage Leather Jacket"
              />
              <p className="text-xs text-surface-500 mt-1">
                {title.length}/100 characters
              </p>
            </div>

            <div className="mb-6">
              <label
                htmlFor="category-select"
                className="block text-surface-300 font-semibold mb-2"
              >
                Category
              </label>
              <select
                id="category-select"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={pageLoading}
                className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors appearance-none text-white cursor-pointer"
              >
                <option value="" disabled>
                  {pageLoading ? 'Carregando...' : 'Selecione uma categoria'}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label
                  htmlFor="modality-select"
                  className="block text-surface-300 font-semibold mb-2"
                >
                  Modalidade
                </label>
                <select
                  id="modality-select"
                  required
                  value={modality}
                  onChange={(e) =>
                    setModality(e.target.value as 'ONLINE' | 'IN_PERSON')
                  }
                  className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors appearance-none text-white cursor-pointer"
                >
                  <option value="ONLINE">Online</option>
                  <option value="IN_PERSON">Presencial</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="pricingModel-select"
                  className="block text-surface-300 font-semibold mb-2"
                >
                  {t('marketplace.listing.pricing_model', { defaultValue: 'Modelo de Preço' })}
                </label>
                <select
                  id="pricingModel-select"
                  required
                  value={pricingModel}
                  onChange={(e) =>
                    setPricingModel(e.target.value as 'FIXED' | 'HOURLY')
                  }
                  className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors appearance-none text-white cursor-pointer"
                >
                  <option value="FIXED">
                    {t('marketplace.listing.pricing_model_fixed', { defaultValue: 'Preço Fixo' })}
                  </option>
                  <option value="HOURLY">
                    {t('marketplace.listing.pricing_model_hourly', { defaultValue: 'Valor por Hora' })}
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-surface-300 font-semibold mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  max="999999.99"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors text-white placeholder-surface-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-surface-300 font-semibold mb-2">
                Description
              </label>
              <textarea
                required
                maxLength={5000}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors resize-none text-white placeholder-surface-500"
                placeholder="Describe your product in detail..."
              />
              <p className="text-xs text-surface-500 mt-1">
                {description.length}/5000 characters
              </p>
            </div>

            <div className="mb-8">
              <label className="block text-surface-300 font-semibold mb-2">
                Images (Max 5, 5MB each)
              </label>
              <div
                className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors group"
                onClick={() => fileInputRef.current?.click()}
              >
                <FiUploadCloud className="text-4xl text-surface-500 mx-auto mb-2 group-hover:text-primary transition-colors" />
                <p className="text-surface-400">Click to upload images</p>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg, image/png, image/webp"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  data-testid="file-input"
                />
              </div>

              {previewUrls.length > 0 && (
                <div className="flex gap-4 mt-4 overflow-x-auto pb-2">
                  {previewUrls.map((url, i) => (
                    <div
                      key={i}
                      className="relative w-24 h-24 flex-shrink-0 group rounded-xl overflow-hidden border border-white/10"
                    >
                      <img
                        src={url}
                        alt={`Preview ${i}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiX className="text-red-400 text-xl" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard/listings')}
                className="btn-secondary flex-1 py-4 rounded-xl font-bold border-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`btn-primary flex-[2] py-4 rounded-xl font-bold text-lg ${
                  submitting ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {submitting ? 'Saving Draft...' : 'Save Draft Listing'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </MainLayout>
  );
}

export default function CreateListingPage() {
  return (
    <ProtectedRoute>
      <CreateListingContent />
    </ProtectedRoute>
  );
}
