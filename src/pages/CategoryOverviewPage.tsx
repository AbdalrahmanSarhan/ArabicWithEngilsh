import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Building2, ChevronRight, ArrowLeft, Compass,
  GraduationCap, Star, CheckCircle2,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getCategoryIcon } from '../utils/categoryIcons';
import TrainerCard from '../components/marketplace/TrainerCard';
import CenterCard from '../components/marketplace/CenterCard';
import { useCategoryData, makeSortFn, TrainerResult, CenterResult } from '../components/marketplace/categoryData';

const PathCard: React.FC<{
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  count: number;
  countLabel: string;
  bullets: string[];
  preview: React.ReactNode;
  accent: string;
  isSketch: boolean;
  delay: number;
}> = ({ to, icon, title, desc, count, countLabel, bullets, preview, accent, isSketch, delay }) => {
  const disabled = count === 0;
  const inner = (
    <div className={`group relative h-full p-6 sm:p-7 bg-white dark:bg-dark-800 overflow-hidden ${isSketch ? 'sketch-card' : 'rounded-3xl border-2 border-gray-200 dark:border-dark-600 shadow-md'} ${disabled ? 'opacity-90' : 'hover:shadow-xl hover:-translate-y-1'} transition-all duration-300`}>
      <div className={`absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br ${accent} opacity-10 blur-2xl`} />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center text-white shadow-md`}>
            {icon}
          </div>
          {disabled ? (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400">قريبًا</span>
          ) : (
            <span className="text-sm font-extrabold px-3 py-1.5 rounded-full bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-300">
              {count} {countLabel}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-black font-cairo text-sketch-ink dark:text-white mb-1.5">{title}</h2>
        <p className="text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed mb-4">{desc}</p>

        <ul className="space-y-1.5 mb-5">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-center gap-2 text-[13px] text-sketch-ink dark:text-gray-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />{b}
            </li>
          ))}
        </ul>

        {!disabled && <div className="mb-5">{preview}</div>}

        <div className={`inline-flex items-center gap-2 text-sm font-bold ${disabled ? 'text-sketch-pencil dark:text-gray-500' : 'text-primary-600 dark:text-primary-400 group-hover:gap-3'} transition-all`}>
          {disabled ? 'لا يوجد محتوى بعد' : `تصفّح ${title}`}
          {!disabled && <ArrowLeft className="w-4 h-4" />}
        </div>
      </div>
    </div>
  );
  if (disabled) return <div>{inner}</div>;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Link to={to} className="block h-full">{inner}</Link>
    </motion.div>
  );
};

const AvatarStack: React.FC<{ trainers: TrainerResult[] }> = ({ trainers }) => (
  <div className="flex items-center">
    {trainers.slice(0, 4).map((t, i) => (
      <div
        key={t.id}
        className="w-9 h-9 rounded-full border-2 border-white dark:border-dark-800 overflow-hidden flex items-center justify-center bg-primary-100 dark:bg-dark-700 text-primary-600 dark:text-primary-300"
        style={{ marginInlineStart: i === 0 ? 0 : -10, zIndex: 10 - i, ...(t.brandColor ? { backgroundColor: `${t.brandColor}22` } : {}) }}
      >
        {t.avatarUrl ? <img src={t.avatarUrl} alt="" className="w-full h-full object-cover" /> : <GraduationCap className="w-4 h-4" />}
      </div>
    ))}
  </div>
);

const LogoStack: React.FC<{ centers: CenterResult[] }> = ({ centers }) => (
  <div className="flex items-center">
    {centers.slice(0, 4).map((c, i) => (
      <div
        key={c.id}
        className="w-9 h-9 rounded-xl border-2 border-white dark:border-dark-800 overflow-hidden flex items-center justify-center text-white"
        style={{ marginInlineStart: i === 0 ? 0 : -10, zIndex: 10 - i, background: c.brandColor || '#6366f1' }}
      >
        {c.logoUrl ? <img src={c.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-4 h-4" />}
      </div>
    ))}
  </div>
);

const CategoryOverviewPage: React.FC = () => {
  const { category = '' } = useParams();
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  const { data, loading, notFound } = useCategoryData(category);

  const sortByRating = makeSortFn('rating');
  const trainers = useMemo(
    () => (data?.trainers || []).filter(t => !!t.slug).slice().sort(sortByRating),
    [data],
  );
  const centers = useMemo(
    () => (data?.centers || []).filter(c => !!c.slug).slice().sort(sortByRating),
    [data],
  );

  useEffect(() => {
    if (!data) return;
    setPageSEO({
      title: `${data.labelAr} — مدربون ومراكز | عربي مع إنجليزي`,
      description: `اختر طريقك لتعلم ${data.labelAr}: مدرّبون خصوصيون لدروس فردية مرنة أو مراكز ومعاهد ببرامج منظّمة. قارن الأسعار والتقييمات والمواعيد.`,
      canonical: `${getBaseUrl()}/categories/${data.category}`,
      keywords: [data.labelAr, data.labelEn, 'مدربين إنجليزي', 'مراكز إنجليزي', 'عربي مع إنجليزي'],
      ogType: 'website',
    });
    return () => cleanupSEO();
  }, [data]);

  const Icon = getCategoryIcon(data?.icon);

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

      <section className="max-w-6xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => <div key={i} className="h-80 bg-gray-100 dark:bg-dark-800 rounded-3xl animate-pulse" />)}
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
            {/* Two learning paths */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              <PathCard
                to={`/categories/${data.category}/trainers`}
                icon={<Users className="w-7 h-7" />}
                title="المدربون"
                desc="دروس فردية 1:1 مع مدرّب خاص، بمواعيد مرنة وخطة مفصّلة على مستواك وهدفك."
                count={trainers.length}
                countLabel="مدرب"
                bullets={['تعلّم شخصي ومرونة كاملة في المواعيد', 'تركيز كامل على نقاط ضعفك', 'حجز جلسة تجريبية بسهولة']}
                preview={<AvatarStack trainers={trainers} />}
                accent="from-primary-500 to-blue-600"
                isSketch={isSketch}
                delay={0.05}
              />
              <PathCard
                to={`/categories/${data.category}/centers`}
                icon={<Building2 className="w-7 h-7" />}
                title="المراكز"
                desc="معاهد ومراكز ببرامج منظّمة ومجموعات دراسية وشهادات معتمدة وفريق تدريبي متكامل."
                count={centers.length}
                countLabel="مركز"
                bullets={['برامج ومناهج منظّمة', 'مجموعات دراسية وشهادات', 'خيارات حضوري وأونلاين']}
                preview={<LogoStack centers={centers} />}
                accent="from-violet-500 to-fuchsia-600"
                isSketch={isSketch}
                delay={0.12}
              />
            </div>

            {/* Top trainers preview */}
            {trainers.length > 0 && (
              <div className="mb-14">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 fill-current" />
                    <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">أبرز المدربين</h2>
                  </div>
                  <Link to={`/categories/${data.category}/trainers`} className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:gap-2 transition-all">
                    عرض الكل <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trainers.slice(0, 3).map((t, i) => <TrainerCard key={t.id} trainer={t} index={i} />)}
                </div>
              </div>
            )}

            {/* Top centers preview */}
            {centers.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-violet-500" />
                    <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">أبرز المراكز</h2>
                  </div>
                  <Link to={`/categories/${data.category}/centers`} className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:gap-2 transition-all">
                    عرض الكل <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {centers.slice(0, 3).map((c, i) => <CenterCard key={c.id} center={c} index={i} />)}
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

export default CategoryOverviewPage;
