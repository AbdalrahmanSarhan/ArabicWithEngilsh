import React, { useEffect, useState, useRef } from 'react';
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

const featureIconPaths = [
  'M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5',
  'M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18',
  'M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.745 3.745 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z',
  'M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .982-3.172M8.25 8.25a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0Z',
  'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
  'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z',
  'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z',
  'M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
];

const featureColors = [
  { bg: 'bg-primary-100 dark:bg-primary-900/30', text: 'text-primary-500', border: 'border-primary-200 dark:border-primary-800/50' },
  { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-500', border: 'border-green-200 dark:border-green-800/50' },
  { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-500', border: 'border-purple-200 dark:border-purple-800/50' },
  { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-500', border: 'border-amber-200 dark:border-amber-800/50' },
  { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-500', border: 'border-rose-200 dark:border-rose-800/50' },
  { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-500', border: 'border-cyan-200 dark:border-cyan-800/50' },
];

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
    <div className="bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 text-white py-3 px-4 text-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'10\' cy=\'10\' r=\'1\' fill=\'white\'/%3E%3C/svg%3E")', backgroundSize: '20px 20px' }} />
      <div className="relative z-10 flex items-center justify-center gap-4 flex-wrap">
        {title && (
          <span className="text-xs sm:text-sm font-bold flex items-center gap-1.5 font-tajawal">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {title}
          </span>
        )}
        <div className="flex items-center gap-1.5">
          {units.map((u, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-lg font-bold text-white/30 mx-0.5">:</span>}
              <div className="flex flex-col items-center">
                <span className="text-lg sm:text-xl font-black font-cairo tabular-nums bg-white/15 backdrop-blur-sm rounded-lg px-2 py-0.5 min-w-[36px] text-center border border-white/10">
                  {String(u.value).padStart(2, '0')}
                </span>
                <span className="text-[9px] opacity-60 mt-0.5 font-tajawal">{u.label}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

const AnimatedCounter: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <span className="text-3xl sm:text-4xl md:text-5xl font-black font-cairo">{value}</span>
    </div>
  );
};

const SectionTitle: React.FC<{ title: string; subtitle?: string; light?: boolean }> = ({ title, subtitle, light }) => (
  <div className="text-center mb-10 sm:mb-14">
    <h2 className={`text-2xl sm:text-3xl md:text-4xl font-bold font-cairo leading-tight mb-3 ${light ? 'text-white' : 'text-sketch-ink dark:text-white'}`}>
      <span className={light ? '' : 'sketch-highlight'}>{title}</span>
    </h2>
    <div className={`w-16 sm:w-20 h-1 ${light ? 'bg-white/30' : 'bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600'} rounded-full mx-auto`} />
    {subtitle && (
      <p className={`mt-4 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed ${light ? 'text-white/70' : 'text-sketch-pencil dark:text-gray-400'}`}>
        {subtitle}
      </p>
    )}
  </div>
);

const FeaturesSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-14 sm:py-20 px-4 sm:px-6 bg-sketch-paper doodle-bg relative z-10" dir="rtl">
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute -top-20 right-[5%] w-72 h-72 bg-primary-300/5 rounded-full blur-3xl" />
      <div className="absolute -bottom-10 left-[10%] w-96 h-96 bg-primary-200/5 rounded-full blur-3xl" />
    </div>
    <div className="max-w-6xl mx-auto relative">
      <SectionTitle title={section.title || ''} subtitle={section.subtitle} />
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${(section.items?.length || 0) >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-5 sm:gap-6`}>
        {section.items?.map((item, i) => {
          const color = featureColors[i % featureColors.length];
          return (
            <div key={i} className="sketch-card-primary group p-5 sm:p-6 text-center hover:scale-[1.02] transition-all duration-300">
              <div className={`w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 ${color.bg} border ${color.border} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <svg className={`w-7 h-7 sm:w-8 sm:h-8 ${color.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={featureIconPaths[i % featureIconPaths.length]} />
                </svg>
              </div>
              <h3 className="text-base sm:text-lg font-bold font-cairo text-sketch-ink dark:text-white mb-2">{item.title}</h3>
              <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

const TestimonialsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-14 sm:py-20 px-4 sm:px-6 bg-white dark:bg-dark-900 relative z-10" dir="rtl">
    <div className="max-w-6xl mx-auto">
      <SectionTitle title={section.title || ''} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {section.items?.map((item, i) => (
          <div key={i} className="card-floating p-5 sm:p-6 relative group">
            <div className="absolute top-3 left-3 opacity-10">
              <svg className="w-10 h-10 text-primary-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983z" />
              </svg>
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold font-cairo text-sm shadow-lg shadow-primary-500/20">
                  {item.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sketch-ink dark:text-white text-sm font-cairo">{item.name}</h4>
                  {item.role && <p className="text-xs text-sketch-pencil dark:text-gray-400">{item.role}</p>}
                </div>
                {item.rating && (
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <svg key={si} className={`w-3.5 h-3.5 ${si < item.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 dark:text-dark-600 fill-gray-200 dark:fill-dark-600'}`} viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-sketch-pencil dark:text-gray-400 leading-relaxed text-sm">{item.text}</p>
            </div>
            <div className="absolute bottom-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-400/30 to-transparent rounded-b-[20px] opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const StatsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-14 sm:py-20 px-4 sm:px-6 relative overflow-hidden" dir="rtl">
    <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800" />
    <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'30\' cy=\'30\' r=\'1.5\' fill=\'white\'/%3E%3C/svg%3E")', backgroundSize: '60px 60px' }} />
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-10 right-[5%] w-80 h-80 bg-white/5 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-[10%] w-96 h-96 bg-primary-300/10 rounded-full blur-3xl" />
    </div>
    <div className="max-w-5xl mx-auto relative z-10">
      <SectionTitle title={section.title || ''} light />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {section.items?.map((item, i) => (
          <div key={i} className="text-center group">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 sm:p-6 border border-white/10 hover:bg-white/15 hover:border-white/20 transition-all duration-300 hover:scale-[1.04]">
              <AnimatedCounter value={item.value} />
              <div className="w-8 h-0.5 bg-white/20 rounded-full mx-auto my-2" />
              <div className="text-xs sm:text-sm text-white/60 font-tajawal font-medium">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TextSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className="py-14 sm:py-20 px-4 sm:px-6 bg-sketch-paper doodle-bg relative z-10" dir="rtl">
    <div className="max-w-3xl mx-auto">
      <SectionTitle title={section.title || ''} />
      {section.content && (
        <div className="sketch-card p-6 sm:p-8 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm">
          <div className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-base sm:text-lg whitespace-pre-line font-tajawal">{section.content}</div>
        </div>
      )}
    </div>
  </section>
);

const FAQSection: React.FC<{ section: LandingPageSection }> = ({ section }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6 bg-white dark:bg-dark-900 relative z-10" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <SectionTitle title={section.title || ''} />
        <div className="space-y-3">
          {section.items?.map((item, i) => (
            <div key={i} className={`card-floating overflow-hidden transition-all duration-300 ${openIndex === i ? 'ring-2 ring-primary-400/30' : ''}`}>
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-right group"
              >
                <span className="flex items-center gap-3 flex-1">
                  <span className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800/50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  <span className="font-bold text-sketch-ink dark:text-white font-cairo text-sm sm:text-base">{item.question}</span>
                </span>
                <svg className={`w-5 h-5 text-primary-400 flex-shrink-0 transition-transform duration-300 ${openIndex === i ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-5 pb-5 pr-16 text-sketch-pencil dark:text-gray-400 leading-relaxed text-sm border-t border-gray-100 dark:border-dark-700 pt-4 font-tajawal">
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
  <section className="py-14 sm:py-20 px-4 sm:px-6 relative overflow-hidden" dir="rtl">
    <div className="absolute inset-0 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700" />
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-300/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
    </div>
    <div className="max-w-4xl mx-auto text-center relative z-10">
      {section.title && <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-cairo text-white mb-4">{section.title}</h2>}
      {section.subtitle && <p className="text-sm sm:text-base text-white/70 mb-8 font-tajawal max-w-xl mx-auto">{section.subtitle}</p>}
      {section.items?.[0] && (
        <a
          href={section.items[0].link || '/register'}
          onClick={onCtaClick}
          className="inline-flex items-center gap-2.5 bg-white text-primary-600 font-bold px-8 sm:px-10 py-4 rounded-xl text-base sm:text-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.04] shadow-lg font-cairo group"
        >
          <span>{section.items[0].text || 'سجل الآن'}</span>
          <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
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

const TrustBadges: React.FC = () => (
  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
    {[
      { icon: 'M9 12.75 11.25 15 15 9.75m-3-7.036A11.765 11.765 0 0 1 12 2.25c2.148 0 4.155.576 5.887 1.583M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', label: 'ضمان استرداد' },
      { icon: 'M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z', label: 'دفع آمن' },
      { icon: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', label: 'دعم مستمر' },
    ].map((badge, i) => (
      <div key={i} className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5">
        <svg className="w-3.5 h-3.5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d={badge.icon} />
        </svg>
        <span className="text-[10px] sm:text-xs text-white/70 font-tajawal">{badge.label}</span>
      </div>
    ))}
  </div>
);

const LandingPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<LandingPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setHeaderScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
          publisher: { '@type': 'Organization', name: 'عربي مع إنجليزي' },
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
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper doodle-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
          <span className="text-xs text-sketch-pencil font-tajawal">جاري التحميل...</span>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper doodle-bg" dir="rtl">
        <div className="text-center sketch-card p-8 sm:p-12 max-w-md mx-4">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-dark-700 rounded-2xl flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-sketch-ink dark:text-white font-cairo mb-2">الصفحة غير موجودة</h1>
          <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-6 font-tajawal">عذرا، لم نتمكن من العثور على الصفحة المطلوبة</p>
          <Link to="/" className="sketch-button text-sm py-2.5 px-6 inline-flex items-center gap-2 justify-center">
            <span>العودة للرئيسية</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  const heroStyle: React.CSSProperties = page.heroBgColor?.startsWith('#')
    ? { background: `linear-gradient(135deg, ${page.heroBgColor} 0%, ${page.heroBgColor}ee 40%, ${page.heroBgColor}cc 100%)` }
    : {};

  return (
    <div className="min-h-screen font-tajawal bg-sketch-paper">
      {page.showCountdown && page.countdownEndDate && (
        <CountdownTimer endDate={page.countdownEndDate} title={page.countdownTitle} />
      )}

      <header
        className={`py-3 px-4 sticky top-0 z-50 transition-all duration-300 ${
          headerScrolled
            ? 'bg-white/90 dark:bg-dark-800/90 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-dark-700'
            : 'bg-transparent'
        }`}
        dir="rtl"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/ازرق.svg" alt="عربي مع إنجليزي" className="h-7 sm:h-8 group-hover:scale-105 transition-transform" />
            <span className={`font-bold font-cairo text-sm hidden sm:block transition-colors ${headerScrolled ? 'text-sketch-ink dark:text-white' : 'text-white'}`}>
              عربي مع إنجليزي
            </span>
          </Link>
          {page.heroCtaText && (
            <a
              href={page.heroCtaLink || '/register'}
              onClick={handleCtaClick}
              className={`sketch-button text-xs sm:text-sm py-2 sm:py-2.5 px-4 sm:px-6 transition-all ${
                headerScrolled ? '' : 'bg-white/20 border-white/30 text-white hover:bg-white/30'
              }`}
            >
              <span>{page.heroCtaText}</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </a>
          )}
        </div>
      </header>

      <section
        className={`relative py-20 sm:py-28 md:py-32 lg:py-36 px-4 sm:px-6 -mt-[52px] pt-[calc(52px+5rem)] sm:pt-[calc(52px+7rem)] ${!page.heroBgColor?.startsWith('#') ? (page.heroBgColor || 'bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700') : ''}`}
        style={page.heroBgColor?.startsWith('#') ? heroStyle : undefined}
        dir="rtl"
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-[5%] w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute bottom-20 left-[10%] w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full blur-3xl" />
        </div>

        <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'1\' fill=\'white\'/%3E%3C/svg%3E")', backgroundSize: '40px 40px' }} />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-4 sm:px-5 py-2 mb-6 sm:mb-8">
            <svg className="w-4 h-4 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
            </svg>
            <span className="text-xs sm:text-sm text-white/80 font-bold font-tajawal">عرض خاص لفترة محدودة</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-cairo text-white mb-5 sm:mb-6 leading-[1.15]">
            {page.heroTitle}
          </h1>

          <div className="w-16 sm:w-20 h-1 bg-white/30 rounded-full mx-auto mb-5 sm:mb-6" />

          {page.heroSubtitle && (
            <p className="text-sm sm:text-base md:text-lg text-white/80 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed font-tajawal">
              {page.heroSubtitle}
            </p>
          )}

          {page.heroCtaText && (
            <div className="flex flex-col items-center gap-4">
              <a
                href={page.heroCtaLink || '/register'}
                onClick={handleCtaClick}
                className="inline-flex items-center gap-2.5 bg-white text-primary-600 font-bold px-8 sm:px-12 py-4 sm:py-5 rounded-2xl text-base sm:text-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.04] shadow-xl font-cairo group"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58" />
                </svg>
                <span>{page.heroCtaText}</span>
                <svg className="w-5 h-5 group-hover:-translate-x-1.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <p className="text-white/40 text-xs font-tajawal">تسجيل مجاني — بدون بطاقة ائتمان</p>
            </div>
          )}

          <div className="mt-10 sm:mt-12">
            <TrustBadges />
          </div>
        </div>

        {page.heroImage && (
          <div className="absolute inset-0 opacity-10 mix-blend-overlay">
            <img src={page.heroImage} alt="" className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-sketch-paper to-transparent pointer-events-none" />
      </section>

      <article>
        {(page.sections as LandingPageSection[])?.map((section, i) => (
          <SectionRenderer key={i} section={section} onCtaClick={handleCtaClick} />
        ))}
      </article>

      {page.ctaTitle && (
        <section className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 relative overflow-hidden" dir="rtl">
          <div className="absolute inset-0 bg-sketch-ink" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl translate-x-1/4 translate-y-1/4" />
          </div>
          <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'30\' height=\'30\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'15\' cy=\'15\' r=\'1\' fill=\'white\'/%3E%3C/svg%3E")', backgroundSize: '30px 30px' }} />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="inline-flex items-center gap-2 bg-primary-500/20 border border-primary-500/30 rounded-full px-4 py-1.5 mb-6">
              <svg className="w-4 h-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
              </svg>
              <span className="text-xs text-primary-400 font-bold font-tajawal">عرض محدود</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-cairo text-white mb-4 leading-tight">
              {page.ctaTitle}
            </h2>
            {page.ctaSubtitle && (
              <p className="text-sm sm:text-base text-gray-400 mb-10 max-w-xl mx-auto font-tajawal">{page.ctaSubtitle}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {page.ctaButtonText && (
                <a
                  href={page.ctaButtonLink || '/register'}
                  onClick={handleCtaClick}
                  className="sketch-button text-base sm:text-lg py-4 px-8 sm:px-10 inline-flex items-center justify-center gap-2 group"
                >
                  <span>{page.ctaButtonText}</span>
                  <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </a>
              )}
              {page.ctaWhatsappNumber && (
                <a
                  href={`https://wa.me/${page.ctaWhatsappNumber.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 sm:px-10 rounded-xl text-base sm:text-lg transition-all duration-300 hover:scale-[1.03] shadow-lg shadow-green-500/20 font-cairo group"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span>تواصل واتساب</span>
                </a>
              )}
            </div>

            <div className="mt-10">
              <TrustBadges />
            </div>
          </div>
        </section>
      )}

      <footer className="py-6 px-4 text-center bg-white dark:bg-dark-800 border-t border-gray-100 dark:border-dark-700" dir="rtl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/ازرق.svg" alt="" className="h-5 opacity-50" />
            <p className="text-sketch-pencil dark:text-gray-400 text-xs font-tajawal">
              &copy; {new Date().getFullYear()} عربي مع إنجليزي — جميع الحقوق محفوظة
            </p>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-primary-500 hover:text-primary-600 text-xs font-bold font-cairo transition-colors group">
            <span>زيارة الموقع الرئيسي</span>
            <svg className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
