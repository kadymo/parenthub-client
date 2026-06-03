import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth/auth.context';
import type { ListingResponse } from '@/services/listing/listing.service';

import { FiCheck, FiChevronLeft, FiChevronRight, FiPackage, FiX, } from 'react-icons/fi';

import { cn } from '@/utils/cn';
import adminService from "@services/admin/admin.service";
import { formatUsername } from '@/utils/format-username';

export default function AdminDraftListingsPage() {
    const { getToken } = useAuth();

    const [listings, setListings] = useState<ListingResponse[]>([]);
    const [loading, setLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchListings = useCallback(
        async (pageParam = 0) => {
            try {
                const token = await getToken();
                setLoading(true);

                const data =
                    await adminService.getAllDraftListings(
                        token,
                        pageParam
                    );

                setListings(data.content ?? []);
                setCurrentPage(data.number);
                setTotalPages(data.totalPages);
            } catch (error) {
                console.error(
                    'Failed to fetch draft listings',
                    error
                );
            } finally {
                setLoading(false);
            }
        },
        [getToken]
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            void fetchListings();
        }, 0);
        return () => clearTimeout(timeoutId);
    }, [fetchListings]);

    const handleApprove = async (id: string) => {
        try {
            const token = await getToken();

            await adminService.approveListing(id, token).catch(() => null);;

            setListings((prev) =>
                prev.filter((listing) => listing.id !== id)
            );
        } catch (error) {
            console.error('Failed to approve listing', error);
        }
    };

    const handleDecline = async (id: string) => {
        try {
            const token = await getToken();

            await adminService.rejectListing(id, token).catch(() => null);

            setListings((prev) =>
                prev.filter((listing) => listing.id !== id)
            );
        } catch (error) {
            console.error('Failed to decline listing', error);
        }
    };

    const handlePageChange = (page: number) => {
        if (page < 0 || page >= totalPages) return;

        fetchListings(page);

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-4xl font-black text-white tracking-tight mb-2">
                    Anúncios <span className="text-primary">pendentes</span>
                </h1>

                <p className="text-surface-400">
                    Review and moderate seller listings.
                </p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-white/5 h-96 rounded-3xl border border-white/10"
                        />
                    ))}
                </div>
            ) : listings.length === 0 ? (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-[40px] p-20 text-center">
                    <FiPackage className="mx-auto text-5xl text-surface-600 mb-4" />

                    <h2 className="text-2xl font-bold text-white mb-2">
                        No draft listings
                    </h2>

                    <p className="text-surface-500">
                        There are no pending listings to review.
                    </p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {listings.map((listing) => (
                            <div
                                key={listing.id}
                                className="bg-white/5 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10"
                            >
                                <div className="h-56 bg-surface-900 overflow-hidden">
                                    {listing.imageUrls?.[0] ? (
                                        <img
                                            src={listing.imageUrls[0]}
                                            alt={listing.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <FiPackage className="text-4xl text-surface-700" />
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    <div className="flex justify-between gap-4 mb-2">
                                        <h3 className="text-lg font-bold text-white truncate">
                                            {listing.title}
                                        </h3>

                                        <span className="text-primary font-bold">
                                            $
                                            {listing.price.toFixed(2)}
                                        </span>
                                    </div>

                                    <p className="text-surface-400 text-sm line-clamp-2 mb-4">
                                        {listing.description}
                                    </p>

                                    <p className="text-xs text-surface-500 mb-6">
                                        Seller: {formatUsername(listing.sellerName)}
                                    </p>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() =>
                                                handleApprove(listing.id)
                                            }
                                            className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-green-500/15 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors font-semibold"
                                        >
                                            <FiCheck />
                                            Approve
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleDecline(listing.id)
                                            }
                                            className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors font-semibold"
                                        >
                                            <FiX />
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-4 mt-10">
                            <button
                                onClick={() =>
                                    handlePageChange(currentPage - 1)
                                }
                                disabled={currentPage === 0}
                                className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30"
                            >
                                <FiChevronLeft />
                            </button>

                            <div className="flex gap-2">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() =>
                                            handlePageChange(i)
                                        }
                                        className={cn(
                                            'w-10 h-10 rounded-xl font-bold',
                                            currentPage === i
                                                ? 'bg-primary text-secondary'
                                                : 'bg-white/5 text-surface-400'
                                        )}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() =>
                                    handlePageChange(currentPage + 1)
                                }
                                disabled={
                                    currentPage === totalPages - 1
                                }
                                className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30"
                            >
                                <FiChevronRight />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}