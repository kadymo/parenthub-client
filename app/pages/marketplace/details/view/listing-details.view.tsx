import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { Logo } from '@/components/common/logo/logo.component';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { FEATURE_FLAGS } from '@/utils/feature-flags';
import {
  FiArrowLeft,
  FiStar,
  FiClock,
  FiMapPin,
  FiMonitor,
  FiShield,
  FiCalendar,
  FiMessageCircle,
  FiZap,
  FiAward,
  FiEye,
  FiPlay,
} from 'react-icons/fi';
import { mockListings } from '@/features/marketplace/mocks/marketplace.mock';
import { ServiceCard } from '@/features/marketplace/components/service-card.component';

export function ListingDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const listing = mockListings.find((l) => l.id === id) || mockListings[0];
  const relatedListings = mockListings
    .filter((l) => l.id !== listing.id)
    .slice(0, 3);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handleHireClick = () => {
    alert(
      'Esta funcionalidade de contratação estará disponível em breve! Estamos preparando tudo com muito carinho.'
    );
  };

  return (
    <MainLayout showFooter={false} key={id}>
      <div className="flex flex-col min-h-screen bg-secondary selection:bg-primary selection:text-white">
        {/* Simple Header */}
        <header className="sticky top-0 z-50 w-full bg-secondary/80 backdrop-blur-xl border-b border-white/5">
          <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
            <button
              onClick={() => navigate('/marketplace')}
              className="flex items-center gap-2 text-surface-400 hover:text-white transition-colors group font-bold"
            >
              <FiArrowLeft className="text-xl group-hover:-translate-x-1 transition-transform" />
              Voltar ao Mercado
            </button>
            <Logo size="sm" />
            <div className="w-20" /> {/* Spacer */}
          </div>
        </header>

        <main className="flex-grow max-w-[1400px] mx-auto w-full px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
            {/* Left Content: Service Info */}
            <div className="lg:col-span-2 space-y-12">
              {/* Media Gallery / Hero Image */}
              {(FEATURE_FLAGS.MARKETPLACE_VIDEO ||
                FEATURE_FLAGS.MARKETPLACE_IMAGE) && (
                <section className="relative rounded-[40px] overflow-hidden bg-surface-950 aspect-video group border border-white/5 animate-fade-in shadow-2xl">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-10" />

                  {FEATURE_FLAGS.MARKETPLACE_VIDEO && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-md flex items-center justify-center text-primary border border-primary/30 group-hover:scale-110 transition-transform cursor-pointer">
                        <FiPlay className="text-3xl fill-current" />
                      </div>
                    </div>
                  )}

                  {FEATURE_FLAGS.MARKETPLACE_IMAGE && (
                    <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                      <div className="flex gap-2">
                        <div className="w-16 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20" />
                        <div className="w-16 h-12 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 opacity-50" />
                        <div className="w-16 h-12 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 opacity-50" />
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white text-xs font-bold">
                        <FiEye className="text-primary" />
                        12 pessoas vendo agora
                      </div>
                    </div>
                  )}
                </section>
              )}

              <section className="animate-slide-up">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <div className="px-3 py-1 bg-primary/10 rounded-full text-xs font-bold text-primary border border-primary/20 uppercase tracking-widest">
                    {t(`marketplace.categories.${listing.category}`)}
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
                    <FiStar className="text-warning fill-current" />
                    <span className="text-white font-bold">
                      {listing.rating}
                    </span>
                    <span>
                      (
                      {
                        t('marketplace.listing.rating', {
                          rating: '',
                          count: listing.reviewsCount,
                        }).split('(')[1]
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiClock />
                    <span>60 min</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {listing.isOnline ? (
                      <>
                        <FiMonitor />{' '}
                        <span>{t('marketplace.listing.online')}</span>
                      </>
                    ) : (
                      <>
                        <FiMapPin /> <span>{listing.location}</span>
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

              {/* Related Services */}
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
                        Preço da Sessão
                      </span>
                      <div className="text-right">
                        <p className="text-4xl font-black text-white">
                          {t('marketplace.listing.price_per_hour', {
                            price: listing.pricePerHour,
                          })}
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
                            alt={listing.sellerName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-black text-2xl">
                            {listing.sellerName.charAt(0)}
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
                        {listing.sellerName}
                      </h4>
                      <p className="text-[10px] font-black text-surface-600 uppercase tracking-tighter">
                        Mentor há 2 anos
                      </p>
                    </div>
                  </div>

                  <p className="text-surface-500 text-sm mb-6 leading-relaxed">
                    Especialista em transmitir conhecimentos práticos e suporte
                    emocional.
                  </p>

                  <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 border border-white/5">
                    <FiMessageCircle /> Falar com{' '}
                    {listing.sellerName.split(' ')[0]}
                  </button>
                </div>

                {/* Reviews Summary */}
                <div className="bg-surface-950 border border-white/5 rounded-[40px] p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="font-bold text-white">Avaliações</h4>
                    <div className="flex items-center gap-1 text-warning">
                      <FiStar className="fill-current" />
                      <span className="font-black">{listing.rating}</span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-surface-600 w-4">
                          {star}
                        </span>
                        <div className="flex-grow h-1.5 bg-surface-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{
                              width:
                                star === 5 ? '85%' : star === 4 ? '12%' : '1%',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}
