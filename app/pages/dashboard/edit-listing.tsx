import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router';
import {ProtectedRoute} from '../../components/common/protected-route/protected-route.component';
import {MainLayout} from '@/layouts/main-layout/main-layout.layout';
import {useAuth} from '@/context/auth/auth.context';

import listingService from '../../services/listing/listing.service';
import type {CategoryResponse} from '../../services/listing/listing.service';

function EditListingContent() {
    const {getToken} = useAuth();
    const navigate = useNavigate();
    const {id} = useParams<{ id: string }>();

    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [pageLoading, setPageLoading] = useState(true);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [modality, setModality] = useState<'ONLINE' | 'IN_PERSON'>('ONLINE');
    const [status, setStatus] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                const token = await getToken();
                const [cats, listingData] = await Promise.all([
                    listingService.getCategories(),
                    listingService.getListingById(id, token),
                ]);
                setCategories(cats);

                setTitle(listingData.title);
                setDescription(listingData.description);
                setPrice(listingData.price.toString());
                setCategoryId(listingData.categoryId);
                setModality(listingData.modality);
                setStatus(listingData.status);
            } catch (err) {
                console.error('Could not fetch data', err);
                setErrorMsg('Failed to load listing details.');
            } finally {
                setPageLoading(false);
            }
        };
        fetchData();
    }, [id, getToken]);

    const handleDelete = async (e) => {
        e.preventDefault()
        if (!id) return;
        setErrorMsg('');
        setSuccessMsg('');
        setSubmitting(true);

        try {
            const token = await getToken();
            await listingService.deleteListing(id, token)
            setSuccessMsg('Listing Deleted successfully! Redirecting...');
            setTimeout(() => navigate('/dashboard/listings'), 2000);
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : 'Failed to update listing.';
            setErrorMsg(message);
        } finally {
            setSubmitting(false);
        }

    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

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
            const updateData = {
                title,
                description,
                price: parseFloat(price),
                categoryId,
                modality,
                status,
            };

            await listingService.updateListing(id, updateData, token);
            setSuccessMsg('Listing updated successfully! Redirecting...');
            setTimeout(() => navigate('/dashboard/listings'), 2000);
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : 'Failed to update listing.';
            setErrorMsg(message);
        } finally {
            setSubmitting(false);
        }
    };

    if (pageLoading) {
        return (
            <MainLayout>
                <div className="min-h-screen bg-secondary flex items-center justify-center">
                    <p className="text-primary animate-pulse text-lg">
                        Carregando dados do anúncio...
                    </p>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className="min-h-[calc(100vh-80px)] bg-secondary text-white">
                <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-10 mt-8">
                    <div className="flex items-center gap-4 mb-8">
                        <h1 className="text-3xl font-bold text-white">
                            Editar <span className="text-primary">anúncio</span>
                        </h1>
                        <span className="text-surface-500 text-sm mt-2">
              ID: {id?.substring(0, 8)}...
            </span>
                    </div>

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
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <label className="block text-surface-300 font-semibold mb-2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors text-white"
                                />
                                <p className="text-xs text-surface-500 mt-1">
                                    {title.length}/100 characters
                                </p>
                            </div>
                            <div>
                                <label
                                    htmlFor="status-select"
                                    className="block text-surface-300 font-semibold mb-2"
                                >
                                    Status
                                </label>
                                <select
                                    id="status-select"
                                    required
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors appearance-none text-white cursor-pointer"
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="ACTIVE">Active</option>
                                    <option value="SOLD">Sold</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div>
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
                                    className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors appearance-none text-white cursor-pointer"
                                >
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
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
                                    className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors text-white"
                                />
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="block text-surface-300 font-semibold mb-2">
                                Description
                            </label>
                            <textarea
                                required
                                maxLength={5000}
                                rows={8}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-4 py-3 bg-surface-950 border border-white/10 rounded-xl focus:outline-none focus:border-primary transition-colors resize-none text-white"
                            />
                            <p className="text-xs text-surface-500 mt-1">
                                {description.length}/5000 characters
                            </p>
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
                                type="button"
                                onClick={handleDelete}
                                className="btn-secondary flex-1 py-4 rounded-xl font-bold border-2"
                            >
                                Delete
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className={`btn-primary flex-[2] py-4 rounded-xl font-bold text-lg ${
                                    submitting ? 'opacity-50 cursor-not-allowed' : ''
                                }`}
                            >
                                {submitting ? 'Updating...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </MainLayout>
    );
}

export default function EditListingPage() {
    return (
        <ProtectedRoute>
            <EditListingContent/>
        </ProtectedRoute>
    );
}
