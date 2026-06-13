import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Users, Building2, ChevronLeft, Sparkles } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getCategoryIcon } from '../utils/categoryIcons';

interface CategorySummary {
  key: string;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  icon: string;
  trainerCount: number;
  centerCount: number;
  total: number;
}

const CategoriesPage: React.FC = () => {
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSEO({
      title: 'تعلّم حسب التخصص | عربي مع إنجليزي',
      description: 'اختر مجال تعلّم الإنجليزية الذي يناسبك — محادثة، آيلتس، أعمال، تأسيس، أطفال وغيرها — ثم تصفّح المدربين والمراكز المتاحة لكل تخصص.',
      canonical: `${getBaseUrl()}/categories`,
      keywords: ['تعلم الإنجليزية', 'مدربين إنجليزي', 'مراكز إنجليزي', 'آيلتس', 'محادثة', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    fetch('/api/marketplace/categories')
      .then(r => (r.ok ? r.json() : []))
      .then(d => setCategories(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => cleanupSEO();
  }, []);

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-dark-800 dark:via-dark-900 dark:to-dark-800" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className={`inline-flex items-center gap-2 mb-6 px-4 py-2 text-sm ${isSketch ? 'sketch-badge' : 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full font-medium'}`}>
            <Compass className="w-4 h-4" /> ابدأ من هدفك
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="text-3xl sm:text-5xl font-black font-cairo text-sketch-ink dark:text-white mb-4 leading-tight">
            ماذا تريد أن تتعلّم؟
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
            اختر التخصص الذي يناسب هدفك، ثم قارن بين المدربين والمراكز المتاحة — بالأسعار والتقييمات والمواعيد — واحجز مع من يناسبك.
          </motion.p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 bg-gray-100 dark:bg-dark-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-24">
            <Compass className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-lg text-sketch-pencil dark:text-gray-400">لا توجد تخصصات متاحة حالياً.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, i) => {
              const Icon = getCategoryIcon(cat.icon);
              return (
                <motion.div
                  key={cat.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 3) * 0.06 }}
                >
                  <Link
                    to={`/categories/${cat.key}`}
                    className={`group relative block h-full p-6 bg-white dark:bg-dark-800 ${isSketch ? 'sketch-card' : 'rounded-2xl border-2 border-gray-200 dark:border-dark-600 shadow-md hover:shadow-xl'} transition-all duration-300 hover:-translate-y-1`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <ChevronLeft className="w-5 h-5 text-gray-300 dark:text-dark-500 group-hover:text-primary-500 group-hover:-translate-x-1 transition-all" />
                    </div>
                    <h3 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-1.5">{cat.labelAr}</h3>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400 line-clamp-2 mb-4 min-h-[2.5rem]">{cat.descriptionAr}</p>
                    <div className="flex items-center gap-3 text-xs text-sketch-ink dark:text-gray-300 pt-3 border-t border-gray-100 dark:border-dark-700">
                      {cat.trainerCount > 0 && (
                        <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-primary-400" />{cat.trainerCount} مدرب</span>
                      )}
                      {cat.centerCount > 0 && (
                        <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-primary-400" />{cat.centerCount} مركز</span>
                      )}
                      {cat.total === 0 && (
                        <span className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400"><Sparkles className="w-3.5 h-3.5" />قريباً</span>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      <PublicFooter />
    </div>
  );
};

export default CategoriesPage;
