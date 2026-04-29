import { useCallback, useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { Link } from 'react-router';
import useEmblaCarousel from 'embla-carousel-react';
import { MainLayout } from '@/layouts/main-layout/main-layout.layout';
import { Logo } from '@/components/common/logo/logo.component';

// React Icons Imports
import {
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiCreditCard,
  FiSearch,
  FiMessageSquare,
  FiZap,
} from 'react-icons/fi';
import { FaBicycle } from 'react-icons/fa';
import { FaHandshake } from 'react-icons/fa6';
import { MdStyle } from 'react-icons/md';

export function HomeView() {
  const { t } = useTranslation();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
  });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const testimonials = [
    {
      id: 1,
      author: 'Lucas M.',
      text: t('home.testimonials.user1'),
      avatar: '3',
    },
    {
      id: 2,
      author: 'Bia Rodrigues',
      text: 'Eu precisava de alguém para me ensinar a trocar o pneu. Meu &ldquo;pai&rdquo; do ParentHub foi incrível.',
      avatar: '5',
    },
    {
      id: 3,
      author: 'Gabriel F.',
      text: 'Os conselhos de carreira e a presença dele na minha formatura foram o que me deram forças.',
      avatar: '8',
    },
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] md:min-h-screen flex flex-col overflow-hidden bg-surface-950">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-[-10%] left-[-10%] w-[80%] md:w-[50%] h-[60%] bg-primary/10 rounded-full blur-[120px]"
            style={{ transform: `translateY(${scrollY * 0.2}px)` }}
          />
          <div
            className="absolute bottom-[-10%] right-[-10%] w-[70%] md:w-[40%] h-[50%] bg-tertiary/10 rounded-full blur-[100px]"
            style={{ transform: `translateY(${scrollY * -0.1}px)` }}
          />
        </div>

        <div className="relative z-10 flex flex-col min-h-screen w-full">
          <header className="animate-fade-in w-full">
            <nav className="flex items-center justify-between px-6 md:px-8 h-20 max-w-container mx-auto">
              <Logo height={32} className="md:h-10" />
              <div className="hidden md:flex items-center gap-10">
                <a href="#features" className="btn-ghost">
                  {t('home.nav.features')}
                </a>
                <a href="#how-it-works" className="btn-ghost">
                  {t('home.nav.howItWorks')}
                </a>
                <div className="w-px h-5 bg-surface-800 mx-2" />
                <Link
                  to="/login"
                  className="px-4 py-2 font-semibold text-white hover:text-primary transition-colors"
                >
                  {t('home.cta.login')}
                </Link>
                <Link
                  to="/signup"
                  className="btn-primary px-8 py-2.5 rounded-radius-lg"
                >
                  {t('home.cta.signup')}
                </Link>
              </div>
              <div className="md:hidden">
                <Link
                  to="/signup"
                  className="btn-primary px-4 py-2 rounded-radius-md text-sm"
                >
                  {t('home.cta.signup')}
                </Link>
              </div>
            </nav>
          </header>

          <div className="flex-grow flex items-center justify-center px-6 py-12 md:py-16 w-full max-w-content mx-auto text-center animate-slide-up">
            <div className="space-y-6 md:space-y-10 w-full">
              {/* Badge */}
              <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary rounded-radius-sm text-white font-bold text-[10px] md:text-xs tracking-widest uppercase mx-auto">
                {t('home.badge')}
              </div>

              <h1 className="text-3xl md:text-6xl font-bold text-white leading-tight md:leading-[1.1] tracking-tight max-w-3xl mx-auto">
                <Trans
                  i18nKey="home.title_styled"
                  components={{ 1: <span className="text-primary" /> }}
                />
              </h1>

              <p className="text-base md:text-xl text-surface-400 leading-relaxed max-w-2xl mx-auto">
                <Trans
                  i18nKey="home.subtitle_styled"
                  components={{
                    1: <span className="text-primary font-semibold" />,
                    2: <span className="text-primary italic" />,
                  }}
                />
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                <Link
                  to="/signup"
                  className="btn-primary px-10 py-4 rounded-radius-sm text-lg w-full sm:w-auto text-center uppercase tracking-wider"
                >
                  {t('home.cta.signup')}
                </Link>
                <button className="btn-secondary px-10 py-4 rounded-radius-sm text-lg w-full sm:w-auto uppercase tracking-wider border-2">
                  {t('home.cta.learnMore')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="relative z-10 py-24 md:py-48 bg-surface-950 overflow-hidden border-t border-white/5"
      >
        <div className="max-w-container mx-auto px-6 relative z-10">
          <div className="text-center mb-16 md:mb-24 space-y-4">
            <h2 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              <Trans
                i18nKey="home.features.title_styled"
                components={{ 1: <span className="text-primary" /> }}
              />
            </h2>
            <div className="w-20 h-1.5 bg-primary mx-auto rounded-full shadow-primary-glow" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="group relative p-10 rounded-radius-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl hover:border-primary/50 transition-all duration-500 hover:-translate-y-4 text-center space-y-8 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                <div className="w-24 h-24 bg-white/10 rounded-radius-2xl flex items-center justify-center mx-auto shadow-inner group-hover:bg-primary/20 transition-colors duration-500">
                  {i === 1 && <FaBicycle className="w-12 h-12 text-primary" />}
                  {i === 2 && <MdStyle className="w-12 h-12 text-primary" />}
                  {i === 3 && (
                    <FaHandshake className="w-12 h-12 text-primary" />
                  )}
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors">
                    {t(`home.features.item${i}`)}
                  </h3>
                  <p className="text-lg text-surface-400 leading-relaxed">
                    {t(`home.features.item${i}Desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="relative z-10 py-24 md:py-48 bg-surface-950 border-t border-white/5"
      >
        <div className="max-w-container mx-auto px-6">
          <div className="text-center mb-24 space-y-4">
            <h2 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              <Trans
                i18nKey="home.howItWorks.title_styled"
                components={{ 1: <span className="text-primary" /> }}
              />
            </h2>
            <div className="w-20 h-1.5 bg-primary mx-auto rounded-full shadow-primary-glow" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className="group relative bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-radius-3xl shadow-xl text-center space-y-6 hover:border-primary/50 transition-all hover:-translate-y-2"
              >
                <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center font-bold text-2xl mx-auto shadow-[0_0_30px_rgba(255,153,0,0.3)] group-hover:scale-110 transition-transform">
                  {step === 1 && <FiSearch className="w-8 h-8" />}
                  {step === 2 && <FiMessageSquare className="w-8 h-8" />}
                  {step === 3 && <FiZap className="w-8 h-8" />}
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors">
                  {t(`home.howItWorks.step${step}`)}
                </h3>
                <p className="text-lg text-surface-400 leading-relaxed">
                  {t(`home.howItWorks.step${step}Desc`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="relative z-10 py-24 md:py-48 bg-surface-950 overflow-hidden text-white border-t border-white/5">
        <div className="max-w-container mx-auto px-8">
          <div className="text-center mb-24 space-y-4">
            <h2 className="text-4xl md:text-6xl font-bold text-white italic leading-tight">
              <Trans
                i18nKey="home.testimonials.title_styled"
                components={{ 1: <span className="text-primary" /> }}
              />
            </h2>
            <div className="w-24 h-2 bg-primary mx-auto rounded-full shadow-primary-glow" />
          </div>

          <div className="relative group">
            <div
              className="overflow-hidden cursor-grab active:cursor-grabbing"
              ref={emblaRef}
            >
              <div className="flex">
                {testimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="flex-[0_0_100%] min-w-0 px-4 md:px-12"
                  >
                    <div className="max-w-4xl mx-auto text-center space-y-8 md:space-y-12">
                      <p className="text-xl md:text-5xl font-medium italic leading-relaxed md:leading-tight text-surface-100">
                        &ldquo;{testimonial.text}&rdquo;
                      </p>
                      <div className="flex flex-col items-center gap-6">
                        <img
                          src={`https://i.pravatar.cc/150?img=${testimonial.avatar}`}
                          alt={testimonial.author}
                          className="w-24 h-24 rounded-full border-4 border-primary shadow-2xl transition-all duration-500"
                        />
                        <div className="space-y-1">
                          <p className="text-2xl font-bold text-white">
                            {testimonial.author}
                          </p>
                          <p className="text-primary font-medium tracking-widest uppercase text-sm">
                            Usuário Verificado
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={scrollPrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full border border-white/20 hidden md:flex items-center justify-center hover:bg-primary hover:border-primary text-white transition-all z-20"
            >
              <FiChevronLeft className="w-8 h-8" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full border border-white/20 hidden md:flex items-center justify-center hover:bg-primary hover:border-primary text-white transition-all z-20"
            >
              <FiChevronRight className="w-8 h-8" />
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative z-10 py-24 md:py-48 bg-surface-950 border-t border-white/5 overflow-hidden">
        <div className="max-w-narrow mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              <Trans
                i18nKey="home.faq.title_styled"
                components={{ 1: <span className="text-primary" /> }}
              />
            </h2>
            <p className="text-surface-400 text-lg">
              Tudo o que você precisa saber sobre a nossa família.
            </p>
          </div>

          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-radius-3xl p-10 shadow-2xl transition-all duration-500 hover:border-primary/40 active:scale-[0.99]"
              >
                <div className="relative z-10">
                  <div className="flex items-start gap-6">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 text-xl group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                      {i === 1 ? (
                        <FiShield className="w-6 h-6" />
                      ) : (
                        <FiCreditCard className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-2xl text-white mb-4 group-hover:text-primary transition-colors">
                        {t(`home.faq.q${i}`)}
                      </h4>
                      <p className="text-lg text-surface-400 leading-relaxed group-hover:text-surface-300 transition-colors">
                        {t(`home.faq.a${i}`)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative z-10 py-32 bg-surface-950 border-t border-white/5">
        <div className="max-w-container mx-auto px-6">
          <div className="bg-secondary rounded-[3rem] p-24 text-center text-white relative overflow-hidden shadow-2xl border border-white/5">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary rounded-full blur-[150px] opacity-20 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-12">
              <h2 className="text-5xl md:text-7xl font-bold leading-tight">
                <Trans
                  i18nKey="home.title_styled"
                  components={{ 1: <span className="text-primary" /> }}
                />
              </h2>
              <p className="text-2xl text-surface-400 max-w-3xl mx-auto leading-relaxed">
                <Trans
                  i18nKey="home.subtitle_styled"
                  components={{
                    1: <span className="text-primary" />,
                    2: <span className="" />,
                  }}
                />
              </p>
              <div className="pt-8">
                <Link
                  to="/signup"
                  className="btn-primary px-20 py-6 rounded-radius-sm text-2xl inline-block"
                >
                  {t('home.cta.signup')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
