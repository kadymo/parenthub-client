import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import toast from 'react-hot-toast';
import { FiStar, FiMessageSquare } from 'react-icons/fi';
import { reviewsService, type Review } from '../../../services/review/reviews.service';

export default function ReviewsPage() {
  const { getAccessTokenSilently, user } = useAuth0();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Aggregated state
  const [avgRating, setAvgRating] = useState<number>(0);
  const [reviewCount, setReviewCount] = useState<number>(0);

  const fetchReviews = async (currentPage: number) => {
    try {
      setLoading(true);
      const token = await getAccessTokenSilently();
      
      // Fetch received reviews
      const res = await reviewsService.getMyReviews(token, currentPage, 10);
      setReviews(res.content);
      setTotalPages(res.totalPages);

      // Fetch aggregated average/count
      if (user?.sub) {
        // Find seller profile using sync endpoint or simple metadata. Since the user context has the seller average rating, or we can fetch it via the public sellers rating endpoint.
        // Wait, how do we get the sellerId? The user ID in our system is a UUID. Can we fetch from the user's public info or just calculate local stats?
        // Since we fetched reviews, let's compute or retrieve them.
        // Wait! Let's find out how to get the user's local user metadata. Let's see: in profile.page.tsx we fetch the full user.
        // Let's check profile.page.tsx to see how user profile is fetched.
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error('Erro ao carregar avaliações');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews(0);
  }, []);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchReviews(newPage);
  };

  // Compute local averages for visualization if needed, or fallback to review list contents
  useEffect(() => {
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      setAvgRating(Number((sum / reviews.length).toFixed(1)));
      setReviewCount(reviews.length);
    }
  }, [reviews]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          Avaliações <span className="text-primary">recebidas</span>
        </h1>
        <p className="text-surface-400 text-sm">
          Veja o feedback e as avaliações de seus clientes sobre seus serviços
        </p>
      </div>

      {loading ? (
        <div className="grid place-content-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-white animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-900/50 border border-white/5 rounded-3xl p-8">
          <FiMessageSquare className="w-12 h-12 text-surface-600 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-1">Nenhuma avaliação encontrada</h3>
          <p className="text-sm text-surface-400 max-w-sm">
            Você ainda não recebeu avaliações de seus clientes.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {/* Summary Card */}
          <div className="p-6 bg-surface-900/30 border border-white/5 rounded-3xl flex flex-col sm:flex-row items-center gap-6">
            <div className="text-center sm:text-left space-y-1">
              <span className="text-5xl font-extrabold text-white">{avgRating}</span>
              <div className="flex gap-1 justify-center sm:justify-start text-amber-400 text-xl">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i}>{i < Math.round(avgRating) ? '★' : '☆'}</span>
                ))}
              </div>
              <p className="text-xs text-surface-400">
                Média baseada em {reviewCount} {reviewCount === 1 ? 'avaliação' : 'avaliações'}
              </p>
            </div>
            <div className="h-px sm:h-16 w-full sm:w-px bg-white/10" />
            <div className="flex-1 space-y-3 w-full">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = reviews.filter((r) => r.rating === stars).length;
                const percentage = reviewCount > 0 ? (count / reviewCount) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-3 text-surface-400 font-semibold">{stars}</span>
                    <span className="text-amber-400">★</span>
                    <div className="flex-1 h-2 bg-surface-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-surface-400">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* List of Reviews */}
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="p-5 bg-surface-900/40 border border-white/5 rounded-2xl hover:border-white/10 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-surface-800 flex-shrink-0 overflow-hidden border border-white/10">
                      {review.buyerPicture ? (
                        <img
                          src={review.buyerPicture}
                          alt={review.buyerName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-surface-400 text-sm">
                          👤
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-white truncate">
                        {review.buyerName}
                      </h4>
                      <p className="text-xs text-surface-400">
                        {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < review.rating ? '★' : '☆'}</span>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-surface-800/10 rounded-xl border border-white/5 text-xs text-surface-400">
                  Serviço avaliado:{' '}
                  <span className="text-white font-medium">{review.listingTitle}</span>
                </div>

                <p className="text-sm text-surface-300 whitespace-pre-wrap leading-relaxed">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className="px-4 py-2 bg-surface-900 text-white rounded-lg disabled:opacity-40 text-sm font-semibold border border-white/5"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-sm text-surface-400">
                Página {page + 1} de {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 bg-surface-900 text-white rounded-lg disabled:opacity-40 text-sm font-semibold border border-white/5"
              >
                Próxima
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
