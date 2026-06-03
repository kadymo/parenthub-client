import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { AppError } from '@/services/errors/app-error/app-error.model';
import {
  FiClock,
  FiMapPin,
  FiMonitor,
  FiShield,
  FiCalendar,
  FiMessageCircle,
  FiZap,
  FiAward,
  FiEye,
  FiLoader,
  FiArrowLeft,
  FiX,
  FiStar,
} from 'react-icons/fi';
import listingService, {
  type ListingResponse,
} from '@/services/listing/listing.service';
import { conversationService } from '@/services/conversation/conversation.service';
import { useAuth } from '@/context/auth/auth.context';
import { formatUsername } from '@/utils/format-username';
import { ServiceCard } from '@/features/marketplace/components/service-card.component';
import toast from 'react-hot-toast';
import { reviewsService } from '@/services/review/reviews.service';
import type { Review } from '@/services/review/reviews.service';
import { cn } from '@/utils/cn';

export function ListingDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated, login, getAccessTokenSilently } = useAuth();

  const [listing, setListing] = useState<ListingResponse | null>(null);
  const [relatedListings, setRelatedListings] = useState<ListingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  useEffect(() => {
    if (!id) return;
    setSelectedImageIndex(0);

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await listingService.getListingById(id);
        setListing(data);

        const related = await listingService.searchListings({
          categoryId: data.categoryId,
          size: 4,
        });
        setRelatedListings(
          related.content.filter((l) => l.id !== id).slice(0, 3)
        );

        try {
          setReviewsLoading(true);
          const reviewsData = await reviewsService.getListingReviews(id);
          setReviews(reviewsData.content);
        } catch (rErr) {
          console.error('Failed to fetch reviews', rErr);
        } finally {
          setReviewsLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch listing details', err);
        setError('Não foi possível carregar os detalhes do serviço.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    window.scrollTo(0, 0);
  }, [id]);

  const handleHireClick = () => {
    if (!isAuthenticated) {
      toast('Você precisa entrar na sua conta para fazer uma oferta.', {
        icon: '🔒',
      });
      login();
      return;
    }
    setOfferPrice(listing?.price.toString() || '');
    setShowOfferModal(true);
  };

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing || !id) return;

    setSubmittingOffer(true);
    try {
      const token = await getAccessTokenSilently();
      await listingService.createOffer(id, token, {
        offeredPrice: parseFloat(offerPrice),
        message: offerMessage,
      });
      toast.success('Proposta enviada com sucesso!');
      setShowOfferModal(false);
      setOfferMessage('');
    } catch (err) {
      console.error('Failed to send offer', err);

      let errorMessage = 'Não foi possível enviar a proposta. Tente novamente.';

      if (AppError.isAppError(err)) {
        const msg = err.message || errorMessage;

        if (msg.includes('duplicate key')) {
          errorMessage =
            'Uma proposta para esta mentoria já foi criada. Você não pode criar duas.';
        } else if (msg.includes('ERROR:')) {
          const parts = msg.split('\n');
          errorMessage = parts[0];
        } else {
          errorMessage = msg;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
      }

      toast.error(errorMessage);
    } finally {
      setSubmittingOffer(false);
    }
  };

  if (loading) {
    return (
      <MainLayout showFooter={false}>
        <div className="min-h-screen bg-secondary flex flex-col items-center justify-center text-white">
          <FiLoader className="text-4xl text-primary animate-spin mb-4" />
          <p className="text-surface-400 font-bold tracking-widest uppercase text-xs">
            Carregando Mentoria...
          </p>
        </div>
      </MainLayout>
    );
  }

  if (error || !listing) {
    return (
      <MainLayout showFooter={false}>
        <div className="min-h-screen bg-secondary flex flex-col items-center justify-center text-white p-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-error/10 flex items-center justify-center text-error mb-6 border border-error/20">
            <FiShield className="text-3xl" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Ops! Ocorreu um erro</h2>
          <p className="text-surface-400 mb-8 max-w-md">
            {error || 'Não encontramos as informações desta mentoria.'}
          </p>
          <button
            onClick={() => navigate('/marketplace')}
            className="btn-primary px-8 py-3 rounded-xl font-bold"
          >
            Voltar ao Mercado
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout showFooter={false} key={id}>
      <div className="flex flex-col min-h-screen bg-secondary selection:bg-primary selection:text-white">
        <main className="flex-grow max-w-[1400px] mx-auto w-full px-6 py-10 lg:py-16">
          <button
            onClick={() => navigate('/marketplace')}
            className="flex items-center gap-2 text-surface-400 hover:text-white transition-colors group font-bold mb-8"
          >
            <FiArrowLeft className="text-xl group-hover:-translate-x-1 transition-transform" />
            Voltar ao Mercado
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Left Content: Service Info */}
            <div className="lg:col-span-2 space-y-12">
              {/* Media Gallery / Hero Image */}
              <section className="relative rounded-[40px] overflow-hidden bg-surface-950 aspect-video group border border-white/5 animate-fade-in shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-10" />

                {listing.imageUrls && listing.imageUrls.length > 0 ? (
                  <img
                    src={listing.imageUrls[selectedImageIndex] || listing.imageUrls[0]}
                    alt={listing.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Logo size="lg" />
                  </div>
                )}

                <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="flex gap-2">
                    {listing.imageUrls.map((url, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedImageIndex(i)}
                        className={cn(
                          "w-16 h-12 rounded-xl bg-white/10 backdrop-blur-md border overflow-hidden transition-all duration-200 hover:scale-105 active:scale-95",
                          i === selectedImageIndex ? "border-primary scale-105" : "border-white/20 opacity-70 hover:opacity-100"
                        )}
                      >
                        <img
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-xs font-bold">
                    <FiEye className="text-primary" />
                    Realmente incrível
                  </div>
                </div>
              </section>

              <section className="animate-slide-up">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <div className="px-3 py-1 bg-primary/10 rounded-full text-xs font-bold text-primary border border-primary/20 uppercase tracking-widest">
                    {listing.categoryName}
                  </div>
                  <div className="px-3 py-1 bg-tertiary/10 rounded-full text-xs font-bold text-tertiary border border-tertiary/20 uppercase tracking-widest flex items-center gap-1">
                    <FiAward /> Super Mentor
                  </div>
                  <div className="px-3 py-1 bg-success/10 rounded-full text-xs font-bold text-success border border-success/20 uppercase tracking-widest flex items-center gap-1">
                    <FiZap /> Resposta Rápida
                  </div>
                </div>

                <h1 className="text-5xl font-black text-white mb-6 leading-tight">
                  {listing.title}
                </h1>

                <div className="flex flex-wrap items-center gap-8 text-surface-400 mb-10 border-y border-white/5 py-6">
                  <div className="flex items-center gap-2">
                    <FiClock />
                    <span>60 min</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {listing.modality === 'ONLINE' ? (
                      <>
                        <FiMonitor />{' '}
                        <span>{t('marketplace.listing.online')}</span>
                      </>
                    ) : (
                      <>
                        <FiMapPin /> <span>Presencial</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="prose prose-invert max-w-none">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Sobre este serviço
                  </h3>
                  <p className="text-surface-400 text-lg leading-relaxed mb-6">
                    {listing.description}
                  </p>
                  <p className="text-surface-400 text-lg leading-relaxed">
                    Este é um espaço seguro onde o foco é o seu aprendizado e
                    bem-estar. Não importa se você nunca fez isso antes ou se
                    tem vergonha de perguntar. Eu estou aqui para te guiar com a
                    paciência e o cuidado que você merece.
                  </p>
                </div>
              </section>

              {/* Reviews Section */}
              <section className="animate-slide-up border-t border-white/5 pt-12 space-y-6">
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <FiStar className="text-amber-400" /> Avaliações do Serviço ({reviews.length})
                </h3>

                {reviewsLoading ? (
                  <div className="flex items-center gap-2 text-surface-400 py-4">
                    <FiLoader className="animate-spin" /> Carregando avaliações...
                  </div>
                ) : reviews.length === 0 ? (
                  <p className="text-surface-500 text-sm">Este serviço ainda não recebeu avaliações.</p>
                ) : (
                  <div className="grid gap-4">
                    {reviews.map((r) => (
                      <div key={r.id} className="p-5 bg-surface-950/30 border border-white/5 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-surface-800 overflow-hidden border border-white/10">
                              {r.buyerPicture ? (
                                <img src={r.buyerPicture} alt={r.buyerName} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-surface-400">👤</div>
                              )}
                            </div>
                            <div>
                              <h5 className="text-sm font-semibold text-white">{r.buyerName}</h5>
                              <p className="text-[10px] text-surface-500">
                                {new Date(r.createdAt).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>
                          <div className="flex text-amber-400 text-sm">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i}>{i < r.rating ? '★' : '☆'}</span>
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-surface-300 whitespace-pre-wrap">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Related Services */}
              {relatedListings.length > 0 && (
                <section className="animate-slide-up [animation-delay:600ms]">
                  <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                    Outros Mentores para você
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {relatedListings.map((l) => (
                      <div
                        key={l.id}
                        className="scale-90 origin-top-left -ml-4 -mr-4 first:ml-0 last:mr-0"
                      >
                        <ServiceCard listing={l} />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Side: Booking Card & Seller Profile */}
            <div className="lg:col-span-1 space-y-8">
              <div className="sticky top-32 space-y-8 animate-slide-up [animation-delay:400ms]">
                {/* Booking Card */}
                <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <span className="text-surface-400 font-bold uppercase tracking-widest text-xs">
                        {listing.pricingModel === 'HOURLY' ? 'Por Hora' : 'Preço Fixo'}
                      </span>
                      <div className="text-right">
                        <p className="text-4xl font-black text-white">
                          R${listing.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="p-4 bg-surface-950/50 rounded-2xl border border-white/5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          <FiCalendar className="text-xl" />
                        </div>
                        <div className="flex-grow">
                          <p className="text-[10px] font-black text-surface-600 uppercase tracking-tighter">
                            Data Sugerida
                          </p>
                          <p className="text-sm font-bold text-white">
                            Próxima Disponibilidade
                          </p>
                        </div>
                      </div>
                      <div className="p-4 bg-surface-950/50 rounded-2xl border border-white/5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-tertiary/10 flex items-center justify-center text-tertiary">
                          <FiShield className="text-xl" />
                        </div>
                        <div className="flex-grow">
                          <p className="text-[10px] font-black text-surface-600 uppercase tracking-tighter">
                            Proteção ParentHub
                          </p>
                          <p className="text-sm font-bold text-white">
                            Pagamento 100% Seguro
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleHireClick}
                      className="btn-primary w-full py-5 rounded-[20px] font-black text-xl mb-6 shadow-xl shadow-primary/20"
                    >
                      Contratar Agora
                    </button>

                    <p className="text-center text-xs text-surface-500 font-medium">
                      Você não será cobrado agora. <br />A oferta será enviada
                      para o mentor.
                    </p>
                  </div>
                </div>

                {/* Seller Profile Card */}
                <div className="bg-surface-950 border border-white/5 rounded-[40px] p-8">
                  <div className="flex items-center gap-5 mb-6">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-[20px] overflow-hidden border-2 border-primary/20 bg-surface-800 shrink-0">
                        {listing.sellerPicture ? (
                          <img
                            src={listing.sellerPicture}
                            alt={formatUsername(listing.sellerName)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-black text-2xl">
                            {formatUsername(listing.sellerName).charAt(0)}
                          </div>
                        )}
                      </div>
                      <div
                        className="absolute -bottom-1 -right-1 w-5 h-5 bg-success border-4 border-surface-950 rounded-full"
                        title="Online agora"
                      />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white leading-tight mb-1">
                        {formatUsername(listing.sellerName)}
                      </h4>
                      <p className="text-[10px] font-black text-surface-600 uppercase tracking-tighter">
                        Mentor ParentHub
                      </p>
                      {listing.sellerAverageRating !== undefined && listing.sellerAverageRating > 0 ? (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <div className="flex text-amber-400 text-sm">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i}>
                                {i < Math.round(listing.sellerAverageRating || 0) ? '★' : '☆'}
                              </span>
                            ))}
                          </div>
                          <span className="text-xs font-bold text-white">
                            {listing.sellerAverageRating.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-surface-500 font-semibold">
                            ({listing.sellerReviewCount || 0})
                          </span>
                        </div>
                      ) : (
                        <p className="text-[10px] text-surface-500 mt-1">Sem avaliações</p>
                      )}
                    </div>
                  </div>

                  <p className="text-surface-500 text-sm mb-6 leading-relaxed">
                    Especialista em transmitir conhecimentos práticos e suporte
                    emocional através do ParentHub.
                  </p>

                  <button
                    onClick={async () => {
                      if (!isAuthenticated) {
                        toast(
                          'Você precisa entrar na sua conta para enviar mensagens.',
                          { icon: '🔒' }
                        );
                        login();
                        return;
                      }
                      try {
                        const token = await getAccessTokenSilently();
                        const conv =
                          await conversationService.createOrGetConversation(
                            { listingId: listing.id! },
                            token
                          );
                        navigate('/dashboard/chats', {
                          state: { activeConversationId: conv.id },
                        });
                      } catch (err) {
                        toast.error('Não foi possível iniciar a conversa');
                        console.error(err);
                      }
                    }}
                    className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 border border-white/5"
                  >
                    <FiMessageCircle /> Falar com{' '}
                    {formatUsername(listing.sellerName).split(' ')[0]}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {showOfferModal && listing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-900 border border-white/10 w-full max-w-md rounded-[32px] p-8 shadow-2xl animate-scale-up">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Enviar Proposta</h3>
              <button
                onClick={() => setShowOfferModal(false)}
                className="p-2 hover:bg-white/5 rounded-full text-surface-400 hover:text-white transition-colors"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleSendOffer} className="space-y-6">
              <div>
                <label className="block text-surface-400 font-bold uppercase tracking-widest text-[10px] mb-2">
                  Preço Ofertado (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full bg-surface-950 border border-white/10 rounded-2xl px-4 py-4 text-white focus:border-primary outline-none transition-colors text-lg font-bold"
                  placeholder="0,00"
                />
                <p className="text-[10px] text-surface-500 mt-2">
                  Preço sugerido pelo mentor: R$ {listing.price.toFixed(2)}
                </p>
              </div>

              <div>
                <label className="block text-surface-400 font-bold uppercase tracking-widest text-[10px] mb-2">
                  Mensagem para o Mentor
                </label>
                <textarea
                  required
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  rows={4}
                  className="w-full bg-surface-950 border border-white/10 rounded-2xl px-4 py-4 text-white focus:border-primary outline-none transition-colors resize-none"
                  placeholder="Explique um pouco sobre sua necessidade..."
                />
              </div>

              <button
                type="submit"
                disabled={submittingOffer}
                className="btn-primary w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-2"
              >
                {submittingOffer ? (
                  <>
                    <FiLoader className="animate-spin" /> Enviando...
                  </>
                ) : (
                  'Confirmar Envio'
                )}
              </button>

              <p className="text-center text-[10px] text-surface-500">
                O mentor receberá sua proposta e poderá aceitar ou recusar.
              </p>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
