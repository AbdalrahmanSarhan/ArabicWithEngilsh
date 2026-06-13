import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Building2, MapPin, Star, BadgeCheck, BookOpen, CalendarClock,
  Wifi, Handshake, Sparkles, X, ChevronRight, GraduationCap, Compass,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getCategoryIcon } from '../utils/categoryIcons';

interface TrainerResult {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  headline?: string | null;
  avatarUrl?: string | null;
  brandColor?: string | null;
  teachingMethod?: string | null;
  city?: string | null;
  country?: string | null;
  rating?: number | null;
  ratingCount?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  categories?: string[];
  priceRange?: { min: number; max: number } | null;
  nextAvailable?: { date: string; startTime: string } | null;
}

interface CenterResult {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn?: string;
  tagline?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  city?: string | null;
  country?: string | null;
  rating?: number | null;
  isFeatured?: boolean;
  isVerified?: boolean;
  moneyModel: string;
  specialties?: string[] | null;
  courseCount?: number;
  priceRange?: { min: number; max: number } | null;
}

interface CategoryData {
  category: string;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  icon: string;
  trainers: TrainerResult[];
  centers: CenterResult[];
}

type View = 'all' | 'trainers' | 'centers';

function formatNextAvailable(next?: { date: string; startTime: string } | null): string | null {
  if (!next) return null;
  try {
    const d = new Date(`${next.date}T00:00:00`);
    const day = d.toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${day} · ${next.startTime}`;
  } catch {
    return `${next.date} · ${next.startTime}`;
  }
}

const CategoryResultsPage: React.FC = () => {
  const { category = '' } = useParams();
  const { designStyle } = useTheme();
  const { formatPrice } = useCurrency();
  const isSketch = designStyle === 'sketch';

  const [data, setData] = useState<CategoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [view, setView] = useState<View>('all');
  const [sort, setSort] = useState('rating');
  const [delivery, setDelivery] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    fetch(`/api/marketplace/categories/${encodeURIComponent(category)}`)
      .then(r => {
        if (r.status === 404) { setNotFound(true); return null; }
        return r.ok ? r.json() : null;
      })
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    if (!data) return;
    setPageSEO({
      title: `${data.labelAr} — مدربون ومراكز | عربي مع إنجليزي`,
      description: `قارن بين المدربين والمراكز المتخصصة في ${data.labelAr} لتعلم الإنجليزية. الأسعار والتقييمات والمواعيد المتاحة في مكان واحد.`,
      canonical: `${getBaseUrl()}/categories/${data.category}`,
      keywords: [data.labelAr, data.labelEn, 'مدربين إنجليزي', 'مراكز إنجليزي', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    return () => cleanupSEO();
  }, [data]);

  const minPrice = (r: { priceRange?: { min: number; max: number } | null }) =>
    r.priceRange ? r.priceRange.min : Number.POSITIVE_INFINITY;

  const inPriceBand = (r: { priceRange?: { min: number; max: number } | null }) => {
    const pMin = Number(priceMin);
    const pMax = Number(priceMax);
    if (!priceMin && !priceMax) return true;
    if (!r.priceRange) return false;
    if (priceMin && r.priceRange.max < pMin) return false;
    if (priceMax && r.priceRange.min > pMax) return false;
    return true;
  };

  const sortFn = <T extends { rating?: number | null; isFeatured?: boolean; priceRange?: { min: number; max: number } | null }>(a: T, b: T) => {
    switch (sort) {
      case 'price-asc': return minPrice(a) - minPrice(b);
      case 'price-desc': return (b.priceRange?.min || 0) - (a.priceRange?.min || 0);
      case 'rating':
      default:
        return (b.rating || 0) - (a.rating || 0) || (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    }
  };

  const trainers = useMemo(() => {
    if (!data) return [];
    let list = data.trainers.filter(t => !!t.slug);
    if (delivery === 'online') list = list.filter(t => t.teachingMethod === 'online' || t.teachingMethod === 'both');
    if (delivery === 'offline') list = list.filter(t => t.teachingMethod === 'offline' || t.teachingMethod === 'both');
    list = list.filter(inPriceBand);
    return list.sort(sortFn);
  }, [data, delivery, priceMin, priceMax, sort]);

  const centers = useMemo(() => {
    if (!data) return [];
    let list = data.centers.filter(c => !!c.slug);
    // The online/offline filter is trainer-specific; centers are unaffected by it.
    list = list.filter(inPriceBand);
    return list.sort(sortFn);
  }, [data, priceMin, priceMax, sort]);

  const hasFilters = !!(delivery || priceMin || priceMax || sort !== 'rating' || view !== 'all');
  const clearFilters = () => { setDelivery(''); setPriceMin(''); setPriceMax(''); setSort('rating'); setView('all'); };

  const showTrainers = view === 'all' || view === 'trainers';
  const showCenters = view === 'all' || view === 'centers';
  const Icon = getCategoryIcon(data?.icon);

  const selectClass = `py-2.5 px-3 text-sm text-sketch-ink dark:text-white bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'} focus:outline-none focus:ring-2 focus:ring-primary-400`;

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-28 pb-10 sm:pt-32 sm:pb-12 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-dark-800 dark:via-dark-900 dark:to-dark-800" />
        <div className="relative max-w-5xl mx-auto text-center">
          <Link to="/categories" className="inline-flex items-center gap-1.5 mb-5 text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            <ChevronRight className="w-4 h-4" /> كل التخصصات
          </Link>
          {data && (
            <>
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                <Icon className="w-8 h-8 text-white" />
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="text-3xl sm:text-4xl font-black font-cairo text-sketch-ink dark:text-white mb-3 leading-tight">
                {data.labelAr}
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="text-base text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                {data.descriptionAr}
              </motion.p>
            </>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="h-64 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse" />)}
          </div>
        ) : notFound || !data ? (
          <div className="text-center py-24">
            <Compass className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-lg text-sketch-pencil dark:text-gray-400 mb-6">هذا التخصص غير متاح.</p>
            <Link to="/categories" className={isSketch ? 'sketch-button px-6 py-3 inline-block' : 'inline-block px-6 py-3 rounded-xl bg-primary-600 text-white font-medium'}>
              تصفّح كل التخصصات
            </Link>
          </div>
        ) : (
          <>
            {/* Filter bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <div className={`inline-flex p-1 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
                {([['all', 'الكل'], ['trainers', 'المدربون'], ['centers', 'المراكز']] as [View, string][]).map(([v, label]) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-3.5 py-1.5 text-sm rounded-lg transition-colors ${view === v ? 'bg-primary-600 text-white font-medium' : 'text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {showTrainers && (
                <select value={delivery} onChange={e => setDelivery(e.target.value)} className={selectClass}>
                  <option value="">كل الطرق</option>
                  <option value="online">أونلاين</option>
                  <option value="offline">حضوري</option>
                </select>
              )}

              <div className={`flex items-center gap-1.5 py-1 px-2 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-border' : 'rounded-xl border border-gray-200 dark:border-dark-600 shadow-sm'}`}>
                <input type="number" min={0} inputMode="numeric" value={priceMin} onChange={e => setPriceMin(e.target.value)} placeholder="السعر من"
                  className="w-20 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none" />
                <span className="text-sketch-pencil dark:text-gray-500">—</span>
                <input type="number" min={0} inputMode="numeric" value={priceMax} onChange={e => setPriceMax(e.target.value)} placeholder="إلى"
                  className="w-16 py-1.5 px-1 text-sm text-center text-sketch-ink dark:text-white bg-transparent focus:outline-none" />
              </div>

              <select value={sort} onChange={e => setSort(e.target.value)} className={selectClass}>
                <option value="rating">الأعلى تقييماً</option>
                <option value="price-asc">السعر: من الأقل</option>
                <option value="price-desc">السعر: من الأعلى</option>
              </select>

              {hasFilters && (
                <button onClick={clearFilters} className="inline-flex items-center gap-1.5 py-2.5 px-3 text-sm text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  <X className="w-4 h-4" /> مسح الفلاتر
                </button>
              )}
            </div>

            {trainers.length === 0 && centers.length === 0 && (
              <div className="text-center py-20">
                <Users className="w-14 h-14 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
                <p className="text-lg text-sketch-pencil dark:text-gray-400">لا توجد نتائج مطابقة للفلاتر المختارة.</p>
              </div>
            )}

            {/* Trainers */}
            {showTrainers && trainers.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-2 mb-5">
                  <Users className="w-5 h-5 text-primary-500" />
                  <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">المدربون ({trainers.length})</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trainers.map((t, i) => {
                    const next = formatNextAvailable(t.nextAvailable);
                    return (
                      <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
                        <Link
                          to={t.slug ? `/trainers/${t.slug}` : '#'}
                          className={`group block h-full p-5 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-dark-700 overflow-hidden shrink-0 flex items-center justify-center"
                              style={t.brandColor ? { backgroundColor: `${t.brandColor}22` } : undefined}>
                              {t.avatarUrl ? <img src={t.avatarUrl} alt="" className="w-full h-full object-cover" /> : <GraduationCap className="w-7 h-7 text-primary-400" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <h3 className="text-base font-bold text-sketch-ink dark:text-white truncate">{t.nameAr}</h3>
                                {t.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                              </div>
                              {t.headline && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-0.5">{t.headline}</p>}
                              <div className="flex items-center gap-2 mt-1.5">
                                {!!t.rating && t.rating > 0 && (
                                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                                    <Star className="w-3 h-3 fill-current" />{t.rating.toFixed(1)}
                                  </span>
                                )}
                                {(t.teachingMethod === 'online' || t.teachingMethod === 'both') && (
                                  <span className="inline-flex items-center gap-0.5 text-[11px] text-emerald-600 dark:text-emerald-400"><Wifi className="w-3 h-3" />أونلاين</span>
                                )}
                                {(t.teachingMethod === 'offline' || t.teachingMethod === 'both') && (
                                  <span className="inline-flex items-center gap-0.5 text-[11px] text-sketch-pencil dark:text-gray-400"><MapPin className="w-3 h-3" />حضوري</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
                            {next ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400"><CalendarClock className="w-3.5 h-3.5" />{next}</span>
                            ) : (
                              <span className="text-[11px] text-sketch-pencil dark:text-gray-500">احجز موعدك</span>
                            )}
                            {t.priceRange && t.priceRange.min > 0 ? (
                              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">من {formatPrice(t.priceRange.min)}</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-primary-600 dark:text-primary-400"><Sparkles className="w-3 h-3" />جلسات متاحة</span>
                            )}
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Centers */}
            {showCenters && centers.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <Building2 className="w-5 h-5 text-primary-500" />
                  <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">المراكز ({centers.length})</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {centers.map((c, i) => (
                    <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }}>
                      <Link
                        to={`/centers/${c.slug}`}
                        className={`group block h-full overflow-hidden bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
                      >
                        <div className="relative h-24 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-dark-700 dark:to-dark-700"
                          style={c.brandColor ? { backgroundImage: `linear-gradient(to bottom right, ${c.brandColor}33, ${c.brandColor}66)` } : undefined}>
                          {c.coverUrl && <img src={c.coverUrl} alt="" className="w-full h-full object-cover" />}
                          {!!c.rating && c.rating > 0 && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/90 dark:bg-dark-800/90 text-amber-600 dark:text-amber-400 text-[11px] font-bold px-2 py-1 rounded-full shadow">
                              <Star className="w-3 h-3 fill-current" /> {c.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <div className="px-5 pb-5">
                          <div className="w-14 h-14 -mt-7 mb-3 rounded-2xl bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 shadow-sm flex items-center justify-center overflow-hidden">
                            {c.logoUrl ? <img src={c.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-6 h-6 text-primary-400" />}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-bold text-sketch-ink dark:text-white truncate">{c.nameAr}</h3>
                            {c.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                          </div>
                          {(c.city || c.country) && (
                            <div className="flex items-center gap-1 text-xs text-sketch-pencil dark:text-gray-400 mt-1.5">
                              <MapPin className="w-3.5 h-3.5" />{[c.city, c.country].filter(Boolean).join('، ')}
                            </div>
                          )}
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
                            <span className="flex items-center gap-1 text-xs text-sketch-ink dark:text-gray-300"><BookOpen className="w-3.5 h-3.5 text-primary-400" />{c.courseCount || 0} دورة</span>
                            {c.moneyModel === 'marketing-only' ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400"><Handshake className="w-3 h-3" />تواصل مباشر</span>
                            ) : c.priceRange && c.priceRange.min > 0 ? (
                              <span className="text-sm font-bold text-primary-600 dark:text-primary-400">من {formatPrice(c.priceRange.min)}</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-primary-600 dark:text-primary-400"><Sparkles className="w-3 h-3" />دورات متاحة</span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CategoryResultsPage;
