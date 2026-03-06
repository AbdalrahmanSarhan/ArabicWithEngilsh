import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Target, BarChart3,
  Search, Download, Loader2, Eye, TrendingUp,
  PenLine, BookOpen, FileText, MessageCircle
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

const quizCategoryLabels: Record<string, string> = {
  grammar: 'القواعد',
  vocabulary: 'المفردات',
  reading: 'القراءة',
  expressions: 'التعبيرات',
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

const DiscoverySubmissions: React.FC = () => {
  const [submissions, setSubmissions] = useState<DiscoveryItem[]>([]);
  const [stats, setStats] = useState<DiscoveryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterGoal, setFilterGoal] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterUserType, setFilterUserType] = useState('');
  const [selectedItem, setSelectedItem] = useState<DiscoveryItem | null>(null);
  const { showToast } = useToast();

  const fetchData = async () => {
    try {
      const [subsRes, statsRes] = await Promise.all([
        fetch('/api/admin/discovery'),
        fetch('/api/admin/discovery/stats'),
      ]);
      if (subsRes.ok) setSubmissions(await subsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      console.error('Error fetching discovery data:', error);
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل بيانات الاكتشاف' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = submissions.filter(s => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchGoal = !filterGoal || s.goal === filterGoal;
    const matchLevel = !filterLevel || s.level === filterLevel;
    const matchUserType = !filterUserType || s.userType === filterUserType;
    return matchSearch && matchGoal && matchLevel && matchUserType;
  });

  const exportCSV = () => {
    const headers = ['الاسم', 'البريد', 'الهاتف', 'نوع المستخدم', 'الهدف', 'المستوى', 'نتيجة الاختبار', 'القواعد', 'المفردات', 'القراءة', 'التعبيرات', 'أسلوب التعلم', 'وقت الدراسة', 'الكورس الموصى', 'التاريخ'];
    const rows = submissions.map(s => {
      const quiz = getQuizSummary(s.metadata);
      return [
        s.name, s.email, s.phone || '',
        userTypeLabels[s.userType] || s.userType,
        goalLabels[s.goal] || s.goal,
        levelLabels[s.level] || s.level,
        quiz ? `${quiz.score}/${quiz.total}` : (s.metadata?.quizScore ?? '-'),
        quiz?.categoryScores?.grammar ? `${quiz.categoryScores.grammar.correct}/${quiz.categoryScores.grammar.total}` : '-',
        quiz?.categoryScores?.vocabulary ? `${quiz.categoryScores.vocabulary.correct}/${quiz.categoryScores.vocabulary.total}` : '-',
        quiz?.categoryScores?.reading ? `${quiz.categoryScores.reading.correct}/${quiz.categoryScores.reading.total}` : '-',
        quiz?.categoryScores?.expressions ? `${quiz.categoryScores.expressions.correct}/${quiz.categoryScores.expressions.total}` : '-',
        learningStyleLabels[s.learningStyle] || s.learningStyle,
        studyTimeLabels[s.studyTime] || s.studyTime,
        s.recommendedCourse || '',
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
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">اكتشف مسارك</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">استعراض طلبات اكتشاف المسار الشخصي</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
          <Download className="w-4 h-4" />
          تصدير CSV
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="إجمالي الطلبات" value={stats.total} icon={Users} color="bg-blue-500" />
          <StatCard label="الهدف الأكثر شيوعاً" value={goalLabels[stats.mostPopularGoal] || stats.mostPopularGoal || '-'} icon={Target} color="bg-purple-500" />
          <StatCard label="المستوى الأكثر شيوعاً" value={levelLabels[stats.mostCommonLevel] || stats.mostCommonLevel || '-'} icon={BarChart3} color="bg-yellow-500" />
          <StatCard label="معدل التحويل" value={`${stats.conversionRate}%`} icon={TrendingUp} color="bg-green-500" />
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو البريد..."
            className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
          />
        </div>
        <select
          value={filterUserType}
          onChange={(e) => setFilterUserType(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
        >
          <option value="">كل الأنواع</option>
          {Object.entries(userTypeLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={filterGoal}
          onChange={(e) => setFilterGoal(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
        >
          <option value="">كل الأهداف</option>
          {Object.entries(goalLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
        >
          <option value="">كل المستويات</option>
          {Object.entries(levelLabels).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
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
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الكورس الموصى</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">عرض</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="p-3">
                    <div className="font-medium text-gray-900 dark:text-white">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.email}</div>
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
                  <td className="p-3 text-center text-xs text-gray-700 dark:text-gray-300">
                    {s.recommendedCourse || '-'}
                  </td>
                  <td className="p-3 text-center text-xs text-gray-500">
                    {new Date(s.createdAt).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="p-3 text-center">
                    <button onClick={() => setSelectedItem(s)} className="text-primary-500 hover:text-primary-700">
                      <Eye className="w-4 h-4" />
                    </button>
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
                {selectedItem.phone && <p className="text-sm text-gray-500">{selectedItem.phone}</p>}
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
                                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{quizCategoryLabels[cat] || cat}</span>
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

              {selectedItem.recommendedArticles && selectedItem.recommendedArticles.length > 0 && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg">
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-1">المقالات الموصى بها</p>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    {selectedItem.recommendedArticles.map((article: any, i: number) => (
                      <li key={i}>• {typeof article === 'string' ? article : article.title || article.name || JSON.stringify(article)}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedItem.recommendedEbooks && selectedItem.recommendedEbooks.length > 0 && (
                <div className="bg-teal-50 dark:bg-teal-900/20 p-3 rounded-lg">
                  <p className="text-xs text-teal-600 dark:text-teal-400 mb-1">الكتب الموصى بها</p>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    {selectedItem.recommendedEbooks.map((ebook: any, i: number) => (
                      <li key={i}>• {typeof ebook === 'string' ? ebook : ebook.title || ebook.name || JSON.stringify(ebook)}</li>
                    ))}
                  </ul>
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

export default DiscoverySubmissions;
