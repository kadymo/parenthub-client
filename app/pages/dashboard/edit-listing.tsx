import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, useNavigate, useParams } from 'react-router';
import { ProtectedRoute } from '../../components/common/protected-route/protected-route.component';
import listingService from '../../services/listing/listing.service';
import type { CategoryResponse, ListingResponse } from '../../services/listing/listing.service';

function EditListingContent() {
  const { getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pageLoading, setPageLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [listing, setListing] = useState<ListingResponse | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const token = await getAccessTokenSilently();
        const [cats, listingData] = await Promise.all([
          listingService.getCategories(),
          listingService.getListingById(id, token)
        ]);
        setCategories(cats);
        setListing(listingData);
        
        setTitle(listingData.title);
        setDescription(listingData.description);
        setPrice(listingData.price.toString());
        setCategoryId(listingData.categoryId);
        setStatus(listingData.status);
      } catch (err) {
        console.error('Could not fetch data', err);
        setErrorMsg('Failed to load listing details.');
      } finally {
        setPageLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    
    setErrorMsg('');
    setSuccessMsg('');

    if (title.length > 100) return setErrorMsg('Title must be under 100 characters');
    if (description.length > 5000) return setErrorMsg('Description must be under 5000 characters');
    if (parseFloat(price) <= 0) return setErrorMsg('Price must be greater than zero');
    if (!categoryId) return setErrorMsg('Please select a category');

    setSubmitting(true);
    try {
      const token = await getAccessTokenSilently();
      const updateData = {
        title,
        description,
        price: parseFloat(price),
        categoryId,
        status
      };

      await listingService.updateListing(id, updateData, token);
      setSuccessMsg('Listing updated successfully! Redirecting...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-[#1b1b1b] flex items-center justify-center">
        <p className="text-[#ffa31a] animate-pulse">Carregando dados do anúncio...</p>
      </div>
    );
  }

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
        <div className="flex items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-[#ffa31a]">Edit Listing</h1>
          <span className="text-gray-500 text-sm mt-2">ID: {id?.substring(0, 8)}...</span>
        </div>

        {errorMsg && <div className="bg-red-500/20 border border-red-500 text-red-300 p-4 rounded mb-6">{errorMsg}</div>}
        {successMsg && <div className="bg-green-500/20 border border-green-500 text-green-300 p-4 rounded mb-6">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="bg-[#292929] p-8 rounded-xl shadow-2xl border border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-300 font-semibold mb-2">Title</label>
              <input 
                type="text" 
                required 
                maxLength={100}
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors"
              />
              <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-2">Status</label>
              <select 
                required
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors appearance-none"
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="SOLD">Sold</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-300 font-semibold mb-2">Category</label>
              <select 
                required
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors appearance-none"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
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
              />
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-gray-300 font-semibold mb-2">Description</label>
            <textarea 
              required 
              maxLength={5000}
              rows={8}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-[#1b1b1b] border border-gray-700 rounded-lg focus:outline-none focus:border-[#ffa31a] transition-colors resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">{description.length}/5000 characters</p>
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
              {submitting ? 'Updating...' : 'Save Changes'}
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

export default function EditListingPage() {
  return (
    <ProtectedRoute>
      <EditListingContent />
    </ProtectedRoute>
  );
}
