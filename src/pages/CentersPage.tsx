import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Building2, Search } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import CenterCard from '../components/marketplace/CenterCard';
import { filterControlClass, PriceBandInput, ClearFiltersButton } from '../components/marketplace/filterControls';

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
              className={filterControlClass(isSketch)}
            >
              <option value="">كل المدن</option>
              {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              className={filterControlClass(isSketch)}
            >
              <option value="">كل التخصصات</option>
              {specialtyOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <PriceBandInput min={priceMin} max={priceMax} onMin={setPriceMin} onMax={setPriceMax} />
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className={filterControlClass(isSketch)}
            >
              <option value="featured">المميزة أولاً</option>
              <option value="rating">الأعلى تقييماً</option>
              <option value="price-asc">السعر: من الأقل</option>
              <option value="price-desc">السعر: من الأعلى</option>
              <option value="courses">الأكثر دورات</option>
              <option value="newest">الأحدث</option>
            </select>
            {hasActiveFilters && <ClearFiltersButton onClick={clearFilters} />}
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
              <CenterCard key={c.id} center={c} index={i} />
            ))}
          </div>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CentersPage;
