import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import {
  GraduationCap, MessageCircle, FileText,
  BookOpen, Download, ExternalLink, Share2, Check, Loader2,
  Lightbulb, Award, ChevronLeft, Timer, TrendingUp,
  Compass, Send, BookMarked, PenLine, BarChart3, CheckCircle, Target
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import { categoryLabels, type SkillCategory } from '../data/quizQuestions';
import { isMarketplaceCategory } from '@shared/models/categories';

type Goal = 'career' | 'abroad' | 'conversation' | 'ielts' | 'kids';

interface RecommendedCourse {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  level: string;
  courseType: string;
  individualPrice: number;
  duoPrice: number;
  groupPrice: number;
  icon: string;
  iconColor: string;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
}

interface LearningPathStep {
  step: number;
  label: string;
  course: RecommendedCourse | null;
  status: string;
}

interface Recommendations {
  course: RecommendedCourse | null;
  secondaryCourse: RecommendedCourse | null;
  articles: { id: string; titleAr: string; titleEn: string; slug: string; excerptAr: string; level?: string; matchReason?: string }[];
  ebooks: { id: string; titleAr: string; titleEn: string; slug: string; icon: string; isFree: boolean }[];
  personalTip: string;
  estimatedDuration: string;
  adjustedLevel: string;
  suggestedPlan: string;
  learningPath?: LearningPathStep[];
  confidenceScore?: number;
  confidenceLabel?: string;
  weakAreas?: string[];
  strongAreas?: string[];
}

interface DiscoveryResultData {
  id: string;
  name: string;
  userType: string;
  goal: string;
  level: string;
  learningStyle: string;
  studyTime: string;
  recommendations: Recommendations | null;
  quizDetails: { category: string; difficulty: string; isCorrect: boolean }[] | null;
  quizScore: number;
  createdAt: string;
}

const goalLabels: Record<string, string> = {
  career: 'تطوير مهني', abroad: 'دراسة بالخارج', conversation: 'محادثة يومية',
  ielts: 'اختبارات IELTS', kids: 'تعليم أطفال',
};

const levelLabels: Record<string, string> = {
  beginner: 'مبتدئ', elementary: 'أساسي', intermediate: 'متوسط', advanced: 'متقدم',
};

const goalMotivation: Record<string, string> = {
  career: 'الإنجليزية هي مفتاح التقدم الوظيفي — أنت على الطريق الصحيح!',
  abroad: 'حلم الدراسة بالخارج أقرب مما تتخيل — نحن هنا لمساعدتك!',
  conversation: 'التحدث بثقة يبدأ بخطوة واحدة — وأنت بدأتها الآن!',
  ielts: 'النتيجة العالية تحتاج تحضير ذكي — معنا ستحققها!',
  kids: 'تعليم أطفالك مبكراً هو أفضل استثمار في مستقبلهم!',
};

const categoryIcons: Record<string, React.ElementType> = {
  grammar: PenLine, vocabulary: BookOpen, reading: FileText, expressions: MessageCircle,
};

// Map a discovery goal (and, when available, the recommended course's type) to a
// marketplace category so the student can jump straight into browsing the
// trainers and centers that teach what they need.
const goalCategoryMap: Record<string, string> = {
  career: 'business', abroad: 'ielts', conversation: 'conversation', ielts: 'ielts', kids: 'kids',
};
function goalToCategory(goal: string, courseType?: string | null): string {
  if (courseType && isMarketplaceCategory(courseType)) return courseType;
  return goalCategoryMap[goal] || 'conversation';
}

const weakAreaTips: Record<string, string> = {
  grammar: 'ركز على قواعد الأزمنة والتراكيب — حاول حل تمارين يومية بسيطة',
  vocabulary: 'وسّع مفرداتك بحفظ 5 كلمات جديدة يومياً مع أمثلة عملية',
  reading: 'اقرأ نصوصاً قصيرة بالإنجليزية يومياً — ابدأ بمقالات بسيطة ثم تدرج',
  expressions: 'تعلّم التعابير الاصطلاحية من خلال مشاهدة مقاطع قصيرة بالإنجليزية',
};

interface QuizAnalysis {
  overallScore: number;
  totalQuestions: number;
  determinedLevel: string;
  confidence: number;
  categoryScores: Record<string, { correct: number; total: number }>;
  strongAreas: string[];
  weakAreas: string[];
}

function analyzeQuizDetails(details: { category: string; difficulty: string; isCorrect: boolean }[]): QuizAnalysis {
  const categoryScores: Record<string, { correct: number; total: number }> = {};
  let correct = 0;

  for (const d of details) {
    if (!categoryScores[d.category]) categoryScores[d.category] = { correct: 0, total: 0 };
    categoryScores[d.category].total += 1;
    if (d.isCorrect) { categoryScores[d.category].correct += 1; correct += 1; }
  }

  const total = details.length;
  const ratio = correct / total;
  let determinedLevel = 'beginner';
  if (ratio >= 0.85) determinedLevel = 'advanced';
  else if (ratio >= 0.625) determinedLevel = 'intermediate';
  else if (ratio >= 0.375) determinedLevel = 'elementary';

  const strongAreas: string[] = [];
  const weakAreas: string[] = [];
  for (const [cat, score] of Object.entries(categoryScores)) {
    const catRatio = score.correct / score.total;
    if (catRatio >= 0.75) strongAreas.push(cat);
    else if (catRatio < 0.5) weakAreas.push(cat);
  }

  let confidence = Math.round((total / total) * 100);
  if (total >= 8) confidence = Math.min(confidence, 95);
  if (correct === 0 || correct === total) confidence = Math.max(confidence - 10, 60);

  return { overallScore: correct, totalQuestions: total, determinedLevel, confidence, categoryScores, strongAreas, weakAreas };
}

const DiscoveryResults: React.FC = () => {
  const { theme } = useTheme();
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<DiscoveryResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'نتيجة مسارك الشخصي | عربي مع إنجليزي',
      description: 'نتيجة اختبار تحديد المستوى والتوصيات الشخصية لتعلم الإنجليزية',
      canonical: `${baseUrl}/discover/results/${id}`,
      keywords: ['نتيجة اختبار', 'مسار تعلم', 'تحديد مستوى'],
    });
    return () => cleanupSEO();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const fetchResult = async () => {
      try {
        const response = await fetch(`/api/discovery/${id}`);
        const json = await response.json();
        if (response.ok && json.success) {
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

  const resultUrl = data ? `${window.location.origin}/discover/results/${id}` : '';
  const shareText = data ? `🎯 اكتشفت مساري لتعلم الإنجليزية!\n📊 مستواي: ${levelLabels[data.level] || data.level}\n🎯 هدفي: ${goalLabels[data.goal] || data.goal}\n✅ نتيجتي: ${data.quizScore}/8\n\nاكتشف مسارك أنت أيضاً 👇\n${resultUrl}` : '';

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'نتيجة اختبار تحديد المستوى | عربي مع إنجليزي', text: shareText, url: resultUrl }); } catch {}
    } else {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleShareTwitter = () => {
    const tweetText = data ? `🎯 اكتشفت مساري لتعلم الإنجليزية على @arabwithenglish!\n📊 مستواي: ${levelLabels[data.level] || ''}\n✅ نتيجتي: ${data.quizScore}/8\n\nاكتشف مسارك 👇` : '';
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(resultUrl)}`, '_blank');
  };

  const handleShareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(resultUrl)}`, '_blank');
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(resultUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const recommendations = data?.recommendations;
  const quizAnalysis = data?.quizDetails ? analyzeQuizDetails(data.quizDetails) : null;

  const getPrice = () => {
    if (!recommendations?.course || !data) return null;
    const c = recommendations.course;
    if (data.learningStyle === 'group') return c.groupPrice;
    if (data.learningStyle === 'duo') return c.duoPrice;
    return c.individualPrice;
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar pageContext="discovery" />
        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
                <p className="text-sketch-pencil dark:text-gray-400 font-bold">جاري تحميل نتيجتك...</p>
              </div>
            )}

            {error && !loading && (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">النتيجة غير متاحة</h2>
                <p className="text-sketch-pencil dark:text-gray-400 mb-6">{error}</p>
                <Link to="/discover" className="sketch-button px-6 py-2.5 text-sm">
                  <Compass className="w-4 h-4 ml-1" />
                  اكتشف مسارك الآن
                </Link>
              </div>
            )}

            {data && !recommendations && !loading && !error && (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">نتيجة قديمة</h2>
                <p className="text-sketch-pencil dark:text-gray-400 mb-6">هذه النتيجة لا تحتوي على توصيات مفصلة. يمكنك إعادة الاختبار للحصول على توصيات جديدة.</p>
                <Link to="/discover" className="sketch-button px-6 py-2.5 text-sm">
                  <Compass className="w-4 h-4 ml-1" />
                  اكتشف مسارك من جديد
                </Link>
              </div>
            )}

            {data && recommendations && !loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-notebook p-6 md:p-8 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
                    <Award className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                    بطاقة <span className="sketch-highlight">مسارك الشخصي</span>
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-400">
                    أهلاً <span className="font-bold text-primary-600 dark:text-primary-400">{data.name}</span>!
                  </p>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-2 max-w-md mx-auto">
                    {goalMotivation[data.goal] || ''}
                  </p>
                </motion.div>

                {quizAnalysis && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="sketch-card p-6"
                  >
                    <div className="flex items-center gap-2 mb-5">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">تحليل المستوى</h3>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 sketch-border border-primary-200 dark:border-primary-700 mb-5">
                      <div>
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">مستواك المُحدد</p>
                        <p className="text-xl font-bold text-primary-600 dark:text-primary-400">{levelLabels[quizAnalysis.determinedLevel] || quizAnalysis.determinedLevel}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">النتيجة</p>
                        <p className="text-xl font-bold text-sketch-ink dark:text-white">{quizAnalysis.overallScore}/{quizAnalysis.totalQuestions}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">الثقة</p>
                        <p className="text-xl font-bold text-sketch-ink dark:text-white">{quizAnalysis.confidence}%</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-5">
                      {(['grammar', 'vocabulary', 'reading', 'expressions'] as SkillCategory[]).map(cat => {
                        const score = quizAnalysis.categoryScores[cat];
                        if (!score) return null;
                        const CIcon = categoryIcons[cat] || FileText;
                        const pct = score.total > 0 ? (score.correct / score.total) * 100 : 0;
                        return (
                          <div key={cat}>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <CIcon className="w-4 h-4 text-primary-500" />
                                <span className="text-sm font-bold text-sketch-ink dark:text-white">{categoryLabels[cat]}</span>
                              </div>
                              <span className="text-sm text-sketch-pencil dark:text-gray-400">{score.correct}/{score.total}</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="h-full rounded-full bg-primary-500"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {quizAnalysis.strongAreas.length > 0 && (
                        <div className="p-3 rounded-xl bg-primary-50/50 dark:bg-primary-900/10 sketch-border border-primary-100 dark:border-primary-800">
                          <div className="flex items-center gap-1.5 mb-2">
                            <CheckCircle className="w-4 h-4 text-primary-500" />
                            <span className="text-xs font-bold text-sketch-ink dark:text-white">نقاط القوة</span>
                          </div>
                          <ul className="space-y-1">
                            {quizAnalysis.strongAreas.map(cat => (
                              <li key={cat} className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-primary-500 shrink-0" />
                                {categoryLabels[cat as SkillCategory] || cat}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {quizAnalysis.weakAreas.length > 0 && (
                        <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 sketch-border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center gap-1.5 mb-2">
                            <TrendingUp className="w-4 h-4 text-primary-500" />
                            <span className="text-xs font-bold text-sketch-ink dark:text-white">فرص التحسين</span>
                          </div>
                          <ul className="space-y-1.5">
                            {quizAnalysis.weakAreas.map(cat => (
                              <li key={cat} className="text-xs text-sketch-pencil dark:text-gray-400">
                                <span className="font-bold text-sketch-ink dark:text-white block">{categoryLabels[cat as SkillCategory] || cat}</span>
                                <span className="text-[10px]">{weakAreaTips[cat] || ''}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {recommendations.personalTip && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                    className="card-polaroid p-5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                        <Lightbulb className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-sketch-ink dark:text-white mb-1">نصيحة شخصية لك</h3>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{recommendations.personalTip}</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {recommendations.confidenceScore !== undefined && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.17 }}
                    className="sketch-card p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                        <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-bold text-sketch-ink dark:text-white">دقة التوصيات</span>
                          <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{recommendations.confidenceLabel}</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-700">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${recommendations.confidenceScore}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className={`h-full rounded-full ${recommendations.confidenceScore >= 80 ? 'bg-green-500' : recommendations.confidenceScore >= 60 ? 'bg-primary-500' : 'bg-amber-500'}`}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {recommendations.learningPath && recommendations.learningPath.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.19 }}
                    className="sketch-card p-6">
                    <div className="flex items-center gap-2 mb-5">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <Compass className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">مسار التعلم المقترح</h3>
                    </div>

                    <div className="relative">
                      <div className="absolute right-[19px] top-8 bottom-8 w-0.5 bg-gray-200 dark:bg-gray-700" />
                      <div className="space-y-4">
                        {recommendations.learningPath.map((pathStep, idx) => (
                          <motion.div
                            key={pathStep.step}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + idx * 0.15 }}
                            className="flex items-start gap-4 relative"
                          >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 relative z-10 font-bold text-sm ${
                              pathStep.status === 'current'
                                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                : pathStep.status === 'ready'
                                ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500'
                            }`}>
                              {pathStep.step}
                            </div>
                            <div className={`flex-1 p-4 rounded-xl transition-all ${
                              pathStep.status === 'current'
                                ? 'bg-primary-50 dark:bg-primary-900/20 sketch-border border-primary-200 dark:border-primary-700'
                                : 'bg-gray-50 dark:bg-gray-800/50 sketch-border'
                            }`}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  pathStep.status === 'current'
                                    ? 'bg-primary-500 text-white'
                                    : pathStep.status === 'ready'
                                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                                }`}>
                                  {pathStep.label}
                                </span>
                                {pathStep.status === 'current' && (
                                  <span className="text-[10px] text-primary-500 font-bold">← ابدأ هنا</span>
                                )}
                              </div>
                              {pathStep.course && (
                                <Link to={`/courses/${pathStep.course.slug}`}
                                  className="block group">
                                  <p className="font-bold text-sm text-sketch-ink dark:text-white group-hover:text-primary-600 transition-colors">
                                    {pathStep.course.nameAr}
                                  </p>
                                  <p className="text-[10px] text-sketch-pencil dark:text-gray-500 mt-0.5" dir="ltr">
                                    {pathStep.course.nameEn}
                                  </p>
                                </Link>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {recommendations.course && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="sketch-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">الكورس المناسب لك</h3>
                    </div>

                    <div className="p-5 rounded-xl bg-primary-50/50 dark:bg-primary-900/10 sketch-border border-primary-200 dark:border-primary-700">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <h4 className="font-bold text-xl text-sketch-ink dark:text-white">{recommendations.course.nameAr}</h4>
                          <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-0.5" dir="ltr">{recommendations.course.nameEn}</p>
                        </div>
                        {getPrice() !== null && getPrice()! > 0 && (
                          <div className="sketch-badge shrink-0">${getPrice()}</div>
                        )}
                      </div>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4 line-clamp-2">{recommendations.course.descriptionAr}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="sketch-badge text-[10px]">{levelLabels[recommendations.adjustedLevel] || levelLabels[data.level] || data.level}</span>
                        <span className="sketch-badge text-[10px] inline-flex items-center gap-1">
                          <Timer className="w-3 h-3" />
                          المدة المتوقعة: {recommendations.estimatedDuration}
                        </span>
                      </div>
                      <Link to={`/courses/${recommendations.course.slug}`}
                        className="sketch-button w-full justify-center !text-sm py-2.5">
                        <ExternalLink className="w-4 h-4 ml-1" />
                        تفاصيل الكورس
                      </Link>
                    </div>
                  </motion.div>
                )}

                {recommendations.secondaryCourse && recommendations.secondaryCourse.slug !== recommendations.course?.slug && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    className="sketch-card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Lightbulb className="w-4 h-4 text-primary-500" />
                      <p className="text-xs font-bold text-sketch-pencil dark:text-gray-400">قد يعجبك أيضاً</p>
                    </div>
                    <Link to={`/courses/${recommendations.secondaryCourse.slug}`}
                      className="flex items-center gap-3 p-3 rounded-xl option-sketch hover:!border-primary-300 group">
                      <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                        <BookOpen className="w-5 h-5 text-primary-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-sketch-ink dark:text-white">{recommendations.secondaryCourse.nameAr}</p>
                        <p className="text-[10px] text-sketch-pencil dark:text-gray-500" dir="ltr">{recommendations.secondaryCourse.nameEn}</p>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-gray-400 group-hover:text-primary-500 shrink-0" />
                    </Link>
                  </motion.div>
                )}

                {recommendations.articles.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="sketch-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <BookMarked className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">مقالات مفيدة لك</h3>
                    </div>
                    <div className="space-y-2">
                      {recommendations.articles.map((article) => (
                        <Link key={article.id} to={`/guide/${article.slug}`}
                          className="flex items-center gap-3 p-3 rounded-xl option-sketch hover:!border-primary-300 group">
                          <div className="w-9 h-9 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-primary-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <p className="font-bold text-sm text-sketch-ink dark:text-white truncate">{article.titleAr}</p>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {article.matchReason && (
                                <span className="sketch-badge text-[9px] !py-0 !px-1.5">{article.matchReason}</span>
                              )}
                              {article.level && article.level !== 'all' && (
                                <span className="text-[9px] text-sketch-pencil dark:text-gray-500">{levelLabels[article.level] || article.level}</span>
                              )}
                            </div>
                            {article.excerptAr && <p className="text-[10px] text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-0.5">{article.excerptAr}</p>}
                          </div>
                          <ChevronLeft className="w-4 h-4 text-gray-400 group-hover:text-primary-500 shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                {recommendations.ebooks.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                    className="sketch-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <Download className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">كتب مجانية لك</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {recommendations.ebooks.map((ebook) => (
                        <Link key={ebook.id} to={`/ebooks/${ebook.slug}`}
                          className="card-polaroid flex flex-col items-center gap-2 p-4 text-center group">
                          <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-primary-500" />
                          </div>
                          <p className="font-bold text-[11px] text-sketch-ink dark:text-white leading-tight">{ebook.titleAr}</p>
                          {ebook.isFree && <span className="sketch-badge text-[9px]">مجاني</span>}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                  className="sketch-card p-6">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Send className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <h3 className="font-bold text-lg text-sketch-ink dark:text-white">ابدأ رحلتك الآن!</h3>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link to={`/register?level=${recommendations.adjustedLevel || data.level}&course=${recommendations.course?.courseType || ''}`}
                      className="sketch-button flex-1 justify-center py-3">
                      <Send className="w-5 h-5 ml-1" />
                      سجّل الآن
                    </Link>
                    <a href="https://wa.me/962776064052" target="_blank" rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <MessageCircle className="w-5 h-5 text-primary-500" />
                      تواصل واتساب
                    </a>
                  </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
                  className="sketch-card p-6 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Compass className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <h3 className="font-bold text-lg text-sketch-ink dark:text-white">قارن المدربين والمراكز لهدفك</h3>
                  </div>
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                    شاهد من يدرّس {goalLabels[data.goal] || 'هدفك'} — بالأسعار والتقييمات والمواعيد المتاحة، واختر ما يناسبك.
                  </p>
                  <Link to={`/categories/${goalToCategory(data.goal, recommendations.course?.courseType)}`}
                    className="sketch-button w-full justify-center py-3">
                    <Compass className="w-5 h-5 ml-1" />
                    تصفّح المدربين والمراكز
                  </Link>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                  className="sketch-card p-6 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Share2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <h3 className="font-bold text-lg text-sketch-ink dark:text-white">شارك نتيجتك مع أصدقائك!</h3>
                  </div>
                  <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-5">تحدّى أصدقائك واكتشفوا مستواهم معاً 🎯</p>
                  
                  <div className="bg-white dark:bg-dark-700 rounded-xl p-4 mb-5 border border-gray-100 dark:border-dark-600">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-primary-500">عربي مع إنجليزي</span>
                      <span className="text-xs text-gray-400">{levelLabels[quizAnalysis?.determinedLevel || data.level] || ''}</span>
                    </div>
                    <div className="text-center mb-3">
                      <div className="text-4xl font-black text-primary-500 mb-1">{data.quizScore}<span className="text-lg text-gray-400">/8</span></div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{goalLabels[data.goal]}</p>
                    </div>
                    <div className="flex justify-center gap-2">
                      {quizAnalysis && Object.entries(quizAnalysis.categoryScores).map(([cat, score]) => (
                        <div key={cat} className="text-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${score.correct === score.total ? 'bg-green-100 text-green-600' : score.correct === 0 ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                            {score.correct}/{score.total}
                          </div>
                          <span className="text-[10px] text-gray-400 mt-1 block">{categoryLabels[cat as SkillCategory] || cat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button onClick={handleShareWhatsApp}
                      className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl bg-green-500 hover:bg-green-600 text-white transition-colors">
                      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      <span className="text-xs font-bold">واتساب</span>
                    </button>
                    <button onClick={handleShareTwitter}
                      className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl bg-black hover:bg-gray-800 text-white transition-colors">
                      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                      <span className="text-xs font-bold">X</span>
                    </button>
                    <button onClick={handleShareFacebook}
                      className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors">
                      <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      <span className="text-xs font-bold">فيسبوك</span>
                    </button>
                    <button onClick={handleCopyLink}
                      className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl bg-gray-100 dark:bg-dark-600 hover:bg-gray-200 dark:hover:bg-dark-500 text-gray-700 dark:text-gray-200 transition-colors">
                      {copied ? (
                        <Check className="w-6 h-6 text-green-500" />
                      ) : (
                        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                      )}
                      <span className="text-xs font-bold">{copied ? 'تم!' : 'نسخ الرابط'}</span>
                    </button>
                  </div>
                </motion.div>

              </motion.div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default DiscoveryResults;
