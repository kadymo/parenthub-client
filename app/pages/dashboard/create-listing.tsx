import React, { useEffect, useState, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, useNavigate } from 'react-router';
import { ProtectedRoute } from '../../components/common/protected-route/protected-route.component';
import listingService from '../../services/listing/listing.service';
import type { CategoryResponse } from '../../services/listing/listing.service';

function CreateListingContent() {
  const { getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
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
      
      const validFiles = selectedFiles.filter(file => {
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg('One or more images exceed 5MB limit.');
          return false;
        }
        return true;
      });

      const newImages = [...images, ...validFiles].slice(0, 5);
      setImages(newImages);
      
      const urls = newImages.map(file => URL.createObjectURL(file));
      setPreviewUrls(urls);
      setErrorMsg('');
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

    if (title.length > 100) return setErrorMsg('Title must be under 100 characters');
    if (description.length > 5000) return setErrorMsg('Description must be under 5000 characters');
    if (parseFloat(price) <= 0) return setErrorMsg('Price must be greater than zero');
    if (!categoryId) return setErrorMsg('Please select a category');

    setSubmitting(true);
    try {
      const token = await getAccessTokenSilently();
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('categoryId', categoryId);
      
      images.forEach(img => formData.append('images', img));

      await listingService.createListing(formData, token);
      setSuccessMsg('Listing created successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create listing. Ensure you are an authenticated seller.');
    } finally {
      setSubmitting(false);
    }
  };

  // No full page blocking load

  return (
    <div className="min-h-screen flex flex-col bg-[#1b1b1b] text-white">
      <header className="w-full border-b border-[#808080]/10 bg-[#1b1b1b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <img src="/ParentHub.svg" alt="ParentHub Logo" className="h-8 object-contain" />
          </Link>
          <Link to="/dashboard" className="text-sm font-medium text-[#808080] hover:text-[#ffa31a] transition-colors">
            Back to Dashboard
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 mt-8">
        <h1 className="text-3xl font-bold text-[#ffa31a] mb-8">Create New Listing</h1>

        {errorMsg && <div className="bg-red-500/20 border border-red-500 text-red-300 p-4 rounded mb-6">{errorMsg}</div>}
        {successMsg && <div className="bg-green-500/20 border border-green-500 text-green-300 p-4 rounded mb-6">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="bg-[#292929] p-8 rounded-xl shadow-2xl border border-gray-800">
          
          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Title</label>
            <input 
              type="text" 
              required 
              maxLength={100}
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors"
              placeholder="E.g. Vintage Leather Jacket"
            />
            <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Category</label>
            <select 
              required
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              disabled={pageLoading}
              className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors appearance-none"
            >
              <option value="" disabled>{pageLoading ? "Carregando..." : "Selecione uma categoria"}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Price ($)</label>
            <input 
              type="number" 
              required 
              step="0.01"
              min="0.01"
              max="999999.99"
              value={price}
              onChange={e => setPrice(e.target.value)}
              className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors"
              placeholder="0.00"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 font-semibold mb-2">Description</label>
            <textarea 
              required 
              maxLength={5000}
              rows={5}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors resize-none"
              placeholder="Describe your product in detail..."
            />
            <p className="text-xs text-gray-500 mt-1">{description.length}/5000 characters</p>
          </div>

          <div className="mb-8">
            <label className="block text-gray-300 font-semibold mb-2">Images (Max 5, 5MB each)</label>
            <div 
              className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-[#ffa31a] transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <p className="text-gray-400">Click to upload images</p>
              <input 
                type="file" 
                multiple 
                accept="image/jpeg, image/png, image/webp"
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageChange}
              />
            </div>
            
            {previewUrls.length > 0 && (
              <div className="flex gap-4 mt-4 overflow-x-auto pb-2">
                {previewUrls.map((url, i) => (
                  <div key={i} className="relative w-24 h-24 flex-shrink-0 group rounded-lg overflow-hidden border border-gray-700">
                    <img src={url} alt={`Preview ${i}`} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button 
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex-1 py-4 bg-[#292929] text-[#808080] rounded-xl font-bold border border-[#808080]/30 hover:text-white hover:border-[#808080] hover:bg-[#1b1b1b] transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              className={`flex-[2] py-4 rounded-xl font-bold text-lg transition-colors ${
                submitting ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-[#ffa31a] text-black hover:bg-yellow-500 shadow-lg shadow-[#ffa31a]/20'
              }`}
            >
              {submitting ? 'Saving Draft...' : 'Save Draft Listing'}
            </button>
          </div>
        </form>
      </main>
      <footer className="w-full border-t border-[#808080]/10 mt-12 py-6 text-center text-[#808080] text-sm">
        <p>&copy; {new Date().getFullYear()} ParentHub. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function CreateListingPage() {
  return (
    <ProtectedRoute>
      <CreateListingContent />
    </ProtectedRoute>
  );
}
