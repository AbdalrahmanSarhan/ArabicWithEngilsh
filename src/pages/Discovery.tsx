import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, GraduationCap, Briefcase, Baby, School, Plane,
  Target, Globe, MessageCircle, FileText, Users, User, UsersRound,
  Sun, Moon, Sunset, Clock, CheckCircle, Sparkles,
  BookOpen, Download, ExternalLink, Share2, Check, Loader2,
  Lightbulb, Star, Award, ChevronLeft, Timer, TrendingUp,
  Compass, Send, BookMarked, PenLine, Settings, BarChart3, X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import {
  getAdaptiveQuiz, calculateDetailedScore, categoryLabels,
  type QuizQuestion, type QuizResult, type SkillCategory, type DifficultyLevel
} from '../data/quizQuestions';

type UserType = 'student' | 'employee' | 'parent' | 'school' | 'traveler';
type Goal = 'career' | 'abroad' | 'conversation' | 'ielts' | 'kids';
type LearningStyle = 'individual' | 'duo' | 'group';
type StudyTime = 'morning' | 'afternoon' | 'evening' | 'night';

interface DiscoveryFormData {
  name: string;
  email: string;
  phone: string;
  userType: UserType | '';
  goal: Goal | '';
  level: DifficultyLevel | '';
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
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
}

interface Recommendations {
  course: RecommendedCourse | null;
  secondaryCourse: RecommendedCourse | null;
  articles: { id: string; titleAr: string; titleEn: string; slug: string; excerptAr: string }[];
  ebooks: { id: string; titleAr: string; titleEn: string; slug: string; icon: string; isFree: boolean }[];
  personalTip: string;
  estimatedDuration: string;
  adjustedLevel: string;
  suggestedPlan: string;
}

const userTypes: { value: UserType; label: string; icon: React.ElementType; desc: string }[] = [
  { value: 'student', label: 'طالب جامعي', icon: GraduationCap, desc: 'أدرس في الجامعة' },
  { value: 'employee', label: 'موظف', icon: Briefcase, desc: 'أحتاج الإنجليزية لعملي' },
  { value: 'parent', label: 'أم / أب', icon: Baby, desc: 'لي أو لأطفالي' },
  { value: 'school', label: 'طالب مدرسة', icon: School, desc: 'أريد التفوق بالإنجليزي' },
  { value: 'traveler', label: 'مسافر', icon: Plane, desc: 'للسفر والتواصل' },
];

const goalsByUserType: Record<string, Goal[]> = {
  student: ['abroad', 'ielts', 'conversation', 'career'],
  employee: ['career', 'conversation', 'ielts', 'abroad'],
  parent: ['kids', 'conversation', 'career'],
  school: ['conversation', 'ielts', 'abroad'],
  traveler: ['conversation', 'abroad', 'career'],
};

const goalData: Record<Goal, { label: string; icon: React.ElementType; desc: string }> = {
  career: { label: 'تطوير مهني', icon: Target, desc: 'تحسين فرصي الوظيفية' },
  abroad: { label: 'دراسة بالخارج', icon: Globe, desc: 'الدراسة في جامعة أجنبية' },
  conversation: { label: 'محادثة يومية', icon: MessageCircle, desc: 'التحدث بثقة يومياً' },
  ielts: { label: 'اختبارات IELTS', icon: FileText, desc: 'التحضير للاختبارات الدولية' },
  kids: { label: 'تعليم أطفال', icon: Baby, desc: 'تعليم أطفالي بطريقة ممتعة' },
};

const levelData: { value: DifficultyLevel; label: string; icon: React.ElementType; desc: string; example: string }[] = [
  { value: 'beginner', label: 'مبتدئ', icon: Compass, desc: 'أعرف كلمات بسيطة فقط', example: 'Hello, My name is...' },
  { value: 'elementary', label: 'أساسي', icon: BookOpen, desc: 'أفهم جمل قصيرة', example: 'I like to read books' },
  { value: 'intermediate', label: 'متوسط', icon: TrendingUp, desc: 'أستطيع المحادثة', example: 'I\'ve been learning for a while' },
  { value: 'advanced', label: 'متقدم', icon: Star, desc: 'أريد إتقان أكثر', example: 'Despite the challenges, I managed to...' },
];

const learningStyleData: { value: LearningStyle; label: string; icon: React.ElementType; desc: string }[] = [
  { value: 'individual', label: 'فردي', icon: User, desc: 'مع المدرب لوحدي' },
  { value: 'duo', label: 'مع صديق', icon: UsersRound, desc: 'أنا وشخص آخر' },
  { value: 'group', label: 'جماعي', icon: Users, desc: 'مجموعة 3-5 أشخاص' },
];

const studyTimeData: { value: StudyTime; label: string; icon: React.ElementType }[] = [
  { value: 'morning', label: 'صباحاً', icon: Sun },
  { value: 'afternoon', label: 'ظهراً', icon: Sunset },
  { value: 'evening', label: 'مساءً', icon: Sunset },
  { value: 'night', label: 'ليلاً', icon: Moon },
];

const goalMotivation: Record<string, string> = {
  career: 'الإنجليزية هي مفتاح التقدم الوظيفي — أنت على الطريق الصحيح!',
  abroad: 'حلم الدراسة بالخارج أقرب مما تتخيل — نحن هنا لمساعدتك!',
  conversation: 'التحدث بثقة يبدأ بخطوة واحدة — وأنت بدأتها الآن!',
  ielts: 'النتيجة العالية تحتاج تحضير ذكي — معنا ستحققها!',
  kids: 'تعليم أطفالك مبكراً هو أفضل استثمار في مستقبلهم!',
};

const levelLabels: Record<string, string> = {
  beginner: 'مبتدئ', elementary: 'أساسي', intermediate: 'متوسط', advanced: 'متقدم',
};

const categoryIcons: Record<SkillCategory, React.ElementType> = {
  grammar: PenLine,
  vocabulary: BookOpen,
  reading: FileText,
  expressions: MessageCircle,
};

const weakAreaTips: Record<SkillCategory, string> = {
  grammar: 'ركز على قواعد الأزمنة والتراكيب — حاول حل تمارين يومية بسيطة',
  vocabulary: 'وسّع مفرداتك بحفظ 5 كلمات جديدة يومياً مع أمثلة عملية',
  reading: 'اقرأ نصوصاً قصيرة بالإنجليزية يومياً — ابدأ بمقالات بسيطة ثم تدرج',
  expressions: 'تعلّم التعابير الاصطلاحية من خلال مشاهدة مقاطع قصيرة بالإنجليزية',
};

const totalSteps = 5;
const stepLabels = ['من أنت؟', 'هدفك', 'مستواك', 'اختبار المستوى', 'تفضيلاتك'];
const stepIcons = [User, Target, TrendingUp, BarChart3, Settings];
const QUIZ_TOTAL = 8;

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 100 : -100, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction < 0 ? 100 : -100, opacity: 0 }),
};

const Discovery: React.FC = () => {
  const { theme } = useTheme();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendations | null>(null);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([]);
  const [quizRevealed, setQuizRevealed] = useState<boolean[]>([]);
  const [currentQuizQ, setCurrentQuizQ] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const [formData, setFormData] = useState<DiscoveryFormData>({
    name: '', email: '', phone: '',
    userType: '', goal: '', level: '',
    learningStyle: '', studyTime: '',
  });

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'اكتشف مسارك | عربي مع إنجليزي',
      description: 'اكتشف المسار المناسب لك لتعلم الإنجليزية — اختبار تحديد مستوى تفاعلي يقيس 4 مهارات ويصمم لك خطة تعلم شخصية',
      canonical: `${baseUrl}/discover`,
      keywords: ['اكتشف مسارك', 'تعلم إنجليزي', 'اختبار تحديد مستوى', 'مسار تعلم'],
    });
    return () => cleanupSEO();
  }, []);

  const generateQuiz = useCallback((level: DifficultyLevel) => {
    const questions = getAdaptiveQuiz(level);
    setQuizQuestions(questions);
    setQuizAnswers(new Array(questions.length).fill(null));
    setQuizRevealed(new Array(questions.length).fill(false));
    setCurrentQuizQ(0);
    setQuizResult(null);
    setShowHint(false);
  }, []);

  const quizScore = useMemo(() => {
    return quizAnswers.filter((a, i) => a === quizQuestions[i]?.correct).length;
  }, [quizAnswers, quizQuestions]);

  const quizComplete = useMemo(() => {
    return quizAnswers.length > 0 && quizAnswers.every(a => a !== null);
  }, [quizAnswers]);

  useEffect(() => {
    if (quizComplete && quizQuestions.length > 0 && !quizResult) {
      const result = calculateDetailedScore(quizQuestions, quizAnswers);
      setQuizResult(result);
    }
  }, [quizComplete, quizQuestions, quizAnswers, quizResult]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const quizDetails = quizQuestions.map((q, i) => ({
        category: q.category,
        difficulty: q.difficulty,
        isCorrect: quizAnswers[i] === q.correct,
      }));

      const response = await fetch('/api/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, quizScore, quizDetails }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setRecommendations(data.recommendations);
        setShowResults(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
    const goalLabel = goalData[formData.goal as Goal]?.label || '';
    const text = `اكتشفت مساري لتعلم الإنجليزية على منصة عربي مع إنجليزي!\nهدفي: ${goalLabel}\nاكتشف مسارك: ${window.location.origin}/discover`;
    if (navigator.share) {
      try { await navigator.share({ title: 'اكتشف مسارك', text }); } catch {}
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
    if (step === 4) return quizComplete;
    if (step === 5) return formData.learningStyle !== '' && formData.studyTime !== '' && formData.name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
    return false;
  };

  const goNext = () => { setDirection(1); setStep(s => Math.min(s + 1, totalSteps)); };
  const goPrev = () => { setDirection(-1); setStep(s => Math.max(s - 1, 1)); };

  const getPrice = () => {
    if (!recommendations?.course) return null;
    const c = recommendations.course;
    if (formData.learningStyle === 'group') return c.groupPrice;
    if (formData.learningStyle === 'duo') return c.duoPrice;
    return c.individualPrice;
  };

  const goToNextQuizQuestion = useCallback(() => {
    if (currentQuizQ < quizQuestions.length - 1) {
      setCurrentQuizQ(prev => prev + 1);
      setShowHint(false);
    }
  }, [currentQuizQ, quizQuestions.length]);

  const answerQuiz = (optionIdx: number) => {
    if (quizRevealed[currentQuizQ]) return;
    const newAnswers = [...quizAnswers];
    newAnswers[currentQuizQ] = optionIdx;
    setQuizAnswers(newAnswers);
    const newRevealed = [...quizRevealed];
    newRevealed[currentQuizQ] = true;
    setQuizRevealed(newRevealed);
    setShowHint(false);
  };

  const availableGoals = formData.userType ? (goalsByUserType[formData.userType] || Object.keys(goalData) as Goal[]) : Object.keys(goalData) as Goal[];

  const currentQ = quizQuestions[currentQuizQ];
  const CatIcon = currentQ ? categoryIcons[currentQ.category] : PenLine;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar />
        <main className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">

            {!showResults && (
              <>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                  <span className="sketch-badge text-sm inline-flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    رحلة اكتشاف شخصية
                  </span>
                  <h1 className="text-3xl md:text-4xl font-bold font-cairo text-sketch-ink dark:text-white mt-4 mb-2">
                    <span className="sketch-highlight">اكتشف مسارك</span> المثالي
                  </h1>
                  <p className="text-sketch-pencil dark:text-gray-400 text-sm">
                    اختبار تحديد مستوى يقيس 4 مهارات ويصمم لك خطة تعلم شخصية
                  </p>
                </motion.div>

                <div className="flex items-center justify-center gap-1 sm:gap-2 mb-8">
                  {Array.from({ length: totalSteps }, (_, i) => i + 1).map((s) => {
                    const Icon = stepIcons[s - 1];
                    return (
                      <React.Fragment key={s}>
                        <div className="flex flex-col items-center gap-1">
                          <div className={`step-sketch ${s < step ? 'completed' : s === step ? 'active' : ''}`}>
                            {s < step ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                          </div>
                          <span className={`text-[9px] sm:text-[10px] font-bold hidden sm:block ${s === step ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`}>
                            {stepLabels[s - 1]}
                          </span>
                        </div>
                        {s < totalSteps && (
                          <div className={`w-6 sm:w-10 h-0.5 rounded-full mb-4 sm:mb-5 transition-all ${s < step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </>
            )}

            {!showResults && (
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  {step === 1 && (
                    <div className="sketch-card p-6 md:p-8">
                      <div className="text-center mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3">
                          <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">من أنت؟</h2>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">اختر الوصف الأقرب لك</p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {userTypes.map((type) => {
                          const Icon = type.icon;
                          const isSelected = formData.userType === type.value;
                          return (
                            <motion.button key={type.value} type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                              onClick={() => setFormData(prev => ({ ...prev, userType: type.value, goal: '' }))}
                              className={`option-sketch flex flex-col items-center gap-2 p-4 text-center ${isSelected ? 'selected' : ''}`}
                            >
                              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary-100 dark:bg-primary-800/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <Icon className={`w-5 h-5 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-pencil dark:text-gray-400'}`} />
                              </div>
                              <span className={`font-bold text-sm ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{type.label}</span>
                              <p className="text-[10px] text-sketch-pencil dark:text-gray-400 leading-tight">{type.desc}</p>
                              {isSelected && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 left-2 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                  <Check className="w-3 h-3 text-white" />
                                </motion.div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="sketch-card p-6 md:p-8">
                      <div className="text-center mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3">
                          <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">ما هدفك؟</h2>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">ما الذي يدفعك لتعلم الإنجليزية؟</p>
                      </div>
                      <div className="grid gap-3">
                        {availableGoals.map((goalKey) => {
                          const goal = goalData[goalKey];
                          if (!goal) return null;
                          const Icon = goal.icon;
                          const isSelected = formData.goal === goalKey;
                          return (
                            <motion.button key={goalKey} type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                              onClick={() => setFormData(prev => ({ ...prev, goal: goalKey }))}
                              className={`option-sketch flex items-center gap-4 p-4 text-right ${isSelected ? 'selected' : ''}`}
                            >
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary-100 dark:bg-primary-800/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <Icon className={`w-6 h-6 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-pencil dark:text-gray-400'}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`font-bold ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{goal.label}</span>
                                <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-0.5">{goal.desc}</p>
                              </div>
                              {isSelected && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center shrink-0">
                                  <Check className="w-4 h-4 text-white" />
                                </motion.div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="sketch-card p-6 md:p-8">
                      <div className="text-center mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3">
                          <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">ما مستواك التقريبي؟</h2>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">اختر الأقرب — سنحدد مستواك الحقيقي بالاختبار</p>
                      </div>
                      <div className="space-y-3">
                        {levelData.map((lvl) => {
                          const Icon = lvl.icon;
                          const isSelected = formData.level === lvl.value;
                          return (
                            <motion.button key={lvl.value} type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, level: lvl.value }));
                                generateQuiz(lvl.value);
                              }}
                              className={`option-sketch w-full flex items-center gap-4 p-4 text-right ${isSelected ? 'selected' : ''}`}
                            >
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isSelected ? 'bg-primary-100 dark:bg-primary-800/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <Icon className={`w-5 h-5 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-pencil dark:text-gray-400'}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`font-bold block ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{lvl.label}</span>
                                <p className="text-xs text-sketch-pencil dark:text-gray-400">{lvl.desc}</p>
                                <p className="text-[10px] text-sketch-pencil dark:text-gray-500 mt-1 font-mono" dir="ltr">"{lvl.example}"</p>
                              </div>
                              {isSelected && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center shrink-0">
                                  <Check className="w-4 h-4 text-white" />
                                </motion.div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 4 && quizQuestions.length > 0 && (
                    <div className="sketch-card p-6 md:p-8">
                      <div className="text-center mb-5">
                        <div className="inline-flex items-center gap-2 sketch-badge mb-3">
                          <BarChart3 className="w-3.5 h-3.5" />
                          اختبار تحديد المستوى
                        </div>
                        <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">اختبر مستواك الحقيقي</h2>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">{QUIZ_TOTAL} أسئلة تغطي 4 مهارات مختلفة</p>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">
                            السؤال {currentQuizQ + 1} من {quizQuestions.length}
                          </span>
                          {currentQ && (
                            <span className="sketch-badge text-[10px] inline-flex items-center gap-1">
                              <CatIcon className="w-3 h-3" />
                              {categoryLabels[currentQ.category]}
                            </span>
                          )}
                        </div>
                        <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-primary-500"
                            initial={false}
                            animate={{ width: `${((currentQuizQ + 1) / quizQuestions.length) * 100}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-1.5 mb-5 flex-wrap">
                        {quizQuestions.map((q, i) => {
                          const QIcon = categoryIcons[q.category];
                          return (
                            <button key={i}
                              onClick={() => { if (quizRevealed[i] || i === currentQuizQ) setCurrentQuizQ(i); }}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                                i === currentQuizQ
                                  ? 'bg-primary-500 text-white shadow-md scale-110'
                                  : quizRevealed[i]
                                    ? quizAnswers[i] === quizQuestions[i]?.correct
                                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                                      : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
                                    : 'bg-gray-100 dark:bg-gray-700 text-sketch-pencil'
                              }`}
                            >
                              {quizRevealed[i] ? (
                                quizAnswers[i] === quizQuestions[i]?.correct
                                  ? <Check className="w-3 h-3" />
                                  : <X className="w-3 h-3" />
                              ) : (
                                <QIcon className="w-3 h-3" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {currentQ && (
                          <motion.div key={currentQuizQ} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                            <div className="card-notebook p-5 mb-4">
                              <p className="font-bold text-sketch-ink dark:text-white text-center text-lg mb-5" dir="ltr">
                                {currentQ.question}
                              </p>
                              <div className="space-y-2">
                                {currentQ.options.map((opt, idx) => {
                                  const isRevealed = quizRevealed[currentQuizQ];
                                  const isCorrect = idx === currentQ.correct;
                                  const isChosen = quizAnswers[currentQuizQ] === idx;
                                  let btnClass = 'option-sketch text-center py-3 w-full font-bold';
                                  if (isRevealed && isCorrect) btnClass += ' !bg-primary-50 dark:!bg-primary-900/30 !border-primary-500';
                                  else if (isRevealed && isChosen && !isCorrect) btnClass += ' !bg-gray-100 dark:!bg-gray-800 !border-gray-400';
                                  return (
                                    <motion.button key={idx} type="button"
                                      whileHover={!isRevealed ? { scale: 1.02 } : {}}
                                      whileTap={!isRevealed ? { scale: 0.98 } : {}}
                                      onClick={() => answerQuiz(idx)}
                                      className={btnClass}
                                      dir="ltr"
                                    >
                                      <span className={
                                        isRevealed && isCorrect ? 'text-primary-700 dark:text-primary-300'
                                        : isRevealed && isChosen ? 'text-gray-500 dark:text-gray-400'
                                        : 'text-sketch-ink dark:text-white'
                                      }>
                                        {opt}
                                      </span>
                                      {isRevealed && isCorrect && <CheckCircle className="w-4 h-4 text-primary-500 inline-block mr-2" />}
                                    </motion.button>
                                  );
                                })}
                              </div>

                              {isRevealed(currentQuizQ) && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                  className="mt-4 space-y-3"
                                >
                                  <div className="p-3 rounded-lg bg-primary-50/50 dark:bg-primary-900/10 sketch-border border-primary-200 dark:border-primary-700">
                                    <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed">
                                      <Lightbulb className="w-3.5 h-3.5 inline-block ml-1 text-primary-500" />
                                      {currentQ.explanation}
                                    </p>
                                  </div>
                                  {currentQuizQ < quizQuestions.length - 1 && (
                                    <button type="button" onClick={goToNextQuizQuestion}
                                      className="sketch-button w-full justify-center !text-sm py-2.5">
                                      السؤال التالي
                                      <ArrowLeft className="w-4 h-4 mr-1" />
                                    </button>
                                  )}
                                </motion.div>
                              )}
                            </div>

                            {!quizRevealed[currentQuizQ] && (
                              <button type="button" onClick={() => setShowHint(!showHint)}
                                className="flex items-center gap-2 text-xs text-primary-600 dark:text-primary-400 hover:underline mx-auto"
                              >
                                <Lightbulb className="w-3.5 h-3.5" />
                                {showHint ? currentQ.hint : 'أحتاج تلميح'}
                              </button>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {quizComplete && quizResult && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-6 p-5 rounded-xl bg-primary-50 dark:bg-primary-900/20 sketch-border border-primary-200 dark:border-primary-700"
                        >
                          <div className="text-center mb-4">
                            <p className="font-bold text-lg text-sketch-ink dark:text-white">
                              نتيجتك: {quizResult.overallScore}/{quizResult.totalQuestions}
                            </p>
                            <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">
                              مستواك المُحدد: <span className="font-bold text-primary-600 dark:text-primary-400">{levelLabels[quizResult.determinedLevel]}</span>
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {(Object.keys(quizResult.categoryScores) as SkillCategory[]).map(cat => {
                              const score = quizResult.categoryScores[cat];
                              const CIcon = categoryIcons[cat];
                              const pct = score.total > 0 ? (score.correct / score.total) * 100 : 0;
                              return (
                                <div key={cat} className="flex items-center gap-2">
                                  <CIcon className="w-4 h-4 text-primary-500 shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-bold text-sketch-ink dark:text-white">{categoryLabels[cat]}</span>
                                      <span className="text-[10px] text-sketch-pencil dark:text-gray-400">{score.correct}/{score.total}</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 mt-1">
                                      <div className="h-full rounded-full bg-primary-500 transition-all" style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  )}

                  {step === 5 && (
                    <div className="sketch-card p-6 md:p-8">
                      <div className="text-center mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3">
                          <Settings className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">تفضيلاتك وبياناتك</h2>
                        <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">آخر خطوة قبل نتيجتك الشخصية!</p>
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                          <Sparkles className="w-4 h-4 inline-block ml-1 text-primary-500" />
                          أسلوب التعلم
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {learningStyleData.map((style) => {
                            const Icon = style.icon;
                            const isSelected = formData.learningStyle === style.value;
                            return (
                              <motion.button key={style.value} type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={() => setFormData(prev => ({ ...prev, learningStyle: style.value }))}
                                className={`option-sketch flex flex-col items-center gap-2 p-3 text-center ${isSelected ? 'selected' : ''}`}
                              >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-primary-100 dark:bg-primary-800/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                  <Icon className={`w-5 h-5 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-pencil dark:text-gray-400'}`} />
                                </div>
                                <span className={`text-xs font-bold ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{style.label}</span>
                                <p className="text-[9px] text-sketch-pencil dark:text-gray-400">{style.desc}</p>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                          <Clock className="w-4 h-4 inline-block ml-1 text-primary-500" />
                          وقت الدراسة المفضل
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {studyTimeData.map((time) => {
                            const Icon = time.icon;
                            const isSelected = formData.studyTime === time.value;
                            return (
                              <motion.button key={time.value} type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={() => setFormData(prev => ({ ...prev, studyTime: time.value }))}
                                className={`option-sketch flex flex-col items-center gap-1.5 p-3 text-center ${isSelected ? 'selected' : ''}`}
                              >
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isSelected ? 'bg-primary-100 dark:bg-primary-800/50' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                  <Icon className={`w-4 h-4 ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-pencil dark:text-gray-400'}`} />
                                </div>
                                <span className={`text-xs font-bold ${isSelected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{time.label}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border-t border-dashed border-gray-200 dark:border-gray-700 pt-5">
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-3">
                          <PenLine className="w-4 h-4 inline-block ml-1 text-primary-500" />
                          بياناتك للتواصل
                        </label>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1">الاسم الكامل *</label>
                            <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                              className="sketch-input w-full p-3 rounded-xl" placeholder="أدخل اسمك الكامل" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1">البريد الإلكتروني *</label>
                            <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                              className="sketch-input w-full p-3 rounded-xl" placeholder="example@email.com" dir="ltr" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-sketch-pencil dark:text-gray-400 mb-1">رقم الهاتف (اختياري)</label>
                            <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                              className="sketch-input w-full p-3 rounded-xl" placeholder="+962 7XX XXX XXX" dir="ltr" />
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
                  <button onClick={goPrev} className="sketch-button !bg-white dark:!bg-gray-800 !text-sketch-ink dark:!text-white !shadow-none sketch-border px-5 py-2.5 text-sm">
                    <ArrowRight className="w-4 h-4 ml-1" />
                    السابق
                  </button>
                ) : <div />}

                {step < totalSteps ? (
                  <button onClick={goNext} disabled={!canProceed()}
                    className="sketch-button px-6 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
                    التالي
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </button>
                ) : (
                  <div className="flex flex-col items-end gap-2">
                    {submitError && <p className="text-sm text-sketch-pencil dark:text-gray-400 font-bold">{submitError}</p>}
                    <button onClick={handleSubmit} disabled={!canProceed() || isSubmitting}
                      className="sketch-button px-6 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
                      {isSubmitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin ml-1" /> جاري التحليل...</>
                      ) : (
                        <><Compass className="w-4 h-4 ml-1" /> اكتشف مسارك</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {showResults && recommendations && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-notebook p-6 md:p-8 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
                    <Award className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                    بطاقة <span className="sketch-highlight">مسارك الشخصي</span>
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-400">
                    أهلاً <span className="font-bold text-primary-600 dark:text-primary-400">{formData.name}</span>!
                  </p>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-2 max-w-md mx-auto">
                    {goalMotivation[formData.goal] || ''}
                  </p>
                </motion.div>

                {quizResult && (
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
                        <p className="text-xl font-bold text-primary-600 dark:text-primary-400">{levelLabels[quizResult.determinedLevel]}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">النتيجة</p>
                        <p className="text-xl font-bold text-sketch-ink dark:text-white">{quizResult.overallScore}/{quizResult.totalQuestions}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">الثقة</p>
                        <p className="text-xl font-bold text-sketch-ink dark:text-white">{quizResult.confidence}%</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-5">
                      {(Object.keys(quizResult.categoryScores) as SkillCategory[]).map(cat => {
                        const score = quizResult.categoryScores[cat];
                        const CIcon = categoryIcons[cat];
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
                      {quizResult.strongAreas.length > 0 && (
                        <div className="p-3 rounded-xl bg-primary-50/50 dark:bg-primary-900/10 sketch-border border-primary-100 dark:border-primary-800">
                          <div className="flex items-center gap-1.5 mb-2">
                            <CheckCircle className="w-4 h-4 text-primary-500" />
                            <span className="text-xs font-bold text-sketch-ink dark:text-white">نقاط القوة</span>
                          </div>
                          <ul className="space-y-1">
                            {quizResult.strongAreas.map(cat => (
                              <li key={cat} className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1.5">
                                <Check className="w-3 h-3 text-primary-500 shrink-0" />
                                {categoryLabels[cat]}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {quizResult.weakAreas.length > 0 && (
                        <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 sketch-border border-gray-200 dark:border-gray-700">
                          <div className="flex items-center gap-1.5 mb-2">
                            <TrendingUp className="w-4 h-4 text-primary-500" />
                            <span className="text-xs font-bold text-sketch-ink dark:text-white">فرص التحسين</span>
                          </div>
                          <ul className="space-y-1.5">
                            {quizResult.weakAreas.map(cat => (
                              <li key={cat} className="text-xs text-sketch-pencil dark:text-gray-400">
                                <span className="font-bold text-sketch-ink dark:text-white block">{categoryLabels[cat]}</span>
                                <span className="text-[10px]">{weakAreaTips[cat]}</span>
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
                        <span className="sketch-badge text-[10px]">{levelLabels[recommendations.adjustedLevel] || levelLabels[formData.level] || formData.level}</span>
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
                            <p className="font-bold text-sm text-sketch-ink dark:text-white truncate">{article.titleAr}</p>
                            {article.excerptAr && <p className="text-[10px] text-sketch-pencil dark:text-gray-400 line-clamp-1">{article.excerptAr}</p>}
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
                    <Link to={`/register?level=${recommendations.adjustedLevel || formData.level}&course=${recommendations.course?.courseType || ''}`}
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
                  <button onClick={handleShare}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-bold">
                    {copied ? (<><Check className="w-4 h-4 text-primary-500" /> تم النسخ!</>) : (<><Share2 className="w-4 h-4" /> شارك نتيجتك مع أصدقائك</>)}
                  </button>
                </motion.div>
              </motion.div>
            )}

          </div>
        </main>
      </div>
    </div>
  );

  function isRevealed(idx: number): boolean {
    return quizRevealed[idx] === true;
  }
};

export default Discovery;
