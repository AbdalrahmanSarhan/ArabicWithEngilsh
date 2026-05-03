import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, ChevronLeft, CheckCircle,
  Loader2, BookOpen, Trophy, Star, Sparkles, User, Mail, Phone,
  Globe, Check, X, Clock, Zap, Navigation, Volume2, VolumeX, Stamp,
  Award, MessageCircle, Footprints, Train, CloudDrizzle,
  Wind, Sun, Building2, Mic, Users, Banknote, Code, Bus, Ticket, Ruler
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useTrackContent } from '../hooks/useTrackContent';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import {
  initAudio, setMuted,
  startAmbient, stopAmbient,
  playCorrectSound, playWrongSound, playStampSound,
  playClickSound, playTransitionSound,
  playGuideVoice, stopGuideVoice
} from '../utils/adventureSounds';
import { getAdventureTheme, getThemeVariantForIndex, type AdventureTheme } from '../config/adventureThemes';

interface DisplayOption { textEn: string; textAr: string; }
interface RevealedFeedback { feedbackEn: string; feedbackAr: string; isCorrect: boolean; }
interface LearnedPhrase { phraseEn: string; meaningAr: string; example?: string; }

type QuestionType = 'multiple-choice' | 'mcq' | 'listening' | 'reading' | 'writing' | 'speaking' | 'fill-blank';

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
  imageUrl?: string;
  timeLabel?: string;
  questionType?: QuestionType;
  audioPromptEn?: string;
}

interface AdventureConfig {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  heroBadgeAr: string;
  heroTitleAr: string;
  heroSubtitleAr: string;
  heroImage: string;
  heroImageAlt: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  stationsLabelAr: string;
  stampLocationLabel: string;
  passportTitleAr: string;
  passportSubtitleAr: string;
  ctaButtonAr: string;
  loadingTextAr: string;
  completionTitleAr: string;
  guideName: string;
  guideRoleAr: string;
  guideAvatar: string;
  introDialogue: string;
  scenarioDialogues: string[];
  correctReactions: string[];
  wrongReactions: string[];
  leadCaptureDialogue: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  durationMinutes: number;
}

type Phase = 'intro' | 'traveling' | 'scenario' | 'lead-capture';

const iconMap: Record<string, React.ElementType> = {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, Globe, BookOpen, Star, Footprints, Train,
  Wind, Sun, Building2, Mic, Users, Banknote, Code, Bus, Ticket, Ruler,
  Phone, Mail, MessageCircle, CloudDrizzle, Award, Trophy, Sparkles,
};

function getIconComponent(name: string | undefined, fallbackIdx: number = 0): React.ElementType {
  if (name && iconMap[name]) return iconMap[name];
  const fallbacks = [Plane, Hotel, Coffee, ShoppingBag, UtensilsCrossed, Car, AlertTriangle];
  return fallbacks[fallbackIdx % fallbacks.length];
}

const TypewriterText: React.FC<{ text: string; speed?: number; onDone?: () => void }> = ({ text, speed = 30, onDone }) => {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed(''); setDone(false);
    let i = 0;
    const timer = setInterval(() => {
      i++; setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(timer); setDone(true); onDone?.(); }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);
  return (<span>{displayed}{!done && <span className="inline-block w-0.5 h-4 bg-current animate-pulse ml-0.5 align-middle" />}</span>);
};

const GuideMessage: React.FC<{ message: string; delay?: number; speak?: boolean; guideName: string; guideRoleAr: string; guideAvatar: string; theme?: AdventureTheme }> = ({ message, delay = 0, speak = true, guideName, guideRoleAr, guideAvatar, theme }) => {
  const [show, setShow] = useState(delay === 0);
  const voicePlayedRef = useRef(false);
  const messageRef = useRef(message);
  useEffect(() => { messageRef.current = message; voicePlayedRef.current = false; }, [message]);
  useEffect(() => {
    if (delay > 0) { const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t); }
  }, [delay]);
  useEffect(() => {
    if (show && speak && !voicePlayedRef.current) {
      voicePlayedRef.current = true;
      stopGuideVoice();
      const timer = setTimeout(() => { playGuideVoice(messageRef.current); }, 150);
      return () => clearTimeout(timer);
    }
  }, [show, message, speak]);
  if (!show) return null;
  const nameColor = theme?.guideNameColor || 'text-blue-500 dark:text-blue-400';
  const bubbleBg = theme?.guideMessageBg || 'bg-blue-50 dark:bg-blue-900/30';
  const bubbleBorder = theme?.guideMessageBorder || 'border-blue-100 dark:border-blue-800/50';
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="flex items-start gap-3 mb-5">
      <div className="relative shrink-0">
        <img src={guideAvatar} alt={`${guideName} - ${guideRoleAr}`} className="w-11 h-11 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-lg" />
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white dark:border-slate-800" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[10px] font-bold mb-1 ${nameColor}`}>{guideName} — {guideRoleAr}</p>
        <div className={`relative rounded-2xl rounded-tr-sm px-4 py-3 border ${bubbleBg} ${bubbleBorder}`}>
          <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
            <TypewriterText text={message} speed={25} />
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const PassportStamp: React.FC<{ icon: React.ElementType; stampColor: string; label: string; index: number; isCorrect: boolean }> = ({ icon: IconComp, stampColor, label, index, isCorrect }) => (
  <motion.div initial={{ scale: 3, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: Math.random() * 16 - 8, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: index * 0.15 }} className="relative">
    <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br ${stampColor} p-0.5 shadow-lg`}>
      <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex flex-col items-center justify-center">
        <IconComp className="w-5 h-5 md:w-6 md:h-6 text-primary-500" />
        <span className="text-[7px] md:text-[8px] font-bold text-gray-500 dark:text-gray-400 mt-0.5 leading-none">{label}</span>
      </div>
    </div>
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: index * 0.15 + 0.3 }} className={`absolute -top-1 -left-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] ${isCorrect ? 'bg-green-500' : 'bg-red-400'}`}>
      {isCorrect ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
    </motion.div>
  </motion.div>
);

function getTimeOfDayMeta(timeLabel: string | undefined) {
  const normalized = (timeLabel || '')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const hourMatch = normalized.match(/(\d{1,2})/);
  const hour = hourMatch ? parseInt(hourMatch[1], 10) : 12;
  if (hour >= 5 && hour < 9) return { hour, period: 'الصباح الباكر', overlay: 'from-orange-300/35 via-rose-200/15 to-blue-900/30', sky: '#fda770', icon: '🌅' };
  if (hour >= 9 && hour < 12) return { hour, period: 'صباحاً', overlay: 'from-sky-300/25 via-transparent to-blue-900/20', sky: '#7dc8f0', icon: '☀️' };
  if (hour >= 12 && hour < 15) return { hour, period: 'وقت الظهيرة', overlay: 'from-amber-100/15 via-transparent to-blue-900/15', sky: '#ffd87a', icon: '🌤️' };
  if (hour >= 15 && hour < 18) return { hour, period: 'بعد الظهر', overlay: 'from-amber-300/25 via-orange-200/10 to-blue-900/30', sky: '#ffb066', icon: '🌥️' };
  if (hour >= 18 && hour < 20) return { hour, period: 'ساعة الغروب', overlay: 'from-orange-500/35 via-pink-400/15 to-purple-900/45', sky: '#ff7849', icon: '🌇' };
  if (hour >= 20 && hour < 23) return { hour, period: 'مساءً', overlay: 'from-indigo-700/40 via-purple-900/30 to-slate-950/55', sky: '#3a4a8a', icon: '🌃' };
  return { hour, period: 'منتصف الليل', overlay: 'from-slate-900/55 via-indigo-950/45 to-black/65', sky: '#1a2050', icon: '🌙' };
}

const TravelTransition: React.FC<{ to: string; icon: React.ElementType; toImage: string; transportIcon: React.ElementType; transportLabelAr: string; transportMinutes: number; onComplete: () => void }> = ({ to, icon: DestIcon, toImage, transportIcon: TransportIcon, transportLabelAr, transportMinutes, onComplete }) => {
  const reducedMotion = useReducedMotion();
  useEffect(() => { playTransitionSound(); const t = setTimeout(onComplete, reducedMotion ? 600 : 2800); return () => clearTimeout(t); }, [onComplete, reducedMotion]);
  return (
    <motion.div role="status" aria-live="polite" aria-label={`جارٍ الانتقال إلى ${to}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/95">
      <button
        type="button"
        onClick={onComplete}
        className="absolute top-6 left-6 z-20 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        aria-label="تخطّي الانتقال"
      >
        تخطّي ←
      </button>
      {toImage && <img src={toImage} alt={to} className="absolute inset-0 w-full h-full object-cover opacity-25 blur-md" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
      <div className="relative z-10 w-full max-w-lg mx-auto px-6 text-center">
        <motion.p initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-white/50 text-[11px] font-bold tracking-widest uppercase mb-3">In transit · في الطريق</motion.p>

        <div className="flex items-center justify-center gap-4 mb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
            <MapPin className="w-6 h-6 text-white/60" />
          </motion.div>
          <div className="flex-1 max-w-[140px] relative h-1 rounded-full bg-white/10 overflow-hidden">
            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.2, delay: 0.3 }} className="absolute inset-0 bg-gradient-to-r from-primary-400 via-primary-300 to-primary-200 origin-left" />
            <motion.div animate={{ x: ['-30px', '140px'] }} transition={{ duration: 2.2, delay: 0.3, ease: 'easeInOut' }} className="absolute -top-3 w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/40">
              <TransportIcon className="w-3.5 h-3.5 text-white" />
            </motion.div>
          </div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 1.4 }} className="w-14 h-14 rounded-2xl bg-primary-500/20 backdrop-blur-md flex items-center justify-center border border-primary-300/40">
            <DestIcon className="w-6 h-6 text-white" />
          </motion.div>
        </div>

        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-4">
          <TransportIcon className="w-3.5 h-3.5 text-primary-300" />
          <span className="text-white/85 text-[11px] font-medium">{transportLabelAr}</span>
          <span className="w-1 h-1 rounded-full bg-white/30" />
          <span className="text-white/85 text-[11px] font-bold">~{transportMinutes} دقيقة</span>
        </motion.div>

        <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.6 }} className="text-white/55 text-xs font-medium mb-1">المحطة التالية</motion.p>
        <motion.h3 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.8 }} className="text-2xl font-black font-cairo text-white drop-shadow-lg">{to}</motion.h3>
      </div>
    </motion.div>
  );
};

const Adventure: React.FC = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const [phase, setPhase] = useState<Phase>('intro');
  const [adventure, setAdventure] = useState<AdventureConfig | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [revealedFeedbacks, setRevealedFeedbacks] = useState<RevealedFeedback[] | null>(null);
  const [, setCorrectIndex] = useState<number | null>(null);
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
  const [travelingTo, setTravelingTo] = useState<{ to: string; toIconIdx: number; toImage: string; nextIdx: number } | null>(null);
  const [guideReaction, setGuideReaction] = useState<string | null>(null);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [listenPromptPlayed, setListenPromptPlayed] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [promptSpeaking, setPromptSpeaking] = useState(false);
  const reducedMotion = useReducedMotion();

  const handleSpeakOption = useCallback((text: string, idx: number) => {
    if (!text) return;
    // stopGuideVoice() drops the previous end-callback without firing it, so
    // also clear any in-flight "prompt is speaking" flag from a listening
    // scenario to avoid leaving its play button stuck disabled.
    setPromptSpeaking(false);
    stopGuideVoice();
    setSpeakingIdx(idx);
    playGuideVoice(text, () => setSpeakingIdx(null)).catch(() => setSpeakingIdx(null));
  }, []);

  useEffect(() => {
    if (!adventure) return;
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: adventure.seoTitle,
      description: adventure.seoDescription,
      canonical: `${baseUrl}/adventure${slug ? `/${slug}` : ''}`,
      keywords: adventure.seoKeywords || [],
    });
    return () => { cleanupSEO(); stopAmbient(); stopGuideVoice(); };
  }, [adventure, slug]);

  // Hard-stop all adventure audio when this page unmounts (back button, route
  // change, navbar link, etc.). Without this, the guide TTS clip keeps
  // playing in the background after the user leaves the adventure.
  useEffect(() => {
    return () => { stopGuideVoice(); stopAmbient(); };
  }, []);

  // Track this adventure for the student's "continue from where you left off" card.
  useTrackContent(
    adventure
      ? { type: 'adventure', id: adventure.id, slug: adventure.slug, title: adventure.titleAr }
      : null
  );

  useEffect(() => {
    let cancelled = false;
    const fetchConfig = async () => {
      try {
        setLoading(true);
        setNotFound(false);
        const url = slug ? `/api/adventure/config/${encodeURIComponent(slug)}` : '/api/adventure/config';
        const res = await fetch(url);
        if (cancelled) return;
        if (res.status === 404) { setNotFound(true); return; }
        if (res.ok) {
          const data = await res.json();
          setAdventure(data.adventure);
          setScenarios(data.scenarios);
        }
      } catch {} finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchConfig();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    if (phase === 'scenario' && audioEnabled) startAmbient(currentIdx);
    if (phase === 'lead-capture' || phase === 'finished' || phase === 'intro') {
      stopAmbient();
      stopGuideVoice();
    }
    return () => {};
  }, [phase, currentIdx, audioEnabled]);

  const currentScenario = scenarios[currentIdx];
  const totalScenarios = scenarios.length;
  const score = answers.filter(a => a.isCorrect).length;
  const advTheme = getAdventureTheme(adventure?.slug);
  const currentVariant = getThemeVariantForIndex(advTheme, currentIdx);
  const WeatherIcon = getIconComponent(advTheme.weatherIconName, 0);
  const currentIcon = currentScenario ? getIconComponent(currentScenario.icon, currentIdx) : Plane;
  const currentImage = currentScenario?.imageUrl || '';
  const currentTimeLabel = currentScenario?.timeLabel || '';

  const enableAudio = () => { initAudio(); setAudioEnabled(true); };
  const toggleMute = () => { const newMuted = !muted; setMutedState(newMuted); setMuted(newMuted); };

  const handleSelectOption = async (idx: number) => {
    if (revealed || checking || !currentScenario || !adventure) return;
    setSelectedOption(idx);
    setChecking(true);
    if (audioEnabled) playClickSound();
    try {
      const res = await fetch('/api/adventure/check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId: currentScenario.id, selectedOption: idx }),
      });
      const data = await res.json();
      if (res.ok) {
        setRevealedFeedbacks(data.feedbacks);
        setCorrectIndex(data.correctIndex);
        setRevealed(true);
        setAnswers(prev => [...prev, {
          scenarioId: currentScenario.id, selectedOption: idx,
          isCorrect: data.isCorrect, category: currentScenario.titleEn,
        }]);
        if (audioEnabled) { if (data.isCorrect) playCorrectSound(); else playWrongSound(); }
        const reactions = data.isCorrect ? (adventure.correctReactions || []) : (adventure.wrongReactions || []);
        if (reactions.length > 0) {
          setGuideReaction(reactions[Math.floor(Math.random() * reactions.length)]);
        }
      }
    } catch { setSelectedOption(null); }
    finally { setChecking(false); }
  };

  const handleNext = () => {
    stopGuideVoice();
    if (currentIdx < totalScenarios - 1) {
      setShowStamp(true);
      if (audioEnabled) playStampSound();
      setTimeout(() => {
        setShowStamp(false);
        const nextIdx = currentIdx + 1;
        const next = scenarios[nextIdx];
        setTravelingTo({
          to: next.titleAr,
          toIconIdx: nextIdx,
          toImage: next.imageUrl || '',
          nextIdx
        });
      }, 1200);
    } else {
      setShowStamp(true);
      if (audioEnabled) playStampSound();
      setTimeout(() => { setShowStamp(false); stopAmbient(); setPhase('lead-capture'); }, 1200);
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
    setListenPromptPlayed(false);
    setShowTranscript(false);
    setPromptSpeaking(false);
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
    if (!validateForm() || !adventure) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/adventure/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadForm.name.trim(),
          email: leadForm.email.toLowerCase().trim(),
          phone: leadForm.phone ? leadForm.phone.trim() : null,
          answers,
          adventureId: adventure.id,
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
    } catch { setSubmitError('حدث خطأ في الاتصال'); }
    finally { setIsSubmitting(false); }
  };

  const trackStart = useCallback(() => {
    if (!adventure) return;
    const sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    fetch('/api/adventure/start', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, adventureId: adventure.id }),
    }).catch(() => {});
  }, [adventure]);

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen doodle-bg relative" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main className="relative z-10 container-responsive pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
              <Plane className="w-12 h-12 text-primary-500 animate-bounce" />
              <p className="text-sketch-pencil dark:text-gray-400 font-bold text-lg">{adventure?.loadingTextAr || 'جارٍ تحميل رحلتك...'}</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (notFound || !adventure) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen doodle-bg relative" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main className="relative z-10 container-responsive pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">المغامرة غير موجودة</h2>
              <p className="text-sketch-pencil dark:text-gray-400 mb-6">عذراً، لم نتمكن من العثور على هذه المغامرة</p>
              <button onClick={() => navigate('/adventure')} className="sketch-button px-6 py-2.5 text-sm">
                <Plane className="w-4 h-4 ml-1" />
                المغامرة الافتراضية
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen relative" dir="rtl">
        {phase === 'intro' && (<div className={`fixed inset-0 -z-10 ${advTheme.introBgClass}`} />)}
        {(phase === 'scenario' || phase === 'traveling') && (() => {
          const tod = getTimeOfDayMeta(currentTimeLabel);
          const SceneIcon = currentIcon;
          return (
            <>
              <div className="fixed inset-0 -z-10 bg-slate-900 transition-colors duration-700" style={{ backgroundColor: tod.sky }} />
              {currentImage ? (
                <motion.div
                  key={`bg-${currentIdx}`}
                  initial={{ opacity: 0, scale: reducedMotion ? 1 : 1.08 }}
                  animate={{ opacity: 1, scale: reducedMotion ? 1 : 1.18 }}
                  transition={reducedMotion ? { opacity: { duration: 0.4 } } : { opacity: { duration: 1.0 }, scale: { duration: 28, ease: 'linear' } }}
                  className="fixed inset-0 -z-10"
                >
                  <img src={currentImage} alt="" aria-hidden="true" className="w-full h-full object-cover" />
                </motion.div>
              ) : (
                <motion.div
                  key={`bg-fallback-${currentIdx}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className={`fixed inset-0 -z-10 bg-gradient-to-br ${currentVariant.gradient}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.07]">
                    {React.createElement(SceneIcon, { className: 'w-[60vmin] h-[60vmin] text-white' })}
                  </div>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_85%,rgba(0,0,0,0.35),transparent_60%)]" />
                </motion.div>
              )}
              <div className={`fixed inset-0 -z-10 bg-gradient-to-b ${tod.overlay} transition-all duration-700`} />
              <div className="fixed inset-0 -z-10 bg-gradient-to-t from-black/55 via-black/20 to-black/30 dark:from-black/75 dark:via-black/40 dark:to-black/45" />
            </>
          );
        })()}
        {phase === 'lead-capture' && (<div className={`fixed inset-0 -z-10 ${advTheme.leadCaptureBgClass}`} />)}
        {phase !== 'intro' && <div className="fixed inset-0 doodle-bg -z-10 opacity-30" />}
        {phase === 'intro' && <div className="fixed inset-0 doodle-bg -z-10 opacity-20" />}

        <AnimatePresence>
          {travelingTo && (() => {
            const fromIcon = scenarios[travelingTo.nextIdx - 1]?.icon || 'Plane';
            const toIcon = scenarios[travelingTo.nextIdx]?.icon || 'MapPin';
            const leg = advTheme.transportFor(fromIcon, toIcon);
            const TIcon = getIconComponent(leg.iconName, 0);
            return (
              <TravelTransition
                to={travelingTo.to}
                icon={getIconComponent(toIcon, travelingTo.nextIdx)}
                toImage={travelingTo.toImage}
                transportIcon={TIcon}
                transportLabelAr={leg.labelAr}
                transportMinutes={leg.minutes}
                onComplete={handleTravelComplete}
              />
            );
          })()}
        </AnimatePresence>

        <AnimatePresence>
          {showStamp && answers.length > 0 && currentScenario && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
              <motion.div initial={{ scale: 4, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ type: 'spring', stiffness: 250, damping: 18 }} className="text-center">
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${currentVariant.stampColor} p-1 shadow-2xl mx-auto`}>
                  <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex flex-col items-center justify-center border-4 border-dashed border-gray-200 dark:border-slate-600">
                    {React.createElement(currentIcon, { className: 'w-10 h-10 text-primary-500 mb-1' })}
                    <span className="text-[10px] font-black text-gray-600 dark:text-gray-300">{currentScenario.titleAr}</span>
                    <span className="text-[8px] text-gray-400 mt-0.5">{adventure.stampLocationLabel}</span>
                  </div>
                </div>
                <motion.p initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="text-white font-bold text-sm mt-4 drop-shadow-lg flex items-center justify-center gap-2">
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
          <motion.button initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} onClick={toggleMute} className="fixed bottom-6 left-6 z-30 w-11 h-11 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:scale-110 transition-transform" title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>
            {muted ? <VolumeX className="w-5 h-5 text-gray-400" /> : <Volume2 className="w-5 h-5 text-blue-500" />}
          </motion.button>
        )}

        {phase === 'scenario' && answers.length > 0 && (
          <motion.button initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} onClick={() => setShowPassport(!showPassport)} className="fixed bottom-6 left-20 z-30 w-11 h-11 rounded-full bg-white dark:bg-slate-800 shadow-lg border border-gray-200 dark:border-slate-700 flex items-center justify-center hover:scale-110 transition-transform" title="جواز السفر">
            <Stamp className="w-5 h-5 text-primary-500" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center">{answers.length}</span>
          </motion.button>
        )}

        <AnimatePresence>
          {showPassport && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowPassport(false)}>
              <motion.div initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 50 }} onClick={e => e.stopPropagation()} className={`rounded-2xl p-6 shadow-2xl max-w-sm w-full border border-white/10 ${advTheme.passportBgClass}`}>
                <div className="text-center mb-5">
                  <Stamp className={`w-8 h-8 mx-auto ${advTheme.passportTextClass}`} />
                  <h3 className="text-white font-bold text-lg mt-2">{adventure.passportTitleAr}</h3>
                  <p className={`text-xs ${advTheme.passportTextClass}`}>{adventure.passportSubtitleAr}</p>
                </div>
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {scenarios.map((sc, i) => {
                    const completed = i < answers.length;
                    const Icon = getIconComponent(sc.icon, i);
                    const variant = getThemeVariantForIndex(advTheme, i);
                    return (
                      <div key={sc.id} className="flex flex-col items-center">
                        {completed ? (
                          <PassportStamp icon={Icon} stampColor={variant.stampColor} label={sc.titleAr} index={i} isCorrect={answers[i]?.isCorrect || false} />
                        ) : (
                          <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-dashed flex items-center justify-center ${advTheme.passportSlotBorder}`}>
                            <Icon className={`w-5 h-5 ${advTheme.passportSlotIcon}`} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="text-center">
                  <p className={`text-xs ${advTheme.passportSubtextClass}`}>{answers.length} من {totalScenarios} أختام</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">
            <AnimatePresence mode="wait">
              {phase === 'intro' && (
                <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <div className="relative -mx-4 sm:-mx-6 md:-mx-0 overflow-hidden rounded-none md:rounded-3xl bg-black shadow-2xl">
                    <div className="relative min-h-[50vh] md:min-h-[55vh] flex items-end overflow-hidden">
                      <img src={adventure.heroImage} alt={adventure.heroImageAlt} className="absolute inset-0 w-full h-full object-cover scale-105" style={{ animation: 'slowZoom 20s ease-in-out infinite alternate' }} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20" />
                      <div className="relative z-10 w-full px-5 pb-8 md:px-10 md:pb-10 text-center">
                        <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-white/90 mb-4">
                          <Globe className="w-3.5 h-3.5" />
                          {adventure.heroBadgeAr}
                        </motion.div>
                        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="text-4xl md:text-6xl font-black font-cairo text-white mb-2 drop-shadow-2xl leading-tight">
                          {adventure.heroTitleAr}
                        </motion.h1>
                        <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="text-white text-sm md:text-lg font-semibold max-w-md mx-auto" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.85), 0 0 16px rgba(0,0,0,0.6)' }}>
                          {adventure.heroSubtitleAr}
                        </motion.p>
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }} className="flex items-center justify-center gap-4 mt-5 text-white/60 text-xs">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {totalScenarios} مواقف</span>
                          <span className="w-1 h-1 rounded-full bg-white/30" />
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {adventure.durationMinutes} دقائق</span>
                          <span className="w-1 h-1 rounded-full bg-white/30" />
                          <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> أصوات حقيقية</span>
                        </motion.div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 px-5 py-6 md:px-8 md:py-8">
                      <GuideMessage message={adventure.introDialogue} delay={800} guideName={adventure.guideName} guideRoleAr={adventure.guideRoleAr} guideAvatar={adventure.guideAvatar} theme={advTheme} />

                      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1 }} className={`relative p-4 md:p-5 rounded-2xl border dark:border-slate-700 mb-6 bg-gradient-to-l from-gray-50 to-white dark:from-slate-800 dark:to-slate-800/80 border-gray-200`}>
                        <div className={`absolute -top-2.5 right-4 text-white text-[9px] font-black px-3 py-0.5 rounded-full tracking-wide bg-gradient-to-r ${advTheme.primaryGradient}`}>
                          {advTheme.passLabel}
                        </div>
                        <div className="flex items-center justify-between pt-3">
                          <div className="text-right">
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">From</p>
                            <p className="text-xl md:text-2xl font-black text-gray-800 dark:text-white leading-none">{adventure.fromCode}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{adventure.fromCity}</p>
                          </div>
                          <div className="flex-1 flex items-center justify-center px-3 md:px-6">
                            <div className="flex items-center gap-1 w-full">
                              <div className={`h-[2px] flex-1 rounded bg-gradient-to-l ${advTheme.primaryGradient} opacity-60`} />
                              <motion.div animate={{ x: [-8, 8, -8] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} className={`rounded-full p-1.5 bg-gradient-to-br ${advTheme.primaryGradient}`}>
                                <Plane className="w-4 h-4 text-white -rotate-90" />
                              </motion.div>
                              <div className={`h-[2px] flex-1 rounded border-dashed bg-gradient-to-r ${advTheme.primaryGradient} opacity-60`} />
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="text-[9px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">To</p>
                            <p className="text-xl md:text-2xl font-black text-gray-800 dark:text-white leading-none">{adventure.toCode}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{adventure.toCity}</p>
                          </div>
                        </div>
                      </motion.div>

                      <motion.div initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.1 }} className="mb-6">
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-3 text-center uppercase tracking-wider">{adventure.stationsLabelAr}</p>
                        <div className={`grid gap-1.5 md:gap-2`} style={{ gridTemplateColumns: `repeat(${Math.max(1, scenarios.length)}, minmax(0, 1fr))` }}>
                          {scenarios.map((sc, i) => (
                            <motion.div key={sc.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2 + i * 0.06, type: 'spring', stiffness: 200 }} className="flex flex-col items-center gap-1">
                              <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-xl overflow-hidden border-2 border-white dark:border-slate-700 shadow-md">
                                {sc.imageUrl ? (
                                  <img src={sc.imageUrl} alt={sc.titleAr} className="w-full h-full object-cover" loading="lazy" />
                                ) : (
                                  <div className={`w-full h-full bg-gradient-to-br ${getThemeVariantForIndex(advTheme, i).gradient} flex items-center justify-center`}>
                                    {React.createElement(getIconComponent(sc.icon, i), { className: 'w-5 h-5 text-white' })}
                                  </div>
                                )}
                              </div>
                              <span className="text-[8px] md:text-[9px] font-bold text-gray-600 dark:text-gray-300 leading-none text-center">{sc.titleAr}</span>
                              {sc.timeLabel && (<span className="text-[7px] text-gray-400 dark:text-gray-500 leading-none hidden md:block">{sc.timeLabel.replace(/^الساعة\s*/, '')}</span>)}
                            </motion.div>
                          ))}
                        </div>
                        <div className="mt-2 h-1 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: 1.5, duration: 1.5, ease: 'easeOut' }} className={`h-full bg-gradient-to-r ${advTheme.primaryGradient} rounded-full`} />
                        </div>
                      </motion.div>

                      <motion.button initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.6 }} whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.97 }}
                        onClick={() => { enableAudio(); trackStart(); setPhase('scenario'); }}
                        className={`w-full relative overflow-hidden bg-gradient-to-r ${advTheme.ctaGradient} ${advTheme.ctaHoverGradient} text-white font-bold text-base md:text-lg py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 group`}>
                        <motion.span animate={{ x: [0, -3, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                          <Plane className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                        </motion.span>
                        <span>{adventure.ctaButtonAr}</span>
                        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                      </motion.button>

                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }} className="flex items-center justify-center gap-4 mt-4 text-[10px] text-gray-400">
                        <span className="flex items-center gap-1"><Volume2 className="w-3 h-3" /> مرافقة صوتية ذكية</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> مجاني تماماً</span>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )}

              {phase === 'scenario' && currentScenario && (() => {
                const tod = getTimeOfDayMeta(currentTimeLabel);
                let dayNumber = 1;
                for (let i = 0; i <= currentIdx; i++) {
                  if (i === 0) continue;
                  const prevHour = getTimeOfDayMeta(scenarios[i - 1]?.timeLabel).hour;
                  const curHour = getTimeOfDayMeta(scenarios[i]?.timeLabel).hour;
                  if (curHour < prevHour) dayNumber += 1;
                }
                const cityLabel = adventure.stampLocationLabel || adventure.titleAr;
                return (
                <motion.div key={`scenario-${currentIdx}`} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-3 flex items-center justify-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 shadow-lg shadow-black/30 ring-1 ring-black/10">
                      <span className="text-base leading-none">{tod.icon}</span>
                      <div className="flex items-center gap-1.5 text-white">
                        <MapPin className="w-3 h-3 opacity-80" />
                        <span className="text-[11px] font-bold tracking-tight">{cityLabel}</span>
                      </div>
                      <span className="w-1 h-1 rounded-full bg-white/40" />
                      <span className="text-[10px] font-medium text-white/85">اليوم {dayNumber}</span>
                      <span className="w-1 h-1 rounded-full bg-white/40" />
                      <span className="text-[10px] font-medium text-white/85">{tod.period}</span>
                      {currentTimeLabel && (<>
                        <span className="w-1 h-1 rounded-full bg-white/40" />
                        <span className="text-[10px] font-bold text-white">{currentTimeLabel.replace(/^الساعة\s*/, '')}</span>
                      </>)}
                      <span className="w-1 h-1 rounded-full bg-white/40 hidden sm:block" />
                      {advTheme.showWeather && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium text-white/85">
                          <WeatherIcon className="w-3 h-3" />{advTheme.weatherTemp}
                        </span>
                      )}
                    </div>
                  </motion.div>

                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/85 dark:bg-slate-800/85 backdrop-blur-md border border-white/40 dark:border-slate-700/60 shadow-sm">
                        {React.createElement(currentIcon, { className: 'w-4 h-4 text-primary-500' })}
                        <span className="text-[11px] font-bold text-gray-700 dark:text-gray-200">الموقف {currentIdx + 1} من {totalScenarios}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-white/85 dark:bg-slate-800/85 backdrop-blur-md rounded-full px-2.5 py-1 shadow-sm border border-white/40 dark:border-slate-700/60">
                          <Trophy className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{score}/{answers.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalScenarios }).map((_, i) => (
                        <div key={i} className="flex-1 relative">
                          <div className={`h-2 rounded-full transition-all duration-500 ${
                            i < currentIdx ? 'bg-green-400 dark:bg-green-500' :
                            i === currentIdx ? `bg-gradient-to-r ${currentVariant.gradient}` :
                            'bg-gray-200 dark:bg-gray-700'
                          }`} />
                          {i < currentIdx && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-green-400 flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-white" />
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {adventure.scenarioDialogues && adventure.scenarioDialogues.length > 0 && (
                    <GuideMessage
                      message={adventure.scenarioDialogues[currentIdx % adventure.scenarioDialogues.length]}
                      key={`guide-intro-${currentIdx}`}
                      guideName={adventure.guideName} guideRoleAr={adventure.guideRoleAr} guideAvatar={adventure.guideAvatar}
                      theme={advTheme}
                    />
                  )}

                  <div className="rounded-2xl overflow-hidden bg-white/92 dark:bg-slate-800/90 backdrop-blur-xl shadow-2xl shadow-black/30 border border-white/40 dark:border-slate-700/60 ring-1 ring-black/5">
                    <div className="relative px-5 py-4 md:px-7 md:py-5 bg-gradient-to-r from-black/85 via-black/70 to-black/55 overflow-hidden">
                      <div className="relative z-10 flex items-center gap-3">
                        <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200 }} className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 shadow-lg flex-shrink-0">
                          {React.createElement(currentIcon, { className: 'w-5 h-5 text-white drop-shadow-lg' })}
                        </motion.div>
                        <div className="min-w-0">
                          <h2 className="text-lg md:text-xl font-bold font-cairo text-white drop-shadow truncate">{currentScenario.titleAr}</h2>
                          <p className="text-[11px] text-white/80 font-medium truncate" dir="ltr">{currentScenario.titleEn}</p>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-5 md:px-7 md:py-6">
                      {(() => {
                        const rawType = (currentScenario.questionType as QuestionType) || 'multiple-choice';
                        const qType: QuestionType = rawType === 'mcq' ? 'multiple-choice' : rawType;
                        const audioText = currentScenario.audioPromptEn || currentScenario.descriptionEn;
                        const playPrompt = () => {
                          if (!audioText) return;
                          // stopGuideVoice() clears the end-callback without firing it,
                          // so we manually reset promptSpeaking before kicking off a new
                          // playback to avoid getting stuck in the "speaking" state.
                          setPromptSpeaking(false);
                          stopGuideVoice();
                          setPromptSpeaking(true);
                          playGuideVoice(audioText, () => setPromptSpeaking(false))
                            .catch(() => setPromptSpeaking(false));
                          setListenPromptPlayed(true);
                        };

                        if (qType === 'listening') {
                          return (
                            <div className="mb-5">
                              <div className="relative p-5 rounded-xl border-2 border-dashed border-blue-200 dark:border-blue-700/60 bg-blue-50/60 dark:bg-blue-900/20">
                                <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <Volume2 className="w-2.5 h-2.5" />سؤال استماع
                                  </span>
                                </div>
                                <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-3 pt-1">{currentScenario.descriptionAr}</p>
                                <div className="flex items-center gap-3 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={playPrompt}
                                    disabled={promptSpeaking}
                                    className={`min-h-[44px] flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-base text-white bg-gradient-to-br ${advTheme.primaryGradient} shadow-lg hover:shadow-xl active:scale-95 transition-all disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900`}
                                    aria-label={listenPromptPlayed ? 'استمع للسؤال مرة أخرى' : 'استمع للسؤال'}
                                  >
                                    <Volume2 aria-hidden="true" className={`w-5 h-5 ${promptSpeaking ? 'animate-pulse' : ''}`} />
                                    {listenPromptPlayed ? 'استمع مرة أخرى' : 'اضغط واستمع'}
                                  </button>
                                  {listenPromptPlayed && (
                                    <button
                                      type="button"
                                      onClick={() => setShowTranscript(s => !s)}
                                      aria-expanded={showTranscript}
                                      className="min-h-[44px] px-2 text-sm font-semibold text-gray-700 dark:text-gray-200 underline decoration-dashed underline-offset-4 hover:text-gray-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                                    >
                                      {showTranscript ? 'إخفاء النص' : 'إظهار النص الإنجليزي'}
                                    </button>
                                  )}
                                </div>
                                {listenPromptPlayed && showTranscript && (
                                  <motion.p
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-3 text-sm text-gray-700 dark:text-gray-200 leading-relaxed bg-white/70 dark:bg-slate-800/40 rounded-lg p-3 border border-blue-100 dark:border-blue-800/40"
                                    dir="ltr"
                                  >
                                    {audioText}
                                  </motion.p>
                                )}
                                {!listenPromptPlayed && (
                                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                                    استمع جيداً ثم اختر الإجابة الأنسب من الخيارات بالأسفل.
                                  </p>
                                )}
                              </div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-5 mb-3 flex items-center gap-1.5">
                                <Zap aria-hidden="true" className="w-4 h-4" />اختر الرد المناسب لما سمعت:
                              </p>
                            </div>
                          );
                        }

                        if (qType === 'fill-blank') {
                          const parts = currentScenario.descriptionEn.split(/_{2,}/);
                          return (
                            <div className="mb-5">
                              <div className="relative p-4 rounded-xl border-2 border-dashed border-amber-200 dark:border-amber-700/60 bg-amber-50/60 dark:bg-amber-900/20">
                                <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <BookOpen className="w-2.5 h-2.5" />أكمل الفراغ
                                  </span>
                                </div>
                                <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-3 pt-1">{currentScenario.descriptionAr}</p>
                                <p className="text-lg font-semibold text-gray-800 dark:text-white leading-loose" dir="ltr">
                                  {parts.length > 1 ? (
                                    parts.map((part, i) => (
                                      <React.Fragment key={i}>
                                        {part}
                                        {i < parts.length - 1 && (
                                          <span className={`inline-block mx-1 px-3 py-0.5 rounded-md font-bold text-white bg-gradient-to-br ${advTheme.primaryGradient} align-middle`}>
                                            ___
                                          </span>
                                        )}
                                      </React.Fragment>
                                    ))
                                  ) : (
                                    <span className="italic text-gray-500">{currentScenario.descriptionEn}</span>
                                  )}
                                </p>
                              </div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-5 mb-3 flex items-center gap-1.5">
                                <Zap aria-hidden="true" className="w-4 h-4" />اختر ما يكمل الجملة:
                              </p>
                            </div>
                          );
                        }

                        if (qType === 'reading') {
                          return (
                            <div className="mb-5">
                              <div className="relative p-5 rounded-xl border-2 border-dashed border-emerald-200 dark:border-emerald-700/60 bg-emerald-50/60 dark:bg-emerald-900/20">
                                <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <BookOpen className="w-2.5 h-2.5" />سؤال قراءة
                                  </span>
                                </div>
                                <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-3 pt-1">{currentScenario.descriptionAr}</p>
                                <div className="p-4 rounded-lg bg-white dark:bg-slate-800/60 border border-emerald-100 dark:border-emerald-800/40" dir="ltr">
                                  <p className="text-lg text-gray-800 dark:text-white leading-loose font-serif">
                                    {currentScenario.descriptionEn}
                                  </p>
                                </div>
                                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                                  اقرأ بتمعّن ثم اختر الإجابة الأنسب.
                                </p>
                              </div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-5 mb-3 flex items-center gap-1.5">
                                <Zap aria-hidden="true" className="w-4 h-4" />اختر إجابتك بناءً على ما قرأت:
                              </p>
                            </div>
                          );
                        }

                        if (qType === 'writing') {
                          return (
                            <div className="mb-5">
                              <div className="relative p-5 rounded-xl border-2 border-dashed border-purple-200 dark:border-purple-700/60 bg-purple-50/60 dark:bg-purple-900/20">
                                <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <Code className="w-2.5 h-2.5" />سؤال كتابة
                                  </span>
                                </div>
                                <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-2 pt-1">{currentScenario.descriptionAr}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3" dir="ltr">{currentScenario.descriptionEn}</p>
                                <div className="p-3 rounded-lg bg-white/70 dark:bg-slate-800/40 border border-purple-100 dark:border-purple-800/40">
                                  <p className="text-sm text-purple-700 dark:text-purple-300 font-bold mb-1.5">✍️ جرّب أولاً</p>
                                  <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                                    اكتب إجابتك بالإنجليزية في ذهنك (أو على ورقة) ثم قارنها بالخيارات بالأسفل واختر الأقرب لما كتبت.
                                  </p>
                                </div>
                              </div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-5 mb-3 flex items-center gap-1.5">
                                <Zap aria-hidden="true" className="w-4 h-4" />اختر الإجابة الأقرب لما كتبت:
                              </p>
                            </div>
                          );
                        }

                        if (qType === 'speaking') {
                          return (
                            <div className="mb-5">
                              <div className="relative p-5 rounded-xl border-2 border-dashed border-rose-200 dark:border-rose-700/60 bg-rose-50/60 dark:bg-rose-900/20">
                                <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                  <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                    <Mic className="w-2.5 h-2.5" />سؤال محادثة
                                  </span>
                                </div>
                                <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-2 pt-1">{currentScenario.descriptionAr}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3" dir="ltr">{currentScenario.descriptionEn}</p>
                                <div className="p-3 rounded-lg bg-white/70 dark:bg-slate-800/40 border border-rose-100 dark:border-rose-800/40 flex items-start gap-3">
                                  <div aria-hidden="true" className="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                    <Mic className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="text-sm text-rose-700 dark:text-rose-300 font-bold mb-1">🎤 قُلها بصوت عالٍ</p>
                                    <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                                      انطق إجابتك بصوت عالٍ كما لو كنت في الموقف الحقيقي، ثم استمع لكل خيار من الخيارات بالأسفل واختر ما يشبه ردّك.
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-5 mb-3 flex items-center gap-1.5">
                                <Zap aria-hidden="true" className="w-4 h-4" />اختر الرد الأقرب لما قلت:
                              </p>
                            </div>
                          );
                        }

                        return (
                          <>
                            <div className="relative p-4 rounded-xl bg-gray-50 dark:bg-slate-700/50 border border-gray-100 dark:border-slate-600 mb-5">
                              <div className="absolute -top-2.5 right-4 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-gray-100 dark:border-slate-600">
                                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                  <Navigation className="w-2.5 h-2.5" />الموقف
                                </span>
                              </div>
                              <p className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mb-2 pt-1">{currentScenario.descriptionAr}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed" dir="ltr">{currentScenario.descriptionEn}</p>
                            </div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-300 mb-3 flex items-center gap-1.5">
                              <Zap aria-hidden="true" className="w-4 h-4" />اختر إجابتك:
                            </p>
                          </>
                        );
                      })()}

                      <div className="space-y-2.5 mb-5">
                        {currentScenario.options.map((opt, i) => {
                          const isSelected = selectedOption === i;
                          const feedback = revealedFeedbacks?.[i];
                          const isCorrectOpt = feedback?.isCorrect === true;
                          let cardStyle = `bg-white dark:bg-slate-700/50 border-gray-200 dark:border-slate-600 hover:shadow-md`;
                          if (revealed && feedback) {
                            if (isCorrectOpt) cardStyle = 'bg-green-50 dark:bg-green-900/20 border-green-400 dark:border-green-500 shadow-green-100 dark:shadow-none';
                            else if (isSelected && !isCorrectOpt) cardStyle = 'bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-500 shadow-red-100 dark:shadow-none';
                            else cardStyle = 'bg-gray-50 dark:bg-slate-700/30 border-gray-200 dark:border-slate-600 opacity-60';
                          }
                          return (
                            <motion.div key={i}
                              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
                              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                              transition={{ delay: reducedMotion ? 0 : i * 0.08 }}
                              className="relative"
                            >
                              <motion.button
                                whileHover={!revealed && !checking && !reducedMotion ? { scale: 1.01, x: -4 } : {}}
                                whileTap={!revealed && !checking && !reducedMotion ? { scale: 0.98 } : {}}
                                onClick={() => handleSelectOption(i)} disabled={revealed || checking}
                                aria-label={`الخيار ${String.fromCharCode(65 + i)}: ${opt.textEn}. الترجمة: ${opt.textAr}`}
                                className={`w-full text-right p-4 rounded-xl border-2 transition-all duration-200 ${cardStyle} ${!revealed && !checking ? 'cursor-pointer' : ''} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900`}>
                                <div className="flex items-start gap-3">
                                  <div aria-hidden="true" className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold transition-all ${
                                    revealed && isCorrectOpt ? 'bg-green-500 text-white shadow-sm' :
                                    revealed && isSelected && !isCorrectOpt ? 'bg-red-500 text-white shadow-sm' :
                                    isSelected ? `bg-gradient-to-br ${advTheme.primaryGradient} text-white shadow-sm` :
                                    'bg-gray-100 dark:bg-slate-600 text-gray-600 dark:text-gray-200'
                                  }`}>
                                    {revealed && isCorrectOpt ? <Check className="w-4 h-4" /> :
                                     revealed && isSelected && !isCorrectOpt ? <X className="w-4 h-4" /> :
                                     checking && isSelected ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                     String.fromCharCode(65 + i)}
                                  </div>
                                  <div className="flex-1 min-w-0 pl-12">
                                    <p className="text-base font-semibold text-gray-800 dark:text-white" dir="ltr">{opt.textEn}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{opt.textAr}</p>
                                    {revealed && feedback && (isSelected || isCorrectOpt) && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                        role="status" aria-live="polite"
                                        className="mt-2 pt-2 border-t border-dashed border-gray-200 dark:border-gray-600"
                                      >
                                        <p className={`text-sm leading-relaxed font-medium ${isCorrectOpt ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                                          {feedback.feedbackAr}
                                        </p>
                                      </motion.div>
                                    )}
                                  </div>
                                </div>
                              </motion.button>
                              <button
                                type="button"
                                aria-label={`استمع لنطق الخيار: ${opt.textEn}`}
                                title="استمع للنطق"
                                onClick={(e) => { e.stopPropagation(); handleSpeakOption(opt.textEn, i); }}
                                className={`absolute top-3 left-3 w-11 h-11 rounded-lg flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800 ${
                                  speakingIdx === i
                                    ? 'bg-blue-500 text-white shadow-sm animate-pulse'
                                    : 'bg-blue-50 dark:bg-slate-600 text-blue-600 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-slate-500'
                                }`}
                              >
                                <Volume2 aria-hidden="true" className="w-4 h-4" />
                              </button>
                            </motion.div>
                          );
                        })}
                      </div>

                      {revealed && (
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                          {guideReaction && (
                            <GuideMessage message={guideReaction} key={`guide-reaction-${currentIdx}-${answers.length}`} guideName={adventure.guideName} guideRoleAr={adventure.guideRoleAr} guideAvatar={adventure.guideAvatar} theme={advTheme} />
                          )}

                          <button onClick={() => setShowPhrases(!showPhrases)} className="w-full flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800/50 mb-4 hover:shadow-sm transition-all">
                            <div className="flex items-center gap-2">
                              <BookOpen className="w-5 h-5 text-indigo-500" />
                              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">العبارات المستفادة ({currentScenario.learnedPhrases.length})</span>
                            </div>
                            <ChevronLeft className={`w-4 h-4 text-indigo-500 transition-transform duration-200 ${showPhrases ? 'rotate-90' : ''}`} />
                          </button>

                          <AnimatePresence>
                            {showPhrases && (
                              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2 mb-4 overflow-hidden">
                                {currentScenario.learnedPhrases.map((phrase, i) => (
                                  <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="p-3 rounded-xl bg-white dark:bg-slate-700/50 border border-gray-100 dark:border-slate-600 shadow-sm">
                                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5" dir="ltr">
                                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />{phrase.phraseEn}
                                    </p>
                                    <p className="text-xs text-gray-700 dark:text-gray-200 mt-1">{phrase.meaningAr}</p>
                                    {phrase.example && (<p className="text-[10px] text-gray-400 mt-1 italic" dir="ltr">"{phrase.example}"</p>)}
                                  </motion.div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <motion.button whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleNext}
                            className={`w-full bg-gradient-to-r ${currentVariant.gradient} hover:opacity-90 text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm`}>
                            {currentIdx < totalScenarios - 1 ? (
                              <>
                                <span>الموقف التالي</span>
                                {React.createElement(getIconComponent(scenarios[currentIdx + 1]?.icon, currentIdx + 1), { className: 'w-5 h-5' })}
                                <ChevronLeft className="w-4 h-4" />
                              </>
                            ) : (
                              <><Trophy className="w-5 h-5" /><span>اكتشف نتيجتك</span><Sparkles className="w-4 h-4" /></>
                            )}
                          </motion.button>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
                );
              })()}

              {phase === 'lead-capture' && (
                <motion.div key="lead-capture" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                  <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-xl border border-gray-100 dark:border-slate-700">
                    <div className="relative bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600 px-6 py-8 md:py-10 text-center overflow-hidden">
                      <div className="absolute inset-0 opacity-10">
                        <Award className="absolute top-3 right-10 w-10 h-10 text-white" />
                        <Trophy className="absolute bottom-3 left-8 w-8 h-8 text-white" />
                        <Star className="absolute top-5 left-1/4 w-6 h-6 text-white" />
                      </div>
                      <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 150 }} className="relative z-10 w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 border-2 border-white/40">
                        <Trophy className="w-10 h-10 text-white" />
                      </motion.div>
                      <h2 className="relative z-10 text-2xl md:text-3xl font-black font-cairo text-white mb-2 drop-shadow-md">{adventure.completionTitleAr}</h2>
                      <p className="relative z-10 text-white/90 text-sm">أجبت على {score} من {answers.length} بشكل صحيح</p>
                      <div className="relative z-10 flex items-center justify-center gap-1.5 mt-3">
                        {answers.map((a, i) => (
                          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.05 }} className={`w-7 h-7 rounded-full flex items-center justify-center ${a.isCorrect ? 'bg-white/30' : 'bg-black/20'}`}>
                            {a.isCorrect ? <Check className="w-4 h-4 text-white" /> : <X className="w-4 h-4 text-white/60" />}
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="px-6 py-6 md:px-8 border-b border-gray-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 text-center">أختام جواز سفرك</p>
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        {answers.map((a, i) => (
                          <PassportStamp key={i} icon={getIconComponent(scenarios[i]?.icon, i)} stampColor={getThemeVariantForIndex(advTheme, i).stampColor} label={scenarios[i]?.titleAr || ''} index={i} isCorrect={a.isCorrect} />
                        ))}
                      </div>
                    </div>

                    <div className="px-6 py-8 md:px-8">
                      <GuideMessage message={adventure.leadCaptureDialogue} guideName={adventure.guideName} guideRoleAr={adventure.guideRoleAr} guideAvatar={adventure.guideAvatar} theme={advTheme} />

                      <div className="space-y-4">
                        <div>
                          <div className="relative">
                            <input type="text" value={leadForm.name}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, name: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.name; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.name ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="الاسم الكامل" />
                            <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.name && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.name}</p>}
                        </div>

                        <div>
                          <div className="relative">
                            <input type="email" value={leadForm.email}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, email: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.email; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.email ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="البريد الإلكتروني" dir="ltr" />
                            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.email && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.email}</p>}
                        </div>

                        <div>
                          <div className="relative">
                            <input type="tel" value={leadForm.phone}
                              onChange={(e) => { setLeadForm(prev => ({ ...prev, phone: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.phone; return n; }); }}
                              className={`w-full px-4 py-3 pr-10 rounded-xl border-2 bg-gray-50 dark:bg-slate-700/50 text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 focus:border-blue-400 outline-none ${formErrors.phone ? 'border-red-400' : 'border-gray-200 dark:border-slate-600'}`}
                              placeholder="رقم الهاتف / واتساب" dir="ltr" />
                            <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          {formErrors.phone && <p className="text-[11px] text-red-500 mt-1 font-medium">{formErrors.phone}</p>}
                        </div>

                        {submitError && (
                          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm font-medium">{submitError}</div>
                        )}

                        <motion.button whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={isSubmitting}
                          className={`w-full bg-gradient-to-r ${advTheme.finishGradient} ${advTheme.finishHoverGradient} text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50`}>
                          {isSubmitting ? (<Loader2 className="w-5 h-5 animate-spin" />) : (<><Sparkles className="w-5 h-5" /><span>اكشف نتيجتك</span></>)}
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
