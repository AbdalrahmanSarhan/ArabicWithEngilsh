import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Target, BarChart3,
  Search, Download, Loader2, Eye, TrendingUp,
  PenLine, BookOpen, FileText, MessageCircle,
  Trash2, StickyNote, CheckCircle, Archive, Phone,
  Plus, Edit, ToggleLeft, ToggleRight, Save,
  HelpCircle, Settings, ChevronDown, X, AlertCircle
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface DiscoveryItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  userType: string;
  goal: string;
  level: string;
  learningStyle: string;
  studyTime: string;
  recommendedCourse?: string;
  recommendedArticles?: any[];
  recommendedEbooks?: any[];
  metadata?: any;
  adminNotes?: string;
  followUpStatus?: string;
  createdAt: string;
}

interface DiscoveryStats {
  total: number;
  mostPopularGoal: string;
  mostCommonLevel: string;
  conversionRate: number;
  byUserType: Record<string, number>;
  byGoal: Record<string, number>;
  byLevel: Record<string, number>;
  byStatus: Record<string, number>;
}

interface QuizQuestionItem {
  id: string;
  question: string;
  options: string[];
  correct: number;
  category: string;
  difficulty: string;
  hint: string;
  explanation: string;
  isActive: boolean;
  sortOrder: number;
}

const userTypeLabels: Record<string, string> = {
  student: 'طالب جامعي',
  employee: 'موظف',
  parent: 'أم/أب',
  school: 'طالب مدرسة',
  traveler: 'مسافر',
};

const goalLabels: Record<string, string> = {
  career: 'تطوير مهني',
  abroad: 'دراسة بالخارج',
  conversation: 'محادثة يومية',
  ielts: 'اختبارات IELTS',
  kids: 'تعليم أطفال',
};

const levelLabels: Record<string, string> = {
  beginner: 'مبتدئ',
  elementary: 'أساسي',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

const learningStyleLabels: Record<string, string> = {
  individual: 'فردي',
  duo: 'مع صديق',
  group: 'جماعي',
};

const studyTimeLabels: Record<string, string> = {
  morning: 'صباحاً',
  afternoon: 'ظهراً',
  evening: 'مساءً',
  night: 'ليلاً',
};

const statusLabels: Record<string, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  converted: 'تم التحويل',
  archived: 'مؤرشف',
};

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  contacted: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  converted: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  archived: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300',
};

const categoryLabels: Record<string, string> = {
  grammar: 'القواعد',
  vocabulary: 'المفردات',
  reading: 'القراءة',
  expressions: 'التعبيرات',
};

const difficultyLabels: Record<string, string> = {
  beginner: 'مبتدئ',
  elementary: 'أساسي',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

const quizCategoryIcons: Record<string, React.ElementType> = {
  grammar: PenLine,
  vocabulary: BookOpen,
  reading: FileText,
  expressions: MessageCircle,
};

function getQuizSummary(metadata: any): { score: number; total: number; categoryScores: Record<string, { correct: number; total: number }> } | null {
  if (!metadata?.quizDetails || !Array.isArray(metadata.quizDetails)) return null;
  const details = metadata.quizDetails as { category: string; difficulty: string; isCorrect: boolean }[];
  const categoryScores: Record<string, { correct: number; total: number }> = {};
  let correct = 0;
  for (const d of details) {
    if (!categoryScores[d.category]) categoryScores[d.category] = { correct: 0, total: 0 };
    categoryScores[d.category].total += 1;
    if (d.isCorrect) { categoryScores[d.category].correct += 1; correct += 1; }
  }
  return { score: correct, total: details.length, categoryScores };
}

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ElementType; color: string }> = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
    <div className="flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  </div>
);

type TabId = 'submissions' | 'questions' | 'settings' | 'analytics';

const DiscoverySubmissions: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('submissions');
  const { showToast } = useToast();

  const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'submissions', label: 'الطلبات', icon: Users },
    { id: 'questions', label: 'أسئلة الاختبار', icon: HelpCircle },
    { id: 'settings', label: 'إعدادات التوصيات', icon: Settings },
    { id: 'analytics', label: 'التحليلات', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">اكتشف مسارك</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">إدارة كاملة لنظام اكتشاف المسار الشخصي</p>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 overflow-x-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'submissions' && <SubmissionsTab showToast={showToast} />}
      {activeTab === 'questions' && <QuestionsTab showToast={showToast} />}
      {activeTab === 'settings' && <SettingsTab showToast={showToast} />}
      {activeTab === 'analytics' && <AnalyticsTab showToast={showToast} />}
    </div>
  );
};

const SubmissionsTab: React.FC<{ showToast: any }> = ({ showToast }) => {
  const [submissions, setSubmissions] = useState<DiscoveryItem[]>([]);
  const [stats, setStats] = useState<DiscoveryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterGoal, setFilterGoal] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterUserType, setFilterUserType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedItem, setSelectedItem] = useState<DiscoveryItem | null>(null);
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [subsRes, statsRes] = await Promise.all([
        fetch('/api/admin/discovery'),
        fetch('/api/admin/discovery/stats'),
      ]);
      if (subsRes.ok) setSubmissions(await subsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل بيانات الاكتشاف' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = submissions.filter(s => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchGoal = !filterGoal || s.goal === filterGoal;
    const matchLevel = !filterLevel || s.level === filterLevel;
    const matchUserType = !filterUserType || s.userType === filterUserType;
    const matchStatus = !filterStatus || (s.followUpStatus || 'new') === filterStatus;
    return matchSearch && matchGoal && matchLevel && matchUserType && matchStatus;
  });

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/discovery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSubmissions(prev => prev.filter(s => s.id !== id));
        setDeleteConfirm(null);
        showToast({ type: 'success', title: 'تم', message: 'تم حذف الطلب بنجاح' });
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل حذف الطلب' });
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/discovery/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setSubmissions(prev => prev.map(s => s.id === id ? { ...s, followUpStatus: status } : s));
        showToast({ type: 'success', title: 'تم', message: 'تم تحديث الحالة' });
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تحديث الحالة' });
    }
  };

  const handleSaveNotes = async (id: string) => {
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/discovery/${id}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: notesText }),
      });
      if (res.ok) {
        setSubmissions(prev => prev.map(s => s.id === id ? { ...s, adminNotes: notesText } : s));
        setEditingNotes(null);
        showToast({ type: 'success', title: 'تم', message: 'تم حفظ الملاحظات' });
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل حفظ الملاحظات' });
    } finally {
      setSavingNotes(false);
    }
  };

  const exportCSV = () => {
    const headers = ['الاسم', 'البريد', 'الهاتف', 'نوع المستخدم', 'الهدف', 'المستوى', 'نتيجة الاختبار', 'أسلوب التعلم', 'وقت الدراسة', 'الكورس الموصى', 'الحالة', 'ملاحظات الإدارة', 'التاريخ'];
    const rows = submissions.map(s => {
      const quiz = getQuizSummary(s.metadata);
      return [
        s.name, s.email, s.phone || '',
        userTypeLabels[s.userType] || s.userType,
        goalLabels[s.goal] || s.goal,
        levelLabels[s.level] || s.level,
        quiz ? `${quiz.score}/${quiz.total}` : (s.metadata?.quizScore ?? '-'),
        learningStyleLabels[s.learningStyle] || s.learningStyle,
        studyTimeLabels[s.studyTime] || s.studyTime,
        s.recommendedCourse || '',
        statusLabels[s.followUpStatus || 'new'] || s.followUpStatus || 'جديد',
        (s.adminNotes || '').replace(/,/g, '،'),
        new Date(s.createdAt).toLocaleDateString('ar')
      ];
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'discovery_submissions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="إجمالي الطلبات" value={stats.total} icon={Users} color="bg-blue-500" />
          <StatCard label="الهدف الأكثر شيوعاً" value={goalLabels[stats.mostPopularGoal] || stats.mostPopularGoal || '-'} icon={Target} color="bg-purple-500" />
          <StatCard label="المستوى الأكثر شيوعاً" value={levelLabels[stats.mostCommonLevel] || stats.mostCommonLevel || '-'} icon={BarChart3} color="bg-yellow-500" />
          <StatCard label="معدل التحويل" value={`${stats.conversionRate}%`} icon={TrendingUp} color="bg-green-500" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {filtered.length} طلب {filtered.length !== submissions.length ? `من ${submissions.length}` : ''}
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
          <Download className="w-4 h-4" />
          تصدير CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو البريد..."
            className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm" />
        </div>
        <select value={filterUserType} onChange={(e) => setFilterUserType(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
          <option value="">كل الأنواع</option>
          {Object.entries(userTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterGoal} onChange={(e) => setFilterGoal(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
          <option value="">كل الأهداف</option>
          {Object.entries(goalLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
          <option value="">كل المستويات</option>
          {Object.entries(levelLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
          <option value="">كل الحالات</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <th className="text-right p-3 font-medium text-gray-600 dark:text-gray-400">الاسم</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">النوع</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الهدف</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">المستوى</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الاختبار</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الحالة</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="p-3">
                    <div className="font-medium text-gray-900 dark:text-white">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.email}</div>
                    {s.adminNotes && (
                      <div className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
                        <StickyNote className="w-3 h-3" />
                        {s.adminNotes.substring(0, 40)}{s.adminNotes.length > 40 ? '...' : ''}
                      </div>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full">
                      {userTypeLabels[s.userType] || s.userType}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full">
                      {goalLabels[s.goal] || s.goal}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full">
                      {levelLabels[s.level] || s.level}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {(() => {
                      const quiz = getQuizSummary(s.metadata);
                      if (quiz) return <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{quiz.score}/{quiz.total}</span>;
                      if (s.metadata?.quizScore !== undefined) return <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{s.metadata.quizScore}</span>;
                      return <span className="text-xs text-gray-400">-</span>;
                    })()}
                  </td>
                  <td className="p-3 text-center">
                    <select
                      value={s.followUpStatus || 'new'}
                      onChange={(e) => handleStatusChange(s.id, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[s.followUpStatus || 'new']}`}
                    >
                      {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="p-3 text-center text-xs text-gray-500">
                    {new Date(s.createdAt).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => setSelectedItem(s)} className="text-primary-500 hover:text-primary-700 p-1" title="عرض التفاصيل">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => { setEditingNotes(s.id); setNotesText(s.adminNotes || ''); }} className="text-amber-500 hover:text-amber-700 p-1" title="ملاحظات">
                        <StickyNote className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(s.id)} className="text-red-500 hover:text-red-700 p-1" title="حذف">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500">
                    {submissions.length === 0 ? 'لا توجد طلبات اكتشاف بعد' : 'لا توجد نتائج مطابقة'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">تأكيد الحذف</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">حذف</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {editingNotes && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditingNotes(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">ملاحظات الإدارة</h3>
            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="أضف ملاحظاتك هنا..."
              rows={4}
              className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => handleSaveNotes(editingNotes)} disabled={savingNotes} className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50">
                {savingNotes ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} حفظ
              </button>
              <button onClick={() => setEditingNotes(null)} className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedItem(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">تفاصيل طلب الاكتشاف</h3>
              <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{selectedItem.name}</p>
                <p className="text-sm text-gray-500">{selectedItem.email}</p>
                {selectedItem.phone && <p className="text-sm text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" />{selectedItem.phone}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">نوع المستخدم</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{userTypeLabels[selectedItem.userType] || selectedItem.userType}</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                  <p className="text-xs text-purple-600 dark:text-purple-400 mb-1">الهدف</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{goalLabels[selectedItem.goal] || selectedItem.goal}</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <p className="text-xs text-green-600 dark:text-green-400 mb-1">المستوى</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{levelLabels[selectedItem.level] || selectedItem.level}</p>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mb-1">أسلوب التعلم</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{learningStyleLabels[selectedItem.learningStyle] || selectedItem.learningStyle}</p>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">وقت الدراسة المفضل</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{studyTimeLabels[selectedItem.studyTime] || selectedItem.studyTime}</p>
              </div>

              {(() => {
                const quiz = getQuizSummary(selectedItem.metadata);
                if (!quiz) return null;
                return (
                  <div className="bg-primary-50 dark:bg-primary-900/10 p-4 rounded-lg border border-primary-200 dark:border-primary-700">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <BarChart3 className="w-4 h-4 text-primary-500" />
                        نتيجة الاختبار
                      </p>
                      <span className="text-lg font-bold text-primary-600 dark:text-primary-400">{quiz.score}/{quiz.total}</span>
                    </div>
                    <div className="space-y-2">
                      {['grammar', 'vocabulary', 'reading', 'expressions'].filter(cat => quiz.categoryScores[cat]).map((cat) => {
                        const score = quiz.categoryScores[cat];
                        const CatIcon = quizCategoryIcons[cat] || FileText;
                        const pct = score.total > 0 ? (score.correct / score.total) * 100 : 0;
                        return (
                          <div key={cat}>
                            <div className="flex items-center justify-between mb-0.5">
                              <div className="flex items-center gap-1.5">
                                <CatIcon className="w-3.5 h-3.5 text-primary-500" />
                                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{categoryLabels[cat] || cat}</span>
                              </div>
                              <span className="text-xs text-gray-500 dark:text-gray-400">{score.correct}/{score.total}</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-600">
                              <div className="h-full rounded-full bg-primary-500 transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {selectedItem.recommendedCourse && (
                <div className="bg-primary-50 dark:bg-primary-900/20 p-3 rounded-lg">
                  <p className="text-xs text-primary-600 dark:text-primary-400 mb-1">الكورس الموصى به</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{selectedItem.recommendedCourse}</p>
                </div>
              )}

              {selectedItem.adminNotes && (
                <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-200 dark:border-amber-700">
                  <p className="text-xs text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1"><StickyNote className="w-3 h-3" /> ملاحظات الإدارة</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{selectedItem.adminNotes}</p>
                </div>
              )}

              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">تاريخ الطلب</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {new Date(selectedItem.createdAt).toLocaleDateString('ar', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const QuestionsTab: React.FC<{ showToast: any }> = ({ showToast }) => {
  const [questions, setQuestions] = useState<QuizQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestionItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [form, setForm] = useState({
    question: '', options: ['', '', '', ''], correct: 0,
    category: 'grammar', difficulty: 'beginner', hint: '', explanation: '',
  });

  const fetchQuestions = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/discovery/questions');
      if (res.ok) setQuestions(await res.json());
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل الأسئلة' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  const filtered = questions.filter(q => {
    const matchCat = !filterCategory || q.category === filterCategory;
    const matchDiff = !filterDifficulty || q.difficulty === filterDifficulty;
    return matchCat && matchDiff;
  });

  const questionStats = {
    total: questions.length,
    active: questions.filter(q => q.isActive).length,
    byCategory: Object.fromEntries(
      Object.keys(categoryLabels).map(cat => [cat, questions.filter(q => q.category === cat).length])
    ),
  };

  const openAddModal = () => {
    setEditingQuestion(null);
    setForm({ question: '', options: ['', '', '', ''], correct: 0, category: 'grammar', difficulty: 'beginner', hint: '', explanation: '' });
    setShowModal(true);
  };

  const openEditModal = (q: QuizQuestionItem) => {
    setEditingQuestion(q);
    setForm({
      question: q.question, options: [...q.options], correct: q.correct,
      category: q.category, difficulty: q.difficulty, hint: q.hint, explanation: q.explanation,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.question || form.options.some(o => !o) || !form.hint || !form.explanation) {
      showToast({ type: 'error', title: 'خطأ', message: 'يرجى ملء جميع الحقول' });
      return;
    }

    const uniqueOptions = new Set(form.options.map(o => o.trim()));
    if (uniqueOptions.size !== form.options.length) {
      showToast({ type: 'error', title: 'خطأ', message: 'يجب أن تكون جميع الخيارات مختلفة' });
      return;
    }

    setSavingQuestion(true);
    try {
      const url = editingQuestion
        ? `/api/admin/discovery/questions/${editingQuestion.id}`
        : '/api/admin/discovery/questions';
      const method = editingQuestion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        showToast({ type: 'success', title: 'تم', message: editingQuestion ? 'تم تحديث السؤال' : 'تم إضافة السؤال' });
        setShowModal(false);
        fetchQuestions();
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل حفظ السؤال' });
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/discovery/questions/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) {
        const data = await res.json();
        setQuestions(prev => prev.map(q => q.id === id ? { ...q, isActive: data.question.isActive } : q));
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تغيير حالة السؤال' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/discovery/questions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setQuestions(prev => prev.filter(q => q.id !== id));
        setDeleteConfirm(null);
        showToast({ type: 'success', title: 'تم', message: 'تم حذف السؤال' });
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل حذف السؤال' });
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{questionStats.total}</p>
          <p className="text-xs text-gray-500">إجمالي الأسئلة</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-2xl font-bold text-green-600">{questionStats.active}</p>
          <p className="text-xs text-gray-500">نشط</p>
        </div>
        {Object.entries(categoryLabels).map(([key, label]) => (
          <div key={key} className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{questionStats.byCategory[key] || 0}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
            <option value="">كل التصنيفات</option>
            {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
            <option value="">كل المستويات</option>
            {Object.entries(difficultyLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium">
          <Plus className="w-4 h-4" /> إضافة سؤال
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <th className="text-right p-3 font-medium text-gray-600 dark:text-gray-400">السؤال</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">التصنيف</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">المستوى</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الإجابة</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الحالة</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => {
                const CatIcon = quizCategoryIcons[q.category] || HelpCircle;
                return (
                  <tr key={q.id} className={`border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!q.isActive ? 'opacity-50' : ''}`}>
                    <td className="p-3">
                      <div className="font-medium text-gray-900 dark:text-white text-xs max-w-xs truncate" dir="ltr">{q.question}</div>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-xs inline-flex items-center gap-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full">
                        <CatIcon className="w-3 h-3" />
                        {categoryLabels[q.category]}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-1 rounded-full">
                        {difficultyLabels[q.difficulty]}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300" dir="ltr">
                        {q.options[q.correct]}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button onClick={() => handleToggle(q.id)} className={`${q.isActive ? 'text-green-500' : 'text-gray-400'}`}>
                        {q.isActive ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                      </button>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEditModal(q)} className="text-primary-500 hover:text-primary-700 p-1"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteConfirm(q.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">لا توجد أسئلة مطابقة</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"><AlertCircle className="w-5 h-5 text-red-600" /></div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">حذف السؤال</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">هل أنت متأكد من حذف هذا السؤال؟</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">حذف</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingQuestion ? 'تعديل السؤال' : 'إضافة سؤال جديد'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">السؤال</label>
                <textarea
                  value={form.question}
                  onChange={(e) => setForm(f => ({ ...f, question: e.target.value }))}
                  rows={2}
                  dir="ltr"
                  className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">التصنيف</label>
                  <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                    {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">المستوى</label>
                  <select value={form.difficulty} onChange={(e) => setForm(f => ({ ...f, difficulty: e.target.value }))}
                    className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                    {Object.entries(difficultyLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">الخيارات (حدد الإجابة الصحيحة)</label>
                {form.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <button
                      onClick={() => setForm(f => ({ ...f, correct: i }))}
                      className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold border-2 transition-all ${
                        form.correct === i
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 text-gray-400'
                      }`}
                    >
                      {i + 1}
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...form.options];
                        newOpts[i] = e.target.value;
                        setForm(f => ({ ...f, options: newOpts }));
                      }}
                      dir="ltr"
                      placeholder={`الخيار ${i + 1}`}
                      className="flex-1 p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">تلميح</label>
                <input type="text" value={form.hint} onChange={(e) => setForm(f => ({ ...f, hint: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الشرح</label>
                <textarea value={form.explanation} onChange={(e) => setForm(f => ({ ...f, explanation: e.target.value }))}
                  rows={2}
                  className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm" />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} disabled={savingQuestion} className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50">
                  {savingQuestion ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingQuestion ? 'تحديث' : 'إضافة'}
                </button>
                <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium">إلغاء</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const SettingsTab: React.FC<{ showToast: any }> = ({ showToast }) => {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>('personalTips');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/admin/discovery/settings');
        if (res.ok) setSettings(await res.json());
      } catch {
        showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل الإعدادات' });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [showToast]);

  const handleSave = async (key: string) => {
    setSaving(key);
    try {
      const res = await fetch(`/api/admin/discovery/settings/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: settings[key] }),
      });
      if (res.ok) {
        showToast({ type: 'success', title: 'تم', message: 'تم حفظ الإعدادات بنجاح' });
      }
    } catch {
      showToast({ type: 'error', title: 'خطأ', message: 'فشل حفظ الإعدادات' });
    } finally {
      setSaving(null);
    }
  };

  const updateNestedValue = (settingKey: string, path: string[], value: string) => {
    setSettings(prev => {
      const updated = { ...prev };
      let obj = { ...updated[settingKey] };
      updated[settingKey] = obj;

      for (let i = 0; i < path.length - 1; i++) {
        obj[path[i]] = { ...obj[path[i]] };
        obj = obj[path[i]];
      }
      obj[path[path.length - 1]] = value;
      return updated;
    });
  };

  const updateArrayValue = (settingKey: string, goalKey: string, index: number, value: string) => {
    setSettings(prev => {
      const updated = { ...prev };
      const obj = { ...updated[settingKey] };
      obj[goalKey] = [...(obj[goalKey] || [])];
      obj[goalKey][index] = value;
      updated[settingKey] = obj;
      return updated;
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  const weightLabels: Record<string, string> = {
    goalMatch1st: 'تطابق الهدف (أول خيار)',
    goalMatch2nd: 'تطابق الهدف (ثاني خيار)',
    goalMatch3rd: 'تطابق الهدف (ثالث خيار)',
    levelMatch: 'تطابق المستوى',
    learningStyleMatch: 'تطابق أسلوب التعلم',
    featured: 'كورس مميز',
    weakAreaTag: 'نقاط الضعف (وسم)',
    weakAreaCategory: 'نقاط الضعف (تصنيف)',
    goalTag: 'وسم الهدف',
    articleLevelExact: 'مستوى المقال (مطابق)',
    articleLevelAdjacent: 'مستوى المقال (مجاور)',
    parentKidsBonus: 'مكافأة أم/أب + أطفال',
    travelerEmbassyBonus: 'مكافأة مسافر + سفارة',
  };

  const sections = [
    { key: 'scoringWeights', label: 'أوزان التقييم', desc: 'تحكم بأهمية كل عامل في حساب التوصيات (كلما زادت النقاط، زادت الأهمية)', type: 'weights' as const },
    { key: 'userTypeInfluence', label: 'تأثير نوع المستخدم', desc: 'نقاط إضافية لأنواع الكورسات حسب نوع المستخدم', type: 'userType' as const },
    { key: 'studyTimeInfluence', label: 'تأثير وقت الدراسة', desc: 'المحتوى المفضل والنقاط الإضافية حسب وقت الدراسة', type: 'studyTime' as const },
    { key: 'learningPathRules', label: 'قواعد مسار التعلم', desc: 'تسلسل الكورسات المقترح لكل هدف (3 خطوات)', type: 'path' as const },
    { key: 'personalTips', label: 'النصائح الشخصية', desc: 'نصيحة مخصصة لكل هدف ومستوى', type: 'nested' as const },
    { key: 'estimatedDurations', label: 'المدد المتوقعة', desc: 'الوقت المتوقع للوصول للهدف', type: 'nested' as const },
    { key: 'goalToCourseType', label: 'ربط الأهداف بالكورسات', desc: 'أنواع الكورسات الموصى بها لكل هدف', type: 'array' as const },
    { key: 'goalToArticleCategory', label: 'ربط الأهداف بالمقالات', desc: 'تصنيفات المقالات الموصى بها لكل هدف', type: 'array' as const },
    { key: 'goalToEbookSlugs', label: 'ربط الأهداف بالكتب', desc: 'الكتب الموصى بها لكل هدف', type: 'array' as const },
  ];

  return (
    <div className="space-y-4">
      {sections.map(section => {
        const isExpanded = expandedSection === section.key;
        const data = settings[section.key] || {};

        return (
          <div key={section.key} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
              onClick={() => setExpandedSection(isExpanded ? null : section.key)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <div className="text-right">
                <h3 className="font-bold text-gray-900 dark:text-white">{section.label}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{section.desc}</p>
              </div>
              <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 pt-0 border-t border-gray-200 dark:border-gray-700">
                    {section.type === 'weights' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                        {Object.entries(data).map(([key, val]) => (
                          <div key={key} className="space-y-1">
                            <label className="text-xs text-gray-500 dark:text-gray-400">{weightLabels[key] || key}</label>
                            <input
                              type="number"
                              min="0"
                              max="50"
                              value={Number(val)}
                              onChange={(e) => {
                                setSettings(prev => {
                                  const updated = { ...prev };
                                  updated[section.key] = { ...updated[section.key], [key]: Number(e.target.value) };
                                  return updated;
                                });
                              }}
                              className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-xs text-center font-bold"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'userType' && (
                      <div className="space-y-4 mt-4">
                        {Object.entries(data).map(([typeKey, typeData]: [string, any]) => (
                          <div key={typeKey} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 space-y-2">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">{userTypeLabels[typeKey] || typeKey}</h4>
                            <p className="text-[10px] text-gray-400">{typeData.label}</p>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(typeData.courseTypeBonuses || {}).map(([ct, bonus]: [string, any]) => (
                                <div key={ct} className="flex items-center gap-1.5">
                                  <span className="text-xs text-gray-500 dark:text-gray-400">{ct}:</span>
                                  <input
                                    type="number"
                                    min="0"
                                    max="20"
                                    value={Number(bonus)}
                                    onChange={(e) => {
                                      setSettings(prev => {
                                        const updated = { ...prev };
                                        const obj = { ...updated[section.key] };
                                        obj[typeKey] = { ...obj[typeKey], courseTypeBonuses: { ...obj[typeKey].courseTypeBonuses, [ct]: Number(e.target.value) } };
                                        updated[section.key] = obj;
                                        return updated;
                                      });
                                    }}
                                    className="w-14 p-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs text-center font-bold"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'studyTime' && (
                      <div className="space-y-4 mt-4">
                        {Object.entries(data).map(([timeKey, timeData]: [string, any]) => {
                          const timeLabelsMap: Record<string, string> = { morning: 'صباحاً', afternoon: 'ظهراً', evening: 'مساءً', night: 'ليلاً' };
                          return (
                            <div key={timeKey} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">{timeLabelsMap[timeKey] || timeKey}</h4>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs text-gray-500">النقاط الإضافية:</span>
                                  <input
                                    type="number"
                                    min="0"
                                    max="10"
                                    value={Number(timeData.bonus || 0)}
                                    onChange={(e) => {
                                      setSettings(prev => {
                                        const updated = { ...prev };
                                        const obj = { ...updated[section.key] };
                                        obj[timeKey] = { ...obj[timeKey], bonus: Number(e.target.value) };
                                        updated[section.key] = obj;
                                        return updated;
                                      });
                                    }}
                                    className="w-14 p-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs text-center font-bold"
                                  />
                                </div>
                              </div>
                              <p className="text-[10px] text-gray-400">{timeData.label}</p>
                              <div className="flex flex-wrap gap-1.5">
                                {(timeData.preferredTags || []).map((tag: string, idx: number) => (
                                  <input
                                    key={idx}
                                    type="text"
                                    value={tag}
                                    onChange={(e) => {
                                      setSettings(prev => {
                                        const updated = { ...prev };
                                        const obj = { ...updated[section.key] };
                                        obj[timeKey] = { ...obj[timeKey], preferredTags: [...(obj[timeKey].preferredTags || [])] };
                                        obj[timeKey].preferredTags[idx] = e.target.value;
                                        updated[section.key] = obj;
                                        return updated;
                                      });
                                    }}
                                    className="px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs w-36"
                                    dir="ltr"
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {section.type === 'path' && (
                      <div className="space-y-4 mt-4">
                        {Object.entries(data).map(([goalKey, pathData]: [string, any]) => (
                          <div key={goalKey} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 space-y-2">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">{goalLabels[goalKey] || goalKey}</h4>
                            <div className="flex items-center gap-2 flex-wrap">
                              {(pathData.steps || []).map((step: string, idx: number) => (
                                <React.Fragment key={idx}>
                                  <div className="space-y-1">
                                    <input
                                      type="text"
                                      value={step}
                                      onChange={(e) => {
                                        setSettings(prev => {
                                          const updated = { ...prev };
                                          const obj = { ...updated[section.key] };
                                          obj[goalKey] = { ...obj[goalKey], steps: [...(obj[goalKey].steps || [])] };
                                          obj[goalKey].steps[idx] = e.target.value;
                                          updated[section.key] = obj;
                                          return updated;
                                        });
                                      }}
                                      className="w-28 px-2 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs text-center"
                                      dir="ltr"
                                    />
                                    <input
                                      type="text"
                                      value={(pathData.labels || [])[idx] || ''}
                                      onChange={(e) => {
                                        setSettings(prev => {
                                          const updated = { ...prev };
                                          const obj = { ...updated[section.key] };
                                          obj[goalKey] = { ...obj[goalKey], labels: [...(obj[goalKey].labels || [])] };
                                          obj[goalKey].labels[idx] = e.target.value;
                                          updated[section.key] = obj;
                                          return updated;
                                        });
                                      }}
                                      className="w-28 px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] text-center"
                                    />
                                  </div>
                                  {idx < (pathData.steps || []).length - 1 && (
                                    <span className="text-gray-400 text-lg">→</span>
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'nested' && (
                      <div className="space-y-4 mt-4">
                        {Object.entries(data).map(([outerKey, innerObj]: [string, any]) => (
                          <div key={outerKey} className="space-y-2">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">
                              {section.key === 'personalTips'
                                ? goalLabels[outerKey] || outerKey
                                : levelLabels[outerKey] || outerKey}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {Object.entries(innerObj as Record<string, string>).map(([innerKey, val]) => (
                                <div key={innerKey} className="space-y-1">
                                  <label className="text-xs text-gray-500 dark:text-gray-400">
                                    {section.key === 'personalTips'
                                      ? levelLabels[innerKey] || innerKey
                                      : goalLabels[innerKey] || innerKey}
                                  </label>
                                  {section.key === 'personalTips' ? (
                                    <textarea
                                      value={val as string}
                                      onChange={(e) => updateNestedValue(section.key, [outerKey, innerKey], e.target.value)}
                                      rows={2}
                                      className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-xs resize-none"
                                    />
                                  ) : (
                                    <input
                                      type="text"
                                      value={val as string}
                                      onChange={(e) => updateNestedValue(section.key, [outerKey, innerKey], e.target.value)}
                                      className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-xs"
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === 'array' && (
                      <div className="space-y-4 mt-4">
                        {Object.entries(data).map(([goalKey, values]: [string, any]) => (
                          <div key={goalKey} className="space-y-2">
                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">{goalLabels[goalKey] || goalKey}</h4>
                            <div className="flex flex-wrap gap-2">
                              {(values as string[]).map((val: string, idx: number) => (
                                <input
                                  key={idx}
                                  type="text"
                                  value={val}
                                  onChange={(e) => updateArrayValue(section.key, goalKey, idx, e.target.value)}
                                  className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-xs w-40"
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={() => handleSave(section.key)}
                        disabled={saving === section.key}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium disabled:opacity-50"
                      >
                        {saving === section.key ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        حفظ
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

const AnalyticsTab: React.FC<{ showToast: any }> = ({ showToast }) => {
  const [stats, setStats] = useState<DiscoveryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/discovery/stats');
        if (res.ok) {
          setStats(await res.json());
        } else {
          setError(true);
          showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل الإحصائيات' });
        }
      } catch {
        setError(true);
        showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل الإحصائيات' });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [showToast]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  if (error) {
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400">
        <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30 text-red-400" />
        <p>فشل تحميل الإحصائيات</p>
      </div>
    );
  }

  if (!stats || stats.total === 0) {
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400">
        <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>لا توجد بيانات كافية للتحليل</p>
      </div>
    );
  }

  const maxGoalCount = Math.max(...Object.values(stats.byGoal), 1);
  const maxLevelCount = Math.max(...Object.values(stats.byLevel), 1);
  const maxTypeCount = Math.max(...Object.values(stats.byUserType), 1);
  const maxStatusCount = Math.max(...Object.values(stats.byStatus || {}), 1);

  const BarChart: React.FC<{ data: Record<string, number>; labels: Record<string, string>; maxVal: number; color: string }> = ({ data, labels, maxVal, color }) => (
    <div className="space-y-2">
      {Object.entries(data).map(([key, count]) => (
        <div key={key} className="flex items-center gap-3">
          <span className="text-xs text-gray-600 dark:text-gray-400 w-24 text-left truncate">{labels[key] || key}</span>
          <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(count / maxVal) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${color} flex items-center justify-end px-2`}
            >
              <span className="text-xs text-white font-bold">{count}</span>
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="إجمالي الطلبات" value={stats.total} icon={Users} color="bg-blue-500" />
        <StatCard label="الهدف الأكثر شيوعاً" value={goalLabels[stats.mostPopularGoal] || '-'} icon={Target} color="bg-purple-500" />
        <StatCard label="المستوى الأكثر شيوعاً" value={levelLabels[stats.mostCommonLevel] || '-'} icon={BarChart3} color="bg-yellow-500" />
        <StatCard label="معدل التحويل" value={`${stats.conversionRate}%`} icon={TrendingUp} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-500" /> توزيع الأهداف
          </h3>
          <BarChart data={stats.byGoal} labels={goalLabels} maxVal={maxGoalCount} color="bg-purple-500" />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-500" /> توزيع المستويات
          </h3>
          <BarChart data={stats.byLevel} labels={levelLabels} maxVal={maxLevelCount} color="bg-blue-500" />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-green-500" /> توزيع أنواع المستخدمين
          </h3>
          <BarChart data={stats.byUserType} labels={userTypeLabels} maxVal={maxTypeCount} color="bg-green-500" />
        </div>

        {stats.byStatus && Object.keys(stats.byStatus).length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-amber-500" /> حالات المتابعة
            </h3>
            <BarChart data={stats.byStatus} labels={statusLabels} maxVal={maxStatusCount} color="bg-amber-500" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoverySubmissions;
