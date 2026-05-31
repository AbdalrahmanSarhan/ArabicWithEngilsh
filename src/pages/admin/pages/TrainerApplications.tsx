import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, CheckCircle, XCircle, X, Trash2, GraduationCap, Mail, Phone, MapPin, Clock, Briefcase, Users, Globe, MessageSquare, Loader2, FileText } from 'lucide-react';
import { getStatusBadge } from '../utils';
import { useToast } from '../../../components/ui/ToastContainer';

interface TrainerApp {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  gender?: string;
  country: string;
  city?: string;
  nationality?: string;
  yearsExperience: string;
  currentJob?: string;
  teachingMethod: string;
  certifications?: string[];
  bio?: string;
  specializations: string[];
  targetAudience?: string[];
  teachingLevels?: string[];
  hasStudents: string;
  currentStudentsCount?: string;
  canBringStudents?: string;
  availableHours: string;
  preferredSchedule?: string[];
  preferredContact: string;
  heardAboutUs?: string;
  linkedIn?: string;
  portfolio?: string;
  motivation?: string;
  status: string;
  adminNotes?: string;
  centerId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface CenterOption {
  id: string;
  nameAr: string;
}

interface Stats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

const teachingMethodMap: Record<string, string> = {
  online: 'أونلاين',
  offline: 'حضوري',
  both: 'كلاهما',
};

const yearsExperienceMap: Record<string, string> = {
  'none': 'مبتدئ',
  '0': 'مبتدئ',
  '1-2': '1-2 سنوات',
  '3-5': '3-5 سنوات',
  '5-10': '5-10 سنوات',
  '10+': '10+ سنوات',
};

const hasStudentsMap: Record<string, string> = {
  yes: 'نعم',
  no: 'لا',
};

const canBringStudentsMap: Record<string, string> = {
  yes: 'نعم، بالتأكيد',
  some: 'ربما بعضهم',
  no: 'لا أعتقد',
};

const preferredContactMap: Record<string, string> = {
  whatsapp: 'واتساب',
  email: 'بريد إلكتروني',
  phone: 'اتصال هاتفي',
  any: 'أي طريقة',
  'واتساب': 'واتساب',
  'بريد إلكتروني': 'بريد إلكتروني',
  'اتصال هاتفي': 'اتصال هاتفي',
  'أي طريقة': 'أي طريقة',
};

const specializationMap: Record<string, string> = {
  general_english: 'إنجليزي عام',
  business_english: 'إنجليزي أعمال',
  ielts: 'IELTS',
  toefl: 'TOEFL',
  conversation: 'محادثة',
  kids: 'تعليم الأطفال',
  academic: 'إنجليزي أكاديمي',
  grammar: 'قواعد اللغة',
  pronunciation: 'النطق واللهجة',
  writing: 'الكتابة',
  arabic_for_non_native: 'عربي لغير الناطقين',
  translation: 'الترجمة',
};

const genderMap: Record<string, string> = {
  male: 'ذكر',
  female: 'أنثى',
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

const mapArray = (arr: string[] | undefined, map: Record<string, string>) => {
  if (!arr || arr.length === 0) return '—';
  return arr.map(v => map[v] || v).join('، ');
};

export default function TrainerApplications() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState<TrainerApp[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<TrainerApp | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [centersList, setCentersList] = useState<CenterOption[]>([]);
  const [selectedCenterId, setSelectedCenterId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filterStatus !== 'all') params.set('status', filterStatus);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const res = await fetch(`/api/admin/trainer-applications?${params}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filterStatus, searchQuery]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/trainer-applications/stats/summary', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetch('/api/admin/centers', { credentials: 'include' })
      .then(r => (r.ok ? r.text() : ''))
      .then(t => { if (t) setCentersList(JSON.parse(t)); })
      .catch(() => {});
  }, []);

  const handleStatusChange = async (app: TrainerApp, newStatus: 'approved' | 'rejected') => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/trainer-applications/${app.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus, adminNotes }),
      });
      if (res.ok) {
        await Promise.all([fetchApplications(), fetchStats()]);
        setSelectedApp(null);
        setAdminNotes('');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      showToast({ type: 'error', title: 'خطأ في تحديث الحالة', message: 'حدث خطأ أثناء تحديث حالة الطلب' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveNotes = async (app: TrainerApp) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/trainer-applications/${app.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ adminNotes }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedApp(updated);
        await fetchApplications();
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      showToast({ type: 'error', title: 'خطأ في حفظ الملاحظات', message: 'حدث خطأ أثناء حفظ ملاحظات الإدارة' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (app: TrainerApp) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/trainer-applications/${app.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        await Promise.all([fetchApplications(), fetchStats()]);
        setSelectedApp(null);
      }
    } catch (error) {
      console.error('Error deleting application:', error);
      showToast({ type: 'error', title: 'خطأ في حذف الطلب', message: 'حدث خطأ أثناء حذف طلب المدرب' });
    } finally {
      setIsUpdating(false);
    }
  };

  const openDetail = (app: TrainerApp) => {
    setSelectedApp(app);
    setAdminNotes(app.adminNotes || '');
    setSelectedCenterId(app.centerId || '');
  };

  const handleSaveCenter = async (app: TrainerApp, centerId: string) => {
    setSelectedCenterId(centerId);
    try {
      const res = await fetch(`/api/admin/trainer-applications/${app.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ centerId: centerId || null }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSelectedApp(updated);
        await fetchApplications();
      }
    } catch (error) {
      console.error('Error saving center:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4" dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-sketch-ink dark:text-white font-cairo">طلبات المدربين</h1>
            <p className="text-sm text-sketch-pencil dark:text-gray-400">إدارة طلبات التقديم للمدربين</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 text-xs font-bold sketch-border-sm bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-white">
            الكل: {stats.total}
          </span>
          <span className="px-3 py-1.5 text-xs font-bold sketch-border-sm bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400">
            قيد المراجعة: {stats.pending}
          </span>
          <span className="px-3 py-1.5 text-xs font-bold sketch-border-sm bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400">
            مقبول: {stats.approved}
          </span>
          <span className="px-3 py-1.5 text-xs font-bold sketch-border-sm bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400">
            مرفوض: {stats.rejected}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === status
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {status === 'all' ? 'الكل' : status === 'pending' ? 'قيد المراجعة' : status === 'approved' ? 'مقبول' : 'مرفوض'}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
          <input
            type="text"
            placeholder="بحث بالاسم أو البريد أو الهاتف..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="sketch-input pr-10 py-2 w-64"
          />
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الاسم</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">البلد</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell">الخبرة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell">طريقة التدريس</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden sm:table-cell">التاريخ</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                    <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>لا توجد طلبات</p>
                  </td>
                </tr>
              ) : (
                applications.map(app => (
                  <tr key={app.id} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50 cursor-pointer" onClick={() => openDetail(app)}>
                    <td className="p-3">
                      <div className="font-medium text-sketch-ink dark:text-white">{app.fullName}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">{app.email}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 md:hidden">{app.country}</div>
                    </td>
                    <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-400">{app.country}</td>
                    <td className="p-3 hidden lg:table-cell text-sm text-sketch-pencil dark:text-gray-400">
                      {yearsExperienceMap[app.yearsExperience] || app.yearsExperience}
                    </td>
                    <td className="p-3 hidden lg:table-cell text-sm text-sketch-pencil dark:text-gray-400">
                      {teachingMethodMap[app.teachingMethod] || app.teachingMethod}
                    </td>
                    <td className="p-3">{getStatusBadge(app.status)}</td>
                    <td className="p-3 hidden sm:table-cell text-xs text-sketch-pencil dark:text-gray-400">
                      {formatDate(app.createdAt)}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                        <button onClick={() => openDetail(app)} className="sketch-button-secondary p-2">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(app)} className="sketch-button-secondary p-2 text-accent-500 hover:bg-accent-50">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => { setSelectedApp(null); setAdminNotes(''); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-y-auto max-h-[90vh]"
              dir="rtl"
            >
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800 z-10">
                <h3 className="font-bold text-sketch-ink dark:text-white font-cairo">تفاصيل طلب المدرب</h3>
                <button onClick={() => { setSelectedApp(null); setAdminNotes(''); }} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sketch-border bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">{selectedApp.fullName.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="font-bold text-lg text-sketch-ink dark:text-white">{selectedApp.fullName}</div>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusBadge(selectedApp.status)}
                      <span className="text-xs text-sketch-pencil dark:text-gray-400">{formatDate(selectedApp.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary-500" />
                    البيانات الشخصية
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <DetailField icon={Mail} label="البريد الإلكتروني" value={selectedApp.email} dir="ltr" />
                    <DetailField icon={Phone} label="الهاتف" value={selectedApp.phone} dir="ltr" />
                    <DetailField icon={MessageSquare} label="واتساب" value={selectedApp.whatsapp} dir="ltr" />
                    <DetailField label="الجنس" value={genderMap[selectedApp.gender || ''] || selectedApp.gender} />
                    <DetailField icon={MapPin} label="البلد" value={selectedApp.country} />
                    <DetailField label="المدينة" value={selectedApp.city} />
                    <DetailField icon={Globe} label="الجنسية" value={selectedApp.nationality} />
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-primary-500" />
                    الخبرة التدريسية
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <DetailField icon={Clock} label="سنوات الخبرة" value={yearsExperienceMap[selectedApp.yearsExperience] || selectedApp.yearsExperience} />
                    <DetailField label="الوظيفة الحالية" value={selectedApp.currentJob} />
                    <DetailField label="طريقة التدريس" value={teachingMethodMap[selectedApp.teachingMethod] || selectedApp.teachingMethod} />
                    <DetailField label="الشهادات" value={selectedApp.certifications?.join('، ')} />
                  </div>
                  {selectedApp.bio && (
                    <div className="mt-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">نبذة تعريفية</div>
                      <div className="text-sm text-sketch-ink dark:text-white whitespace-pre-wrap">{selectedApp.bio}</div>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-primary-500" />
                    التخصصات
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    <DetailField label="التخصصات" value={mapArray(selectedApp.specializations, specializationMap)} />
                    <DetailField label="الجمهور المستهدف" value={selectedApp.targetAudience?.join('، ')} />
                    <DetailField label="مستويات التدريس" value={selectedApp.teachingLevels?.join('، ')} />
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-500" />
                    الطلاب والتوفر
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <DetailField label="لديه طلاب حاليون" value={hasStudentsMap[selectedApp.hasStudents] || selectedApp.hasStudents} />
                    <DetailField label="عدد الطلاب الحاليين" value={selectedApp.currentStudentsCount} />
                    <DetailField label="يمكنه إحضار طلاب" value={selectedApp.canBringStudents ? (canBringStudentsMap[selectedApp.canBringStudents] || selectedApp.canBringStudents) : undefined} />
                    <DetailField label="ساعات التوفر" value={selectedApp.availableHours} />
                    <DetailField label="الجدول المفضل" value={selectedApp.preferredSchedule?.join('، ')} />
                    <DetailField label="طريقة التواصل المفضلة" value={preferredContactMap[selectedApp.preferredContact] || selectedApp.preferredContact} />
                    <DetailField label="كيف سمع عنا" value={selectedApp.heardAboutUs} />
                  </div>
                  {selectedApp.linkedIn && (
                    <div className="mt-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">LinkedIn</div>
                      <a href={selectedApp.linkedIn} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-500 hover:underline break-all" dir="ltr">{selectedApp.linkedIn}</a>
                    </div>
                  )}
                  {selectedApp.portfolio && (
                    <div className="mt-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">Portfolio</div>
                      <a href={selectedApp.portfolio} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-500 hover:underline break-all" dir="ltr">{selectedApp.portfolio}</a>
                    </div>
                  )}
                  {selectedApp.motivation && (
                    <div className="mt-3 p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">الدافع للانضمام</div>
                      <div className="text-sm text-sketch-ink dark:text-white whitespace-pre-wrap">{selectedApp.motivation}</div>
                    </div>
                  )}
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-2 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-primary-500" />
                    المركز التعليمي
                  </h4>
                  <select
                    value={selectedCenterId}
                    onChange={e => handleSaveCenter(selectedApp, e.target.value)}
                    className="sketch-input w-full py-2 mb-4"
                  >
                    <option value="">مدرب مستقل (بدون مركز)</option>
                    {centersList.map(c => (
                      <option key={c.id} value={c.id}>{c.nameAr}</option>
                    ))}
                  </select>

                  <h4 className="font-bold text-sm text-sketch-ink dark:text-white mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary-500" />
                    ملاحظات الإدارة
                  </h4>
                  <textarea
                    value={adminNotes}
                    onChange={e => setAdminNotes(e.target.value)}
                    placeholder="أضف ملاحظات داخلية حول هذا الطلب..."
                    className="sketch-input w-full min-h-[80px] resize-y"
                  />
                  {adminNotes !== (selectedApp.adminNotes || '') && (
                    <button
                      onClick={() => handleSaveNotes(selectedApp)}
                      disabled={isUpdating}
                      className="mt-2 sketch-button-secondary px-4 py-2 text-sm"
                    >
                      {isUpdating ? 'جاري الحفظ...' : 'حفظ الملاحظات'}
                    </button>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  {selectedApp.status !== 'approved' && (
                    <button
                      onClick={() => handleStatusChange(selectedApp, 'approved')}
                      disabled={isUpdating}
                      className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {isUpdating ? 'جاري...' : 'قبول'}
                    </button>
                  )}
                  {selectedApp.status !== 'rejected' && (
                    <button
                      onClick={() => handleStatusChange(selectedApp, 'rejected')}
                      disabled={isUpdating}
                      className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      {isUpdating ? 'جاري...' : 'رفض'}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(selectedApp)}
                    disabled={isUpdating}
                    className="sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 px-4 flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function DetailField({ icon: Icon, label, value, dir }: { icon?: React.ElementType; label: string; value?: string | null; dir?: string }) {
  if (!value) return null;
  return (
    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
      <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
        {Icon && <Icon className="w-3 h-3" />}
        {label}
      </div>
      <div className="text-sm text-sketch-ink dark:text-white" dir={dir}>{value}</div>
    </div>
  );
}
