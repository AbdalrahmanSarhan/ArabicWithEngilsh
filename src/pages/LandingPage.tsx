import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

interface LandingPageSection {
  type: 'features' | 'testimonials' | 'stats' | 'text' | 'cta' | 'faq';
  title?: string;
  subtitle?: string;
  items?: any[];
  content?: string;
  bgColor?: string;
}

interface LandingPageData {
  id: string;
  titleAr: string;
  slug: string;
  heroTitle: string;
  heroSubtitle?: string;
  heroCtaText?: string;
  heroCtaLink?: string;
  heroImage?: string;
  heroBgColor?: string;
  sections: LandingPageSection[];
  ctaTitle?: string;
  ctaSubtitle?: string;
  ctaButtonText?: string;
  ctaButtonLink?: string;
  ctaWhatsappNumber?: string;
  showCountdown?: boolean;
  countdownEndDate?: string;
  countdownTitle?: string;
  seoTitle?: string;
  seoDescription?: string;
}

const ChevronIcon: React.FC<{ open?: boolean; className?: string }> = ({ open, className }) => (
  <svg className={`w-5 h-5 transition-transform duration-300 ${open ? 'rotate-180' : ''} ${className || ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

const StarIcon: React.FC<{ filled?: boolean }> = ({ filled }) => (
  <svg className={`w-4 h-4 ${filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} viewBox="0 0 20 20" fill="currentColor">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const QuoteIcon: React.FC = () => (
  <svg className="w-8 h-8 text-primary-200" fill="currentColor" viewBox="0 0 24 24">
    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983z" />
  </svg>
);

const WhatsAppIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const ArrowIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const calcTimeLeft = (endDate: string) => {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const CountdownTimer: React.FC<{ endDate: string; title?: string }> = ({ endDate, title }) => {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(endDate));

  useEffect(() => {
    const timer = setInterval(() => {
      const tl = calcTimeLeft(endDate);
      if (!tl) { clearInterval(timer); setTimeLeft(null); }
      else setTimeLeft(tl);
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  if (!timeLeft) return null;

  const units = [
    { value: timeLeft.days, label: 'يوم' },
    { value: timeLeft.hours, label: 'ساعة' },
    { value: timeLeft.minutes, label: 'دقيقة' },
    { value: timeLeft.seconds, label: 'ثانية' },
  ];

  return (
    <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 px-4 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-30" />
      <div className="relative z-10">
        {title && (
          <p className="text-xs font-bold mb-1.5 flex items-center justify-center gap-1.5 font-tajawal">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{title}</span>
          </p>
        )}
        <div className="flex justify-center gap-3">
          {units.map((u, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-xl font-bold text-white/40 self-start mt-0.5">:</span>}
              <div className="flex flex-col items-center min-w-[44px]">
                <span className="text-2xl font-black font-cairo tabular-nums bg-white/10 rounded-lg px-2.5 py-0.5">{String(u.value).padStart(2, '0')}</span>
                <span className="text-[10px] opacity-70 mt-0.5 font-tajawal">{u.label}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

const FeaturesSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-16 md:py-20 px-4 bg-sketch-paper" dir="rtl">
    <div className="max-w-6xl mx-auto">
      {section.title && (
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink mb-3">{section.title}</h2>
          <div className="w-16 h-1 bg-gradient-to-r from-primary-400 to-primary-600 rounded-full mx-auto" />
          {section.subtitle && <p className="text-sketch-pencil mt-4 max-w-2xl mx-auto">{section.subtitle}</p>}
        </div>
      )}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${(section.items?.length || 0) === 4 ? 'lg:grid-cols-4' : (section.items?.length || 0) % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-3'} gap-6`}>
        {section.items?.map((item, i) => (
          <div key={i} className="sketch-card p-6 bg-white/90 dark:bg-dark-800/90 hover:shadow-lg transition-all duration-300 text-center group">
            <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/40 dark:to-primary-800/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-7 h-7 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={getFeatureIconPath(i)} />
              </svg>
            </div>
            <h3 className="text-lg font-bold font-cairo text-sketch-ink mb-2">{item.title}</h3>
            <p className="text-sm text-sketch-pencil leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TestimonialsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-16 md:py-20 px-4 bg-white dark:bg-dark-900" dir="rtl">
    <div className="max-w-6xl mx-auto">
      {section.title && (
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink mb-3">{section.title}</h2>
          <div className="w-16 h-1 bg-gradient-to-r from-primary-400 to-primary-600 rounded-full mx-auto" />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {section.items?.map((item, i) => (
          <div key={i} className="sketch-card p-6 bg-sketch-paper/50 relative">
            <div className="absolute top-4 left-4 opacity-20">
              <QuoteIcon />
            </div>
            <div className="relative z-10">
              <p className="text-sketch-pencil leading-relaxed mb-5 text-sm">{item.text}</p>
              <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-dark-700">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold font-cairo text-sm">
                  {item.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sketch-ink text-sm font-cairo">{item.name}</h4>
                  {item.role && <p className="text-xs text-sketch-pencil">{item.role}</p>}
                </div>
                {item.rating && (
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <StarIcon key={si} filled={si < item.rating} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const StatsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-16 md:py-20 px-4 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 relative overflow-hidden" dir="rtl">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-10 right-[10%] w-64 h-64 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-[15%] w-80 h-80 bg-white/5 rounded-full blur-3xl" />
    </div>
    <div className="max-w-6xl mx-auto relative z-10">
      {section.title && (
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold font-cairo text-white mb-3">{section.title}</h2>
          <div className="w-16 h-1 bg-white/30 rounded-full mx-auto" />
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {section.items?.map((item, i) => (
          <div key={i} className="text-center group">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all">
              <div className="text-3xl md:text-4xl font-black font-cairo text-white mb-1">{item.value}</div>
              <div className="text-xs md:text-sm text-white/70 font-tajawal">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TextSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-16 md:py-20 px-4 bg-sketch-paper" dir="rtl">
    <div className="max-w-4xl mx-auto text-center">
      {section.title && (
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink mb-3">{section.title}</h2>
          <div className="w-16 h-1 bg-gradient-to-r from-primary-400 to-primary-600 rounded-full mx-auto" />
        </div>
      )}
      {section.content && (
        <div className="text-sketch-pencil leading-relaxed text-base md:text-lg whitespace-pre-line font-tajawal">{section.content}</div>
      )}
    </div>
  </section>
);

const FAQSection: React.FC<{ section: LandingPageSection }> = ({ section }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <section className="py-16 md:py-20 px-4 bg-white dark:bg-dark-900" dir="rtl">
      <div className="max-w-3xl mx-auto">
        {section.title && (
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink mb-3">{section.title}</h2>
            <div className="w-16 h-1 bg-gradient-to-r from-primary-400 to-primary-600 rounded-full mx-auto" />
          </div>
        )}
        <div className="space-y-3">
          {section.items?.map((item, i) => (
            <div key={i} className="sketch-card overflow-hidden bg-sketch-paper/50">
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-right font-bold text-sketch-ink hover:bg-primary-50/50 transition-colors font-cairo text-sm md:text-base"
              >
                <span className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  {item.question}
                </span>
                <ChevronIcon open={openIndex === i} className="text-primary-400 flex-shrink-0" />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${openIndex === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="px-5 pb-5 pr-16 text-sketch-pencil leading-relaxed text-sm border-t border-gray-100 dark:border-dark-700 pt-4 font-tajawal">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CtaInlineSection: React.FC<{ section: LandingPageSection; onCtaClick?: () => void }> = ({ section, onCtaClick }) => (
  <section className="py-16 md:py-20 px-4 bg-gradient-to-br from-primary-500 to-primary-600 relative overflow-hidden" dir="rtl">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
    </div>
    <div className="max-w-4xl mx-auto text-center relative z-10">
      {section.title && <h2 className="text-2xl md:text-3xl font-bold font-cairo text-white mb-4">{section.title}</h2>}
      {section.subtitle && <p className="text-base md:text-lg text-white/80 mb-8 font-tajawal">{section.subtitle}</p>}
      {section.items?.[0] && (
        <a
          href={section.items[0].link || '/register'}
          onClick={onCtaClick}
          className="inline-flex items-center gap-2 bg-white text-primary-600 font-bold px-8 py-4 rounded-xl text-base md:text-lg hover:shadow-xl transition-all hover:scale-[1.03] font-cairo"
        >
          <span>{section.items[0].text || 'سجل الآن'}</span>
          <ArrowIcon />
        </a>
      )}
    </div>
  </section>
);

const SectionRenderer: React.FC<{ section: LandingPageSection; onCtaClick?: () => void }> = ({ section, onCtaClick }) => {
  switch (section.type) {
    case 'features': return <FeaturesSection section={section} />;
    case 'testimonials': return <TestimonialsSection section={section} />;
    case 'stats': return <StatsSection section={section} />;
    case 'text': return <TextSection section={section} />;
    case 'faq': return <FAQSection section={section} />;
    case 'cta': return <CtaInlineSection section={section} onCtaClick={onCtaClick} />;
    default: return null;
  }
};

function getFeatureIconPath(index: number): string {
  const paths = [
    'M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5',
    'M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18',
    'M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z',
    'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .982-3.172M8.25 8.25a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0Z',
    'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
    'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z',
    'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z',
    'M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  ];
  return paths[index % paths.length];
}

const LandingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<LandingPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const { data } = await axios.get(`/api/landing-pages/slug/${slug}`);
        setPage(data);
        if (data.seoTitle) document.title = data.seoTitle;
        else document.title = `${data.titleAr} | عربي مع إنجليزي`;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && data.seoDescription) {
          metaDesc.setAttribute('content', data.seoDescription);
        }
        const pageTitle = data.seoTitle || data.titleAr;
        const pageDesc = data.seoDescription || data.heroSubtitle || '';
        const pageUrl = window.location.href;
        const pageImage = data.ogImage || '';
        const keywords = data.seoKeywords;

        const metaTags: Record<string, string> = {
          'og:title': pageTitle,
          'og:description': pageDesc,
          'og:url': pageUrl,
          'og:type': 'website',
          'og:locale': 'ar_AR',
          'twitter:card': 'summary_large_image',
          'twitter:title': pageTitle,
          'twitter:description': pageDesc,
        };
        if (pageImage) {
          metaTags['og:image'] = pageImage;
          metaTags['twitter:image'] = pageImage;
        }
        if (keywords) {
          const kw = Array.isArray(keywords) ? keywords.join(', ') : keywords;
          const metaKw = document.querySelector('meta[name="keywords"]');
          if (metaKw) metaKw.setAttribute('content', kw);
          else {
            const el = document.createElement('meta');
            el.name = 'keywords';
            el.content = kw;
            document.head.appendChild(el);
          }
        }
        Object.entries(metaTags).forEach(([key, value]) => {
          const prop = key.startsWith('twitter:') ? 'name' : 'property';
          let el = document.querySelector(`meta[${prop}="${key}"]`) as HTMLMetaElement;
          if (!el) {
            el = document.createElement('meta');
            el.setAttribute(prop, key);
            document.head.appendChild(el);
          }
          el.content = value;
        });

        const jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          inLanguage: 'ar',
          publisher: {
            '@type': 'Organization',
            name: 'عربي مع إنجليزي',
          },
        };
        let ldScript = document.getElementById('landing-jsonld');
        if (!ldScript) {
          ldScript = document.createElement('script');
          ldScript.id = 'landing-jsonld';
          ldScript.setAttribute('type', 'application/ld+json');
          document.head.appendChild(ldScript);
        }
        ldScript.textContent = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [slug]);

  const handleCtaClick = () => {
    if (page) {
      axios.post(`/api/landing-pages/${page.id}/convert`).catch(() => {});
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper">
        <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper" dir="rtl">
        <div className="text-center sketch-card p-10">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-sketch-ink font-cairo mb-2">الصفحة غير موجودة</h1>
          <p className="text-sketch-pencil text-sm mb-6 font-tajawal">عذراً، لم نتمكن من العثور على الصفحة المطلوبة</p>
          <Link to="/" className="inline-flex items-center gap-2 sketch-button text-sm py-2.5 px-6">
            <span>العودة للرئيسية</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    );
  }

  const heroStyle: React.CSSProperties = page.heroBgColor?.startsWith('#')
    ? { background: `linear-gradient(135deg, ${page.heroBgColor} 0%, ${page.heroBgColor}dd 50%, ${page.heroBgColor}bb 100%)` }
    : {};

  return (
    <div className="min-h-screen font-tajawal bg-sketch-paper">
      {page.showCountdown && page.countdownEndDate && (
        <CountdownTimer endDate={page.countdownEndDate} title={page.countdownTitle} />
      )}

      <header className="py-4 px-4 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm border-b border-gray-100 dark:border-dark-700 sticky top-0 z-50" dir="rtl">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/ازرق.svg" alt="عربي مع إنجليزي" className="h-8" />
            <span className="font-bold text-sketch-ink font-cairo text-sm hidden sm:block">عربي مع إنجليزي</span>
          </Link>
          {page.heroCtaText && (
            <a
              href={page.heroCtaLink || '/register'}
              onClick={handleCtaClick}
              className="sketch-button text-xs sm:text-sm py-2 sm:py-2.5 px-4 sm:px-6"
            >
              <span>{page.heroCtaText}</span>
            </a>
          )}
        </div>
      </header>

      <section
        className={`relative py-20 md:py-28 lg:py-32 px-4 ${!page.heroBgColor?.startsWith('#') ? (page.heroBgColor || 'bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700') : ''}`}
        style={page.heroBgColor?.startsWith('#') ? heroStyle : undefined}
        dir="rtl"
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-10 right-[5%] w-80 h-80 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-[10%] w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-cairo text-white mb-5 leading-tight">
            {page.heroTitle}
          </h1>
          {page.heroSubtitle && (
            <p className="text-base sm:text-lg md:text-xl text-white/85 mb-8 md:mb-10 max-w-2xl mx-auto leading-relaxed font-tajawal">
              {page.heroSubtitle}
            </p>
          )}
          {page.heroCtaText && (
            <a
              href={page.heroCtaLink || '/register'}
              onClick={handleCtaClick}
              className="inline-flex items-center gap-2.5 bg-white text-primary-600 font-bold px-8 sm:px-10 py-4 sm:py-5 rounded-xl text-base sm:text-lg hover:shadow-2xl transition-all hover:scale-[1.03] shadow-lg font-cairo"
            >
              <span>{page.heroCtaText}</span>
              <ArrowIcon />
            </a>
          )}
          <p className="text-white/50 text-xs mt-4 font-tajawal">تسجيل مجاني — بدون بطاقة ائتمان</p>
        </div>

        {page.heroImage && (
          <div className="absolute inset-0 opacity-10">
            <img src={page.heroImage} alt="" className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}
      </section>

      <article>
        {(page.sections as LandingPageSection[])?.map((section, i) => (
          <SectionRenderer key={i} section={section} onCtaClick={handleCtaClick} />
        ))}
      </article>

      {page.ctaTitle && (
        <section className="py-20 md:py-24 px-4 bg-sketch-ink relative overflow-hidden" dir="rtl">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
          </div>
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-cairo text-white mb-4 leading-tight">
              {page.ctaTitle}
            </h2>
            {page.ctaSubtitle && (
              <p className="text-base md:text-lg text-gray-400 mb-10 max-w-2xl mx-auto font-tajawal">{page.ctaSubtitle}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {page.ctaButtonText && (
                <a
                  href={page.ctaButtonLink || '/register'}
                  onClick={handleCtaClick}
                  className="inline-flex items-center justify-center gap-2 sketch-button text-base sm:text-lg py-4 px-8 sm:px-10"
                >
                  <span>{page.ctaButtonText}</span>
                  <ArrowIcon />
                </a>
              )}
              {page.ctaWhatsappNumber && (
                <a
                  href={`https://wa.me/${page.ctaWhatsappNumber.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 sm:px-10 rounded-xl text-base sm:text-lg transition-all hover:scale-[1.03] shadow-lg font-cairo"
                >
                  <WhatsAppIcon />
                  <span>تواصل واتساب</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="py-6 px-4 text-center bg-white dark:bg-dark-800 border-t border-gray-100 dark:border-dark-700" dir="rtl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sketch-pencil text-xs font-tajawal">
            &copy; {new Date().getFullYear()} عربي مع إنجليزي — جميع الحقوق محفوظة
          </p>
          <Link to="/" className="inline-flex items-center gap-1.5 text-primary-500 hover:text-primary-600 text-xs font-bold font-cairo transition-colors">
            <span>زيارة الموقع الرئيسي</span>
            <ArrowIcon />
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
