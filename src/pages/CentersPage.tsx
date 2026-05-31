import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, MapPin, BookOpen, Users, BadgeCheck, Search, Star, Sparkles, Handshake, X } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';

interface CenterSummary {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  tagline?: string | null;
  descriptionAr?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  city?: string | null;
  country?: string | null;
  specialties?: string[] | null;
  moneyModel: string;
  brandColor?: string | null;
  rating?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  courseCount?: number;
  trainerCount?: number;
  priceRange?: { min: number; max: number } | null;
}

const CentersPage: React.FC = () => {
  const { designStyle } = useTheme();
  const { formatPrice } = useCurrency();
  const isSketch = designStyle === 'sketch';
  const [centers, setCenters] = useState<CenterSummary[]>([]);
  const [allCenters, setAllCenters] = useState<CenterSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [sort, setSort] = useState('featured');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  useEffect(() => {
    setPageSEO({
      title: 'المراكز التعليمية | عربي مع إنجليزي',
      description: 'استكشف أفضل المراكز التعليمية لتعلم الإنجليزية للناطقين بالعربية. قارن الدورات والمدربين والأسعار واختر المركز المناسب لك.',
      canonical: `${getBaseUrl()}/centers`,
      keywords: ['مراكز تعليم الإنجليزية', 'معاهد إنجليزي', 'دورات إنجليزي', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    // Fetch the full set once to populate filter options (city / specialty lists).
    fetch('/api/centers')
      .then(r => (r.ok ? r.json() : []))
      .then(d => setAllCenters(Array.isArray(d) ? d : []))
      .catch(() => {});
    return () => cleanupSEO();
  }, []);

  // Re-query the API whenever the filters or sort change (server-side filtering).
  useEffect(() => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (specialty) params.set('specialty', specialty);
    if (sort) params.set('sort', sort);
    if (priceMin) params.set('priceMin', priceMin);
    if (priceMax) params.set('priceMax', priceMax);
    setLoading(true);
    const handle = setTimeout(() => {
      fetch(`/api/centers?${params.toString()}`)
        .then(r => (r.ok ? r.json() : []))
        .then(d => setCenters(Array.isArray(d) ? d : []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, priceMin || priceMax ? 350 : 0);
    return () => clearTimeout(handle);
  }, [city, specialty, sort, priceMin, priceMax]);

  const cityOptions = useMemo(
    () => Array.from(new Set(allCenters.map(c => c.city).filter(Boolean))) as string[],
    [allCenters],
  );
  const specialtyOptions = useMemo(
    () => Array.from(new Set(allCenters.flatMap(c => c.specialties || []).filter(Boolean))) as string[],
    [allCenters],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const withSlug = centers.filter(c => !!c.slug);
    if (!q) return withSlug;
    return withSlug.filter(c =>
      c.nameAr?.toLowerCase().includes(q) ||
      c.nameEn?.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q) ||
      c.country?.toLowerCase().includes(q) ||
      (c.specialties || []).some(s => s.toLowerCase().includes(q)));
  }, [centers, query]);

  const hasActiveFilters = !!(city || specialty || query || priceMin || priceMax || sort !== 'featured');
  const clearFilters = () => { setCity(''); setSpecialty(''); setQuery(''); setSort('featured'); setPriceMin(''); setPriceMax(''); };

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-dark-800 dark:via-dark-900 dark:to-dark-800" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className={`inline-flex items-center gap-2 mb-6 px-4 py-2 text-sm ${isSketch ? 'sketch-badge' : 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full font-medium'}`}>
            <Building2 className="w-4 h-4" /> سوق المراكز التعليمية
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="text-3xl sm:text-5xl font-black font-cairo text-sketch-ink dark:text-white mb-4 leading-tight">
            اختر مركزك التعليمي المثالي
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto mb-8">
            قارن بين المراكز والمعاهد، استكشف دوراتها ومدربيها، واختر ما يناسب أهدافك في تعلم الإنجليزية.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="relative max-w-md mx-auto">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-pencil dark:text-gray-500" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="ابحث باسم المركز، المدينة، أو التخصص..."
              className={`w-full pr-12 pl-4 py-3.5 text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`}
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className={`py-2.5 px-3 text-sm text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`}
            >
              <option value="">كل المدن</option>
              {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              className={`py-2.5 px-3 text-sm text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`}
            >
              <option value="">كل التخصصات</option>
              {specialtyOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className={`flex items-center gap-1.5 py-1 px-2 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={priceMin}
                onChange={e => setPriceMin(e.target.value)}
                placeholder="السعر من"
                className="w-20 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none"
              />
              <span className="text-sketch-pencil dark:text-gray-500">—</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={priceMax}
                onChange={e => setPriceMax(e.target.value)}
                placeholder="إلى"
                className="w-16 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none"
              />
            </div>
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className={`py-2.5 px-3 text-sm text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`}
            >
              <option value="featured">المميزة أولاً</option>
              <option value="rating">الأعلى تقييماً</option>
              <option value="price-asc">السعر: من الأقل</option>
              <option value="price-desc">السعر: من الأعلى</option>
              <option value="courses">الأكثر دورات</option>
              <option value="newest">الأحدث</option>
            </select>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 py-2.5 px-3 text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <X className="w-4 h-4" /> مسح الفلاتر
              </button>
            )}
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Building2 className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-lg text-sketch-pencil dark:text-gray-400">
              {query ? 'لا توجد مراكز مطابقة لبحثك.' : 'لا توجد مراكز متاحة حالياً.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.06 }}
              >
                <Link
                  to={`/centers/${c.slug}`}
                  className={`group block h-full overflow-hidden bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
                >
                  <div
                    className="relative h-28 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-dark-700 dark:to-dark-700"
                    style={c.brandColor ? { backgroundImage: `linear-gradient(to bottom right, ${c.brandColor}33, ${c.brandColor}66)` } : undefined}
                  >
                    {c.coverUrl && <img src={c.coverUrl} alt="" className="w-full h-full object-cover" />}
                    {c.isFeatured && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                        <Star className="w-3 h-3" /> مميز
                      </span>
                    )}
                    {!!c.rating && c.rating > 0 && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/90 dark:bg-dark-800/90 text-amber-600 dark:text-amber-400 text-[11px] font-bold px-2 py-1 rounded-full shadow">
                        <Star className="w-3 h-3 fill-current" /> {c.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="px-5 pb-5">
                    <div className="w-16 h-16 -mt-8 mb-3 rounded-2xl bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 shadow-sm flex items-center justify-center overflow-hidden">
                      {c.logoUrl ? <img src={c.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-7 h-7 text-primary-400" />}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-lg font-bold text-sketch-ink dark:text-white truncate">{c.nameAr}</h3>
                      {c.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                    </div>
                    {c.tagline && <p className="text-sm text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-1">{c.tagline}</p>}
                    {(c.city || c.country) && (
                      <div className="flex items-center gap-1 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
                        <MapPin className="w-3.5 h-3.5" />{[c.city, c.country].filter(Boolean).join('، ')}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(c.specialties || []).slice(0, 3).map((s, idx) => (
                        <span key={idx} className="text-[11px] bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
                      <div className="flex items-center gap-3 text-xs text-sketch-ink dark:text-gray-300">
                        <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-primary-400" />{c.courseCount || 0}</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-primary-400" />{c.trainerCount || 0}</span>
                      </div>
                      {c.moneyModel === 'marketing-only' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400"><Handshake className="w-3 h-3" />تواصل مباشر</span>
                      ) : c.priceRange && c.priceRange.min > 0 ? (
                        <span className="text-xs font-bold text-primary-600 dark:text-primary-400">من {formatPrice(c.priceRange.min)}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-primary-600 dark:text-primary-400"><Sparkles className="w-3 h-3" />دورات متاحة</span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CentersPage;
