import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, ChevronLeft, ChevronRight, CheckCircle, XCircle, ArrowLeft,
  Loader2, BookOpen, Trophy, Star, Sparkles, User, Mail, Phone,
  Globe, Check, X, Clock, Heart, Zap, Navigation, Volume2, VolumeX, Stamp,
  GraduationCap, Target, Award, MessageCircle, ArrowRight, Shield
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import {
  initAudio, setMuted, getMuted,
  startAmbient, stopAmbient,
  playCorrectSound, playWrongSound, playStampSound,
  playClickSound, playTransitionSound,
  playGuideVoice, stopGuideVoice
} from '../utils/adventureSounds';

interface DisplayOption {
  textEn: string;
  textAr: string;
}

interface RevealedFeedback {
  feedbackEn: string;
  feedbackAr: string;
  isCorrect: boolean;
}

interface LearnedPhrase {
  phraseEn: string;
  meaningAr: string;
  example?: string;
}

interface Scenario {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
  options: DisplayOption[];
  learnedPhrases: LearnedPhrase[];
  sortOrder: number;
}

type Phase = 'intro' | 'traveling' | 'scenario' | 'lead-capture';

const iconMap: Record<string, React.ElementType> = {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, Globe, BookOpen, Star,
};

const scenarioIcons: Record<number, React.ElementType> = {
  0: Plane,
  1: Hotel,
  2: Coffee,
  3: ShoppingBag,
  4: UtensilsCrossed,
  5: Car,
  6: AlertTriangle,
};

const scenarioThemes = [
  { icon: Plane, gradient: 'from-primary-500 to-primary-700', bg: 'bg-primary-50 dark:bg-primary-950/30', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 08:00', image: '/images/adventure/airport.png', stampColor: 'from-primary-500 to-primary-700' },
  { icon: Hotel, gradient: 'from-primary-400 to-primary-600', bg: 'bg-primary-50/80 dark:bg-primary-950/20', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 11:00', image: '/images/adventure/hotel.png', stampColor: 'from-primary-400 to-primary-600' },
  { icon: Coffee, gradient: 'from-primary-500 to-primary-700', bg: 'bg-primary-50 dark:bg-primary-950/30', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 13:00', image: '/images/adventure/cafe.png', stampColor: 'from-primary-500 to-primary-700' },
  { icon: ShoppingBag, gradient: 'from-primary-400 to-primary-600', bg: 'bg-primary-50/80 dark:bg-primary-950/20', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 16:00', image: '/images/adventure/shopping.png', stampColor: 'from-primary-400 to-primary-600' },
  { icon: UtensilsCrossed, gradient: 'from-primary-500 to-primary-700', bg: 'bg-primary-50 dark:bg-primary-950/30', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 19:00', image: '/images/adventure/restaurant.png', stampColor: 'from-primary-500 to-primary-700' },
  { icon: Car, gradient: 'from-primary-400 to-primary-600', bg: 'bg-primary-50/80 dark:bg-primary-950/20', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 22:00', image: '/images/adventure/taxi.png', stampColor: 'from-primary-400 to-primary-600' },
  { icon: AlertTriangle, gradient: 'from-primary-500 to-primary-800', bg: 'bg-primary-50 dark:bg-primary-950/30', accent: 'text-primary-600 dark:text-primary-400', time: 'الساعة 23:30', image: '/images/adventure/emergency.png', stampColor: 'from-primary-500 to-primary-800' },
];

const guideDialogues = {
  intro: 'أهلاً! أنا سارة، مرافقتك في رحلة لندن. سنمر معاً على سبعة مواقف حقيقية — من المطار إلى الطوارئ. سأكون بجانبك في كل خطوة. يلّا نبدأ!',
  scenarios: [
    'وصلنا مطار هيثرو! هذا أول موقف لك — الجوازات والجمارك. تذكّر، الهدوء والوضوح هما مفتاح التعامل في المطارات البريطانية.',
    'أحسنت في المطار! الآن وصلنا الفندق. موظف الاستقبال ينتظرك — الانطباع الأول مهم، فاختر عباراتك بعناية.',
    'استقررنا في الفندق، والآن وقت استراحة في مقهى لندني. المقاهي هنا لها ثقافة خاصة في الطلب — دعني أرى كيف ستتصرف.',
    'ثلاثة مواقف أنجزتها بنجاح! الآن حان وقت التسوق في شارع أكسفورد. هل تعرف كيف تسأل عن المقاسات والأسعار بالإنجليزية؟',
    'نصف الرحلة خلفنا! المطعم الآن — العشاء في لندن تجربة مميزة. سأراقب كيف تطلب طعامك وتتعامل مع النادل.',
    'خمسة مواقف من سبعة! الآن نركب التاكسي الأسود الشهير. السائقون البريطانيون يتكلمون بسرعة... استعد جيداً.',
    'هذا الموقف الأخير — والأهم! حالات الطوارئ تحتاج كلمات دقيقة. الكلمة الصحيحة هنا قد تنقذ حياتك فعلاً. ركّز معي.',
  ],
  correct: [
    'ممتاز! هذا بالضبط ما كنت سأقوله. أنت تتقدم بشكل رائع.',
    'أحسنت! أنت تتعامل كأنك عشت في لندن سنوات.',
    'رائع! لغتك الإنجليزية أفضل مما تظن. استمر بهذا المستوى.',
    'برافو! هذا هو الخيار الأمثل. أنا فخورة بك.',
    'إجابة مثالية! واضح أنك تفهم السياق جيداً.',
  ],
  wrong: [
    'لا بأس، هذا موقف صعب. الأهم أنك تعلمت الإجابة الصحيحة الآن — ستتذكرها في المرة القادمة.',
    'لا تقلق، كثيرون يخطئون في هذا الموقف. المهم أنك تعرف الصواب الآن وتمضي قدماً.',
    'حسناً، هذا خطأ شائع جداً. تعلّم منه — هذه هي فائدة المغامرة.',
    'هذا الموقف فيه خدعة. الآن عرفت الفرق — وهذا ما يهم.',
  ],
  leadCapture: 'أتممت رحلتنا في لندن معاً! سبعة مواقف حقيقية تعلمت منها الكثير. أدخل بياناتك وسأرسل لك تحليلاً كاملاً لمستواك مع نصائح مخصصة.',
};

const TypewriterText: React.FC<{ text: string; speed?: number; onDone?: () => void }> = ({ text, speed = 30, onDone }) => {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(timer);
        setDone(true);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      {!done && <span className="inline-block w-0.5 h-4 bg-current animate-pulse ml-0.5 align-middle" />}
    </span>
  );
};

const GuideMessage: React.FC<{ message: string; delay?: number; speak?: boolean }> = ({ message, delay = 0, speak = true }) => {
  const [show, setShow] = useState(delay === 0);
  const voicePlayedRef = useRef(false);
  const messageRef = useRef(message);

  useEffect(() => {
    messageRef.current = message;
    voicePlayedRef.current = false;
  }, [message]);

  useEffect(() => {
    if (delay > 0) {
      const t = setTimeout(() => setShow(true), delay);
      return () => clearTimeout(t);
    }
  }, [delay]);

  useEffect(() => {
    if (show && speak && !voicePlayedRef.current) {
      voicePlayedRef.current = true;
      stopGuideVoice();
      const timer = setTimeout(() => {
        playGuideVoice(messageRef.current);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [show, message, speak]);

  if (!show) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="flex items-start gap-3 mb-5"
    >
      <div className="relative shrink-0">
        <img
          src="/images/adventure/guide-sarah.png"
          alt="سارة - مرافقتك"
          className="w-11 h-11 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-lg"
        />
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white dark:border-slate-800" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold text-blue-500 dark:text-blue-400 mb-1">سارة — مرافقتك</p>
        <div className="relative bg-blue-50 dark:bg-blue-900/30 rounded-2xl rounded-tr-sm px-4 py-3 border border-blue-100 dark:border-blue-800/50">
          <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
            <TypewriterText text={message} speed={25} />
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const PassportStamp: React.FC<{ theme: typeof scenarioThemes[0]; label: string; index: number; isCorrect: boolean }> = ({ theme, label, index, isCorrect }) => {
  const IconComp = theme.icon;
  return (
    <motion.div
      initial={{ scale: 3, rotate: -25, opacity: 0 }}
      animate={{ scale: 1, rotate: Math.random() * 16 - 8, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 15, delay: index * 0.15 }}
      className="relative"
    >
      <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br ${theme.stampColor} p-0.5 shadow-lg`}>
        <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex flex-col items-center justify-center">
          <IconComp className="w-5 h-5 md:w-6 md:h-6 text-primary-500" />
          <span className="text-[7px] md:text-[8px] font-bold text-gray-500 dark:text-gray-400 mt-0.5 leading-none">{label}</span>
        </div>
      </div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: index * 0.15 + 0.3 }}
        className={`absolute -top-1 -left-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] ${isCorrect ? 'bg-green-500' : 'bg-red-400'}`}
      >
        {isCorrect ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      </motion.div>
    </motion.div>
  );
};

const TravelTransition: React.FC<{ from: string; to: string; toIconIdx: number; toImage: string; onComplete: () => void }> = ({ from, to, toIconIdx, toImage, onComplete }) => {
  const DestIcon = scenarioIcons[toIconIdx] || MapPin;
  useEffect(() => {
    playTransitionSound();
    const t = setTimeout(onComplete, 2500);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
    >
      <div className="relative w-full max-w-lg mx-auto px-6 text-center">
        <img
          src={toImage}
          alt={to}
          className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm"
        />
        <div className="relative z-10">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mb-6"
          >
            <motion.div
              animate={{ x: [0, 200], opacity: [1, 1, 0] }}
              transition={{ duration: 1.5, delay: 0.5 }}
            >
              <ArrowRight className="w-8 h-8 text-white/60" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.8, type: 'spring', stiffness: 150 }}
            className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-4 border border-white/20"
          >
            <DestIcon className="w-12 h-12 text-white" />
          </motion.div>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-white/60 text-xs font-medium mb-2"
          >
            الوجهة التالية
          </motion.p>
          <motion.h3
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="text-2xl font-black font-cairo text-white"
          >
            {to}
          </motion.h3>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 2.2 }}
            className="h-1 bg-gradient-to-r from-primary-500 via-primary-400 to-primary-300 rounded-full mt-6 origin-right"
          />
        </div>
      </div>
    </motion.div>
  );
};

const Adventure: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('intro');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [revealedFeedbacks, setRevealedFeedbacks] = useState<RevealedFeedback[] | null>(null);
  const [correctIndex, setCorrectIndex] = useState<number | null>(null);
  const [showPhrases, setShowPhrases] = useState(false);
  const [answers, setAnswers] = useState<{ scenarioId: string; selectedOption: number; isCorrect: boolean; category: string }[]>([]);
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '' });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [showPassport, setShowPassport] = useState(false);
  const [showStamp, setShowStamp] = useState(false);
  const [travelingTo, setTravelingTo] = useState<{ from: string; to: string; toIconIdx: number; toImage: string; nextIdx: number } | null>(null);
  const [guideReaction, setGuideReaction] = useState<string | null>(null);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: '72 ساعة في لندن — مغامرة تعلم تفاعلية | عربي مع إنجليزي',
      description: 'عش تجربة 72 ساعة في لندن — 7 مواقف واقعية تختبر لغتك الإنجليزية وتعلّمك عبارات حقيقية تحتاجها في السفر والحياة اليومية',
      canonical: `${baseUrl}/adventure`,
      keywords: ['تعلم إنجليزي', 'مغامرة تعلم', '72 ساعة في لندن', 'مواقف واقعية', 'عبارات سفر'],
    });
    return () => { cleanupSEO(); stopAmbient(); };
  }, []);

  useEffect(() => {
    const fetchScenarios = async () => {
      try {
        const res = await fetch('/api/adventure/scenarios');
        if (res.ok) {
          const data = await res.json();
          setScenarios(data);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    };
    fetchScenarios();
  }, []);

  useEffect(() => {
    if (phase === 'scenario' && audioEnabled) {
      startAmbient(currentIdx);
    }
    if (phase === 'lead-capture') {
      stopAmbient();
    }
    return () => {};
  }, [phase, currentIdx, audioEnabled]);

  const currentScenario = scenarios[currentIdx];
  const totalScenarios = scenarios.length;
  const score = answers.filter(a => a.isCorrect).length;
  const currentTheme = scenarioThemes[currentIdx % scenarioThemes.length];

  const enableAudio = () => {
    initAudio();
    setAudioEnabled(true);
  };

  const toggleMute = () => {
    const newMuted = !muted;
    setMutedState(newMuted);
    setMuted(newMuted);
  };

  const handleSelectOption = async (idx: number) => {
    if (revealed || checking) return;
    setSelectedOption(idx);
    setChecking(true);
    if (audioEnabled) playClickSound();

    try {
      const res = await fetch('/api/adventure/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId: currentScenario.id, selectedOption: idx }),
      });
      const data = await res.json();
      if (res.ok) {
        setRevealedFeedbacks(data.feedbacks);
        setCorrectIndex(data.correctIndex);
        setRevealed(true);
        setAnswers(prev => [...prev, {
          scenarioId: currentScenario.id,
          selectedOption: idx,
          isCorrect: data.isCorrect,
          category: currentScenario.titleEn,
        }]);

        if (audioEnabled) {
          if (data.isCorrect) playCorrectSound();
          else playWrongSound();
        }

        const reactions = data.isCorrect ? guideDialogues.correct : guideDialogues.wrong;
        setGuideReaction(reactions[Math.floor(Math.random() * reactions.length)]);
      }
    } catch {
      setSelectedOption(null);
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    stopGuideVoice();
    if (currentIdx < totalScenarios - 1) {
      setShowStamp(true);
      if (audioEnabled) playStampSound();

      setTimeout(() => {
        setShowStamp(false);
        const nextIdx = currentIdx + 1;
        const nextTheme = scenarioThemes[nextIdx % scenarioThemes.length];
        setTravelingTo({
          from: currentScenario.titleAr,
          to: scenarios[nextIdx].titleAr,
          toIconIdx: nextIdx % scenarioThemes.length,
          toImage: nextTheme.image,
          nextIdx
        });
      }, 1200);
    } else {
      setShowStamp(true);
      if (audioEnabled) playStampSound();
      setTimeout(() => {
        setShowStamp(false);
        stopAmbient();
        setPhase('lead-capture');
      }, 1200);
    }
  };

  const handleTravelComplete = useCallback(() => {
    if (!travelingTo) return;
    setCurrentIdx(travelingTo.nextIdx);
    setSelectedOption(null);
    setRevealed(false);
    setShowPhrases(false);
    setRevealedFeedbacks(null);
    setCorrectIndex(null);
    setGuideReaction(null);
    setTravelingTo(null);
  }, [travelingTo]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!leadForm.name || leadForm.name.trim().length < 2) errors.name = 'الاسم يجب أن يكون حرفين على الأقل';
    if (!leadForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadForm.email)) errors.email = 'البريد الإلكتروني غير صالح';
    if (!leadForm.phone || leadForm.phone.trim().length < 5) errors.phone = 'رقم الهاتف مطلوب';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/adventure/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadForm.name.trim(),
          email: leadForm.email.toLowerCase().trim(),
          phone: leadForm.phone ? leadForm.phone.trim() : null,
          answers,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        navigate(`/adventure/results/${data.result.id}`, {
          state: {
            leadName: leadForm.name.trim(),
            leadEmail: leadForm.email.toLowerCase().trim(),
            leadPhone: leadForm.phone.trim(),
          },
        });
      } else {
        setSubmitError(data.message || 'حدث خطأ، يرجى المحاولة مرة أخرى');
      }
    } catch {
      setSubmitError('حدث خطأ في الاتصال');
    } finally {
      setIsSubmitting(false);
    }
  };

  const trackStart = useCallback(() => {
    const sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    fetch('/api/adventure/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    }).catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen doodle-bg relative" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main className="relative z-10 container-responsive pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <Plane className="w-12 h-12 text-primary-500 animate-bounce" />
              </div>
              <p className="text-sketch-pencil dark:text-gray-400 font-bold text-lg">جارٍ تحميل رحلتك إلى لندن...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen relative" dir="rtl">
        {phase === 'intro' && (
          <div className="fixed inset-0 bg-gradient-to-b from-sky-100 via-blue-50 to-white dark:from-slate-900 dark:via-blue-950 dark:to-slate-900 -z-10" />
        )}
        {(phase === 'scenario' || phase === 'traveling') && (
          <div className={`fixed inset-0 bg-gradient-to-b ${currentTheme.bg} -z-10 transition-colors duration-700`} />
        )}
        {phase === 'lead-capture' && (
          <div className="fixed inset-0 bg-gradient-to-b from-amber-50 via-yellow-50 to-white dark:from-slate-900 dark:via-amber-950/20 dark:to-slate-900 -z-10" />
        )}
        {phase !== 'intro' && <div className="fixed inset-0 doodle-bg -z-10 opacity-30" />}
        {phase === 'intro' && <div className="fixed inset-0 doodle-bg -z-10 opacity-20" />}

        <AnimatePresence>
          {travelingTo && (
            <TravelTransition
              from={travelingTo.from}
              to={travelingTo.to}
              toIconIdx={travelingTo.toIconIdx}
              toImage={travelingTo.toImage}
              onComplete={handleTravelComplete}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showStamp && answers.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 4, rotate: -30, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 250, damping: 18 }}
                className="text-center"
              >
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${currentTheme.stampColor} p-1 shadow-2xl mx-auto`}>
                  <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex flex-col items-center justify-center border-4 border-dashed border-gray-200 dark:border-slate-600">
                    {React.createElement(currentTheme.icon, { className: 'w-10 h-10 text-primary-500 mb-1' })}
                    <span className="text-[10px] font-black text-gray-600 dark:text-gray-300">{currentScenario?.titleAr}</span>
                    <span className="text-[8px] text-gray-400 mt-0.5">LONDON 2024</span>
                  </div>
                </div>
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-white font-bold text-sm mt-4 drop-shadow-lg flex items-center justify-center gap-2"
                >
                  {answers[answers.length - 1]?.isCorrect
                    ? <><CheckCircle className="w-4 h-4 text-green-400" /> اجتزت الموقف بنجاح!</>
                    : <><BookOpen className="w-4 h-4 text-blue-400" /> تعلّمت شيئاً جديداً!</>}
                </motion.p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <PublicNavbar pageContext="default" />

        {audioEnabled && phase !== 'intro' && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={toggleMute}
            className="fixed bottom-6 left-6 z-30 w-11 h-11 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:scale-110 transition-transform"
            title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-blue-500" />}
          </motion.button>
        )}

        {phase === 'scenario' && answers.length > 0 && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setShowPassport(!showPassport)}
            className="fixed bottom-6 left-20 z-30 w-11 h-11 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:scale-110 transition-transform"
            title="جواز السفر"
          >
            <Stamp className="w-5 h-5 text-primary-500" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center">
              {answers.length}
            </span>
          </motion.button>
        )}

        <AnimatePresence>
          {showPassport && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              onClick={() => setShowPassport(false)}
            >
              <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                onClick={e => e.stopPropagation()}
                className="bg-gradient-to-b from-blue-900 to-blue-950 rounded-2xl p-6 shadow-2xl max-w-sm w-full border border-blue-800"
              >
                <div className="text-center mb-5">
                  <Stamp className="w-8 h-8 text-blue-300" />
                  <h3 className="text-white font-bold text-lg mt-2">جواز سفر المغامرة</h3>
                  <p className="text-blue-300 text-xs">أختام رحلتك في لندن</p>
                </div>
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {scenarioThemes.map((theme, i) => {
                    const answer = answers.find((_, ai) => ai === i);
                    const completed = i < answers.length;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        {completed ? (
                          <PassportStamp
                            theme={theme}
                            label={scenarios[i]?.titleAr || ''}
                            index={i}
                            isCorrect={answers[i]?.isCorrect || false}
                          />
                        ) : (
                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-dashed border-blue-700/50 flex items-center justify-center">
                            {React.createElement(theme.icon, { className: 'w-5 h-5 text-blue-700/30' })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="text-center">
                  <p className="text-blue-200 text-xs">{answers.length} من {totalScenarios} أختام</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">

            <AnimatePresence mode="wait">
              {phase === 'intro' && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <div className="relative -mx-4 sm:-mx-6 md:-mx-0 overflow-hidden rounded-none md:rounded-3xl bg-black shadow-2xl">
                    <div className="relative min-h-[50vh] md:min-h-[55vh] flex items-end overflow-hidden">
                      <img
                        src="/images/adventure/london-hero.png"
                        alt="London skyline"
                        className="absolute inset-0 w-full h-full object-cover scale-105"
                        style={{ animation: 'slowZoom 20s ease-in-out infinite alternate' }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

                      <div className="relative z-10 w-full px-5 pb-8 md:px-10 md:pb-10 text-center">
                        <motion.div
                          initial={{ y: 30, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-white/90 mb-4"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          مغامرة تعلم تفاعلية
                        </motion.div>

                        <motion.h1
                          initial={{ y: 30, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.4 }}
                          className="text-4xl md:text-6xl font-black font-cairo text-white mb-2 drop-shadow-2xl leading-tight"
                        >
                          72 ساعة في لندن
                        </motion.h1>
                        <motion.p
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.6 }}
                          className="text-white/80 text-sm md:text-lg font-medium drop-shadow-lg max-w-md mx-auto"
                        >
                          هل يمكنك النجاة بلغتك الإنجليزية؟
                        </motion.p>

                        <motion.div
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.8 }}
                          className="flex items-center justify-center gap-4 mt-5 text-white/60 text-xs"
                        >
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> 7 مواقف</span>
                          <span className="w-1 h-1 rounded-full bg-white/30" />
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 5 دقائق</span>
                          <span className="w-1 h-1 rounded-full bg-white/30" />
                          <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> أصوات حقيقية</span>
                        </motion.div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 px-5 py-6 md:px-8 md:py-8">
                      <GuideMessage message={guideDialogues.intro} delay={800} />

                      <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="relative p-4 md:p-5 rounded-2xl bg-gradient-to-l from-blue-50 to-sky-50 dark:from-slate-800 dark:to-slate-800/80 border border-blue-100 dark:border-slate-700 mb-6"
                      >
                        <div className="absolute -top-2.5 right-4 bg-blue-600 text-white text-[9px] font-black px-3 py-0.5 rounded-full tracking-wide">
                          BOARDING PASS
                        </div>
                        <div className="flex items-center justify-between pt-3">
                          <div className="text-right">
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">From</p>
                            <p className="text-xl md:text-2xl font-black text-gray-800 dark:text-white leading-none">AMM</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">عَمّان</p>
                          </div>
                          <div className="flex-1 flex items-center justify-center px-3 md:px-6">
                            <div className="flex items-center gap-1 w-full">
                              <div className="h-[2px] flex-1 bg-gradient-to-l from-blue-400 to-blue-200 dark:from-blue-500 dark:to-blue-800 rounded" />
                              <motion.div
                                animate={{ x: [-8, 8, -8] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                className="bg-blue-600 rounded-full p-1.5"
                              >
                                <Plane className="w-4 h-4 text-white -rotate-90" />
                              </motion.div>
                              <div className="h-[2px] flex-1 bg-gradient-to-r from-blue-400 to-blue-200 dark:from-blue-500 dark:to-blue-800 rounded border-dashed" />
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">To</p>
                            <p className="text-xl md:text-2xl font-black text-gray-800 dark:text-white leading-none">LHR</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">لندن</p>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        initial={{ y: 15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.1 }}
                        className="mb-6"
                      >
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-3 text-center uppercase tracking-wider">محطات الرحلة</p>
                        <div className="grid grid-cols-7 gap-1.5 md:gap-2">
                          {[
                            { label: 'المطار', img: '/images/adventure/airport.png', time: '08:00' },
                            { label: 'الفندق', img: '/images/adventure/hotel.png', time: '11:00' },
                            { label: 'المقهى', img: '/images/adventure/cafe.png', time: '13:00' },
                            { label: 'التسوق', img: '/images/adventure/shopping.png', time: '16:00' },
                            { label: 'المطعم', img: '/images/adventure/restaurant.png', time: '19:00' },
                            { label: 'التاكسي', img: '/images/adventure/taxi.png', time: '22:00' },
                            { label: 'الطوارئ', img: '/images/adventure/emergency.png', time: '23:30' },
                          ].map((item, i) => (
                            <motion.div
                              key={i}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 1.2 + i * 0.06, type: 'spring', stiffness: 200 }}
                              className="flex flex-col items-center gap-1"
                            >
                              <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-md">
                                <img src={item.img} alt={item.label} className="w-full h-full object-cover" loading="lazy" />
                              </div>
                              <span className="text-[8px] md:text-[9px] font-bold text-gray-600 dark:text-gray-300 leading-none text-center">{item.label}</span>
                              <span className="text-[7px] text-gray-400 dark:text-gray-500 leading-none hidden md:block">{item.time}</span>
                            </motion.div>
                          ))}
                        </div>
                        <div className="mt-2 h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            transition={{ delay: 1.5, duration: 1.5, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400 rounded-full"
                          />
                        </div>
                      </motion.div>

                      <motion.button
                        initial={{ y: 15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.6 }}
                        whileHover={{ y: -2, scale: 1.01 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          enableAudio();
                          trackStart();
                          setPhase('scenario');
                        }}
                        className="w-full relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 hover:from-blue-700 hover:via-blue-600 hover:to-sky-600 text-white font-bold text-base md:text-lg py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 group"
                      >
                        <motion.span
                          animate={{ x: [0, -3, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <Plane className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                        </motion.span>
                        <span>ابدأ المغامرة الآن</span>
                        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                      </motion.button>

                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.8 }}
                        className="flex items-center justify-center gap-4 mt-4 text-[10px] text-gray-400"
                      >
                        <span className="flex items-center gap-1"><Volume2 className="w-3 h-3" /> مرشدة صوتية ذكية</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> مجاني تماماً</span>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )}

              {phase === 'scenario' && currentScenario && (
                <motion.div
                  key={`scenario-${currentIdx}`}
                  initial={{ opacity: 0, x: 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -60 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                >
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {React.createElement(currentTheme.icon, { className: 'w-5 h-5 text-primary-500' })}
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
                          الموقف {currentIdx + 1} من {totalScenarios}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {currentTheme.time}
                        </span>
                        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-full px-3 py-1 shadow-sm border border-gray-100 dark:border-slate-700">
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-200">
                            {score}/{answers.length}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalScenarios }).map((_, i) => (
                        <div key={i} className="flex-1 relative">
                          <div className={`h-2 rounded-full transition-all duration-500 ${
                            i < currentIdx ? 'bg-green-400 dark:bg-green-500' :
                            i === currentIdx ? `bg-gradient-to-r ${currentTheme.gradient}` :
                            'bg-gray-200 dark:bg-gray-700'
                          }`} />
                          {i < currentIdx && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-green-400 flex items-center justify-center"
                            >
                              <Check className="w-2.5 h-2.5 text-white" />
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <GuideMessage
                    message={guideDialogues.scenarios[currentIdx % guideDialogues.scenarios.length]}
                    key={`guide-intro-${currentIdx}`}
                  />

                  <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-lg border border-gray-100 dark:border-slate-700">
                    <div className="relative px-5 py-8 md:px-7 md:py-10 overflow-hidden">
                      <img
                        src={currentTheme.image}
                        alt={currentScenario.titleEn}
                        className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
                      <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-3">
                          <motion.div
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 200 }}
                            className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-xl"
                          >
                            {React.createElement(currentTheme.icon, { className: 'w-7 h-7 text-white drop-shadow-lg' })}
                          </motion.div>
                          <div>
                            <h2 className="text-xl font-bold font-cairo text-white drop-shadow-lg">{currentScenario.titleAr}</h2>
                            <p className="text-xs text-white/90 font-medium drop-shadow-md" dir="ltr">{currentScenario.titleEn}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-5 md:px-7 md:py-6">
                      <div className="relative p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 border border-gray-100 dark:border-slate-600 mb-5">
                        <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Navigation className="w-2.5 h-2.5" />
                            الموقف
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed mb-2 pt-1">{currentScenario.descriptionAr}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed italic" dir="ltr">{currentScenario.descriptionEn}</p>
                      </div>

                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" />
                        اختر إجابتك:
                      </p>

                      <div className="space-y-2.5 mb-5">
                        {currentScenario.options.map((opt, i) => {
                          const isSelected = selectedOption === i;
                          const feedback = revealedFeedbacks?.[i];
                          const isCorrectOpt = feedback?.isCorrect === true;

                          let cardStyle = 'bg-white dark:bg-slate-700/50 border-gray-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md';
                          if (revealed && feedback) {
                            if (isCorrectOpt) {
                              cardStyle = 'bg-green-50 dark:bg-green-900/20 border-green-400 dark:border-green-500 shadow-green-100 dark:shadow-none';
                            } else if (isSelected && !isCorrectOpt) {
                              cardStyle = 'bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-500 shadow-red-100 dark:shadow-none';
                            } else {
                              cardStyle = 'bg-gray-50 dark:bg-slate-700/30 border-gray-200 dark:border-slate-600 opacity-60';
                            }
                          }

                          return (
                            <motion.button
                              key={i}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              whileHover={!revealed && !checking ? { scale: 1.01, x: -4 } : {}}
                              whileTap={!revealed && !checking ? { scale: 0.98 } : {}}
                              onClick={() => handleSelectOption(i)}
                              disabled={revealed || checking}
                              className={`w-full text-right p-4 rounded-xl border-2 transition-all duration-200 ${cardStyle} ${!revealed && !checking ? 'cursor-pointer' : ''}`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold transition-all ${
                                  revealed && isCorrectOpt ? 'bg-green-500 text-white shadow-sm' :
                                  revealed && isSelected && !isCorrectOpt ? 'bg-red-500 text-white shadow-sm' :
                                  isSelected && checking ? 'bg-blue-500 text-white' :
                                  isSelected ? 'bg-blue-500 text-white' :
                                  'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-300'
                                }`}>
                                  {revealed && isCorrectOpt ? <Check className="w-4 h-4" /> :
                                   revealed && isSelected && !isCorrectOpt ? <X className="w-4 h-4" /> :
                                   checking && isSelected ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                   String.fromCharCode(65 + i)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-gray-800 dark:text-white" dir="ltr">{opt.textEn}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{opt.textAr}</p>
                                  {revealed && feedback && (isSelected || isCorrectOpt) && (
                                    <motion.div
                                      initial={{ opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: 'auto' }}
                                      className="mt-2 pt-2 border-t border-dashed border-gray-200 dark:border-gray-600"
                                    >
                                      <p className={`text-xs leading-relaxed font-medium ${isCorrectOpt ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {isCorrectOpt ? '' : ''}
                                        {feedback.feedbackAr}
                                      </p>
                                    </motion.div>
                                  )}
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>

                      {revealed && (
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          {guideReaction && (
                            <GuideMessage message={guideReaction} key={`guide-reaction-${currentIdx}-${answers.length}`} />
                          )}

                          <button
                            onClick={() => setShowPhrases(!showPhrases)}
                            className="w-full flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800/50 mb-4 hover:shadow-sm transition-all"
                          >
                            <div className="flex items-center gap-2">
                              <BookOpen className="w-5 h-5 text-indigo-500" />
                              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                العبارات المستفادة ({currentScenario.learnedPhrases.length})
                              </span>
                            </div>
                            <ChevronLeft className={`w-4 h-4 text-indigo-500 transition-transform duration-200 ${showPhrases ? 'rotate-90' : ''}`} />
                          </button>

                          <AnimatePresence>
                            {showPhrases && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-2 mb-4 overflow-hidden"
                              >
                                {currentScenario.learnedPhrases.map((phrase, i) => (
                                  <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="p-3 rounded-xl bg-white dark:bg-slate-700/50 border border-gray-100 dark:border-slate-600 shadow-sm"
                                  >
                                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5" dir="ltr"><MessageCircle className="w-3.5 h-3.5 shrink-0" />{phrase.phraseEn}</p>
                                    <p className="text-xs text-gray-700 dark:text-gray-200 mt-1">{phrase.meaningAr}</p>
                                    {phrase.example && (
                                      <p className="text-[10px] text-gray-400 mt-1 italic" dir="ltr">"{phrase.example}"</p>
                                    )}
                                  </motion.div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <motion.button
                            whileHover={{ y: -2, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleNext}
                            className={`w-full bg-gradient-to-r ${currentTheme.gradient} hover:opacity-90 text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm`}
                          >
                            {currentIdx < totalScenarios - 1 ? (
                              <>
                                <span>الموقف التالي</span>
                                {React.createElement(scenarioThemes[(currentIdx + 1) % scenarioThemes.length].icon, { className: 'w-5 h-5' })}
                                <ChevronLeft className="w-4 h-4" />
                              </>
                            ) : (
                              <>
                                <Trophy className="w-5 h-5" />
                                <span>اكتشف نتيجتك</span>
                                <Sparkles className="w-4 h-4" />
                              </>
                            )}
                          </motion.button>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {phase === 'lead-capture' && (
                <motion.div
                  key="lead-capture"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-xl border border-gray-100 dark:border-slate-700">
                    <div className="relative bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600 px-6 py-8 md:py-10 text-center overflow-hidden">
                      <div className="absolute inset-0 opacity-10">
                        <Award className="absolute top-3 right-10 w-10 h-10 text-white" />
                        <Trophy className="absolute bottom-3 left-8 w-8 h-8 text-white" />
                        <Star className="absolute top-5 left-1/4 w-6 h-6 text-white" />
                      </div>
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 150 }}
                        className="relative z-10 w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 border-2 border-white/40"
                      >
                        <Trophy className="w-10 h-10 text-white" />
                      </motion.div>
                      <h2 className="relative z-10 text-2xl md:text-3xl font-black font-cairo text-white mb-2 drop-shadow-md">
                        أحسنت! أتممت المغامرة
                      </h2>
                      <p className="relative z-10 text-white/90 text-sm">
                        أجبت على {score} من {answers.length} بشكل صحيح
                      </p>
                      <div className="relative z-10 flex items-center justify-center gap-1.5 mt-3">
                        {answers.map((a, i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.05 }}
                            className={`w-7 h-7 rounded-full flex items-center justify-center ${a.isCorrect ? 'bg-white/30' : 'bg-black/20'}`}
                          >
                            {a.isCorrect ? <Check className="w-4 h-4 text-white" /> : <X className="w-4 h-4 text-white/60" />}
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="px-6 py-6 md:px-8 border-b border-gray-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 text-center">أختام جواز سفرك</p>
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        {answers.map((a, i) => (
                          <PassportStamp
                            key={i}
                            theme={scenarioThemes[i % scenarioThemes.length]}
                            label={scenarios[i]?.titleAr || ''}
                            index={i}
                            isCorrect={a.isCorrect}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="px-6 py-8 md:px-8">
                      <GuideMessage message={guideDialogues.leadCapture} />

                      <div className="space-y-4">
                        <div>
                          <div className="relative">
                            <input
                              type="text"
                              value={leadForm.name}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, name: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.name; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.name ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="الاسم الكامل"
                            />
                            <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.name && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.name}</p>}
                        </div>

                        <div>
                          <div className="relative">
                            <input
                              type="email"
                              value={leadForm.email}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, email: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.email; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.email ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="البريد الإلكتروني"
                              dir="ltr"
                            />
                            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.email && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.email}</p>}
                        </div>

                        <div>
                          <div className="relative">
                            <input
                              type="tel"
                              value={leadForm.phone}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, phone: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.phone; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.phone ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="رقم الهاتف / واتساب"
                              dir="ltr"
                            />
                            <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.phone && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.phone}</p>}
                        </div>

                        {submitError && (
                          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium">
                            {submitError}
                          </div>
                        )}

                        <motion.button
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleSubmit}
                          disabled={isSubmitting}
                          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5" />
                              <span>اكشف نتيجتك</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default Adventure;
