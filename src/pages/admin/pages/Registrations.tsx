import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, CheckCircle, XCircle, X, Mail, Phone, GraduationCap, Clock, Award, Tag, CreditCard, Download, Edit2, Save, Trash2, Calendar, MessageCircle, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, getPaymentMethodIcon, getPaymentMethodLabel } from '../utils';
import { Registration } from '../types';

const courseTypeOptions = [
  { value: 'conversation', label: 'محادثة' },
  { value: 'foundation', label: 'تأسيس' },
  { value: 'ielts', label: 'IELTS' },
  { value: 'kids', label: 'أطفال' },
  { value: 'embassy', label: 'سفارة' },
];

const levelOptions = [
  { value: 'beginner', label: 'مبتدئ' },
  { value: 'elementary', label: 'أساسي' },
  { value: 'intermediate', label: 'متوسط' },
  { value: 'advanced', label: 'متقدم' },
];

const studyTimeOptions = [
  { value: 'morning', label: 'صباحاً' },
  { value: 'afternoon', label: 'ظهراً' },
  { value: 'evening', label: 'مساءً' },
  { value: 'night', label: 'ليلاً' },
];

const packageTypeOptions = [
  { value: 'individual', label: 'فردي' },
  { value: 'duo', label: 'ثنائي' },
  { value: 'group', label: 'جماعي' },
];

const paymentMethodOptions = [
  { value: 'card', label: 'بطاقة ائتمان' },
  { value: 'wallet', label: 'محفظة إلكترونية' },
  { value: 'bank', label: 'تحويل بنكي' },
  { value: 'cash', label: 'نقداً' },
  { value: 'cliq', label: 'كليك' },
];

const pathLabels: Record<string, string> = {
  now: 'تسجيل فوري',
  wait: 'انتظار',
};

const sourceLabels: Record<string, string> = {
  website: 'الموقع',
  'scroll-cta': 'CTA متحرك',
  'quick-modal': 'نموذج سريع',
};

function getRelativeTime(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  if (diffDays < 7) return `منذ ${diffDays} يوم`;
  if (diffDays < 30) return `منذ ${Math.floor(diffDays / 7)} أسبوع`;
  return `منذ ${Math.floor(diffDays / 30)} شهر`;
}

function getWhatsAppLink(phone: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, '').replace(/^\+/, '');
  return `https://wa.me/${cleaned}`;
}

const dreamOptions = [
  { value: 'career', label: 'تطوير مهني' },
  { value: 'study_abroad', label: 'دراسة بالخارج' },
  { value: 'personal', label: 'تطوير شخصي' },
  { value: 'travel', label: 'سفر' },
];

const registrationPathOptions = [
  { value: 'now', label: 'تسجيل فوري' },
  { value: 'wait', label: 'انتظار' },
];

interface EditFormState {
  fullName: string;
  email: string;
  phone: string;
  courseType: string;
  level: string;
  studyTime: string;
  packageType: string;
  durationMonths: number;
  finalPrice: number;
  paymentMethod: string;
  status: string;
  paymentStatus: string;
  goals: string;
  wantsAssessment: boolean;
  assessmentPaid: boolean;
  registrationPath: string;
}

const Registrations: React.FC = () => {
  const { registrations, refreshData, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<EditFormState>({
    fullName: '',
    email: '',
    phone: '',
    courseType: '',
    level: '',
    studyTime: '',
    packageType: '',
    durationMonths: 1,
    finalPrice: 0,
    paymentMethod: '',
    status: 'pending',
    paymentStatus: 'pending',
    goals: '',
    wantsAssessment: false,
    assessmentPaid: false,
    registrationPath: 'now',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (field: 'date' | 'name' | 'amount') => {
    if (sortBy === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const normalizeArabic = (text: string) => 
    text.toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670]/g, '')
      .replace(/\u0640/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  const filteredRegistrations = registrations
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => {
      if (!searchQuery) return true;
      const q = normalizeArabic(searchQuery.trim());
      return normalizeArabic(r.name).includes(q) || 
             r.email.toLowerCase().includes(q) || 
             r.phone.includes(q);
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'name') return dir * a.name.localeCompare(b.name, 'ar');
      if (sortBy === 'amount') return dir * ((Number(a.amount) || 0) - (Number(b.amount) || 0));
      return dir * ((new Date(a.dateRaw || a.date)).getTime() - (new Date(b.dateRaw || b.date)).getTime());
    });

  const handleStatusChange = async (reg: Registration, newStatus: 'approved' | 'rejected') => {
    setIsLoading(true);
    try {
      const dbStatus = newStatus === 'approved' ? 'confirmed' : 'cancelled';
      const response = await fetch(`/api/registrations/${reg.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: dbStatus }),
      });
      if (response.ok) {
        await refreshData();
        setSelectedRegistration(null);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (reg: Registration) => {
    setEditForm({
      fullName: reg.name,
      email: reg.email,
      phone: reg.phone,
      courseType: reg.rawCourseType || '',
      level: reg.rawLevel || '',
      studyTime: reg.rawStudyTime || '',
      packageType: reg.rawPackageType || '',
      durationMonths: reg.durationMonths || 1,
      finalPrice: reg.amount || 0,
      paymentMethod: reg.rawPaymentMethod || '',
      status: reg.status === 'approved' ? 'confirmed' : reg.status === 'rejected' ? 'cancelled' : 'pending',
      paymentStatus: reg.paymentStatus || 'pending',
      goals: reg.goals || '',
      wantsAssessment: reg.wantsAssessment || false,
      assessmentPaid: reg.assessmentPaid || false,
      registrationPath: reg.registrationPath || 'now',
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedRegistration) return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/registrations/${selectedRegistration.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: editForm.fullName,
          email: editForm.email,
          phone: editForm.phone,
          courseType: editForm.courseType,
          level: editForm.level,
          studyTimes: editForm.studyTime ? [editForm.studyTime] : [],
          packageType: editForm.packageType,
          durationMonths: editForm.durationMonths,
          finalPrice: editForm.finalPrice,
          paymentMethod: editForm.paymentMethod,
          status: editForm.status,
          paymentStatus: editForm.paymentStatus,
          goals: editForm.goals,
          wantsAssessment: editForm.wantsAssessment,
          assessmentPaid: editForm.assessmentPaid,
          registrationPath: editForm.registrationPath,
        }),
      });
      if (response.ok) {
        await refreshData();
        setIsEditing(false);
        setSelectedRegistration(null);
      }
    } catch (error) {
      console.error('Error saving registration:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (reg: Registration) => {
    if (!confirm('هل أنت متأكد من حذف هذا التسجيل؟')) return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/registrations/${reg.dbId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await refreshData();
        setSelectedRegistration(null);
      }
    } catch (error) {
      console.error('Error deleting registration:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['الاسم', 'البريد', 'الهاتف', 'الدورة', 'الخطة', 'المبلغ', 'الحالة', 'المسار', 'الهدف', 'تحديد مستوى', 'رسوم التحديد', 'التاريخ'];
    const rows = filteredRegistrations.map(r => [
      r.name,
      r.email,
      r.phone,
      r.course,
      r.plan,
      r.amount,
      r.status === 'approved' ? 'مؤكد' : r.status === 'rejected' ? 'ملغي' : 'معلّق',
      pathLabels[r.registrationPath || 'now'] || r.registrationPath,
      dreamOptions.find(d => d.value === r.goals)?.label || r.goals || '',
      r.wantsAssessment ? 'نعم' : 'لا',
      r.assessmentPaid ? 'مدفوع' : 'غير مدفوع',
      r.date,
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `registrations_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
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
              {status === 'all' ? 'الكل' : status === 'pending' ? 'معلّق' : status === 'approved' ? 'مؤكد' : 'ملغي'}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
            <input
              type="text"
              placeholder="بحث..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="sketch-input pr-10 py-2 w-48"
            />
          </div>
          <select
            value={`${sortBy}-${sortDir}`}
            onChange={e => {
              const [field, dir] = e.target.value.split('-') as ['date' | 'name' | 'amount', 'asc' | 'desc'];
              setSortBy(field);
              setSortDir(dir);
            }}
            className="sketch-input py-2 text-sm lg:hidden"
          >
            <option value="date-desc">الأحدث</option>
            <option value="date-asc">الأقدم</option>
            <option value="name-asc">الاسم أ-ي</option>
            <option value="name-desc">الاسم ي-أ</option>
            <option value="amount-desc">المبلغ الأعلى</option>
            <option value="amount-asc">المبلغ الأقل</option>
          </select>
          <button onClick={exportToCSV} className="sketch-button-secondary flex items-center gap-2 px-3 py-2">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">تصدير</span>
          </button>
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white cursor-pointer select-none" onClick={() => toggleSort('name')}>
                  <span className="flex items-center gap-1">الاسم {sortBy === 'name' ? (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-30" />}</span>
                </th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">الدورة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white cursor-pointer select-none" onClick={() => toggleSort('amount')}>
                  <span className="flex items-center gap-1">المبلغ {sortBy === 'amount' ? (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-30" />}</span>
                </th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden sm:table-cell">المسار</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell cursor-pointer select-none" onClick={() => toggleSort('date')}>
                  <span className="flex items-center gap-1">التاريخ {sortBy === 'date' ? (sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />) : <ArrowUpDown className="w-3 h-3 opacity-30" />}</span>
                </th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                    لا توجد تسجيلات
                  </td>
                </tr>
              ) : (
                filteredRegistrations.map(reg => (
                  <tr key={reg.dbId} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                    <td className="p-3">
                      <div className="font-medium text-sketch-ink dark:text-white">{reg.name}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">{reg.email}</div>
                      {reg.course && <div className="text-xs text-primary-600 dark:text-primary-400 md:hidden mt-0.5">{reg.course}</div>}
                    </td>
                    <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-400">
                      {reg.course}
                      {reg.wantsAssessment && <span className="mr-1 text-xs text-gold-600" title="يريد تحديد مستوى">📋</span>}
                    </td>
                    <td className="p-3 font-bold text-success-600">${reg.amount}</td>
                    <td className="p-3 hidden sm:table-cell">
                      <span className={`px-2 py-0.5 text-xs font-bold sketch-border-sm ${
                        reg.registrationPath === 'wait'
                          ? 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400'
                          : 'bg-primary-100 text-primary-700 border-primary-300 dark:bg-primary-900/30 dark:text-primary-400'
                      }`}>
                        {pathLabels[reg.registrationPath || 'now'] || reg.registrationPath}
                      </span>
                      {reg.registrationSource && (
                        <div className="text-xs text-sketch-pencil dark:text-gray-500 mt-0.5">
                          {sourceLabels[reg.registrationSource] || reg.registrationSource}
                        </div>
                      )}
                    </td>
                    <td className="p-3 hidden lg:table-cell">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">{getRelativeTime(reg.dateRaw)}</div>
                      <div className="text-xs text-sketch-pencil/60 dark:text-gray-500">{reg.date}</div>
                    </td>
                    <td className="p-3">{getStatusBadge(reg.status)}</td>
                    <td className="p-3">
                      <div className="flex gap-1 flex-wrap">
                        <button onClick={() => setSelectedRegistration(reg)} className="sketch-button-secondary p-2" title="تفاصيل">
                          <Eye className="w-4 h-4" />
                        </button>
                        {reg.phone && (
                          <a
                            href={getWhatsAppLink(reg.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="sketch-button-secondary p-2 text-success-600 hover:bg-success-50"
                            title="واتساب"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}
                        {reg.status === 'pending' && (
                          <>
                            <button onClick={() => handleStatusChange(reg, 'approved')} className="sketch-button-secondary p-2 text-success-600 hover:bg-success-50" title="تأكيد">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleStatusChange(reg, 'rejected')} className="sketch-button-secondary p-2 text-accent-500 hover:bg-accent-50" title="إلغاء">
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button onClick={() => handleDelete(reg)} className="sketch-button-secondary p-2 text-accent-500 hover:bg-accent-50" title="حذف">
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
        <div className="px-3 py-2 border-t border-dashed border-sketch-border dark:border-dark-600 text-xs text-sketch-pencil dark:text-gray-400 flex justify-between items-center">
          <span>{filteredRegistrations.length} من {registrations.length} تسجيل</span>
          {searchQuery && <span>بحث: "{searchQuery}"</span>}
        </div>
      </div>

      <AnimatePresence>
        {selectedRegistration && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setSelectedRegistration(null); setIsEditing(false); }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-y-auto max-h-[90vh]">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">
                  {isEditing ? 'تعديل التسجيل' : 'تفاصيل التسجيل'}
                </h3>
                <div className="flex gap-2">
                  {!isEditing && (
                    <button onClick={() => handleEdit(selectedRegistration)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                      <Edit2 className="w-4 h-4 text-primary-500" />
                    </button>
                  )}
                  <button onClick={() => { setSelectedRegistration(null); setIsEditing(false); }} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">الاسم</label>
                        <input
                          type="text"
                          value={editForm.fullName}
                          onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                          className="sketch-input w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">البريد الإلكتروني</label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          className="sketch-input w-full"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">الهاتف</label>
                        <input
                          type="tel"
                          value={editForm.phone}
                          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                          className="sketch-input w-full"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">نوع الدورة</label>
                        <select
                          value={editForm.courseType}
                          onChange={(e) => setEditForm({ ...editForm, courseType: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {courseTypeOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">المستوى</label>
                        <select
                          value={editForm.level}
                          onChange={(e) => setEditForm({ ...editForm, level: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {levelOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">وقت الدراسة</label>
                        <select
                          value={editForm.studyTime}
                          onChange={(e) => setEditForm({ ...editForm, studyTime: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {studyTimeOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">نوع الباقة</label>
                        <select
                          value={editForm.packageType}
                          onChange={(e) => setEditForm({ ...editForm, packageType: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {packageTypeOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">المدة (أشهر)</label>
                        <select
                          value={editForm.durationMonths}
                          onChange={(e) => setEditForm({ ...editForm, durationMonths: parseInt(e.target.value) })}
                          className="sketch-input w-full"
                        >
                          {[1, 2, 3, 6, 12].map(m => (
                            <option key={m} value={m}>{m} شهر</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">المبلغ</label>
                        <input
                          type="number"
                          value={editForm.finalPrice}
                          onChange={(e) => setEditForm({ ...editForm, finalPrice: parseInt(e.target.value) || 0 })}
                          className="sketch-input w-full"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">طريقة الدفع</label>
                        <select
                          value={editForm.paymentMethod}
                          onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {paymentMethodOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">حالة التسجيل</label>
                        <select
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="pending">معلّق</option>
                          <option value="confirmed">مؤكد</option>
                          <option value="cancelled">ملغي</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">حالة الدفع</label>
                        <select
                          value={editForm.paymentStatus}
                          onChange={(e) => setEditForm({ ...editForm, paymentStatus: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="pending">معلّق</option>
                          <option value="paid">مدفوع</option>
                          <option value="failed">فشل</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">مسار التسجيل</label>
                        <select
                          value={editForm.registrationPath}
                          onChange={(e) => setEditForm({ ...editForm, registrationPath: e.target.value })}
                          className="sketch-input w-full"
                        >
                          {registrationPathOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm text-sketch-pencil dark:text-gray-400 mb-1">الهدف</label>
                        <select
                          value={editForm.goals}
                          onChange={(e) => setEditForm({ ...editForm, goals: e.target.value })}
                          className="sketch-input w-full"
                        >
                          <option value="">غير محدد</option>
                          {dreamOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.wantsAssessment}
                            onChange={(e) => setEditForm({ ...editForm, wantsAssessment: e.target.checked })}
                            className="w-4 h-4 accent-primary-500"
                          />
                          <span className="text-sm text-sketch-ink dark:text-white">يريد تحديد مستوى</span>
                        </label>
                      </div>
                      <div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.assessmentPaid}
                            onChange={(e) => setEditForm({ ...editForm, assessmentPaid: e.target.checked })}
                            className="w-4 h-4 accent-success-500"
                          />
                          <span className="text-sm text-sketch-ink dark:text-white">دفع رسوم التحديد</span>
                        </label>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleSaveEdit}
                        disabled={isLoading}
                        className="flex-1 sketch-button bg-primary-500 border-primary-600 hover:bg-primary-600 py-2 flex items-center justify-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        {isLoading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex-1 sketch-button-secondary py-2"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 sketch-border bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-xl font-bold text-primary-600">{selectedRegistration.name.charAt(0)}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-lg text-sketch-ink dark:text-white truncate">{selectedRegistration.name}</div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {getStatusBadge(selectedRegistration.status)}
                          <span className={`px-2 py-0.5 text-xs font-bold sketch-border-sm ${
                            selectedRegistration.registrationPath === 'wait'
                              ? 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400'
                              : 'bg-primary-100 text-primary-700 border-primary-300 dark:bg-primary-900/30 dark:text-primary-400'
                          }`}>
                            {pathLabels[selectedRegistration.registrationPath || 'now'] || selectedRegistration.registrationPath}
                          </span>
                          {selectedRegistration.registrationSource && (
                            <span className="text-xs text-sketch-pencil dark:text-gray-500">
                              {sourceLabels[selectedRegistration.registrationSource] || selectedRegistration.registrationSource}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-sketch-pencil dark:text-gray-500 mb-2 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> بيانات التواصل
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">البريد</div>
                          <div className="text-sm text-sketch-ink dark:text-white break-all">{selectedRegistration.email}</div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">الهاتف</div>
                          <a
                            href={getWhatsAppLink(selectedRegistration.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
                            dir="ltr"
                          >
                            <MessageCircle className="w-3 h-3" />
                            {selectedRegistration.phone}
                          </a>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-sketch-pencil dark:text-gray-500 mb-2 flex items-center gap-1">
                        <GraduationCap className="w-3 h-3" /> تفاصيل الدورة
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">الدورة</div>
                          <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.course || '—'}</div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">المستوى</div>
                          <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.level || '—'}</div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">وقت الدراسة</div>
                          <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.studyTime || '—'}</div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">الباقة</div>
                          <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.plan || '—'}</div>
                        </div>
                        {selectedRegistration.durationMonths && (
                          <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                            <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">المدة</div>
                            <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.durationMonths} شهر</div>
                          </div>
                        )}
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">الهدف</div>
                          <div className="text-sm text-sketch-ink dark:text-white">
                            {dreamOptions.find(d => d.value === selectedRegistration.goals)?.label || selectedRegistration.goals || '—'}
                          </div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">تحديد المستوى</div>
                          <div className="text-sm text-sketch-ink dark:text-white">
                            {selectedRegistration.wantsAssessment ? (
                              <span className="text-success-600 dark:text-success-400 font-bold">نعم</span>
                            ) : (
                              <span className="text-sketch-pencil dark:text-gray-500">لا</span>
                            )}
                          </div>
                        </div>
                        {selectedRegistration.wantsAssessment && (
                          <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                            <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">رسوم التحديد</div>
                            <div className="text-sm text-sketch-ink dark:text-white">
                              {selectedRegistration.assessmentPaid ? (
                                <span className="text-success-600 dark:text-success-400 font-bold">مدفوع</span>
                              ) : (
                                <span className="text-gold-600 dark:text-gold-400">غير مدفوع</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-sketch-pencil dark:text-gray-500 mb-2 flex items-center gap-1">
                        <CreditCard className="w-3 h-3" /> المالية
                      </h4>
                      <div className="p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 flex justify-between items-center">
                        <span className="text-sketch-pencil dark:text-gray-400">المبلغ الإجمالي</span>
                        <span className="text-2xl font-bold text-success-600">${selectedRegistration.amount}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">طريقة الدفع</div>
                          <div className="text-sm text-sketch-ink dark:text-white flex items-center gap-1">
                            {getPaymentMethodIcon(selectedRegistration.paymentMethod || 'cash')}
                            {getPaymentMethodLabel(selectedRegistration.paymentMethod || 'cash')}
                          </div>
                        </div>
                        <div className="p-2.5 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                          <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-0.5">التاريخ</div>
                          <div className="text-sm text-sketch-ink dark:text-white">{getRelativeTime(selectedRegistration.dateRaw)}</div>
                          <div className="text-xs text-sketch-pencil/60 dark:text-gray-500">{selectedRegistration.date}</div>
                        </div>
                      </div>

                      {selectedRegistration.couponUsed && (
                        <div className="p-2.5 sketch-border-sm bg-gold-50 dark:bg-gold-900/20 mt-2">
                          <div className="flex items-center gap-2 text-xs text-gold-600 dark:text-gold-400 mb-0.5">
                            <Tag className="w-3 h-3" /> كوبون مستخدم
                          </div>
                          <div className="font-mono font-bold text-gold-700 dark:text-gold-300">{selectedRegistration.couponUsed}</div>
                        </div>
                      )}
                    </div>

                    {selectedRegistration.status === 'pending' && (
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => handleStatusChange(selectedRegistration, 'approved')}
                          disabled={isLoading}
                          className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          {isLoading ? 'جاري...' : 'تأكيد'}
                        </button>
                        <button
                          onClick={() => handleStatusChange(selectedRegistration, 'rejected')}
                          disabled={isLoading}
                          className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 flex items-center justify-center gap-2"
                        >
                          <XCircle className="w-4 h-4" />
                          {isLoading ? 'جاري...' : 'إلغاء'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Registrations;
