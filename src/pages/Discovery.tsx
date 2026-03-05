import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, GraduationCap, Briefcase, Baby, School, Plane,
  Target, Globe, MessageCircle, FileText, Users, User, UsersRound,
  Sun, Moon, Sunset, Clock, CheckCircle, Compass, Sparkles,
  BookOpen, Download, ExternalLink, Share2, Copy, Check, Loader2, Rocket
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';

type UserType = 'student' | 'employee' | 'parent' | 'school' | 'traveler';
type Goal = 'career' | 'abroad' | 'conversation' | 'ielts' | 'kids';
type Level = 'beginner' | 'elementary' | 'intermediate' | 'advanced';
type LearningStyle = 'individual' | 'duo' | 'group';
type StudyTime = 'morning' | 'afternoon' | 'evening' | 'night';

interface DiscoveryFormData {
  name: string;
  email: string;
  phone: string;
  userType: UserType | '';
  goal: Goal | '';
  level: Level | '';
  learningStyle: LearningStyle | '';
  studyTime: StudyTime | '';
}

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
}

interface RecommendedArticle {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  excerptAr: string;
}

interface RecommendedEbook {
  id: string;
  titleAr: string;
  titleEn: string;
  slug: string;
  icon: string;
  isFree: boolean;
}

interface Recommendations {
  course: RecommendedCourse | null;
  articles: RecommendedArticle[];
  ebooks: RecommendedEbook[];
}

const userTypes: { value: UserType; label: string; emoji: string; icon: React.ElementType; description: string }[] = [
  { value: 'student', label: 'طالب جامعي', emoji: '🎓', icon: GraduationCap, description: 'أدرس في الجامعة وأريد تطوير لغتي' },
  { value: 'employee', label: 'موظف', emoji: '💼', icon: Briefcase, description: 'أعمل وأحتاج الإنجليزية في عملي' },
  { value: 'parent', label: 'أم / أب', emoji: '👨‍👩‍👧', icon: Baby, description: 'أريد تعلم الإنجليزية لي أو لأطفالي' },
  { value: 'school', label: 'طالب مدرسة', emoji: '📚', icon: School, description: 'أدرس في المدرسة وأريد التفوق' },
  { value: 'traveler', label: 'مسافر', emoji: '✈️', icon: Plane, description: 'أحتاج الإنجليزية للسفر والتواصل' },
];

const goals: { value: Goal; label: string; emoji: string; icon: React.ElementType; description: string }[] = [
  { value: 'career', label: 'تطوير مهني', emoji: '💼', icon: Target, description: 'أريد تحسين فرصي الوظيفية والترقي في عملي' },
  { value: 'abroad', label: 'دراسة بالخارج', emoji: '🎓', icon: Globe, description: 'أخطط للدراسة في جامعة أجنبية' },
  { value: 'conversation', label: 'محادثة يومية', emoji: '💬', icon: MessageCircle, description: 'أريد التحدث بثقة في المواقف اليومية' },
  { value: 'ielts', label: 'اختبارات (IELTS)', emoji: '📝', icon: FileText, description: 'أحتاج التحضير لاختبار IELTS أو TOEFL' },
  { value: 'kids', label: 'تعليم أطفال', emoji: '👧', icon: Baby, description: 'أريد تعليم أطفالي الإنجليزية بطريقة ممتعة' },
];

const levels: { value: Level; label: string; emoji: string; description: string; color: string }[] = [
  { value: 'beginner', label: 'مبتدئ', emoji: '🌱', description: 'أعرف كلمات بسيطة فقط', color: 'from-green-400 to-emerald-500' },
  { value: 'elementary', label: 'أساسي', emoji: '🌿', description: 'أفهم جمل قصيرة وبسيطة', color: 'from-blue-400 to-cyan-500' },
  { value: 'intermediate', label: 'متوسط', emoji: '🌳', description: 'أستطيع المحادثة بشكل مقبول', color: 'from-purple-400 to-violet-500' },
  { value: 'advanced', label: 'متقدم', emoji: '🌟', description: 'أريد إتقان اللغة أكثر', color: 'from-amber-400 to-orange-500' },
];

const learningStyles: { value: LearningStyle; label: string; emoji: string; icon: React.ElementType; description: string }[] = [
  { value: 'individual', label: 'فردي', emoji: '🧑', icon: User, description: 'أفضل التعلم بمفردي مع المدرب' },
  { value: 'duo', label: 'مع صديق', emoji: '👫', icon: UsersRound, description: 'أحب التعلم مع شخص آخر' },
  { value: 'group', label: 'جماعي', emoji: '👥', icon: Users, description: 'أستمتع بالتعلم في مجموعة' },
];

const studyTimes: { value: StudyTime; label: string; emoji: string; icon: React.ElementType }[] = [
  { value: 'morning', label: 'صباحاً', emoji: '🌅', icon: Sun },
  { value: 'afternoon', label: 'ظهراً', emoji: '☀️', icon: Sunset },
  { value: 'evening', label: 'مساءً', emoji: '🌆', icon: Sunset },
  { value: 'night', label: 'ليلاً', emoji: '🌙', icon: Moon },
];

const goalMotivation: Record<string, string> = {
  career: 'الإنجليزية هي مفتاح التقدم الوظيفي — أنت على الطريق الصحيح!',
  abroad: 'حلم الدراسة بالخارج أقرب مما تتخيل — نحن هنا لمساعدتك!',
  conversation: 'التحدث بثقة يبدأ بخطوة واحدة — وأنت بدأتها الآن!',
  ielts: 'النتيجة العالية تحتاج تحضير ذكي — معنا ستحققها!',
  kids: 'تعليم أطفالك مبكراً هو أفضل استثمار في مستقبلهم!',
};

const totalInputSteps = 4;

const Discovery: React.FC = () => {
  const { theme } = useTheme();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendations | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState<DiscoveryFormData>({
    name: '',
    email: '',
    phone: '',
    userType: '',
    goal: '',
    level: '',
    learningStyle: '',
    studyTime: '',
  });

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'اكتشف مسارك | عربي مع إنجليزي',
      description: 'اكتشف المسار المناسب لك لتعلم اللغة الإنجليزية — كويز تفاعلي يساعدك في اختيار الكورس والخطة المثالية بناءً على مستواك وأهدافك',
      canonical: `${baseUrl}/discover`,
      keywords: ['اكتشف مسارك', 'تعلم إنجليزي', 'كويز تفاعلي', 'مسار تعلم', 'عربي مع إنجليزي'],
    });
    return () => cleanupSEO();
  }, []);

  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const response = await fetch('/api/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setRecommendations(data.recommendations);
        setShowResults(true);
      } else {
        setSubmitError(data.message || 'حدث خطأ، يرجى المحاولة مرة أخرى');
      }
    } catch {
      setSubmitError('حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShare = async () => {
    const goalLabel = goals.find(g => g.value === formData.goal)?.label || '';
    const levelLabel = levels.find(l => l.value === formData.level)?.label || '';
    const text = `اكتشفت مساري لتعلم الإنجليزية على منصة عربي مع إنجليزي!\nهدفي: ${goalLabel} | مستواي: ${levelLabel}\nاكتشف مسارك أنت أيضاً: ${window.location.origin}/discover`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'اكتشف مسارك | عربي مع إنجليزي', text });
      } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const canProceed = () => {
    if (step === 1) return formData.userType !== '';
    if (step === 2) return formData.goal !== '';
    if (step === 3) return formData.level !== '';
    if (step === 4) return formData.learningStyle !== '' && formData.studyTime !== '' && formData.name.trim() !== '' && formData.email.trim() !== '';
    return false;
  };

  const getPrice = () => {
    if (!recommendations?.course) return null;
    const c = recommendations.course;
    if (formData.learningStyle === 'group') return c.groupPrice;
    if (formData.learningStyle === 'duo') return c.duoPrice;
    return c.individualPrice;
  };

  const stepEmojis = ['👤', '🎯', '📊', '⚙️'];
  const stepLabels = ['من أنت؟', 'ما هدفك؟', 'ما مستواك؟', 'كيف تحب تتعلم؟'];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar />
        <main className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">
            {!showResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-100 to-blue-100 dark:from-primary-900/30 dark:to-blue-900/30 px-4 py-2 rounded-full sketch-border border-primary-400 mb-4">
                <Compass className="w-4 h-4 text-primary-600" />
                <span className="text-sm font-bold text-primary-700 dark:text-primary-400">اكتشف مسارك المثالي!</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold font-cairo text-sketch-ink dark:text-white mb-3">
                اكتشف مسارك 🧭
              </h1>
              <p className="text-sketch-pencil dark:text-gray-400">
                أجب على أسئلة بسيطة وسنرشدك للمسار الأنسب لك
              </p>
            </motion.div>
            )}

            {!showResults && (
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-8">
              {Array.from({ length: totalInputSteps }, (_, i) => i + 1).map((s) => (
                <React.Fragment key={s}>
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm sketch-border transition-all duration-300 ${
                      s < step
                        ? 'bg-green-500 text-white border-green-600'
                        : s === step
                          ? 'bg-primary-500 text-white border-primary-600 scale-110 shadow-lg'
                          : 'bg-white dark:bg-gray-800 text-gray-400 border-gray-300 dark:border-gray-600'
                    }`}>
                      {s < step ? <CheckCircle className="w-5 h-5" /> : stepEmojis[s - 1]}
                    </div>
                    <span className={`text-[10px] font-bold transition-colors hidden sm:block ${
                      s === step ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'
                    }`}>
                      {stepLabels[s - 1]}
                    </span>
                  </div>
                  {s < totalInputSteps && (
                    <div className={`w-8 sm:w-12 h-1 rounded-full transition-all duration-500 mb-4 sm:mb-5 ${
                      s < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
            )}

            {!showResults && (
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: step > 1 ? 30 : -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: step > 1 ? -30 : 30 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="card-taped p-6 md:p-8"
              >
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        من أنت؟ 👋
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        اختر الوصف الأقرب لك حتى نساعدك بشكل أفضل
                      </p>
                    </div>

                    <div className="grid gap-3">
                      {userTypes.map((type) => {
                        const Icon = type.icon;
                        const isSelected = formData.userType === type.value;
                        return (
                          <motion.button
                            key={type.value}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, userType: type.value }))}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl sketch-border transition-all duration-200 text-right ${
                              isSelected
                                ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 dark:border-primary-500 ring-2 ring-primary-300 dark:ring-primary-600'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                            }`}
                          >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-primary-100 dark:bg-primary-800/50'
                                : 'bg-gray-100 dark:bg-gray-700'
                            }`}>
                              {type.emoji}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-primary-500' : 'text-gray-400'}`} />
                                <span className={`font-bold ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-sketch-ink dark:text-white'}`}>
                                  {type.label}
                                </span>
                              </div>
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{type.description}</p>
                            </div>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center shrink-0"
                              >
                                <CheckCircle className="w-4 h-4 text-white" />
                              </motion.div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        ما هدفك؟ 🎯
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        ما الذي يدفعك لتعلم الإنجليزية؟
                      </p>
                    </div>

                    <div className="grid gap-3">
                      {goals.map((goal) => {
                        const Icon = goal.icon;
                        const isSelected = formData.goal === goal.value;
                        return (
                          <motion.button
                            key={goal.value}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, goal: goal.value }))}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl sketch-border transition-all duration-200 text-right ${
                              isSelected
                                ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 dark:border-primary-500 ring-2 ring-primary-300 dark:ring-primary-600'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                            }`}
                          >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-primary-100 dark:bg-primary-800/50'
                                : 'bg-gray-100 dark:bg-gray-700'
                            }`}>
                              {goal.emoji}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-primary-500' : 'text-gray-400'}`} />
                                <span className={`font-bold ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-sketch-ink dark:text-white'}`}>
                                  {goal.label}
                                </span>
                              </div>
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{goal.description}</p>
                            </div>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center shrink-0"
                              >
                                <CheckCircle className="w-4 h-4 text-white" />
                              </motion.div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        ما مستواك الحالي؟ 📊
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        اختر المستوى الأقرب لك — لا تقلق، سنساعدك بأي مستوى!
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {levels.map((level) => {
                        const isSelected = formData.level === level.value;
                        return (
                          <motion.button
                            key={level.value}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, level: level.value }))}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className={`relative overflow-hidden flex flex-col items-center gap-3 p-5 rounded-xl sketch-border transition-all duration-200 ${
                              isSelected
                                ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 dark:border-primary-500 ring-2 ring-primary-300 dark:ring-primary-600'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                            }`}
                          >
                            <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${level.color} flex items-center justify-center text-2xl shadow-md`}>
                              {level.emoji}
                            </div>
                            <div className="text-center">
                              <span className={`font-bold block mb-1 ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-sketch-ink dark:text-white'}`}>
                                {level.label}
                              </span>
                              <p className="text-xs text-sketch-pencil dark:text-gray-400">{level.description}</p>
                            </div>
                            {isSelected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="absolute top-2 left-2 w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center"
                              >
                                <CheckCircle className="w-4 h-4 text-white" />
                              </motion.div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div className="text-center mb-4">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        كيف تحب تتعلم؟ ⚙️
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        اختر أسلوب التعلم المفضل ووقت الدراسة المناسب
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                        <Sparkles className="w-4 h-4 inline-block ml-1 text-primary-500" />
                        أسلوب التعلم المفضل
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {learningStyles.map((style) => {
                          const Icon = style.icon;
                          const isSelected = formData.learningStyle === style.value;
                          return (
                            <motion.button
                              key={style.value}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, learningStyle: style.value }))}
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className={`flex flex-col items-center gap-2 p-4 rounded-xl sketch-border transition-all duration-200 ${
                                isSelected
                                  ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 ring-2 ring-primary-300 dark:ring-primary-600'
                                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                              }`}
                            >
                              <div className={`text-2xl`}>{style.emoji}</div>
                              <Icon className={`w-5 h-5 ${isSelected ? 'text-primary-500' : 'text-gray-400'}`} />
                              <span className={`text-xs font-bold ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-sketch-ink dark:text-white'}`}>
                                {style.label}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                        <Clock className="w-4 h-4 inline-block ml-1 text-primary-500" />
                        الوقت المفضل للدراسة
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {studyTimes.map((time) => {
                          const isSelected = formData.studyTime === time.value;
                          return (
                            <motion.button
                              key={time.value}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, studyTime: time.value }))}
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className={`flex flex-col items-center gap-2 p-3 rounded-xl sketch-border transition-all duration-200 ${
                                isSelected
                                  ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-400 ring-2 ring-primary-300 dark:ring-primary-600'
                                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                              }`}
                            >
                              <span className="text-xl">{time.emoji}</span>
                              <span className={`text-xs font-bold ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-sketch-ink dark:text-white'}`}>
                                {time.label}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                        معلوماتك للتواصل
                      </label>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1.5">الاسم الكامل *</label>
                          <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                            placeholder="أدخل اسمك الكامل"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1.5">البريد الإلكتروني *</label>
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                            placeholder="example@email.com"
                            dir="ltr"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1.5">رقم الهاتف (اختياري)</label>
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                            className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                            placeholder="+962 7XX XXX XXX"
                            dir="ltr"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            )}

            {!showResults && (
            <div className="flex items-center justify-between mt-6">
              {step > 1 ? (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-bold"
                >
                  <ArrowRight className="w-4 h-4" />
                  السابق
                </button>
              ) : <div />}

              {step < totalInputSteps ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold sketch-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-primary-500 text-white hover:bg-primary-600"
                >
                  التالي
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-col items-end gap-2">
                  {submitError && (
                    <p className="text-sm text-red-500 font-bold">{submitError}</p>
                  )}
                  <button
                    onClick={handleSubmit}
                    disabled={!canProceed() || isSubmitting}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold sketch-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-primary-500 to-blue-500 text-white hover:from-primary-600 hover:to-blue-600 shadow-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        جاري التحليل...
                      </>
                    ) : (
                      <>
                        اكتشف مسارك
                        <Rocket className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
            )}

            {showResults && recommendations && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6 mt-6"
              >
                <div className="card-taped p-6 md:p-8 text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mb-4 shadow-lg">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                    بطاقة مسارك الشخصي 🎯
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-400 mb-1">
                    أهلاً <span className="font-bold text-primary-600 dark:text-primary-400">{formData.name}</span>!
                  </p>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">
                    {goalMotivation[formData.goal] || ''}
                  </p>
                </div>

                {recommendations.course && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card-taped p-6"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-primary-600" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">الكورس المناسب لك</h3>
                    </div>

                    <div className="bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl p-5 sketch-border border-primary-200 dark:border-primary-700">
                      <h4 className="font-bold text-xl text-sketch-ink dark:text-white mb-2">
                        {recommendations.course.nameAr}
                      </h4>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4 line-clamp-2">
                        {recommendations.course.descriptionAr}
                      </p>
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs bg-primary-100 dark:bg-primary-800/50 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full font-bold">
                            {levels.find(l => l.value === formData.level)?.label || formData.level}
                          </span>
                          <span className="text-xs bg-blue-100 dark:bg-blue-800/50 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full font-bold">
                            {learningStyles.find(s => s.value === formData.learningStyle)?.label || ''}
                          </span>
                        </div>
                        {getPrice() !== null && getPrice()! > 0 && (
                          <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                            ${getPrice()}
                          </span>
                        )}
                      </div>
                      <Link
                        to={`/courses/${recommendations.course.slug}`}
                        className="mt-4 flex items-center justify-center gap-2 w-full py-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 font-bold hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        تفاصيل الكورس
                      </Link>
                    </div>
                  </motion.div>
                )}

                {recommendations.articles.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card-taped p-6"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-emerald-600" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">مقالات مفيدة من الدليل الشامل</h3>
                    </div>

                    <div className="space-y-3">
                      {recommendations.articles.map((article) => (
                        <Link
                          key={article.id}
                          to={`/guide/${article.slug}`}
                          className="flex items-center gap-3 p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-emerald-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-sketch-ink dark:text-white truncate">{article.titleAr}</p>
                            {article.excerptAr && (
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-0.5">{article.excerptAr}</p>
                            )}
                          </div>
                          <ArrowLeft className="w-4 h-4 text-gray-400 group-hover:text-emerald-500 transition-colors shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                {recommendations.ebooks.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="card-taped p-6"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                        <Download className="w-5 h-5 text-amber-600" />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white">كتب مجانية لك</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {recommendations.ebooks.map((ebook) => (
                        <Link
                          key={ebook.id}
                          to={`/ebooks/${ebook.slug}`}
                          className="flex flex-col items-center gap-2 p-4 rounded-xl sketch-border bg-white dark:bg-gray-800 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-colors text-center group"
                        >
                          <span className="text-3xl">{ebook.icon || '📘'}</span>
                          <p className="font-bold text-xs text-sketch-ink dark:text-white">{ebook.titleAr}</p>
                          {ebook.isFree && (
                            <span className="text-[10px] bg-green-100 dark:bg-green-800/50 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full font-bold">مجاني</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="card-taped p-6 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20"
                >
                  <h3 className="font-bold text-lg text-sketch-ink dark:text-white mb-4 text-center">
                    ابدأ رحلتك الآن! 🚀
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      to={`/register?level=${formData.level}&course=${recommendations.course?.courseType || ''}`}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold sketch-border bg-gradient-to-r from-primary-500 to-blue-500 text-white hover:from-primary-600 hover:to-blue-600 transition-all shadow-lg"
                    >
                      <Rocket className="w-5 h-5" />
                      سجّل الآن
                    </Link>
                    <a
                      href="https://wa.me/962776064052"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold sketch-border bg-green-500 text-white hover:bg-green-600 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      تواصل واتساب
                    </a>
                  </div>
                  <button
                    onClick={handleShare}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-bold"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-green-500" />
                        تم النسخ!
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        شارك نتيجتك مع أصدقائك
                      </>
                    )}
                  </button>
                </motion.div>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Discovery;
