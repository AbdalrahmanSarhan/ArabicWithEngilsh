import React, { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Building2, Compass } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getCategoryIcon } from '../utils/categoryIcons';
import TrainerCard from '../components/marketplace/TrainerCard';
import { filterControlClass, PriceBandInput, ClearFiltersButton } from '../components/marketplace/filterControls';
import { useCategoryData, inPriceBand, makeSortFn } from '../components/marketplace/categoryData';
import { CategoryBreadcrumb, CategoryPathTabs } from '../components/marketplace/CategoryNav';

const CategoryTrainersPage: React.FC = () => {
  const { category = '' } = useParams();
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  const { data, loading, notFound } = useCategoryData(category);

  const [sort, setSort] = useState('rating');
  const [delivery, setDelivery] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  useEffect(() => {
    if (!data) return;
    setPageSEO({
      title: `مدربو ${data.labelAr} | عربي مع إنجليزي`,
      description: `اختر مدرّبك الخاص لتعلم ${data.labelAr}. قارن المدربين حسب التقييم والسعر والمواعيد المتاحة واحجز جلستك.`,
      canonical: `${getBaseUrl()}/categories/${data.category}/trainers`,
      keywords: [`مدربين ${data.labelAr}`, data.labelEn, 'مدرب إنجليزي خصوصي', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    return () => cleanupSEO();
  }, [data]);

  const trainers = useMemo(() => {
    if (!data) return [];
    let list = data.trainers.filter(t => !!t.slug);
    if (delivery === 'online') list = list.filter(t => t.teachingMethod === 'online' || t.teachingMethod === 'both');
    if (delivery === 'offline') list = list.filter(t => t.teachingMethod === 'offline' || t.teachingMethod === 'both');
    list = list.filter(inPriceBand(priceMin, priceMax));
    return list.sort(makeSortFn(sort));
  }, [data, delivery, priceMin, priceMax, sort]);

  const hasFilters = !!(delivery || priceMin || priceMax || sort !== 'rating');
  const clearFilters = () => { setDelivery(''); setPriceMin(''); setPriceMax(''); setSort('rating'); };

  const selectClass = filterControlClass(isSketch);
  const Icon = getCategoryIcon(data?.icon);
  const totalTrainers = data?.trainers.filter(t => !!t.slug).length || 0;
  const totalCenters = data?.centers.filter(c => !!c.slug).length || 0;

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-28 pb-8 sm:pt-32 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-dark-800 dark:via-dark-900 dark:to-dark-800" />
        <div className="relative max-w-7xl mx-auto">
          {data && <CategoryBreadcrumb categorySlug={data.category} labelAr={data.labelAr} currentAr="المدربون" />}
          {data && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center shadow-md shrink-0">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black font-cairo text-sketch-ink dark:text-white leading-tight">
                    مدربو {data.labelAr}
                  </h1>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">دروس فردية مع مدرّب خاص بمواعيد مرنة</p>
                </div>
              </div>
              <CategoryPathTabs categorySlug={data.category} current="trainers" trainerCount={totalTrainers} centerCount={totalCenters} />
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20 pt-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse" />)}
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
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <p className="text-sm text-sketch-pencil dark:text-gray-400">
                <span className="font-bold text-sketch-ink dark:text-white">{trainers.length}</span> مدرب متاح
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <select value={delivery} onChange={e => setDelivery(e.target.value)} className={selectClass}>
                  <option value="">كل الطرق</option>
                  <option value="online">أونلاين</option>
                  <option value="offline">حضوري</option>
                </select>
                <PriceBandInput min={priceMin} max={priceMax} onMin={setPriceMin} onMax={setPriceMax} />
                <select value={sort} onChange={e => setSort(e.target.value)} className={selectClass}>
                  <option value="rating">الأعلى تقييماً</option>
                  <option value="price-asc">السعر: من الأقل</option>
                  <option value="price-desc">السعر: من الأعلى</option>
                </select>
                {hasFilters && <ClearFiltersButton onClick={clearFilters} />}
              </div>
            </div>

            {trainers.length === 0 ? (
              <div className="text-center py-20">
                <Users className="w-14 h-14 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
                <p className="text-lg text-sketch-ink dark:text-white font-bold mb-1">لا يوجد مدربون مطابقون</p>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-6">جرّب تعديل الفلاتر أو تصفّح المراكز المتخصصة.</p>
                <Link to={`/categories/${data.category}/centers`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors">
                  <Building2 className="w-4 h-4" /> تصفّح المراكز
                </Link>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trainers.map((t, i) => <TrainerCard key={t.id} trainer={t} index={i} />)}
              </motion.div>
            )}
          </>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CategoryTrainersPage;
