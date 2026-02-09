import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2, MessageSquare, BookOpen, Trophy, Sparkles,
  CheckCircle, X, ArrowLeft, Star, Zap,
  Lightbulb, Smile, ThumbsUp
} from 'lucide-react';
import SpeakButton from './SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

const SNIPPETS = [
  { id: 'vocab', label: 'تعلّم الكلمات', icon: BookOpen },
  { id: 'convo', label: 'محادثة تفاعلية', icon: MessageSquare },
  { id: 'game', label: 'ألعاب تعليمية', icon: Gamepad2 },
  { id: 'quiz', label: 'اختبر نفسك', icon: Trophy },
];

const useSafeTimeouts = () => {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const safeTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  return safeTimeout;
};

const VocabDemo: React.FC = () => {
  const [flipped, setFlipped] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [learned, setLearned] = useState<number[]>([]);
  const safeTimeout = useSafeTimeouts();
  const { speak, speaking } = useTextToSpeech();

  const cards = [
    { en: 'Adventure', ar: 'مغامرة', sentence: 'Life is an adventure!', sentenceAr: 'الحياة مغامرة!' },
    { en: 'Brilliant', ar: 'رائع / لامع', sentence: 'What a brilliant idea!', sentenceAr: 'يا لها من فكرة رائعة!' },
    { en: 'Discover', ar: 'اكتشف', sentence: 'Let\'s discover new things.', sentenceAr: 'لنكتشف أشياء جديدة.' },
    { en: 'Courage', ar: 'شجاعة', sentence: 'Have the courage to try.', sentenceAr: 'تحلَّ بالشجاعة للمحاولة.' },
  ];

  const card = cards[cardIndex];

  const handleNext = () => {
    if (!learned.includes(cardIndex)) setLearned([...learned, cardIndex]);
    setFlipped(false);
    safeTimeout(() => setCardIndex((cardIndex + 1) % cards.length), 200);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2 mb-1">
        {cards.map((_, i) => (
          <div key={i} className={`w-2.5 h-2.5 rounded-full transition-all ${learned.includes(i) ? 'bg-green-400 scale-110' : i === cardIndex ? 'bg-primary-500 scale-125' : 'bg-gray-300 dark:bg-gray-600'}`} />
        ))}
        <span className="text-xs text-sketch-pencil dark:text-gray-400 mr-2">{learned.length}/{cards.length} تم تعلّمها</span>
      </div>

      <motion.div
        onClick={() => setFlipped(!flipped)}
        className="w-full max-w-xs mx-auto cursor-pointer select-none"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${cardIndex}-${flipped}`}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -90, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`sketch-card p-6 text-center min-h-[160px] flex flex-col items-center justify-center ${flipped ? 'bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20' : ''}`}
          >
            {!flipped ? (
              <>
                <SpeakButton
                  text={card.en}
                  speaking={speaking}
                  onSpeak={speak}
                  id={`vocab-${cardIndex}`}
                  size="sm"
                  className="mb-2"
                />
                <p className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo mb-2">{card.en}</p>
                <p className="text-sm text-primary-600 dark:text-primary-400 italic">"{card.sentence}"</p>
                <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-3">👆 اضغط لمعرفة المعنى</p>
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5 text-yellow-500 mb-2" />
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 font-tajawal mb-2">{card.ar}</p>
                <p className="text-sm text-sketch-ink dark:text-gray-300">"{card.sentenceAr}"</p>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}>
                  <CheckCircle className="w-6 h-6 text-green-500 mt-2" />
                </motion.div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleNext}
        className="sketch-button-primary text-sm py-2 px-6 flex items-center gap-2"
      >
        <span>الكلمة التالية</span>
        <ArrowLeft className="w-4 h-4" />
      </motion.button>
    </div>
  );
};

const ConvoDemo: React.FC = () => {
  const [step, setStep] = useState(0);
  const [showOptions, setShowOptions] = useState(false);
  const safeTimeout = useSafeTimeouts();
  const { speak, speaking } = useTextToSpeech();

  const messages = [
    { role: 'teacher', text: 'Hello! How are you today? 👋', textAr: 'مرحباً! كيف حالك اليوم؟' },
    { role: 'student', text: "I'm fine, thank you! And you?", textAr: 'أنا بخير، شكراً! وأنت؟' },
    { role: 'teacher', text: "Great! What did you do yesterday? 🤔", textAr: 'رائع! ماذا فعلت بالأمس؟' },
    { role: 'student', text: 'I went to the park with my friends.', textAr: 'ذهبت إلى الحديقة مع أصدقائي.' },
    { role: 'teacher', text: "Excellent! Your English is improving! ⭐", textAr: 'ممتاز! لغتك الإنجليزية تتحسن!' },
  ];

  const options = [
    "I'm fine, thank you!",
    "I'm doing great!",
    "Not bad, thanks!",
  ];

  useEffect(() => {
    if (step === 0) {
      const t = safeTimeout(() => setStep(1), 800);
      return () => clearTimeout(t);
    }
    if (step === 1) {
      const t = safeTimeout(() => setShowOptions(true), 600);
      return () => clearTimeout(t);
    }
  }, [step, safeTimeout]);

  const handleOption = () => {
    setShowOptions(false);
    setStep(2);
    safeTimeout(() => setStep(3), 1200);
    safeTimeout(() => setStep(4), 2200);
    safeTimeout(() => setStep(5), 3200);
  };

  const handleReset = () => {
    setStep(0);
    setShowOptions(false);
    safeTimeout(() => setStep(1), 800);
    safeTimeout(() => setShowOptions(true), 1400);
  };

  const visibleMessages = messages.slice(0, step >= 5 ? 5 : step >= 3 ? step + 1 : step + 1);

  return (
    <div className="flex flex-col gap-2 max-w-sm mx-auto">
      <div className="sketch-card p-3 overflow-hidden" style={{ minHeight: 220, maxHeight: 280 }}>
        <div className="flex flex-col gap-2">
          {visibleMessages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === 'teacher' ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${msg.role === 'teacher' ? 'bg-primary-100 dark:bg-primary-900/30 text-sketch-ink dark:text-white rounded-tl-sm' : 'bg-green-100 dark:bg-green-900/30 text-sketch-ink dark:text-white rounded-tr-sm'}`}>
                <div className="flex items-start gap-1.5">
                  <p className="font-medium flex-1">{msg.text}</p>
                  <SpeakButton
                    text={msg.text.replace(/[👋🤔⭐]/g, '')}
                    speaking={speaking}
                    onSpeak={speak}
                    id={`convo-${i}`}
                    size="xs"
                    className="mt-0.5 flex-shrink-0"
                  />
                </div>
                <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-0.5 font-tajawal">{msg.textAr}</p>
              </div>
            </motion.div>
          ))}

          {step === 1 && !showOptions && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-primary-100 dark:bg-primary-900/30 rounded-2xl px-4 py-2 rounded-tl-sm">
                <div className="flex gap-1">
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-primary-400 rounded-full" />
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-primary-400 rounded-full" />
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-primary-400 rounded-full" />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showOptions && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-wrap gap-2 justify-center">
            {options.map((opt, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOption}
                className="sketch-border-sm bg-white dark:bg-dark-700 px-3 py-1.5 text-xs font-medium text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
              >
                {opt}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {step >= 5 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleReset} className="sketch-button-secondary text-xs py-2 px-4 flex items-center gap-1">
            <Smile className="w-3.5 h-3.5" />
            <span>جرّب مرة أخرى</span>
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

const GameDemo: React.FC = () => {
  const [score, setScore] = useState(0);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const safeTimeout = useSafeTimeouts();
  const { speak, speaking } = useTextToSpeech();

  const questions = [
    { word: '🍎 Apple', correct: 'تفاحة', options: ['برتقالة', 'تفاحة', 'موزة', 'عنب'] },
    { word: '🌙 Moon', correct: 'قمر', options: ['شمس', 'نجمة', 'قمر', 'سماء'] },
    { word: '📚 Library', correct: 'مكتبة', options: ['مدرسة', 'مكتبة', 'جامعة', 'مستشفى'] },
    { word: '✈️ Travel', correct: 'سفر', options: ['عمل', 'دراسة', 'سفر', 'رياضة'] },
  ];

  const q = questions[current];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (q.options[idx] === q.correct) setScore(s => s + 1);
    safeTimeout(() => {
      if (current < questions.length - 1) {
        setCurrent(c => c + 1);
        setSelected(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  const reset = () => { setScore(0); setCurrent(0); setSelected(null); setShowResult(false); };

  if (showResult) {
    const stars = score >= 4 ? 3 : score >= 2 ? 2 : 1;
    return (
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-4">
        <motion.div initial={{ rotate: -10 }} animate={{ rotate: [0, -5, 5, 0] }} transition={{ repeat: 2, duration: 0.5 }}>
          <Trophy className="w-14 h-14 text-yellow-500 mx-auto mb-3" />
        </motion.div>
        <div className="flex justify-center gap-1 mb-3">
          {[...Array(3)].map((_, i) => (
            <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.2, type: 'spring' }}>
              <Star className={`w-7 h-7 ${i < stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} />
            </motion.div>
          ))}
        </div>
        <p className="text-lg font-bold text-sketch-ink dark:text-white mb-1">{score === 4 ? 'ممتاز! 🎉' : score >= 2 ? 'أحسنت! 👏' : 'حاول مرة أخرى! 💪'}</p>
        <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">{score} من {questions.length} إجابات صحيحة</p>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={reset} className="sketch-button-primary text-sm py-2 px-6">
          العب مرة أخرى
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="text-center">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5 sketch-border-sm px-3 py-1.5 bg-yellow-50 dark:bg-yellow-900/20">
          <Zap className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-bold text-sketch-ink dark:text-white">{score}</span>
        </div>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div key={i} className={`w-6 h-1.5 rounded-full transition-all ${i < current ? 'bg-green-400' : i === current ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
          ))}
        </div>
      </div>

      <motion.div key={current} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="sketch-card p-5 mb-4">
        <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-2">ما معنى هذه الكلمة؟</p>
        <div className="flex items-center justify-center gap-2">
          <p className="text-3xl font-bold text-sketch-ink dark:text-white mb-1">{q.word}</p>
          <SpeakButton
            text={q.word.replace(/[🍎🌙📚✈️]/g, '').trim()}
            speaking={speaking}
            onSpeak={speak}
            id={`game-${current}`}
            size="sm"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-2">
        {q.options.map((opt, idx) => {
          let cls = 'sketch-border-sm bg-white dark:bg-dark-700 hover:bg-primary-50 dark:hover:bg-primary-900/20';
          if (selected !== null) {
            if (opt === q.correct) cls = 'border-2 border-green-400 bg-green-50 dark:bg-green-900/20';
            else if (idx === selected) cls = 'border-2 border-red-400 bg-red-50 dark:bg-red-900/20';
          }
          return (
            <motion.button
              key={idx}
              whileHover={selected === null ? { scale: 1.03 } : {}}
              whileTap={selected === null ? { scale: 0.97 } : {}}
              onClick={() => handleSelect(idx)}
              className={`p-3 text-sm font-medium text-sketch-ink dark:text-white transition-all ${cls}`}
            >
              {opt}
              {selected !== null && opt === q.correct && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <CheckCircle className="w-4 h-4 text-green-500 inline mr-1" />
                </motion.span>
              )}
              {selected === idx && opt !== q.correct && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <X className="w-4 h-4 text-red-500 inline mr-1" />
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

const QuizDemo: React.FC = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const safeTimeout = useSafeTimeouts();

  const questions = [
    { q: 'She ___ to school every day.', options: ['go', 'goes', 'going'], correct: 1, hint: 'فعل مع he/she/it في المضارع البسيط' },
    { q: 'I have ___ been to London.', options: ['ever', 'never', 'always'], correct: 1, hint: 'المضارع التام مع النفي' },
    { q: '___ you like coffee?', options: ['Do', 'Does', 'Are'], correct: 0, hint: 'سؤال مع you في المضارع البسيط' },
  ];

  const handleAnswer = (idx: number) => {
    const isCorrect = idx === questions[step].correct;
    setAnswers([...answers, isCorrect]);
    safeTimeout(() => {
      if (step < questions.length - 1) setStep(s => s + 1);
    }, 1200);
  };

  const done = answers.length === questions.length;
  const correctCount = answers.filter(Boolean).length;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-4">
        <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: 2, duration: 0.4 }}>
          <ThumbsUp className="w-12 h-12 text-primary-500 mx-auto mb-3" />
        </motion.div>
        <p className="text-lg font-bold text-sketch-ink dark:text-white mb-2">
          {correctCount === 3 ? '🎯 أداء مثالي!' : correctCount >= 2 ? '👍 جيد جداً!' : '📖 تحتاج مراجعة بسيطة'}
        </p>
        <div className="flex justify-center gap-3 mb-4">
          {answers.map((correct, i) => (
            <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.15, type: 'spring' }}
              className={`w-10 h-10 rounded-full flex items-center justify-center ${correct ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
              {correct ? <CheckCircle className="w-5 h-5 text-green-500" /> : <X className="w-5 h-5 text-red-500" />}
            </motion.div>
          ))}
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setStep(0); setAnswers([]); }}
          className="sketch-button-primary text-sm py-2 px-6">
          حاول مرة أخرى
        </motion.button>
      </motion.div>
    );
  }

  const currentQ = questions[step];
  const answered = answers.length > step;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-sketch-pencil dark:text-gray-400">سؤال {step + 1} من {questions.length}</span>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div key={i} className={`w-8 h-1.5 rounded-full ${i < step ? (answers[i] ? 'bg-green-400' : 'bg-red-400') : i === step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
          ))}
        </div>
      </div>

      <motion.div key={step} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <div className="sketch-card p-5 mb-3">
          <p className="text-lg font-bold text-sketch-ink dark:text-white text-center mb-1 font-mono">{currentQ.q}</p>
          <p className="text-xs text-primary-500 text-center flex items-center justify-center gap-1">
            <Lightbulb className="w-3 h-3" /> {currentQ.hint}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {currentQ.options.map((opt, idx) => {
            let cls = 'sketch-border-sm bg-white dark:bg-dark-700 hover:bg-primary-50 dark:hover:bg-primary-900/20';
            if (answered) {
              if (idx === currentQ.correct) cls = 'border-2 border-green-400 bg-green-50 dark:bg-green-900/20';
              else if (answers[step] === false && idx !== currentQ.correct) cls = 'opacity-50';
            }
            return (
              <motion.button key={idx} whileHover={!answered ? { x: -4 } : {}} whileTap={!answered ? { scale: 0.98 } : {}}
                onClick={() => !answered && handleAnswer(idx)}
                className={`p-3 text-right text-sm font-medium text-sketch-ink dark:text-white transition-all flex items-center justify-between ${cls}`}>
                <span>{opt}</span>
                {answered && idx === currentQ.correct && <CheckCircle className="w-4 h-4 text-green-500" />}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

const InteractivePreviews: React.FC = () => {
  const [active, setActive] = useState('vocab');

  const renderDemo = () => {
    switch (active) {
      case 'vocab': return <VocabDemo />;
      case 'convo': return <ConvoDemo />;
      case 'game': return <GameDemo />;
      case 'quiz': return <QuizDemo />;
      default: return <VocabDemo />;
    }
  };

  return (
    <section className="py-10 sm:py-14 px-4 relative z-10">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-base px-4 sm:px-6 py-2 mb-4">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-bold">جرّب بنفسك!</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
            <span className="sketch-highlight">تعلّم ممتع</span> وتفاعلي
            <Gamepad2 className="w-7 h-7 sm:w-8 sm:h-8 text-primary-500" />
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mx-auto mb-3 rounded-full"
          />
          <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
            لا حفظ ممل! تعلّم الإنجليزية من خلال تجارب تفاعلية وألعاب مسلّية
          </p>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-6">
          {SNIPPETS.map((s) => {
            const isActive = active === s.id;
            return (
              <motion.button
                key={s.id}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActive(s.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-all ${isActive
                  ? 'sketch-button-primary shadow-md'
                  : 'sketch-border-sm bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20'
                }`}
              >
                <s.icon className="w-4 h-4" />
                <span>{s.label}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="sketch-card p-5 sm:p-8 max-w-md mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600" />
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {renderDemo()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center text-xs sm:text-sm text-sketch-pencil dark:text-gray-500 mt-6 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-primary-400" />
          هذه مجرد لمحة بسيطة من المنصة التفاعلية الكاملة!
        </motion.p>
      </div>
    </section>
  );
};

export default InteractivePreviews;
