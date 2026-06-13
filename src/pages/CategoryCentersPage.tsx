import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Users, Compass } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getCategoryIcon } from '../utils/categoryIcons';
import CenterCard from '../components/marketplace/CenterCard';
import { filterControlClass, PriceBandInput, ClearFiltersButton } from '../components/marketplace/filterControls';
import { useCategoryData, inPriceBand, makeSortFn } from '../components/marketplace/categoryData';
import { CategoryBreadcrumb, CategoryPathTabs } from '../components/marketplace/CategoryNav';

const CategoryCentersPage: React.FC = () => {
  const { category = '' } = useParams();
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  const { data, loading, notFound } = useCategoryData(category);

  const [sort, setSort] = useState('rating');
  const [city, setCity] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  useEffect(() => {
    if (!data) return;
    setPageSEO({
      title: `مراكز ومعاهد ${data.labelAr} | عربي مع إنجليزي`,
      description: `اكتشف المراكز والمعاهد المتخصصة في ${data.labelAr}. برامج منظّمة ومجموعات وشهادات معتمدة — قارن حسب المدينة والتخصص والسعر.`,
      canonical: `${getBaseUrl()}/categories/${data.category}/centers`,
      keywords: [`مراكز ${data.labelAr}`, `معاهد ${data.labelAr}`, data.labelEn, 'مراكز إنجليزي', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    return () => cleanupSEO();
  }, [data]);

  const allCenters = useMemo(() => (data?.centers || []).filter(c => !!c.slug), [data]);

  const cityOptions = useMemo(
    () => Array.from(new Set(allCenters.map(c => c.city).filter(Boolean))) as string[],
    [allCenters],
  );
  const specialtyOptions = useMemo(
    () => Array.from(new Set(allCenters.flatMap(c => c.specialties || []).filter(Boolean))) as string[],
    [allCenters],
  );

  const centers = useMemo(() => {
    let list = allCenters;
    if (city) list = list.filter(c => c.city === city);
    if (specialty) list = list.filter(c => (c.specialties || []).includes(specialty));
    list = list.filter(inPriceBand(priceMin, priceMax));
    return list.slice().sort(makeSortFn(sort));
  }, [allCenters, city, specialty, priceMin, priceMax, sort]);

  const hasFilters = !!(city || specialty || priceMin || priceMax || sort !== 'rating');
  const clearFilters = () => { setCity(''); setSpecialty(''); setPriceMin(''); setPriceMax(''); setSort('rating'); };

  const selectClass = filterControlClass(isSketch);
  const Icon = getCategoryIcon(data?.icon);
  const totalTrainers = data?.trainers.filter(t => !!t.slug).length || 0;
  const totalCenters = allCenters.length;

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-28 pb-8 sm:pt-32 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 dark:from-dark-800 dark:via-dark-900 dark:to-dark-800" />
        <div className="relative max-w-7xl mx-auto">
          {data && <CategoryBreadcrumb categorySlug={data.category} labelAr={data.labelAr} currentAr="المراكز" />}
          {data && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-md shrink-0">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black font-cairo text-sketch-ink dark:text-white leading-tight">
                    مراكز {data.labelAr}
                  </h1>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">برامج منظّمة ومجموعات وشهادات معتمدة</p>
                </div>
              </div>
              <CategoryPathTabs categorySlug={data.category} current="centers" trainerCount={totalTrainers} centerCount={totalCenters} />
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20 pt-6">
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
        ) : allCenters.length === 0 ? (
          <div className="text-center py-20 max-w-lg mx-auto">
            <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 dark:from-dark-800 dark:to-dark-700 flex items-center justify-center">
              <Building2 className="w-10 h-10 text-violet-500" />
            </div>
            <p className="text-xl text-sketch-ink dark:text-white font-bold mb-2">لا توجد مراكز في {data.labelAr} بعد</p>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-6">نعمل على إضافة مراكز ومعاهد متخصصة قريبًا. حتى ذلك الحين يمكنك التعلّم مع مدرّب خاص.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to={`/categories/${data.category}/trainers`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors">
                <Users className="w-4 h-4" /> تصفّح المدربين
              </Link>
              <Link to="/centers" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 text-sketch-ink dark:text-white text-sm font-medium hover:border-primary-400 transition-colors">
                كل المراكز
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <p className="text-sm text-sketch-pencil dark:text-gray-400">
                <span className="font-bold text-sketch-ink dark:text-white">{centers.length}</span> مركز متاح
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {cityOptions.length > 0 && (
                  <select value={city} onChange={e => setCity(e.target.value)} className={selectClass}>
                    <option value="">كل المدن</option>
                    {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}
                {specialtyOptions.length > 0 && (
                  <select value={specialty} onChange={e => setSpecialty(e.target.value)} className={selectClass}>
                    <option value="">كل التخصصات</option>
                    {specialtyOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                )}
                <PriceBandInput min={priceMin} max={priceMax} onMin={setPriceMin} onMax={setPriceMax} />
                <select value={sort} onChange={e => setSort(e.target.value)} className={selectClass}>
                  <option value="rating">الأعلى تقييماً</option>
                  <option value="price-asc">السعر: من الأقل</option>
                  <option value="price-desc">السعر: من الأعلى</option>
                </select>
                {hasFilters && <ClearFiltersButton onClick={clearFilters} />}
              </div>
            </div>

            {centers.length === 0 ? (
              <div className="text-center py-20">
                <Building2 className="w-14 h-14 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
                <p className="text-lg text-sketch-ink dark:text-white font-bold mb-1">لا توجد مراكز مطابقة للفلاتر</p>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-6">جرّب توسيع نطاق البحث.</p>
                <ClearFiltersButton onClick={clearFilters} />
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {centers.map((c, i) => <CenterCard key={c.id} center={c} index={i} />)}
              </motion.div>
            )}
          </>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CategoryCentersPage;
