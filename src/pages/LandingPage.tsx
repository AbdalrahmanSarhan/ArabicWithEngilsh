import React, { useEffect, useState, useMemo } from 'react';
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

const calcTimeLeft = (endDate: string) => {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const CountdownTimer: React.FC<{ endDate: string; title?: string }> = ({ endDate, title }) => {
  const [timeLeft, setTimeLeft] = useState(() => calcTimeLeft(endDate));
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const tl = calcTimeLeft(endDate);
      setTimeLeft(tl);
      if (tl.days === 0 && tl.hours === 0 && tl.minutes === 0 && tl.seconds === 0) {
        setExpired(true);
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  if (expired) return null;

  return (
    <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-4 px-6 text-center">
      {title && <p className="text-sm font-bold mb-2">{title}</p>}
      <div className="flex justify-center gap-4 text-lg font-bold">
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black">{timeLeft.days}</span>
          <span className="text-xs opacity-80">يوم</span>
        </div>
        <span className="text-3xl">:</span>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black">{timeLeft.hours}</span>
          <span className="text-xs opacity-80">ساعة</span>
        </div>
        <span className="text-3xl">:</span>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black">{timeLeft.minutes}</span>
          <span className="text-xs opacity-80">دقيقة</span>
        </div>
        <span className="text-3xl">:</span>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black">{timeLeft.seconds}</span>
          <span className="text-xs opacity-80">ثانية</span>
        </div>
      </div>
    </div>
  );
};

const FeaturesSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className={`py-16 px-4 ${section.bgColor || 'bg-white'}`} dir="rtl">
    <div className="max-w-6xl mx-auto">
      {section.title && (
        <h2 className="text-3xl font-bold text-center font-cairo mb-4 text-gray-900">{section.title}</h2>
      )}
      {section.subtitle && (
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">{section.subtitle}</p>
      )}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${(section.items?.length || 0) % 3 === 0 ? 'lg:grid-cols-3' : (section.items?.length || 0) === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-8`}>
        {section.items?.map((item, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow text-center">
            {item.icon && <div className="text-4xl mb-4">{item.icon}</div>}
            <h3 className="text-xl font-bold font-cairo mb-2 text-gray-900">{item.title}</h3>
            <p className="text-gray-600 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TestimonialsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className={`py-16 px-4 ${section.bgColor || 'bg-gray-50'}`} dir="rtl">
    <div className="max-w-6xl mx-auto">
      {section.title && (
        <h2 className="text-3xl font-bold text-center font-cairo mb-12 text-gray-900">{section.title}</h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {section.items?.map((item, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                {item.name?.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-gray-900">{item.name}</h4>
                {item.role && <p className="text-sm text-gray-500">{item.role}</p>}
              </div>
            </div>
            <p className="text-gray-600 leading-relaxed">{item.text}</p>
            {item.rating && (
              <div className="mt-3 text-yellow-400 text-lg">
                {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);

const StatsSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className={`py-16 px-4 ${section.bgColor || 'bg-primary-500'}`} dir="rtl">
    <div className="max-w-6xl mx-auto">
      {section.title && (
        <h2 className="text-3xl font-bold text-center font-cairo mb-12 text-white">{section.title}</h2>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {section.items?.map((item, i) => (
          <div key={i} className="text-center text-white">
            <div className="text-4xl font-black mb-2">{item.value}</div>
            <div className="text-sm opacity-80">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TextSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className={`py-16 px-4 ${section.bgColor || 'bg-white'}`} dir="rtl">
    <div className="max-w-4xl mx-auto text-center">
      {section.title && (
        <h2 className="text-3xl font-bold font-cairo mb-6 text-gray-900">{section.title}</h2>
      )}
      {section.content && (
        <div className="text-gray-600 leading-relaxed text-lg whitespace-pre-line">{section.content}</div>
      )}
    </div>
  </section>
);

const FAQSection: React.FC<{ section: LandingPageSection }> = ({ section }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <section className={`py-16 px-4 ${section.bgColor || 'bg-gray-50'}`} dir="rtl">
      <div className="max-w-3xl mx-auto">
        {section.title && (
          <h2 className="text-3xl font-bold text-center font-cairo mb-12 text-gray-900">{section.title}</h2>
        )}
        <div className="space-y-4">
          {section.items?.map((item, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-right font-bold text-gray-900 hover:bg-gray-50 transition-colors"
              >
                <span>{item.question}</span>
                <svg className={`w-5 h-5 text-gray-400 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {openIndex === i && (
                <div className="px-5 pb-5 text-gray-600 leading-relaxed border-t border-gray-50 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CtaInlineSection: React.FC<{ section: LandingPageSection }> = ({ section }) => (
  <section className={`py-16 px-4 ${section.bgColor || 'bg-gradient-to-r from-primary-500 to-primary-600'}`} dir="rtl">
    <div className="max-w-4xl mx-auto text-center text-white">
      {section.title && <h2 className="text-3xl font-bold font-cairo mb-4">{section.title}</h2>}
      {section.subtitle && <p className="text-lg opacity-90 mb-8">{section.subtitle}</p>}
      {section.items?.[0] && (
        <a
          href={section.items[0].link || '/register'}
          className="inline-block bg-white text-primary-600 font-bold px-8 py-4 rounded-xl text-lg hover:shadow-lg transition-all hover:scale-105"
        >
          {section.items[0].text || 'سجل الآن'}
        </a>
      )}
    </div>
  </section>
);

const SectionRenderer: React.FC<{ section: LandingPageSection }> = ({ section }) => {
  switch (section.type) {
    case 'features': return <FeaturesSection section={section} />;
    case 'testimonials': return <TestimonialsSection section={section} />;
    case 'stats': return <StatsSection section={section} />;
    case 'text': return <TextSection section={section} />;
    case 'faq': return <FAQSection section={section} />;
    case 'cta': return <CtaInlineSection section={section} />;
    default: return null;
  }
};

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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 font-cairo mb-4">الصفحة غير موجودة</h1>
          <Link to="/" className="text-primary-500 hover:underline">العودة للرئيسية</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-tajawal">
      {page.showCountdown && page.countdownEndDate && (
        <CountdownTimer endDate={page.countdownEndDate} title={page.countdownTitle} />
      )}

      <section
        className={`relative py-20 md:py-32 px-4 ${!page.heroBgColor?.startsWith('#') ? (page.heroBgColor || 'bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700') : ''}`}
        style={page.heroBgColor?.startsWith('#') ? { background: `linear-gradient(135deg, ${page.heroBgColor}, ${page.heroBgColor}cc)` } : undefined}
        dir="rtl"
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black font-cairo text-white mb-6 leading-tight">
            {page.heroTitle}
          </h1>
          {page.heroSubtitle && (
            <p className="text-xl md:text-2xl text-white/90 mb-10 max-w-3xl mx-auto leading-relaxed">
              {page.heroSubtitle}
            </p>
          )}
          {page.heroCtaText && (
            <a
              href={page.heroCtaLink || '/register'}
              onClick={handleCtaClick}
              className="inline-block bg-white text-primary-600 font-bold px-10 py-5 rounded-2xl text-xl hover:shadow-2xl transition-all hover:scale-105 shadow-lg"
            >
              {page.heroCtaText}
            </a>
          )}
        </div>
        {page.heroImage && (
          <div className="absolute inset-0 opacity-10">
            <img src={page.heroImage} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/10" />
      </section>

      {(page.sections as LandingPageSection[])?.map((section, i) => (
        <SectionRenderer key={i} section={section} />
      ))}

      {page.ctaTitle && (
        <section className="py-20 px-4 bg-gradient-to-br from-gray-900 to-gray-800" dir="rtl">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-black font-cairo text-white mb-6">
              {page.ctaTitle}
            </h2>
            {page.ctaSubtitle && (
              <p className="text-xl text-gray-300 mb-10">{page.ctaSubtitle}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {page.ctaButtonText && (
                <a
                  href={page.ctaButtonLink || '/register'}
                  onClick={handleCtaClick}
                  className="inline-block bg-primary-500 hover:bg-primary-600 text-white font-bold px-10 py-5 rounded-2xl text-xl transition-all hover:scale-105 shadow-lg"
                >
                  {page.ctaButtonText}
                </a>
              )}
              {page.ctaWhatsappNumber && (
                <a
                  href={`https://wa.me/${page.ctaWhatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-10 py-5 rounded-2xl text-xl transition-all hover:scale-105 shadow-lg"
                >
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  تواصل واتساب
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="py-6 text-center text-gray-500 text-sm bg-gray-100" dir="rtl">
        <p>© {new Date().getFullYear()} عربي مع إنجليزي — جميع الحقوق محفوظة</p>
        <Link to="/" className="text-primary-500 hover:underline mt-1 inline-block">زيارة الموقع الرئيسي</Link>
      </footer>
    </div>
  );
};

export default LandingPage;
