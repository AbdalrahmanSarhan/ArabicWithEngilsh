import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Star, MessageCircle, Users, TrendingUp, ThumbsUp,
  Search, Download, Loader2, Eye, Mail, CheckCircle
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface FeedbackItem {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  overallRating: number;
  teachingRating: number;
  contentRating: number;
  platformRating: number;
  supportRating: number;
  valueRating: number;
  favoriteFeature?: string;
  improvements?: string;
  testimonial?: string;
  wouldRecommend: boolean;
  couponCode: string;
  couponSent: boolean;
  createdAt: string;
}

interface FeedbackStats {
  total: number;
  avgOverall: number;
  avgTeaching: number;
  avgContent: number;
  avgPlatform: number;
  avgSupport: number;
  avgValue: number;
  recommendRate: number;
}

const StarDisplay: React.FC<{ value: number }> = ({ value }) => (
  <div className="flex gap-0.5" dir="ltr">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={14}
        className={star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 dark:text-gray-600'}
      />
    ))}
  </div>
);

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

const FeedbackSurveys: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const { showToast } = useToast();

  const fetchData = async () => {
    try {
      const [feedbackRes, statsRes] = await Promise.all([
        fetch('/api/admin/feedback'),
        fetch('/api/admin/feedback/stats'),
      ]);
      if (feedbackRes.ok) setFeedbacks(await feedbackRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      console.error('Error fetching feedback:', error);
      showToast({ type: 'error', title: 'خطأ', message: 'فشل تحميل التقييمات' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = feedbacks.filter(f =>
    f.studentName.toLowerCase().includes(search.toLowerCase()) ||
    f.studentEmail.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const headers = ['الاسم', 'البريد', 'الهاتف', 'التقييم العام', 'التدريس', 'المحتوى', 'المنصة', 'الدعم', 'القيمة', 'ينصح؟', 'الكوبون', 'التاريخ'];
    const rows = feedbacks.map(f => [
      f.studentName, f.studentEmail, f.studentPhone || '', f.overallRating, f.teachingRating, f.contentRating,
      f.platformRating, f.supportRating, f.valueRating, f.wouldRecommend ? 'نعم' : 'لا', f.couponCode,
      new Date(f.createdAt).toLocaleDateString('ar')
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'feedback_surveys.csv'; a.click();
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">تقييمات الطلاب</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">استعراض وتحليل تقييمات تجربة المستخدم</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
          <Download className="w-4 h-4" />
          تصدير CSV
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="إجمالي التقييمات" value={stats.total} icon={Users} color="bg-blue-500" />
          <StatCard label="المتوسط العام" value={`${stats.avgOverall}/5`} icon={Star} color="bg-yellow-500" />
          <StatCard label="نسبة التوصية" value={`${stats.recommendRate}%`} icon={ThumbsUp} color="bg-green-500" />
          <StatCard label="متوسط القيمة" value={`${stats.avgValue}/5`} icon={TrendingUp} color="bg-purple-500" />
        </div>
      )}

      {stats && stats.total > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">تفاصيل التقييمات</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'التدريس', value: stats.avgTeaching },
              { label: 'المحتوى', value: stats.avgContent },
              { label: 'المنصة', value: stats.avgPlatform },
              { label: 'الدعم', value: stats.avgSupport },
              { label: 'القيمة', value: stats.avgValue },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{item.value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{item.label}</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${(item.value / 5) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="بحث بالاسم أو البريد..."
          className="w-full pr-10 pl-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <th className="text-right p-3 font-medium text-gray-600 dark:text-gray-400">الطالب</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">التقييم</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">ينصح</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">الكوبون</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">البريد</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">التاريخ</th>
                <th className="text-center p-3 font-medium text-gray-600 dark:text-gray-400">عرض</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => (
                <tr key={f.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="p-3">
                    <div className="font-medium text-gray-900 dark:text-white">{f.studentName}</div>
                    <div className="text-xs text-gray-500">{f.studentEmail}</div>
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <StarDisplay value={f.overallRating} />
                      <span className="text-xs text-gray-500 mr-1">{f.overallRating}/5</span>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    {f.wouldRecommend ? (
                      <span className="text-green-500 text-xs font-bold">✓ نعم</span>
                    ) : (
                      <span className="text-red-500 text-xs font-bold">✗ لا</span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{f.couponCode}</code>
                  </td>
                  <td className="p-3 text-center">
                    {f.couponSent ? (
                      <CheckCircle className="w-4 h-4 text-green-500 mx-auto" />
                    ) : (
                      <Mail className="w-4 h-4 text-gray-400 mx-auto" />
                    )}
                  </td>
                  <td className="p-3 text-center text-xs text-gray-500">
                    {new Date(f.createdAt).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="p-3 text-center">
                    <button onClick={() => setSelectedFeedback(f)} className="text-primary-500 hover:text-primary-700">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    {feedbacks.length === 0 ? 'لا توجد تقييمات بعد' : 'لا توجد نتائج مطابقة'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedFeedback(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">تفاصيل التقييم</h3>
              <button onClick={() => setSelectedFeedback(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{selectedFeedback.studentName}</p>
                <p className="text-sm text-gray-500">{selectedFeedback.studentEmail}</p>
                {selectedFeedback.studentPhone && <p className="text-sm text-gray-500">{selectedFeedback.studentPhone}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'التقييم العام', value: selectedFeedback.overallRating },
                  { label: 'التدريس', value: selectedFeedback.teachingRating },
                  { label: 'المحتوى', value: selectedFeedback.contentRating },
                  { label: 'المنصة', value: selectedFeedback.platformRating },
                  { label: 'الدعم', value: selectedFeedback.supportRating },
                  { label: 'القيمة', value: selectedFeedback.valueRating },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
                    <StarDisplay value={item.value} />
                  </div>
                ))}
              </div>

              {selectedFeedback.favoriteFeature && (
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-1">❤️ أكثر ما أعجبه</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{selectedFeedback.favoriteFeature}</p>
                </div>
              )}

              {selectedFeedback.improvements && (
                <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-purple-700 dark:text-purple-400 mb-1">💡 اقتراحات للتحسين</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{selectedFeedback.improvements}</p>
                </div>
              )}

              {selectedFeedback.testimonial && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-1">💬 شهادة الطالب</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{selectedFeedback.testimonial}"</p>
                </div>
              )}

              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">الكوبون المُرسل</span>
                <code className="bg-white dark:bg-gray-800 px-3 py-1 rounded text-sm font-mono">{selectedFeedback.couponCode}</code>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FeedbackSurveys;
