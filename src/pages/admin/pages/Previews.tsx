import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X, Copy,
  Sparkles, BookOpen, MessageSquare, Gamepad2, Trophy,
  Check, AlertTriangle, ChevronUp, ChevronDown,
  ArrowUp, ArrowDown, Code
} from 'lucide-react';

interface VocabCard {
  en: string;
  ar: string;
  sentence: string;
  sentenceAr: string;
}

interface ConvoMessage {
  role: 'teacher' | 'student';
  text: string;
  textAr: string;
}

interface GameQuestion {
  word: string;
  correct: string;
  options: string[];
}

interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
  hint: string;
}

interface PreviewItem {
  id: string;
  demoType: string;
  labelAr: string;
  labelEn?: string;
  icon: string;
  content: Record<string, any>;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

const demoTypeOptions = [
  { value: 'vocab', label: 'تعلّم الكلمات', icon: BookOpen, description: 'بطاقات تعليمية للمفردات' },
  { value: 'convo', label: 'محادثة تفاعلية', icon: MessageSquare, description: 'محاكاة محادثة مع مدرس' },
  { value: 'game', label: 'ألعاب تعليمية', icon: Gamepad2, description: 'لعبة مطابقة الكلمات' },
  { value: 'quiz', label: 'اختبر نفسك', icon: Trophy, description: 'اختبار قواعد اللغة' },
];

const iconOptions = [
  'BookOpen', 'MessageSquare', 'Gamepad2', 'Trophy', 'Sparkles',
  'Star', 'Zap', 'Target', 'Award', 'GraduationCap',
];

const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = { BookOpen, MessageSquare, Gamepad2, Trophy, Sparkles };
  return icons[iconName] || Sparkles;
};

const getDefaultContent = (demoType: string): Record<string, any> => {
  switch (demoType) {
    case 'vocab':
      return {
        cards: [
          { en: 'Adventure', ar: 'مغامرة', sentence: 'Life is an adventure!', sentenceAr: 'الحياة مغامرة!' },
        ]
      };
    case 'convo':
      return {
        messages: [
          { role: 'teacher', text: 'Hello! How are you today? 👋', textAr: 'مرحباً! كيف حالك اليوم؟' },
          { role: 'student', text: "I'm fine, thank you!", textAr: 'أنا بخير، شكراً!' },
        ],
        options: ["I'm fine, thank you!", "I'm doing great!", "Not bad, thanks!"]
      };
    case 'game':
      return {
        questions: [
          { word: '🍎 Apple', correct: 'تفاحة', options: ['برتقالة', 'تفاحة', 'موزة', 'عنب'] },
        ]
      };
    case 'quiz':
      return {
        questions: [
          { q: 'She ___ to school every day.', options: ['go', 'goes', 'going'], correct: 1, hint: 'فعل مع he/she/it في المضارع البسيط' },
        ]
      };
    default:
      return {};
  }
};

const emptyPreview: Partial<PreviewItem> = {
  demoType: 'vocab',
  labelAr: '',
  labelEn: '',
  icon: 'BookOpen',
  content: getDefaultContent('vocab'),
  isActive: true,
  sortOrder: 0,
};

function VocabEditor({ content, onChange }: { content: Record<string, any>; onChange: (c: Record<string, any>) => void }) {
  const cards: VocabCard[] = content.cards || [];

  const updateCard = (index: number, field: keyof VocabCard, value: string) => {
    const updated = [...cards];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...content, cards: updated });
  };

  const addCard = () => {
    onChange({ ...content, cards: [...cards, { en: '', ar: '', sentence: '', sentenceAr: '' }] });
  };

  const removeCard = (index: number) => {
    onChange({ ...content, cards: cards.filter((_, i) => i !== index) });
  };

  const moveCard = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= cards.length) return;
    const updated = [...cards];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    onChange({ ...content, cards: updated });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-sketch-ink dark:text-white text-sm">البطاقات التعليمية ({cards.length})</h4>
        <button onClick={addCard} className="sketch-button-primary text-xs px-3 py-1.5 flex items-center gap-1">
          <Plus className="w-3 h-3" /> إضافة بطاقة
        </button>
      </div>
      {cards.map((card, i) => (
        <div key={i} className="sketch-border p-3 bg-gray-50 dark:bg-dark-700 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-primary-500">بطاقة {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => moveCard(i, -1)} disabled={i === 0} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowUp className="w-3 h-3" />
              </button>
              <button onClick={() => moveCard(i, 1)} disabled={i === cards.length - 1} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowDown className="w-3 h-3" />
              </button>
              <button onClick={() => removeCard(i)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">الكلمة بالإنجليزي</label>
              <input type="text" value={card.en} onChange={(e) => updateCard(i, 'en', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" dir="ltr" placeholder="Adventure" />
            </div>
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">الترجمة بالعربي</label>
              <input type="text" value={card.ar} onChange={(e) => updateCard(i, 'ar', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" placeholder="مغامرة" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">جملة بالإنجليزي</label>
              <input type="text" value={card.sentence} onChange={(e) => updateCard(i, 'sentence', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" dir="ltr" placeholder="Life is an adventure!" />
            </div>
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">جملة بالعربي</label>
              <input type="text" value={card.sentenceAr} onChange={(e) => updateCard(i, 'sentenceAr', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" placeholder="الحياة مغامرة!" />
            </div>
          </div>
        </div>
      ))}
      {cards.length === 0 && (
        <div className="text-center py-6 text-sketch-pencil dark:text-gray-500 text-sm">
          لا توجد بطاقات - اضغط "إضافة بطاقة" للبدء
        </div>
      )}
    </div>
  );
}

function ConvoEditor({ content, onChange }: { content: Record<string, any>; onChange: (c: Record<string, any>) => void }) {
  const messages: ConvoMessage[] = content.messages || [];
  const options: string[] = content.options || [];

  const updateMessage = (index: number, field: keyof ConvoMessage, value: string) => {
    const updated = [...messages];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...content, messages: updated });
  };

  const addMessage = (role: 'teacher' | 'student') => {
    onChange({ ...content, messages: [...messages, { role, text: '', textAr: '' }] });
  };

  const removeMessage = (index: number) => {
    onChange({ ...content, messages: messages.filter((_, i) => i !== index) });
  };

  const moveMessage = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= messages.length) return;
    const updated = [...messages];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    onChange({ ...content, messages: updated });
  };

  const updateOption = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    onChange({ ...content, options: updated });
  };

  const addOption = () => {
    onChange({ ...content, options: [...options, ''] });
  };

  const removeOption = (index: number) => {
    onChange({ ...content, options: options.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-bold text-sketch-ink dark:text-white text-sm">الرسائل ({messages.length})</h4>
          <div className="flex gap-2">
            <button onClick={() => addMessage('teacher')} className="sketch-button-primary text-xs px-3 py-1.5 flex items-center gap-1">
              <Plus className="w-3 h-3" /> رسالة مدرس
            </button>
            <button onClick={() => addMessage('student')} className="sketch-button-secondary text-xs px-3 py-1.5 flex items-center gap-1">
              <Plus className="w-3 h-3" /> رسالة طالب
            </button>
          </div>
        </div>
        {messages.map((msg, i) => (
          <div key={i} className={`sketch-border p-3 mb-2 space-y-2 ${msg.role === 'teacher' ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800' : 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${msg.role === 'teacher' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'}`}>
                  {msg.role === 'teacher' ? '👩‍🏫 مدرس' : '👨‍🎓 طالب'}
                </span>
                <select value={msg.role} onChange={(e) => updateMessage(i, 'role', e.target.value as any)}
                  className="text-xs sketch-border bg-white dark:bg-dark-600 px-2 py-1 text-sketch-ink dark:text-white">
                  <option value="teacher">مدرس</option>
                  <option value="student">طالب</option>
                </select>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => moveMessage(i, -1)} disabled={i === 0} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button onClick={() => moveMessage(i, 1)} disabled={i === messages.length - 1} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button onClick={() => removeMessage(i)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">النص بالإنجليزي</label>
                <input type="text" value={msg.text} onChange={(e) => updateMessage(i, 'text', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" dir="ltr" placeholder="Hello!" />
              </div>
              <div>
                <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">النص بالعربي</label>
                <input type="text" value={msg.textAr} onChange={(e) => updateMessage(i, 'textAr', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" placeholder="مرحباً!" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-bold text-sketch-ink dark:text-white text-sm">خيارات الرد ({options.length})</h4>
          <button onClick={addOption} className="sketch-button-secondary text-xs px-3 py-1.5 flex items-center gap-1">
            <Plus className="w-3 h-3" /> إضافة خيار
          </button>
        </div>
        {options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2 mb-2">
            <span className="text-xs text-sketch-pencil w-6 text-center">{i + 1}</span>
            <input type="text" value={opt} onChange={(e) => updateOption(i, e.target.value)}
              className="flex-1 px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white" dir="ltr" placeholder="Response option" />
            <button onClick={() => removeOption(i)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function GameEditor({ content, onChange }: { content: Record<string, any>; onChange: (c: Record<string, any>) => void }) {
  const questions: GameQuestion[] = content.questions || [];

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...content, questions: updated });
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    const opts = [...(updated[qIndex].options || [])];
    opts[oIndex] = value;
    updated[qIndex] = { ...updated[qIndex], options: opts };
    onChange({ ...content, questions: updated });
  };

  const addQuestion = () => {
    onChange({ ...content, questions: [...questions, { word: '', correct: '', options: ['', '', '', ''] }] });
  };

  const removeQuestion = (index: number) => {
    onChange({ ...content, questions: questions.filter((_, i) => i !== index) });
  };

  const moveQuestion = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= questions.length) return;
    const updated = [...questions];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    onChange({ ...content, questions: updated });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-sketch-ink dark:text-white text-sm">أسئلة المطابقة ({questions.length})</h4>
        <button onClick={addQuestion} className="sketch-button-primary text-xs px-3 py-1.5 flex items-center gap-1">
          <Plus className="w-3 h-3" /> إضافة سؤال
        </button>
      </div>
      {questions.map((q, i) => (
        <div key={i} className="sketch-border p-3 bg-gray-50 dark:bg-dark-700 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-primary-500">سؤال {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => moveQuestion(i, -1)} disabled={i === 0} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowUp className="w-3 h-3" />
              </button>
              <button onClick={() => moveQuestion(i, 1)} disabled={i === questions.length - 1} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowDown className="w-3 h-3" />
              </button>
              <button onClick={() => removeQuestion(i)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">الكلمة (مع إيموجي)</label>
              <input type="text" value={q.word} onChange={(e) => updateQuestion(i, 'word', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" dir="ltr" placeholder="🍎 Apple" />
            </div>
            <div>
              <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">الإجابة الصحيحة</label>
              <input type="text" value={q.correct} onChange={(e) => updateQuestion(i, 'correct', e.target.value)}
                className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" placeholder="تفاحة" />
            </div>
          </div>
          <div>
            <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-1">الخيارات (4 خيارات)</label>
            <div className="grid grid-cols-2 gap-2">
              {(q.options || ['', '', '', '']).map((opt, oi) => (
                <div key={oi} className="flex items-center gap-1">
                  <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center flex-shrink-0 ${opt === q.correct ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-dark-500 text-sketch-pencil'}`}>
                    {oi + 1}
                  </span>
                  <input type="text" value={opt} onChange={(e) => updateOption(i, oi, e.target.value)}
                    className={`flex-1 px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white ${opt === q.correct ? 'border-green-400 dark:border-green-600' : ''}`} placeholder={`خيار ${oi + 1}`} />
                </div>
              ))}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">الخيار المطابق للإجابة الصحيحة يظهر بالأخضر</p>
          </div>
        </div>
      ))}
      {questions.length === 0 && (
        <div className="text-center py-6 text-sketch-pencil dark:text-gray-500 text-sm">
          لا توجد أسئلة - اضغط "إضافة سؤال" للبدء
        </div>
      )}
    </div>
  );
}

function QuizEditor({ content, onChange }: { content: Record<string, any>; onChange: (c: Record<string, any>) => void }) {
  const questions: QuizQuestion[] = content.questions || [];

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ ...content, questions: updated });
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    const opts = [...(updated[qIndex].options || [])];
    opts[oIndex] = value;
    updated[qIndex] = { ...updated[qIndex], options: opts };
    onChange({ ...content, questions: updated });
  };

  const addOption = (qIndex: number) => {
    const updated = [...questions];
    updated[qIndex] = { ...updated[qIndex], options: [...(updated[qIndex].options || []), ''] };
    onChange({ ...content, questions: updated });
  };

  const removeOption = (qIndex: number, oIndex: number) => {
    const updated = [...questions];
    const opts = updated[qIndex].options.filter((_: any, i: number) => i !== oIndex);
    let correct = updated[qIndex].correct;
    if (oIndex === correct) correct = 0;
    else if (oIndex < correct) correct--;
    updated[qIndex] = { ...updated[qIndex], options: opts, correct };
    onChange({ ...content, questions: updated });
  };

  const addQuestion = () => {
    onChange({ ...content, questions: [...questions, { q: '', options: ['', '', ''], correct: 0, hint: '' }] });
  };

  const removeQuestion = (index: number) => {
    onChange({ ...content, questions: questions.filter((_, i) => i !== index) });
  };

  const moveQuestion = (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= questions.length) return;
    const updated = [...questions];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    onChange({ ...content, questions: updated });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-sketch-ink dark:text-white text-sm">أسئلة الاختبار ({questions.length})</h4>
        <button onClick={addQuestion} className="sketch-button-primary text-xs px-3 py-1.5 flex items-center gap-1">
          <Plus className="w-3 h-3" /> إضافة سؤال
        </button>
      </div>
      {questions.map((q, i) => (
        <div key={i} className="sketch-border p-3 bg-gray-50 dark:bg-dark-700 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-primary-500">سؤال {i + 1}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => moveQuestion(i, -1)} disabled={i === 0} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowUp className="w-3 h-3" />
              </button>
              <button onClick={() => moveQuestion(i, 1)} disabled={i === questions.length - 1} className="p-1 hover:bg-gray-200 dark:hover:bg-dark-600 rounded disabled:opacity-30">
                <ArrowDown className="w-3 h-3" />
              </button>
              <button onClick={() => removeQuestion(i)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">السؤال</label>
            <input type="text" value={q.q} onChange={(e) => updateQuestion(i, 'q', e.target.value)}
              className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" dir="ltr" placeholder="She ___ to school every day." />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-sketch-pencil dark:text-gray-400">الخيارات (اضغط على الإجابة الصحيحة)</label>
              <button onClick={() => addOption(i)} className="text-xs text-primary-500 hover:underline flex items-center gap-0.5">
                <Plus className="w-3 h-3" /> خيار جديد
              </button>
            </div>
            <div className="space-y-1.5">
              {(q.options || []).map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuestion(i, 'correct', oi)}
                    className={`w-6 h-6 rounded-full text-xs flex items-center justify-center flex-shrink-0 transition-colors ${q.correct === oi ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-dark-500 text-sketch-pencil hover:bg-green-200 dark:hover:bg-green-900/30'}`}
                    title="اختيار كإجابة صحيحة"
                  >
                    {q.correct === oi ? <Check className="w-3 h-3" /> : oi + 1}
                  </button>
                  <input type="text" value={opt} onChange={(e) => updateOption(i, oi, e.target.value)}
                    className={`flex-1 px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white ${q.correct === oi ? 'border-green-400 dark:border-green-600' : ''}`} dir="ltr" placeholder={`خيار ${oi + 1}`} />
                  {(q.options || []).length > 2 && (
                    <button onClick={() => removeOption(i, oi)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded text-red-500">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-sketch-pencil dark:text-gray-400 block mb-0.5">التلميح بالعربي</label>
            <input type="text" value={q.hint} onChange={(e) => updateQuestion(i, 'hint', e.target.value)}
              className="w-full px-2 py-1.5 text-sm sketch-border bg-white dark:bg-dark-600 text-sketch-ink dark:text-white" placeholder="فعل مع he/she/it في المضارع البسيط" />
          </div>
        </div>
      ))}
      {questions.length === 0 && (
        <div className="text-center py-6 text-sketch-pencil dark:text-gray-500 text-sm">
          لا توجد أسئلة - اضغط "إضافة سؤال" للبدء
        </div>
      )}
    </div>
  );
}

function ContentEditor({ demoType, content, onChange }: { demoType: string; content: Record<string, any>; onChange: (c: Record<string, any>) => void }) {
  switch (demoType) {
    case 'vocab': return <VocabEditor content={content} onChange={onChange} />;
    case 'convo': return <ConvoEditor content={content} onChange={onChange} />;
    case 'game': return <GameEditor content={content} onChange={onChange} />;
    case 'quiz': return <QuizEditor content={content} onChange={onChange} />;
    default: return <div className="text-center py-6 text-sketch-pencil text-sm">نوع غير معروف</div>;
  }
}

function LivePreview({ demoType, content }: { demoType: string; content: Record<string, any> }) {
  if (demoType === 'vocab') {
    const cards: VocabCard[] = content.cards || [];
    if (cards.length === 0) return <EmptyPreview />;
    const card = cards[0];
    return (
      <div className="sketch-border p-4 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/10 dark:to-dark-700 text-center space-y-2">
        <div className="text-2xl font-bold text-primary-600 dark:text-primary-400" dir="ltr">{card.en || '...'}</div>
        <div className="text-lg text-sketch-ink dark:text-white">{card.ar || '...'}</div>
        <div className="text-xs text-sketch-pencil dark:text-gray-400 italic" dir="ltr">"{card.sentence || '...'}"</div>
        <div className="text-xs text-sketch-pencil dark:text-gray-400">"{card.sentenceAr || '...'}"</div>
        {cards.length > 1 && <div className="text-xs text-primary-500 mt-2">+{cards.length - 1} بطاقات أخرى</div>}
      </div>
    );
  }
  if (demoType === 'convo') {
    const messages: ConvoMessage[] = (content.messages || []).slice(0, 3);
    if (messages.length === 0) return <EmptyPreview />;
    return (
      <div className="space-y-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'student' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${msg.role === 'teacher' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200' : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'}`} dir="ltr">
              {msg.text || '...'}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (demoType === 'game') {
    const questions: GameQuestion[] = content.questions || [];
    if (questions.length === 0) return <EmptyPreview />;
    const q = questions[0];
    return (
      <div className="space-y-2">
        <div className="text-center text-lg font-bold text-sketch-ink dark:text-white" dir="ltr">{q.word || '...'}</div>
        <div className="grid grid-cols-2 gap-1.5">
          {(q.options || []).map((opt, i) => (
            <div key={i} className={`text-center py-1.5 text-xs sketch-border ${opt === q.correct ? 'bg-green-50 dark:bg-green-900/20 border-green-300 text-green-700 dark:text-green-300' : 'bg-white dark:bg-dark-600 text-sketch-ink dark:text-white'}`}>
              {opt || '...'}
            </div>
          ))}
        </div>
        {questions.length > 1 && <div className="text-xs text-primary-500 text-center">+{questions.length - 1} أسئلة أخرى</div>}
      </div>
    );
  }
  if (demoType === 'quiz') {
    const questions: QuizQuestion[] = content.questions || [];
    if (questions.length === 0) return <EmptyPreview />;
    const q = questions[0];
    return (
      <div className="space-y-2">
        <div className="text-sm font-medium text-sketch-ink dark:text-white" dir="ltr">{q.q || '...'}</div>
        <div className="space-y-1">
          {(q.options || []).map((opt, i) => (
            <div key={i} className={`px-3 py-1.5 text-xs sketch-border ${q.correct === i ? 'bg-green-50 dark:bg-green-900/20 border-green-300 text-green-700 dark:text-green-300' : 'bg-white dark:bg-dark-600 text-sketch-ink dark:text-white'}`} dir="ltr">
              {opt || '...'}
            </div>
          ))}
        </div>
        {q.hint && <div className="text-xs text-amber-600 dark:text-amber-400">💡 {q.hint}</div>}
        {questions.length > 1 && <div className="text-xs text-primary-500 text-center">+{questions.length - 1} أسئلة أخرى</div>}
      </div>
    );
  }
  return <EmptyPreview />;
}

function EmptyPreview() {
  return <div className="text-center py-4 text-sketch-pencil dark:text-gray-500 text-xs">لا يوجد محتوى للمعاينة</div>;
}

export default function AdminPreviews() {
  const [previews, setPreviews] = useState<PreviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPreview, setEditingPreview] = useState<Partial<PreviewItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'content' | 'json' | 'preview'>('basic');
  const [jsonError, setJsonError] = useState('');
  const [contentText, setContentText] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchPreviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/previews', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setPreviews(data);
      }
    } catch (error) {
      console.error('Error fetching previews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPreviews(); }, []);

  const handleCreate = () => {
    const newPreview = { ...emptyPreview, content: getDefaultContent('vocab') };
    setEditingPreview(newPreview);
    setContentText(JSON.stringify(newPreview.content, null, 2));
    setJsonError('');
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleEdit = (preview: PreviewItem) => {
    setEditingPreview({ ...preview });
    setContentText(JSON.stringify(preview.content, null, 2));
    setJsonError('');
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleDuplicate = async (preview: PreviewItem) => {
    try {
      const payload = {
        demoType: preview.demoType,
        labelAr: preview.labelAr + ' (نسخة)',
        labelEn: preview.labelEn ? preview.labelEn + ' (copy)' : '',
        icon: preview.icon,
        content: preview.content,
        isActive: false,
        sortOrder: preview.sortOrder + 1,
      };
      const res = await fetch('/api/admin/previews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setSuccessMsg('تم نسخ المقتطف بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error duplicating preview:', error);
    }
  };

  const handleDemoTypeChange = (demoType: string) => {
    if (editingPreview?.id) return;
    const defaultContent = getDefaultContent(demoType);
    setEditingPreview({
      ...editingPreview,
      demoType,
      content: defaultContent,
    });
    setContentText(JSON.stringify(defaultContent, null, 2));
    setJsonError('');
  };

  const handleContentChange = (newContent: Record<string, any>) => {
    setEditingPreview({ ...editingPreview, content: newContent });
    setContentText(JSON.stringify(newContent, null, 2));
  };

  const handleSave = async () => {
    if (!editingPreview?.labelAr || !editingPreview?.demoType) return;

    let finalContent = editingPreview.content;
    if (activeTab === 'json') {
      try {
        finalContent = JSON.parse(contentText);
      } catch {
        setJsonError('صيغة JSON غير صحيحة');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        demoType: editingPreview.demoType,
        labelAr: editingPreview.labelAr,
        labelEn: editingPreview.labelEn || '',
        icon: editingPreview.icon || 'BookOpen',
        content: finalContent,
        isActive: editingPreview.isActive !== false,
        sortOrder: editingPreview.sortOrder || 0,
      };

      const isEditing = !!editingPreview.id;
      const url = isEditing ? `/api/admin/previews/${editingPreview.id}` : '/api/admin/previews';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingPreview(null);
        setSuccessMsg(isEditing ? 'تم التحديث بنجاح' : 'تمت الإضافة بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error saving preview:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/previews/${id}/toggle`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) {
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error toggling preview:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/previews/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDeleteConfirm(null);
        setSuccessMsg('تم الحذف بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error deleting preview:', error);
    }
  };

  const handleReorder = async (id: string, dir: -1 | 1) => {
    const index = previews.findIndex(p => p.id === id);
    const swapIndex = index + dir;
    if (swapIndex < 0 || swapIndex >= previews.length) return;

    const current = previews[index];
    const swap = previews[swapIndex];

    try {
      await Promise.all([
        fetch(`/api/admin/previews/${current.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...current, sortOrder: swap.sortOrder }),
        }),
        fetch(`/api/admin/previews/${swap.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...swap, sortOrder: current.sortOrder }),
        }),
      ]);
      await fetchPreviews();
    } catch (error) {
      console.error('Error reordering:', error);
    }
  };

  const filtered = previews.filter(p =>
    p.labelAr.includes(searchQuery) ||
    (p.labelEn && p.labelEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
    p.demoType.includes(searchQuery)
  );

  const getContentSummary = (preview: PreviewItem): string => {
    const c = preview.content;
    if (preview.demoType === 'vocab' && c.cards) return `${c.cards.length} بطاقة`;
    if (preview.demoType === 'convo' && c.messages) return `${c.messages.length} رسالة`;
    if (preview.demoType === 'game' && c.questions) return `${c.questions.length} سؤال`;
    if (preview.demoType === 'quiz' && c.questions) return `${c.questions.length} سؤال`;
    return 'محتوى مخصص';
  };

  const getDemoTypeLabel = (type: string): string => {
    return demoTypeOptions.find(d => d.value === type)?.label || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 p-3 flex items-center gap-2"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="text-green-700 dark:text-green-300 font-medium">{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-sketch-ink dark:text-white flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-primary-500" />
            المقتطفات التفاعلية
          </h2>
          <p className="text-sketch-pencil dark:text-gray-400 text-sm mt-1">
            إدارة المقتطفات التفاعلية المعروضة في الصفحة الرئيسية
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          className="sketch-button-primary flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          إضافة مقتطف جديد
        </motion.button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
          <input
            type="text"
            placeholder="بحث..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
          />
        </div>
        <div className="text-sm text-sketch-pencil dark:text-gray-400">
          {filtered.length} مقتطف
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 sketch-card">
          <Sparkles className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-sketch-ink dark:text-white mb-2">لا توجد مقتطفات</p>
          <p className="text-sketch-pencil dark:text-gray-400 mb-4">ابدأ بإضافة مقتطف تفاعلي جديد</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="sketch-button-primary px-4 py-2"
          >
            <Plus className="w-4 h-4 inline ml-1" />
            إضافة مقتطف
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((preview, index) => {
            const IconComp = getIconComponent(preview.icon);
            return (
              <motion.div
                key={preview.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`sketch-card p-4 ${!preview.isActive ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <IconComp className="w-5 h-5 text-primary-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sketch-ink dark:text-white">{preview.labelAr}</h3>
                        {preview.labelEn && <span className="text-xs text-sketch-pencil dark:text-gray-400" dir="ltr">({preview.labelEn})</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${preview.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500'}`}>
                          {preview.isActive ? 'مفعّل' : 'معطّل'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-1 flex-wrap">
                        <span className="sketch-border-sm px-2 py-0.5 bg-gray-50 dark:bg-dark-600">{getDemoTypeLabel(preview.demoType)}</span>
                        <span>{getContentSummary(preview)}</span>
                        <span>ترتيب: {preview.sortOrder}</span>
                        {preview.updatedAt && (
                          <span>آخر تحديث: {new Date(preview.updatedAt).toLocaleDateString('ar-EG')}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleReorder(preview.id, -1)}
                      disabled={index === 0}
                      className="p-1.5 rounded-lg text-sketch-pencil hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-30 transition-colors"
                      title="نقل لأعلى">
                      <ChevronUp className="w-4 h-4" />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleReorder(preview.id, 1)}
                      disabled={index === filtered.length - 1}
                      className="p-1.5 rounded-lg text-sketch-pencil hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-30 transition-colors"
                      title="نقل لأسفل">
                      <ChevronDown className="w-4 h-4" />
                    </motion.button>
                    <div className="w-px h-5 bg-gray-200 dark:bg-dark-600 mx-1" />
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleToggle(preview.id)}
                      className={`p-1.5 rounded-lg transition-colors ${preview.isActive ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'}`}
                      title={preview.isActive ? 'تعطيل' : 'تفعيل'}>
                      {preview.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleDuplicate(preview)}
                      className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                      title="نسخ">
                      <Copy className="w-4 h-4" />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(preview)}
                      className="p-1.5 rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                      title="تعديل">
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteConfirm(preview.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="حذف">
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-800 sketch-border p-6 max-w-sm w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-bold text-sketch-ink dark:text-white">تأكيد الحذف</h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">هل أنت متأكد من حذف هذا المقتطف؟</p>
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteConfirm(null)} className="sketch-button-secondary px-4 py-2 text-sm">إلغاء</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="bg-red-500 text-white px-4 py-2 text-sm sketch-border hover:bg-red-600 transition-colors">حذف</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && editingPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-800 sketch-border w-full max-w-3xl my-8"
            >
              <div className="flex items-center justify-between p-4 border-b-2 border-sketch-border dark:border-dark-600">
                <h3 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-500" />
                  {editingPreview.id ? 'تعديل المقتطف' : 'إضافة مقتطف جديد'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-lg">
                  <X className="w-5 h-5 text-sketch-pencil" />
                </button>
              </div>

              <div className="flex border-b-2 border-sketch-border dark:border-dark-600 overflow-x-auto">
                {([
                  { key: 'basic' as const, label: 'المعلومات الأساسية' },
                  { key: 'content' as const, label: 'المحتوى' },
                  { key: 'preview' as const, label: 'معاينة' },
                  { key: 'json' as const, label: 'JSON' },
                ]).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => {
                      if (tab.key === 'json') {
                        setContentText(JSON.stringify(editingPreview.content, null, 2));
                      }
                      if (activeTab === 'json' && tab.key !== 'json') {
                        try {
                          const parsed = JSON.parse(contentText);
                          setEditingPreview({ ...editingPreview, content: parsed });
                          setJsonError('');
                        } catch {
                          setJsonError('صيغة JSON غير صحيحة - صحح الأخطاء قبل التبديل');
                          return;
                        }
                      }
                      setActiveTab(tab.key);
                    }}
                    className={`px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === tab.key ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-b-2 border-primary-500' : 'text-sketch-pencil hover:bg-gray-50 dark:hover:bg-dark-700'}`}
                  >
                    {tab.key === 'json' && <Code className="w-3.5 h-3.5" />}
                    {tab.key === 'preview' && <Eye className="w-3.5 h-3.5" />}
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-4 max-h-[65vh] overflow-y-auto">
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نوع المقتطف *</label>
                      <div className="grid grid-cols-2 gap-2">
                        {demoTypeOptions.map(opt => (
                          <button
                            key={opt.value}
                            onClick={() => {
                              if (!editingPreview.id) handleDemoTypeChange(opt.value);
                            }}
                            disabled={!!editingPreview.id}
                            className={`p-3 sketch-border text-right transition-all ${editingPreview.demoType === opt.value ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500' : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'} ${editingPreview.id ? 'cursor-default' : ''}`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <opt.icon className="w-4 h-4 text-primary-500" />
                              <span className="font-medium text-sm text-sketch-ink dark:text-white">{opt.label}</span>
                            </div>
                            <p className="text-xs text-sketch-pencil dark:text-gray-400">{opt.description}</p>
                          </button>
                        ))}
                      </div>
                      {editingPreview.id && <p className="text-xs text-sketch-pencil mt-1">لا يمكن تغيير النوع بعد الإنشاء</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العنوان بالعربي *</label>
                      <input
                        type="text"
                        value={editingPreview.labelAr || ''}
                        onChange={(e) => setEditingPreview({ ...editingPreview, labelAr: e.target.value })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        placeholder="مثال: تعلّم الكلمات"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العنوان بالإنجليزي</label>
                      <input
                        type="text"
                        value={editingPreview.labelEn || ''}
                        onChange={(e) => setEditingPreview({ ...editingPreview, labelEn: e.target.value })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        placeholder="e.g. Learn Words"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الأيقونة</label>
                      <div className="flex flex-wrap gap-2">
                        {iconOptions.map(icon => (
                          <button
                            key={icon}
                            onClick={() => setEditingPreview({ ...editingPreview, icon })}
                            className={`px-3 py-1.5 sketch-border-sm text-xs ${editingPreview.icon === icon ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-500 text-primary-700 dark:text-primary-300' : 'bg-white dark:bg-dark-700 text-sketch-pencil'}`}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">ترتيب العرض</label>
                        <input
                          type="number"
                          value={editingPreview.sortOrder || 0}
                          onChange={(e) => setEditingPreview({ ...editingPreview, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحالة</label>
                        <button
                          onClick={() => setEditingPreview({ ...editingPreview, isActive: !editingPreview.isActive })}
                          className={`w-full px-3 py-2 sketch-border text-sm font-medium ${editingPreview.isActive ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-300' : 'bg-gray-50 dark:bg-dark-600 text-gray-500'}`}
                        >
                          {editingPreview.isActive ? 'مفعّل' : 'معطّل'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'content' && (
                  <ContentEditor
                    demoType={editingPreview.demoType || 'vocab'}
                    content={editingPreview.content || {}}
                    onChange={handleContentChange}
                  />
                )}

                {activeTab === 'preview' && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sketch-border-sm text-sm">
                      <p className="text-blue-700 dark:text-blue-300 font-medium">معاينة مباشرة لأول عنصر من المحتوى</p>
                    </div>
                    <div className="max-w-sm mx-auto sketch-border p-4 bg-white dark:bg-dark-700">
                      <div className="text-center mb-3">
                        <span className="text-sm font-bold text-sketch-ink dark:text-white">{editingPreview.labelAr}</span>
                      </div>
                      <LivePreview demoType={editingPreview.demoType || 'vocab'} content={editingPreview.content || {}} />
                    </div>
                  </div>
                )}

                {activeTab === 'json' && (
                  <div className="space-y-3">
                    <div className="bg-amber-50 dark:bg-amber-900/20 p-3 sketch-border-sm text-sm">
                      <p className="text-amber-700 dark:text-amber-300 font-medium">وضع متقدم - تعديل JSON مباشرة</p>
                      <p className="text-amber-600 dark:text-amber-400 text-xs mt-1">للمستخدمين المتقدمين فقط. التعديلات هنا ستنعكس على المحرر المرئي.</p>
                    </div>
                    {jsonError && (
                      <div className="bg-red-50 dark:bg-red-900/20 p-3 sketch-border-sm text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        {jsonError}
                      </div>
                    )}
                    <textarea
                      value={contentText}
                      onChange={(e) => {
                        setContentText(e.target.value);
                        setJsonError('');
                      }}
                      className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm font-mono"
                      rows={16}
                      dir="ltr"
                      style={{ tabSize: 2 }}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          try {
                            const parsed = JSON.parse(contentText);
                            setContentText(JSON.stringify(parsed, null, 2));
                            setJsonError('');
                          } catch {
                            setJsonError('صيغة JSON غير صحيحة');
                          }
                        }}
                        className="sketch-button-secondary text-xs px-3 py-1.5"
                      >
                        تنسيق JSON
                      </button>
                      <button
                        onClick={() => {
                          const defaultContent = getDefaultContent(editingPreview.demoType || 'vocab');
                          setContentText(JSON.stringify(defaultContent, null, 2));
                          setEditingPreview({ ...editingPreview, content: defaultContent });
                          setJsonError('');
                        }}
                        className="sketch-button-secondary text-xs px-3 py-1.5"
                      >
                        إعادة تعيين
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 border-t-2 border-sketch-border dark:border-dark-600">
                <button onClick={() => setShowModal(false)} className="sketch-button-secondary px-4 py-2 text-sm">
                  إلغاء
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={saving || !editingPreview.labelAr}
                  className="sketch-button-primary px-6 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'جاري الحفظ...' : editingPreview.id ? 'تحديث' : 'إضافة'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
