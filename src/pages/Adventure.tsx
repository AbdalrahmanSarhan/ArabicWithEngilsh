import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, ChevronLeft, ChevronRight, CheckCircle, XCircle, ArrowLeft,
  Loader2, BookOpen, Trophy, Star, Sparkles, User, Mail, Phone,
  Globe, Check, X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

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

type Phase = 'intro' | 'scenario' | 'lead-capture';

const iconMap: Record<string, React.ElementType> = {
  Plane, Car, Hotel, UtensilsCrossed, AlertTriangle, ShoppingBag, Coffee,
  MapPin, Globe, BookOpen, Star,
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

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: '72 ساعة في لندن — مغامرة تعلم تفاعلية | عربي مع إنجليزي',
      description: 'عش تجربة 72 ساعة في لندن — 7 مواقف واقعية تختبر لغتك الإنجليزية وتعلّمك عبارات حقيقية تحتاجها في السفر والحياة اليومية',
      canonical: `${baseUrl}/adventure`,
      keywords: ['تعلم إنجليزي', 'مغامرة تعلم', '72 ساعة في لندن', 'مواقف واقعية', 'عبارات سفر'],
    });
    return () => cleanupSEO();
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

  const currentScenario = scenarios[currentIdx];
  const totalScenarios = scenarios.length;
  const score = answers.filter(a => a.isCorrect).length;

  const handleSelectOption = async (idx: number) => {
    if (revealed || checking) return;
    setSelectedOption(idx);
    setChecking(true);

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
      }
    } catch {
      setSelectedOption(null);
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < totalScenarios - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setRevealed(false);
      setShowPhrases(false);
      setRevealedFeedbacks(null);
      setCorrectIndex(null);
    } else {
      setPhase('lead-capture');
    }
  };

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

  const ScenarioIcon = currentScenario ? (iconMap[currentScenario.icon] || MapPin) : MapPin;

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen doodle-bg relative" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main className="relative z-10 container-responsive pt-24 pb-16 flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
              <p className="text-sketch-pencil dark:text-gray-400 font-bold">جاري تحميل المغامرة...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar pageContext="default" />
        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">

            <AnimatePresence mode="wait">
              {phase === 'intro' && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="text-center"
                >
                  <div className="sketch-card p-8 md:p-12">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.2 }}
                      className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-6"
                    >
                      <Plane className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                    </motion.div>

                    <h1 className="text-3xl md:text-4xl font-bold font-cairo text-sketch-ink dark:text-white mb-4">
                      <span className="sketch-highlight">72 ساعة</span> في لندن
                    </h1>
                    <p className="text-lg text-sketch-pencil dark:text-gray-400 mb-3">
                      مغامرة تعلم تفاعلية
                    </p>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                      تخيّل أنك وصلت إلى لندن للتو... ليس معك سوى حقيبتك ولغتك الإنجليزية!
                      <br />
                      7 مواقف واقعية ستواجهك — من المطار إلى المقهى.
                      <br />
                      هل يمكنك النجاة لمدة 72 ساعة؟
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                      {[
                        { icon: MapPin, label: '7 مواقف' },
                        { icon: BookOpen, label: '+30 عبارة' },
                        { icon: Trophy, label: 'درجة النجاة' },
                        { icon: Star, label: 'دورة مناسبة' },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                          className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-primary-50/50 dark:bg-primary-900/10"
                        >
                          <item.icon className="w-5 h-5 text-primary-500" />
                          <span className="text-xs font-bold text-sketch-ink dark:text-white">{item.label}</span>
                        </motion.div>
                      ))}
                    </div>

                    <motion.button
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { trackStart(); setPhase('scenario'); }}
                      className="sketch-button text-lg py-4 px-10 mx-auto"
                    >
                      <Plane className="w-5 h-5" />
                      ابدأ المغامرة
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {phase === 'scenario' && currentScenario && (
                <motion.div
                  key={`scenario-${currentIdx}`}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-sketch-pencil dark:text-gray-400">
                        الموقف {currentIdx + 1} من {totalScenarios}
                      </span>
                      <span className="sketch-badge text-[10px] inline-flex items-center gap-1">
                        <Trophy className="w-3 h-3" />
                        النتيجة: {score}/{answers.length}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-primary-500"
                        initial={false}
                        animate={{ width: `${((currentIdx + 1) / totalScenarios) * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>

                  <div className="sketch-card p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                        <ScenarioIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold font-cairo text-sketch-ink dark:text-white">{currentScenario.titleAr}</h2>
                        <p className="text-xs text-primary-500 font-medium" dir="ltr">{currentScenario.titleEn}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-primary-50/50 dark:bg-primary-900/10 sketch-border border-primary-100 dark:border-primary-800 mb-6">
                      <p className="text-sm text-sketch-ink dark:text-white leading-relaxed mb-2">{currentScenario.descriptionAr}</p>
                      <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed" dir="ltr">{currentScenario.descriptionEn}</p>
                    </div>

                    <div className="space-y-3 mb-6">
                      {currentScenario.options.map((opt, i) => {
                        const isSelected = selectedOption === i;
                        const feedback = revealedFeedbacks?.[i];
                        const isCorrectOpt = feedback?.isCorrect === true;
                        let borderClass = 'sketch-border';
                        let bgClass = '';
                        if (revealed && feedback) {
                          if (isCorrectOpt) {
                            borderClass = 'border-2 border-green-400 dark:border-green-500';
                            bgClass = 'bg-green-50 dark:bg-green-900/20';
                          } else if (isSelected && !isCorrectOpt) {
                            borderClass = 'border-2 border-red-400 dark:border-red-500';
                            bgClass = 'bg-red-50 dark:bg-red-900/20';
                          }
                        }

                        return (
                          <motion.button
                            key={i}
                            whileHover={!revealed && !checking ? { scale: 1.01 } : {}}
                            whileTap={!revealed && !checking ? { scale: 0.99 } : {}}
                            onClick={() => handleSelectOption(i)}
                            disabled={revealed || checking}
                            className={`w-full text-right p-4 rounded-xl transition-all ${borderClass} ${bgClass} ${!revealed && !checking ? 'hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer' : ''}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold mt-0.5 ${
                                revealed && isCorrectOpt ? 'bg-green-500 text-white' :
                                revealed && isSelected && !isCorrectOpt ? 'bg-red-500 text-white' :
                                isSelected && checking ? 'bg-primary-500 text-white' :
                                isSelected ? 'bg-primary-500 text-white' :
                                'bg-gray-100 dark:bg-gray-700 text-sketch-pencil dark:text-gray-400'
                              }`}>
                                {revealed && isCorrectOpt ? <Check className="w-4 h-4" /> :
                                 revealed && isSelected && !isCorrectOpt ? <X className="w-4 h-4" /> :
                                 checking && isSelected ? <Loader2 className="w-4 h-4 animate-spin" /> :
                                 String.fromCharCode(65 + i)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-sketch-ink dark:text-white" dir="ltr">{opt.textEn}</p>
                                <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{opt.textAr}</p>
                                {revealed && feedback && (isSelected || isCorrectOpt) && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-2 pt-2 border-t border-dashed border-gray-200 dark:border-gray-700"
                                  >
                                    <p className={`text-xs leading-relaxed ${isCorrectOpt ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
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
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <button
                          onClick={() => setShowPhrases(!showPhrases)}
                          className="w-full flex items-center justify-between p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 sketch-border border-primary-100 dark:border-primary-800 mb-4"
                        >
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-primary-500" />
                            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                              العبارات المستفادة ({currentScenario.learnedPhrases.length})
                            </span>
                          </div>
                          <ChevronLeft className={`w-4 h-4 text-primary-500 transition-transform ${showPhrases ? 'rotate-90' : ''}`} />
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
                                <div key={i} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 sketch-border">
                                  <p className="text-sm font-bold text-primary-600 dark:text-primary-400" dir="ltr">{phrase.phraseEn}</p>
                                  <p className="text-xs text-sketch-ink dark:text-white mt-1">{phrase.meaningAr}</p>
                                  {phrase.example && (
                                    <p className="text-[10px] text-sketch-pencil dark:text-gray-400 mt-1 font-mono" dir="ltr">"{phrase.example}"</p>
                                  )}
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <motion.button
                          whileHover={{ y: -1 }}
                          whileTap={{ y: 1 }}
                          onClick={handleNext}
                          className="w-full sketch-button py-3 text-sm justify-center"
                        >
                          {currentIdx < totalScenarios - 1 ? (
                            <>
                              <span>الموقف التالي</span>
                              <ChevronLeft className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              <Trophy className="w-4 h-4" />
                              <span>اكتشف نتيجتك</span>
                            </>
                          )}
                        </motion.button>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {phase === 'lead-capture' && (
                <motion.div
                  key="lead-capture"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div className="sketch-card p-6 md:p-8">
                    <div className="text-center mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-4">
                        <Trophy className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                      </div>
                      <h2 className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        أحسنت! أتممت المغامرة
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        أدخل بياناتك لتكتشف نتيجتك والدورة المناسبة لك
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="relative">
                          <input
                            type="text"
                            value={leadForm.name}
                            onChange={(e) => { setLeadForm(prev => ({ ...prev, name: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.name; return n; }); }}
                            className={`sketch-input w-full !pr-9 text-sm ${formErrors.name ? 'border-red-500' : ''}`}
                            placeholder="الاسم"
                          />
                          <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        {formErrors.name && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.name}</p>}
                      </div>

                      <div>
                        <div className="relative">
                          <input
                            type="email"
                            value={leadForm.email}
                            onChange={(e) => { setLeadForm(prev => ({ ...prev, email: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.email; return n; }); }}
                            className={`sketch-input w-full !pr-9 text-sm ${formErrors.email ? 'border-red-500' : ''}`}
                            placeholder="البريد الإلكتروني"
                            dir="ltr"
                          />
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        {formErrors.email && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.email}</p>}
                      </div>

                      <div>
                        <div className="relative">
                          <input
                            type="tel"
                            value={leadForm.phone}
                            onChange={(e) => { setLeadForm(prev => ({ ...prev, phone: e.target.value })); setFormErrors(prev => { const n = { ...prev }; delete n.phone; return n; }); }}
                            className={`sketch-input w-full !pr-9 text-sm ${formErrors.phone ? 'border-red-500' : ''}`}
                            placeholder="رقم الهاتف"
                            dir="ltr"
                          />
                          <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        {formErrors.phone && <p className="text-[11px] text-red-500 mt-0.5">{formErrors.phone}</p>}
                      </div>

                      {submitError && (
                        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
                          {submitError}
                        </div>
                      )}

                      <motion.button
                        whileHover={{ y: -1 }}
                        whileTap={{ y: 1 }}
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full sketch-button py-3 text-sm justify-center disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>اكشف نتيجتك</span>
                          </>
                        )}
                      </motion.button>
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
