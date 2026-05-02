import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  Trophy, Star, TrendingUp, BookOpen, Loader2, Share2, CheckCircle, XCircle,
  Plane, ArrowLeft, Sparkles, Target, ChevronLeft, MapPin, Award
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

interface AdventureResultData {
  id: string;
  name: string;
  score: number;
  totalQuestions: number;
  survivalScore: number;
  strengths: string[];
  weaknesses: string[];
  courseInfo: {
    id: string;
    slug: string;
    nameAr: string;
    courseType: string;
    individualPrice: number;
  } | null;
  adventure?: {
    id: string;
    slug: string;
    titleAr: string;
    heroTitleAr: string;
    seoTitle?: string | null;
    seoDescription?: string | null;
    seoKeywords?: string[] | null;
  } | null;
  completedAt: string;
}

const getSurvivalLevel = (score: number) => {
  if (score >= 85) return { label: 'ناجٍ محترف!', emoji: '🏆', color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800', desc: 'لغتك الإنجليزية ممتازة! يمكنك التعامل مع أي موقف بثقة.' };
  if (score >= 70) return { label: 'ناجٍ جيد', emoji: '⭐', color: 'text-primary-600 dark:text-primary-400', bg: 'bg-primary-50 dark:bg-primary-900/20', border: 'border-primary-200 dark:border-primary-800', desc: 'مستوى جيد! لكن هناك مجال للتحسين في بعض المواقف.' };
  if (score >= 50) return { label: 'ناجٍ بالكاد', emoji: '😅', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', desc: 'تحتاج إلى تطوير بعض المهارات للتعامل بارتياح أكبر.' };
  return { label: 'لم تنجُ!', emoji: '😬', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', desc: 'لا تقلق! الجميع يبدأ من مكان ما. الأهم أن تبدأ الآن.' };
};

const AdventureResults: React.FC = () => {
  const { theme } = useTheme();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const leadState = (location.state as { leadName?: string; leadEmail?: string; leadPhone?: string } | null) || {};
  const [data, setData] = useState<AdventureResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    const advTitle = data?.adventure?.heroTitleAr || data?.adventure?.titleAr;
    const seoTitle = data?.adventure?.seoTitle
      ? `نتيجة ${advTitle || 'المغامرة'} | عربي مع إنجليزي`
      : 'نتيجة مغامرة تعلم الإنجليزي | عربي مع إنجليزي';
    const seoDesc = data?.adventure?.seoDescription
      ? `اكتشف نتيجتك في ${advTitle || 'المغامرة'} — تحليل نقاط القوة والضعف والدورة المناسبة لك`
      : 'اكتشف نتيجتك في مغامرة تعلم الإنجليزي — تحليل نقاط القوة والضعف والدورة المناسبة لك';
    const keywords = data?.adventure?.seoKeywords && data.adventure.seoKeywords.length > 0
      ? data.adventure.seoKeywords
      : ['نتيجة مغامرة', 'تحديد مستوى إنجليزي', 'دورة إنجليزي'];
    setPageSEO({
      title: seoTitle,
      description: seoDesc,
      canonical: `${baseUrl}/adventure/results/${id}`,
      keywords,
    });
    return () => cleanupSEO();
  }, [id, data]);

  useEffect(() => {
    if (!id) return;
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/adventure/results/${id}`);
        const json = await res.json();
        if (res.ok && json.success) {
          setData(json.result);
        } else {
          setError(json.message || 'النتيجة غير موجودة');
        }
      } catch {
        setError('حدث خطأ في الاتصال');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  const resultUrl = `${window.location.origin}/adventure/results/${id}`;
  const advLink = data?.adventure?.slug ? `${window.location.origin}/adventure/${data.adventure.slug}` : `${window.location.origin}/adventure`;
  const advTitleForShare = data?.adventure?.heroTitleAr || data?.adventure?.titleAr || 'مغامرة تعلم الإنجليزي';
  const shareText = data ? `✈️ خضت ${advTitleForShare}!\n🏆 درجة النجاة: ${data.survivalScore}%\n✅ ${data.score}/${data.totalQuestions} إجابة صحيحة\n\nجرّب المغامرة أنت أيضاً 👇\n${advLink}` : '';

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: `نتيجة ${advTitleForShare}`, text: shareText, url: resultUrl }); } catch {}
    } else {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const survivalLevel = data ? getSurvivalLevel(data.survivalScore) : null;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar pageContext="default" />
        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
                <p className="text-sketch-pencil dark:text-gray-400 font-bold">جارٍ تحميل نتيجتك...</p>
              </div>
            )}

            {error && !loading && (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">النتيجة غير متاحة</h2>
                <p className="text-sketch-pencil dark:text-gray-400 mb-6">{error}</p>
                <Link to="/adventure" className="sketch-button px-6 py-2.5 text-sm">
                  <Plane className="w-4 h-4 ml-1" />
                  جرب المغامرة
                </Link>
              </div>
            )}

            {data && survivalLevel && !loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card-notebook p-6 md:p-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.2 }}
                    className="text-5xl mb-4"
                  >
                    {survivalLevel.emoji}
                  </motion.div>
                  <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                    {data.name}، أنت <span className={`sketch-highlight ${survivalLevel.color}`}>{survivalLevel.label}</span>
                  </h2>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 max-w-md mx-auto">
                    {survivalLevel.desc}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="sketch-card p-6"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <h3 className="font-bold text-lg text-sketch-ink dark:text-white">درجة النجاة</h3>
                  </div>

                  <div className="flex items-center justify-center gap-8 mb-6">
                    <div className="text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.3 }}
                        className={`w-24 h-24 rounded-full flex items-center justify-center ${survivalLevel.bg} ${survivalLevel.border} border-2`}
                      >
                        <span className={`text-3xl font-bold ${survivalLevel.color}`}>{data.survivalScore}%</span>
                      </motion.div>
                      <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-2">درجة النجاة</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-sketch-ink dark:text-white">{data.score}/{data.totalQuestions}</p>
                      <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">إجابة صحيحة</p>
                    </div>
                  </div>

                  <div className="w-full h-3 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${data.survivalScore}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className={`h-full rounded-full ${
                        data.survivalScore >= 85 ? 'bg-green-500' :
                        data.survivalScore >= 70 ? 'bg-primary-500' :
                        data.survivalScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                </motion.div>

                {(data.strengths.length > 0 || data.weaknesses.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    {data.strengths.length > 0 && (
                      <div className="sketch-card p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <h4 className="font-bold text-sketch-ink dark:text-white">نقاط القوة</h4>
                        </div>
                        <ul className="space-y-2">
                          {data.strengths.map((s, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                              <Star className="w-3.5 h-3.5 text-green-500 shrink-0" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {data.weaknesses.length > 0 && (
                      <div className="sketch-card p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <TrendingUp className="w-5 h-5 text-amber-500" />
                          <h4 className="font-bold text-sketch-ink dark:text-white">فرص التحسين</h4>
                        </div>
                        <ul className="space-y-2">
                          {data.weaknesses.map((w, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                              <Target className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                )}

                {data.courseInfo && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="sketch-card p-6 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <Award className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">الدورة المناسبة لك</h3>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-dark-800 sketch-border mb-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                        <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sketch-ink dark:text-white">{data.courseInfo.nameAr}</h4>
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">مصمم خصيصاً لتطوير نقاط ضعفك وتعزيز نقاط قوتك</p>
                      </div>
                    </div>

                    <Link
                      to={`/register?course=${data.courseInfo.slug}&name=${encodeURIComponent(data.name)}${leadState.leadEmail ? `&email=${encodeURIComponent(leadState.leadEmail)}` : ''}${leadState.leadPhone ? `&phone=${encodeURIComponent(leadState.leadPhone)}` : ''}`}
                      className="w-full sketch-button py-3 text-sm justify-center inline-flex"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>سجّل الآن</span>
                      <ChevronLeft className="w-4 h-4" />
                    </Link>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="sketch-card p-5"
                >
                  <h4 className="font-bold text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-primary-500" />
                    شارك نتيجتك
                  </h4>
                  <div className="flex gap-3">
                    <button
                      onClick={handleShareWhatsApp}
                      className="flex-1 py-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm font-bold hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                    >
                      واتساب
                    </button>
                    <button
                      onClick={handleShare}
                      className="flex-1 py-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-sm font-bold hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                    >
                      {copied ? 'تم النسخ!' : 'نسخ الرابط'}
                    </button>
                  </div>
                </motion.div>

                <div className="text-center">
                  <Link to="/adventure" className="text-sm text-primary-500 hover:text-primary-600 font-bold inline-flex items-center gap-1">
                    <ArrowLeft className="w-4 h-4" />
                    جرّب المغامرة مرة أخرى
                  </Link>
                </div>
              </motion.div>
            )}
          </div>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default AdventureResults;
