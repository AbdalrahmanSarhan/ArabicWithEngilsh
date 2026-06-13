import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Edit2, Trash2, CheckCircle, XCircle, X, Save, Clock, DollarSign, Users, FileText, Upload, User, UsersRound, GraduationCap, Settings, Layers, AlertCircle, Loader2, Eye, Table, LayoutGrid, Star, ArrowUp, ArrowDown, Building2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge } from '../utils';
import { Course } from '../types';

interface ExtendedCourse extends Partial<Course> {
  courseCategory?: string;
  levels?: string[];
  overview?: string;
  notes?: string;
  pdfFile?: File | null;
  pdfUrl?: string;
  allowedPlans?: string[];
  valueBreakdown?: string[];
  nameEn?: string;
  descriptionEn?: string;
  isFeatured?: boolean;
  objectives?: string[];
  adminPrice?: number | null;
  useAdminPrice?: boolean;
  pricingType?: string;
  sessionsPerMonth?: number | null;
  centerId?: string | null;
}

interface CenterOption {
  id: string;
  nameAr: string;
  nameEn?: string;
}

const ONE_TIME_CATEGORIES = ['embassy', 'assessment'];

const PRICING_TYPE_OPTIONS = [
  { id: 'duration-based', label: 'حسب المدة (اشتراك)', desc: 'المستخدم يختار مدة الاشتراك (شهر، شهرين، ...)' },
  { id: 'one-time', label: 'سعر ثابت (مرة واحدة)', desc: 'جلسة واحدة أو خدمة بسعر ثابت' },
];

const LEVEL_OPTIONS = [
  { id: 'all', label: 'جميع المستويات' },
  { id: 'beginner', label: 'مبتدئ' },
  { id: 'elementary', label: 'أساسي' },
  { id: 'intermediate', label: 'متوسط' },
  { id: 'advanced', label: 'متقدم' },
];

const PLAN_OPTIONS = [
  { id: 'individual', label: 'فردي', Icon: User, desc: 'جلسات فردية فقط' },
  { id: 'duo', label: 'ثنائي', Icon: UsersRound, desc: 'مع صديق واحد' },
  { id: 'group', label: 'جماعي', Icon: Users, desc: 'مجموعات 3-5 أشخاص' },
];

const Courses: React.FC = () => {
  const { courses, refreshData } = useAdmin();
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [, setSaving] = useState(false);
  const [, setDeleting] = useState<number | null>(null);
  const [newCourse, setNewCourse] = useState<ExtendedCourse>({
    name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: [],
    courseCategory: '', levels: ['all'], overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group'],
    isFeatured: false, objectives: [], adminPrice: null, useAdminPrice: false, pricingType: 'duration-based', sessionsPerMonth: null
  });
  const [isSaving, setIsSaving] = useState(false);
  const [newFeature, setNewFeature] = useState('');
  const [newValueItem, setNewValueItem] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState<{show: boolean; action: string; target: string; courseId: number} | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);
  const [centersList, setCentersList] = useState<CenterOption[]>([]);

  useEffect(() => {
    fetch('/api/admin/centers', { credentials: 'include' })
      .then(r => (r.ok ? r.text() : ''))
      .then(t => { if (t) setCentersList(JSON.parse(t)); })
      .catch(() => {});
  }, []);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const validation = useMemo(() => {
    const errors: Record<string, string> = {};
    if (!newCourse.name?.trim()) errors.name = 'اسم الدورة مطلوب';
    else if (newCourse.name.length < 3) errors.name = 'يجب أن يكون الاسم 3 أحرف على الأقل';
    if (!newCourse.description?.trim()) errors.description = 'الوصف مطلوب';
    else if (newCourse.description.length < 10) errors.description = 'يجب أن يكون الوصف 10 أحرف على الأقل';
    if (!newCourse.basePrice || newCourse.basePrice <= 0) errors.basePrice = 'السعر مطلوب';
    if (!newCourse.sessions || newCourse.sessions <= 0) errors.sessions = 'عدد الجلسات مطلوب';
    if (!newCourse.duration || newCourse.duration < 15) errors.duration = 'مدة الجلسة 15 دقيقة على الأقل';
    return errors;
  }, [newCourse.name, newCourse.description, newCourse.basePrice, newCourse.sessions, newCourse.duration]);

  const isFormValid = Object.keys(validation).length === 0;

  const handleBlur = (field: string) => {
    setTouchedFields(prev => ({ ...prev, [field]: true }));
  };

  const uploadPdfFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload/course-pdf', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        return data.url;
      }
    } catch (error) {
      console.error('PDF upload error:', error);
    }
    return null;
  };

  const handleSaveCourse = async () => {
    setTouchedFields({ name: true, description: true, basePrice: true, sessions: true, duration: true });
    if (!isFormValid || isSaving) return;
    
    setIsSaving(true);
    setSaving(true);
    setSaveError(null);
    setUploadingPdf(!!newCourse.pdfFile);
    try {
      let pdfUrl = newCourse.pdfUrl || '';
      if (newCourse.pdfFile) {
        const uploadedUrl = await uploadPdfFile(newCourse.pdfFile);
        if (uploadedUrl) pdfUrl = uploadedUrl;
      }

      const courseData: any = {
        nameAr: newCourse.name,
        nameEn: newCourse.nameEn || newCourse.name,
        descriptionAr: newCourse.description,
        descriptionEn: newCourse.descriptionEn || newCourse.description,
        courseType: newCourse.category || 'conversation',
        courseCategory: newCourse.courseCategory || null,
        level: (newCourse.levels && newCourse.levels.length > 0) ? newCourse.levels.join(',') : 'all',
        overview: (newCourse.objectives && newCourse.objectives.length > 0) ? newCourse.objectives.join('|') : (newCourse.overview || null),
        isFeatured: newCourse.isFeatured || false,
        notes: newCourse.notes || null,
        pdfUrl: pdfUrl || null,
        individualPrice: newCourse.basePrice,
        duoPrice: Math.round((newCourse.basePrice || 380) * 0.85),
        groupPrice: Math.round((newCourse.basePrice || 380) * 0.7),
        adminPrice: newCourse.useAdminPrice && newCourse.adminPrice ? newCourse.adminPrice : null,
        pricingType: newCourse.pricingType || 'duration-based',
        sessionsPerMonth: newCourse.sessionsPerMonth || null,
        sessionsPerPackage: newCourse.sessions || 12,
        sessionDurationMinutes: newCourse.duration || 40,
        isActive: newCourse.status === 'active',
        tags: newCourse.features || [],
        allowedPlans: newCourse.allowedPlans || ['individual', 'duo', 'group'],
        valueBreakdown: newCourse.valueBreakdown || [],
      };
      if ((newCourse as any).slug) courseData.slug = (newCourse as any).slug;
      if ((newCourse as any).icon) courseData.icon = (newCourse as any).icon;
      if ((newCourse as any).iconColor) courseData.iconColor = (newCourse as any).iconColor;
      if ((newCourse as any).pricingPackages) courseData.pricingPackages = (newCourse as any).pricingPackages;
      if ((newCourse as any).sortOrder !== undefined) courseData.sortOrder = (newCourse as any).sortOrder;
      courseData.centerId = (newCourse as any).centerId || null;

      if (editingCourse && editingCourse.dbId) {
        const res = await fetch(`/api/courses/${editingCourse.dbId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseData),
        });
        if (!res.ok) throw new Error('Failed to update course');
      } else {
        const res = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(courseData),
        });
        if (!res.ok) throw new Error('Failed to create course');
      }

      await refreshData();
      setShowCourseModal(false);
      setEditingCourse(null);
      setTouchedFields({});
      setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: [], courseCategory: '', levels: ['all'], overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group'], isFeatured: false, objectives: [], adminPrice: null, useAdminPrice: false, pricingType: 'duration-based', sessionsPerMonth: null });
    } catch (error) {
      console.error('Error saving course:', error);
      setSaveError('حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSaving(false);
      setSaving(false);
      setUploadingPdf(false);
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    const levelStr = (course as any).level || 'all';
    const levelsArr = levelStr.includes(',') ? levelStr.split(',') : [levelStr];
    setNewCourse({
      name: course.name,
      nameEn: course.nameEn || '',
      description: course.description,
      descriptionEn: course.descriptionEn || '',
      sessions: course.sessions,
      duration: course.duration,
      basePrice: course.basePrice,
      status: course.status,
      category: course.category,
      features: [...course.features],
      courseCategory: course.courseCategory || '',
      levels: levelsArr,
      overview: course.overview || '',
      objectives: course.overview ? course.overview.split('|').filter(Boolean) : [],
      isFeatured: course.isFeatured || false,
      adminPrice: course.adminPrice || null,
      useAdminPrice: !!course.adminPrice,
      pricingType: course.pricingType || (ONE_TIME_CATEGORIES.includes(course.category) ? 'one-time' : 'duration-based'),
      sessionsPerMonth: course.sessionsPerMonth || null,
      notes: course.notes || '',
      pdfFile: null,
      pdfUrl: course.pdfUrl || '',
      allowedPlans: course.allowedPlans || ['individual', 'duo', 'group'],
      valueBreakdown: course.valueBreakdown || [],
      slug: course.slug || '',
      icon: course.icon || 'BookOpen',
      iconColor: course.iconColor || '#3498db',
      pricingPackages: course.pricingPackages || [],
      sortOrder: course.sortOrder || 0,
      centerId: (course as any).centerId || '',
    } as any);
    setShowCourseModal(true);
  };

  const handleDeleteCourse = async (id: number) => {
    const course = courses.find(c => c.id === id);
    if (!course?.dbId) return;

    setDeleting(id);
    try {
      const res = await fetch(`/api/courses/${course.dbId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete course');
      await refreshData();
    } catch (error) {
      console.error('Error deleting course:', error);
    } finally {
      setDeleting(null);
      setShowConfirmDialog(null);
    }
  };

  const handleCourseStatusChange = async (id: number, newStatus: 'active' | 'inactive') => {
    const course = courses.find(c => c.id === id);
    if (!course?.dbId) return;

    try {
      const res = await fetch(`/api/courses/${course.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: newStatus === 'active' }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await refreshData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setNewCourse(prev => ({ ...prev, features: [...(prev.features || []), newFeature.trim()] }));
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    setNewCourse(prev => ({ ...prev, features: (prev.features || []).filter((_, i) => i !== index) }));
  };

  const addValueItem = () => {
    if (newValueItem.trim()) {
      setNewCourse(prev => ({ ...prev, valueBreakdown: [...(prev.valueBreakdown || []), newValueItem.trim()] }));
      setNewValueItem('');
    }
  };

  const removeValueItem = (index: number) => {
    setNewCourse(prev => ({ ...prev, valueBreakdown: (prev.valueBreakdown || []).filter((_, i) => i !== index) }));
  };

  const addObjective = () => {
    if (newObjective.trim()) {
      setNewCourse(prev => ({ ...prev, objectives: [...(prev.objectives || []), newObjective.trim()] }));
      setNewObjective('');
    }
  };

  const removeObjective = (index: number) => {
    setNewCourse(prev => ({ ...prev, objectives: (prev.objectives || []).filter((_, i) => i !== index) }));
  };

  const sortedCourses = [...courses].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const handleMoveCourse = async (courseId: number, direction: 'up' | 'down') => {
    const idx = sortedCourses.findIndex(c => c.id === courseId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sortedCourses.length) return;

    const current = sortedCourses[idx];
    const swap = sortedCourses[swapIdx];
    if (!current.dbId || !swap.dbId) return;

    const currentOrder = current.sortOrder || idx + 1;
    const swapOrder = swap.sortOrder || swapIdx + 1;

    try {
      await Promise.all([
        fetch(`/api/courses/${current.dbId}/sort-order`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: swapOrder }),
        }),
        fetch(`/api/courses/${swap.dbId}/sort-order`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sortOrder: currentOrder }),
        }),
      ]);
      await refreshData();
    } catch (error) {
      console.error('Error moving course:', error);
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      conversation: 'محادثة',
      foundation: 'تأسيس',
      exam: 'اختبارات',
      kids: 'أطفال',
      embassy: 'سفارة',
      business: 'أعمال',
      assessment: 'تحديد مستوى',
      ielts: 'IELTS',
    };
    return labels[category] || category;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />
          إدارة الدورات
          <span className="text-sm font-normal text-sketch-pencil">({courses.length})</span>
        </h2>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex sketch-border-sm overflow-hidden">
            <button 
              onClick={() => setViewMode('table')} 
              className={`px-3 py-2 flex items-center gap-1 text-sm transition-colors ${viewMode === 'table' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-700 text-sketch-pencil hover:bg-gray-50 dark:hover:bg-dark-600'}`}
            >
              <Table className="w-4 h-4" />
              جدول
            </button>
            <button 
              onClick={() => setViewMode('cards')} 
              className={`px-3 py-2 flex items-center gap-1 text-sm transition-colors ${viewMode === 'cards' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-700 text-sketch-pencil hover:bg-gray-50 dark:hover:bg-dark-600'}`}
            >
              <LayoutGrid className="w-4 h-4" />
              بطاقات
            </button>
          </div>
          <button onClick={() => { setEditingCourse(null); setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', levels: ['all'], features: [], courseCategory: '', overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group'], valueBreakdown: [], isFeatured: false, objectives: [], pricingType: 'duration-based', sessionsPerMonth: null }); setShowCourseModal(true); }} className="sketch-button-primary flex items-center gap-2 px-4 py-2">
            <Plus className="w-4 h-4" />
            إضافة دورة
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2.5 bg-primary-50 dark:bg-primary-900/20 sketch-border-sm text-sm text-primary-700 dark:text-primary-300">
        <Star className="w-4 h-4 text-primary-500 flex-shrink-0" />
        <span>أول <strong>3 دورات</strong> حسب الترتيب تظهر مباشرة في الصفحة الرئيسية. استخدم أسهم الترتيب لتحديد أي دورات تظهر أولاً.</span>
      </div>

      <CenterCoursesReview onChanged={refreshData} />

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="sketch-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-700 border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                <tr>
                  <th className="text-center px-2 py-3 text-sm font-bold text-sketch-ink dark:text-white w-16">الترتيب</th>
                  <th className="text-right px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white">الدورة</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white">الفئة</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white hidden sm:table-cell">الجلسات</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white hidden sm:table-cell">المدة</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white">السعر</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                  <th className="text-center px-4 py-3 text-sm font-bold text-sketch-ink dark:text-white">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-sketch-border dark:divide-dark-600">
                {sortedCourses.map((course, idx) => (
                  <tr key={course.id} className={`hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors ${idx < 3 ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''}`}>
                    <td className="px-2 py-3">
                      <div className="flex flex-col items-center gap-0.5">
                        <button
                          onClick={() => handleMoveCourse(course.id, 'up')}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-dark-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="رفع للأعلى"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-sketch-ink dark:text-gray-300" />
                        </button>
                        <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${idx < 3 ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-dark-600 text-sketch-pencil dark:text-gray-400'}`}>
                          {course.sortOrder || idx + 1}
                        </span>
                        <button
                          onClick={() => handleMoveCourse(course.id, 'down')}
                          disabled={idx === sortedCourses.length - 1}
                          className="p-1 rounded hover:bg-gray-200 dark:hover:bg-dark-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          title="إنزال للأسفل"
                        >
                          <ArrowDown className="w-3.5 h-3.5 text-sketch-ink dark:text-gray-300" />
                        </button>
                      </div>
                      {idx < 3 && (
                        <p className="text-[8px] text-primary-500 text-center mt-0.5 font-bold">يظهر أولاً</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-primary-500" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sketch-ink dark:text-white text-sm truncate">{course.name}</h4>
                          {course.nameEn && <p className="text-[10px] text-primary-500 font-medium truncate">{course.nameEn}</p>}
                          <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-1 max-w-xs">{course.description}</p>
                          {course.slug && (
                            <a href={`/courses/${course.slug}`} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary-400 hover:text-primary-600 flex items-center gap-1 mt-0.5">
                              <Eye className="w-3 h-3" />
                              /courses/{course.slug}
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="sketch-badge text-xs">{getCategoryLabel(course.category)}</span>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-sm text-sketch-ink dark:text-gray-300">{course.sessions} جلسة</span>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-sm text-sketch-ink dark:text-gray-300">{course.duration} دقيقة</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-success-600 dark:text-success-400">${course.basePrice}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {getStatusBadge(course.status)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setPreviewCourse(course)} className="sketch-button-secondary p-2 text-primary-600" title="معاينة">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleEditCourse(course)} className="sketch-button-secondary p-2" title="تعديل">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleCourseStatusChange(course.id, course.status === 'active' ? 'inactive' : 'active')} 
                          className={`p-2 sketch-button ${course.status === 'active' ? 'bg-gray-500 border-gray-600' : 'bg-success-500 border-success-600'}`}
                          title={course.status === 'active' ? 'تعطيل' : 'تفعيل'}
                        >
                          {course.status === 'active' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setShowConfirmDialog({ show: true, action: 'حذف', target: course.name, courseId: course.id })} className="sketch-button-secondary border-accent-300 text-accent-600 p-2" title="حذف">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {courses.length === 0 && (
            <div className="p-8 text-center text-sketch-pencil dark:text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>لا توجد دورات حتى الآن</p>
              <p className="text-sm">انقر على "إضافة دورة" لإنشاء أول دورة</p>
            </div>
          )}
        </div>
      )}

      {/* Cards View */}
      {viewMode === 'cards' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedCourses.map((course, idx) => (
            <motion.div key={course.id} className={`sketch-card p-4 ${idx < 3 ? 'ring-1 ring-primary-300 dark:ring-primary-700' : ''}`} whileHover={{ y: -2 }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-sketch-ink dark:text-white">{course.name}</h3>
                  {course.nameEn && <p className="text-xs text-primary-500 font-medium">{course.nameEn}</p>}
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{getCategoryLabel(course.category)}</span>
                </div>
                {getStatusBadge(course.status)}
              </div>
              <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-2 line-clamp-2">{course.description}</p>
              {course.slug && (
                <a href={`/courses/${course.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-400 hover:text-primary-600 flex items-center gap-1 mb-3">
                  <Eye className="w-3 h-3" />
                  عرض على الموقع
                </a>
              )}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-3 text-center">
                <div className="p-2 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                  <Clock className="w-4 h-4 mx-auto text-primary-500 mb-1" />
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{course.sessions} جلسة</div>
                </div>
                <div className="p-2 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                  <Users className="w-4 h-4 mx-auto text-gold-500 mb-1" />
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">{course.duration} دقيقة</div>
                </div>
                <div className="p-2 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                  <DollarSign className="w-4 h-4 mx-auto text-success-500 mb-1" />
                  <div className="text-xs text-sketch-pencil dark:text-gray-400">${course.basePrice}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setPreviewCourse(course)} className="sketch-button-secondary py-2 px-3 flex items-center justify-center gap-1 text-sm text-primary-600">
                  <Eye className="w-3 h-3" />
                  معاينة
                </button>
                <button onClick={() => handleEditCourse(course)} className="flex-1 sketch-button-secondary py-2 flex items-center justify-center gap-1 text-sm">
                  <Edit2 className="w-3 h-3" />
                  تعديل
                </button>
                <button onClick={() => handleCourseStatusChange(course.id, course.status === 'active' ? 'inactive' : 'active')} className={`sketch-button py-2 px-3 flex items-center justify-center gap-1 text-sm ${course.status === 'active' ? 'bg-gray-500 border-gray-600' : 'bg-success-500 border-success-600'}`}>
                  {course.status === 'active' ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                </button>
                <button onClick={() => setShowConfirmDialog({ show: true, action: 'حذف', target: course.name, courseId: course.id })} className="sketch-button-secondary border-accent-300 text-accent-600 p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showCourseModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setShowCourseModal(false); setEditingCourse(null); }}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-500" />
                  {editingCourse ? 'تعديل الدورة' : 'إضافة دورة جديدة'}
                </h3>
                <button onClick={() => { setShowCourseModal(false); setEditingCourse(null); }} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-5">
                {/* Section: Basic Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <BookOpen className="w-4 h-4 text-primary-500" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">المعلومات الأساسية</h4>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white">
                        اسم الدورة <span className="text-accent-500">*</span>
                      </label>
                      <span className={`text-xs ${(newCourse.name?.length || 0) > 50 ? 'text-accent-500' : 'text-sketch-pencil'}`}>
                        {newCourse.name?.length || 0}/50
                      </span>
                    </div>
                    <input 
                      type="text" 
                      value={newCourse.name} 
                      onChange={e => setNewCourse({...newCourse, name: e.target.value})} 
                      onBlur={() => handleBlur('name')}
                      placeholder="مثال: المحادثة المتقدمة" 
                      maxLength={50}
                      className={`sketch-input w-full py-2 ${touchedFields.name && validation.name ? 'border-accent-500 bg-accent-50 dark:bg-accent-900/20' : ''}`} 
                    />
                    {touchedFields.name && validation.name && (
                      <p className="text-xs text-accent-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {validation.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                      الاسم بالإنجليزية
                    </label>
                    <input 
                      type="text" 
                      value={newCourse.nameEn || ''} 
                      onChange={e => setNewCourse({...newCourse, nameEn: e.target.value})} 
                      placeholder="e.g. Conversation Course" 
                      maxLength={100}
                      dir="ltr"
                      className="sketch-input w-full py-2" 
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white">
                        الوصف <span className="text-accent-500">*</span>
                      </label>
                      <span className={`text-xs ${(newCourse.description?.length || 0) > 200 ? 'text-accent-500' : 'text-sketch-pencil'}`}>
                        {newCourse.description?.length || 0}/200
                      </span>
                    </div>
                    <textarea 
                      value={newCourse.description} 
                      onChange={e => setNewCourse({...newCourse, description: e.target.value})} 
                      onBlur={() => handleBlur('description')}
                      placeholder="وصف مختصر للدورة يظهر في صفحة الدورات..." 
                      rows={2} 
                      maxLength={200}
                      className={`sketch-input w-full py-2 ${touchedFields.description && validation.description ? 'border-accent-500 bg-accent-50 dark:bg-accent-900/20' : ''}`} 
                    />
                    {touchedFields.description && validation.description && (
                      <p className="text-xs text-accent-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {validation.description}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رابط الدورة (Slug)</label>
                    <input 
                      type="text" 
                      value={(newCourse as any).slug || ''} 
                      onChange={e => setNewCourse({...newCourse, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')} as any)} 
                      placeholder="مثال: conversation" 
                      className="sketch-input w-full py-2" 
                      dir="ltr"
                    />
                    <p className="text-xs text-sketch-pencil mt-1">سيكون الرابط: /courses/{(newCourse as any).slug || '...'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">التصنيف</label>
                      <select value={newCourse.category} onChange={e => {
                        const cat = e.target.value;
                        const suggestedPricingType = ONE_TIME_CATEGORIES.includes(cat) ? 'one-time' : 'duration-based';
                        setNewCourse({...newCourse, category: cat, pricingType: suggestedPricingType});
                      }} className="sketch-input w-full py-2">
                        <option value="conversation">محادثة</option>
                        <option value="foundation">تأسيس</option>
                        <option value="ielts">IELTS</option>
                        <option value="exam">اختبارات</option>
                        <option value="kids">أطفال</option>
                        <option value="embassy">سفارة</option>
                        <option value="business">أعمال</option>
                        <option value="assessment">تحديد مستوى</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحالة</label>
                      <select value={newCourse.status} onChange={e => setNewCourse({...newCourse, status: e.target.value as Course['status']})} className="sketch-input w-full py-2">
                        <option value="active">نشط</option>
                        <option value="inactive">غير نشط</option>
                        <option value="draft">مسودة</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">نوع التسعير</label>
                    <div className="grid grid-cols-2 gap-2">
                      {PRICING_TYPE_OPTIONS.map(opt => (
                        <label key={opt.id} className={`flex flex-col p-3 sketch-border-sm cursor-pointer transition-all ${newCourse.pricingType === opt.id ? 'bg-primary-100 border-primary-400 dark:bg-primary-900/30' : 'bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600'}`}>
                          <div className="flex items-center gap-2">
                            <input type="radio" name="pricingType" checked={newCourse.pricingType === opt.id} onChange={() => setNewCourse({...newCourse, pricingType: opt.id})} className="w-4 h-4 text-primary-500" />
                            <span className="text-sm font-bold text-sketch-ink dark:text-white">{opt.label}</span>
                          </div>
                          <span className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 mr-6">{opt.desc}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Section: Sessions & Pricing */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <DollarSign className="w-4 h-4 text-success-500" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">الجلسات والتسعير</h4>
                  </div>
                  <div className={`grid grid-cols-1 ${newCourse.pricingType === 'duration-based' ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-3`}>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                        {newCourse.pricingType === 'one-time' ? 'عدد الجلسات' : 'إجمالي الجلسات'} <span className="text-accent-500">*</span>
                      </label>
                      <input 
                        type="number" 
                        value={newCourse.sessions} 
                        onChange={e => setNewCourse({...newCourse, sessions: Number(e.target.value)})} 
                        onBlur={() => handleBlur('sessions')}
                        min={1} 
                        className={`sketch-input w-full py-2 ${touchedFields.sessions && validation.sessions ? 'border-accent-500 bg-accent-50 dark:bg-accent-900/20' : ''}`} 
                      />
                      {touchedFields.sessions && validation.sessions && (
                        <p className="text-xs text-accent-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {validation.sessions}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                        مدة الجلسة <span className="text-accent-500">*</span>
                      </label>
                      <div className="relative">
                        <input 
                          type="number" 
                          value={newCourse.duration} 
                          onChange={e => setNewCourse({...newCourse, duration: Number(e.target.value)})} 
                          onBlur={() => handleBlur('duration')}
                          min={15} 
                          className={`sketch-input w-full py-2 pl-12 ${touchedFields.duration && validation.duration ? 'border-accent-500 bg-accent-50 dark:bg-accent-900/20' : ''}`} 
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-sketch-pencil">دقيقة</span>
                      </div>
                      {touchedFields.duration && validation.duration && (
                        <p className="text-xs text-accent-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {validation.duration}
                        </p>
                      )}
                    </div>
                    {newCourse.pricingType === 'duration-based' && (
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                          جلسات/شهر
                        </label>
                        <input 
                          type="number" 
                          value={newCourse.sessionsPerMonth || ''} 
                          onChange={e => setNewCourse({...newCourse, sessionsPerMonth: Number(e.target.value) || null})} 
                          min={1}
                          placeholder={`${newCourse.sessions || 12}`}
                          className="sketch-input w-full py-2" 
                        />
                        <p className="text-xs text-sketch-pencil mt-1">عدد الجلسات شهرياً (للعرض مع خيارات المدة)</p>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                        {newCourse.pricingType === 'one-time' ? 'السعر' : 'سعر المدرب'} <span className="text-accent-500">*</span>
                      </label>
                      <div className="relative">
                        <input 
                          type="number" 
                          value={newCourse.basePrice} 
                          onChange={e => setNewCourse({...newCourse, basePrice: Number(e.target.value)})} 
                          onBlur={() => handleBlur('basePrice')}
                          min={0} 
                          className={`sketch-input w-full py-2 pl-6 ${touchedFields.basePrice && validation.basePrice ? 'border-accent-500 bg-accent-50 dark:bg-accent-900/20' : ''}`} 
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-sketch-pencil">$</span>
                      </div>
                      {touchedFields.basePrice && validation.basePrice && (
                        <p className="text-xs text-accent-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {validation.basePrice}
                        </p>
                      )}
                    </div>
                  </div>
                  {/* Admin Price (Platform Price) */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCourse.useAdminPrice || false}
                        onChange={e => {
                          const checked = e.target.checked;
                          setNewCourse({...newCourse, useAdminPrice: checked, adminPrice: checked ? (newCourse.adminPrice || newCourse.basePrice || 0) : null});
                        }}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span className="text-sm font-medium text-sketch-ink dark:text-white">تحديد سعر المنصة</span>
                      <DollarSign className="w-3.5 h-3.5 text-primary-500" />
                    </label>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mr-6">
                      سعر المنصة هو السعر الذي يظهر للطلاب. يمكنك رفعه عن سعر المدرب ({newCourse.basePrice ? `$${newCourse.basePrice}` : ''}) ثم عمل خصومات لاحقاً
                    </p>
                    {newCourse.useAdminPrice && (
                      <div className="mr-6 space-y-2">
                        <div className="relative">
                          <input
                            type="number"
                            value={newCourse.adminPrice || ''}
                            onChange={e => setNewCourse({...newCourse, adminPrice: Number(e.target.value) || null})}
                            min={0}
                            placeholder="سعر المنصة"
                            className="sketch-input w-full py-2 pl-6 border-primary-300 focus:border-primary-400"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-sketch-pencil">$</span>
                        </div>
                        {newCourse.adminPrice && newCourse.basePrice && newCourse.adminPrice > newCourse.basePrice && (
                          <p className="text-xs text-success-600 mt-1 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            ربح المنصة: ${newCourse.adminPrice - newCourse.basePrice} لكل طالب ({Math.round(((newCourse.adminPrice - newCourse.basePrice) / newCourse.basePrice) * 100)}% زيادة)
                          </p>
                        )}
                        {newCourse.adminPrice && newCourse.basePrice && newCourse.adminPrice === newCourse.basePrice && (
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            سعر المنصة مساوي لسعر المدرب - لا فرق
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  {/* Price Preview */}
                  {newCourse.basePrice && newCourse.basePrice > 0 && (
                    <div className="p-3 bg-success-50 dark:bg-success-900/20 sketch-border-sm border-success-300">
                      <p className="text-xs text-success-700 dark:text-success-300 font-medium mb-2">
                        {newCourse.useAdminPrice && newCourse.adminPrice ? 'ما يراه الطالب:' : 'معاينة الأسعار:'}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center">
                        <div>
                          <p className="text-xs text-sketch-pencil">فردي</p>
                          <p className="font-bold text-success-600">${newCourse.useAdminPrice && newCourse.adminPrice ? newCourse.adminPrice : newCourse.basePrice}</p>
                        </div>
                        <div>
                          <p className="text-xs text-sketch-pencil">ثنائي</p>
                          <p className="font-bold text-success-600">${Math.round((newCourse.useAdminPrice && newCourse.adminPrice ? newCourse.adminPrice : newCourse.basePrice) * 0.85)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-sketch-pencil">جماعي</p>
                          <p className="font-bold text-success-600">${Math.round((newCourse.useAdminPrice && newCourse.adminPrice ? newCourse.adminPrice : newCourse.basePrice) * 0.7)}</p>
                        </div>
                      </div>
                      {newCourse.useAdminPrice && newCourse.adminPrice && newCourse.adminPrice !== newCourse.basePrice && (
                        <p className="text-[10px] text-gray-400 mt-2 text-center">
                          سعر المدرب الأصلي: فردي ${newCourse.basePrice} • ثنائي ${Math.round(newCourse.basePrice * 0.85)} • جماعي ${Math.round(newCourse.basePrice * 0.7)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {/* Section: Level & Participation */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <Layers className="w-4 h-4 text-gold-500" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">المستوى ونوع المشاركة</h4>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">المستوى المناسب</label>
                    <div className="flex flex-wrap gap-2">
                      {LEVEL_OPTIONS.map(level => {
                        const isChecked = newCourse.levels?.includes(level.id) || false;
                        return (
                          <label key={level.id} className={`flex items-center gap-2 px-3 py-2 sketch-border-sm cursor-pointer transition-all ${isChecked ? 'bg-primary-100 border-primary-400 dark:bg-primary-900/30' : 'bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600'}`}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                let newLevels = [...(newCourse.levels || [])];
                                if (e.target.checked) {
                                  if (level.id === 'all') {
                                    newLevels = ['all'];
                                  } else {
                                    newLevels = newLevels.filter(l => l !== 'all');
                                    if (!newLevels.includes(level.id)) newLevels.push(level.id);
                                  }
                                } else {
                                  newLevels = newLevels.filter(l => l !== level.id);
                                  if (newLevels.length === 0) newLevels = ['all'];
                                }
                                setNewCourse({...newCourse, levels: newLevels});
                              }}
                              className="w-4 h-4 text-primary-500"
                            />
                            <span className="text-sm text-sketch-ink dark:text-white">{level.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">أنواع المشاركة المتاحة</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {PLAN_OPTIONS.map(plan => {
                      const isChecked = newCourse.allowedPlans?.includes(plan.id) || false;
                      return (
                        <label key={plan.id} className={`flex flex-col items-center gap-1 p-3 sketch-border-sm cursor-pointer transition-all ${isChecked ? 'bg-primary-100 border-primary-400 dark:bg-primary-900/30' : 'bg-gray-50 dark:bg-dark-700 hover:bg-gray-100 dark:hover:bg-dark-600'}`}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              let newPlans = [...(newCourse.allowedPlans || ['individual', 'duo', 'group'])];
                              if (e.target.checked) {
                                if (!newPlans.includes(plan.id)) newPlans.push(plan.id);
                              } else {
                                newPlans = newPlans.filter(p => p !== plan.id);
                                if (newPlans.length === 0) newPlans = ['individual'];
                              }
                              setNewCourse({...newCourse, allowedPlans: newPlans});
                            }}
                            className="w-4 h-4 text-primary-500 mb-1"
                          />
                          <plan.Icon className="w-6 h-6 text-primary-500" />
                          <span className="text-sm font-bold text-sketch-ink dark:text-white">{plan.label}</span>
                          <span className="text-xs text-sketch-pencil dark:text-gray-400 text-center">{plan.desc}</span>
                        </label>
                      );
                    })}
                  </div>
                  </div>
                </div>

                {/* Section: Additional Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <Settings className="w-4 h-4 text-sketch-pencil" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">تفاصيل إضافية</h4>
                    <span className="text-xs text-sketch-pencil">(اختياري)</span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نوع الدورة</label>
                    <input type="text" value={newCourse.courseCategory || ''} onChange={e => setNewCourse({...newCourse, courseCategory: e.target.value})} placeholder="مثال: مكثفة، عادية، VIP..." className="sketch-input w-full py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">المركز التعليمي</label>
                    <select value={(newCourse as any).centerId || ''} onChange={e => setNewCourse({...newCourse, centerId: e.target.value || null} as any)} className="sketch-input w-full py-2">
                      <option value="">بدون مركز (المنصة مباشرة)</option>
                      {centersList.map(c => (
                        <option key={c.id} value={c.id}>{c.nameAr}</option>
                      ))}
                    </select>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">اربط الدورة بمركز تعليمي ليظهر شعاره وبيانات المركز.</p>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gold-50 dark:bg-gold-900/20 sketch-border-sm border-gold-300 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-gold-500" />
                      <div>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white">دورة مميزة</span>
                        <p className="text-xs text-sketch-pencil dark:text-gray-400">تظهر بعرض كامل مع تفاصيل الأهداف والمميزات</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCourse.isFeatured || false}
                        onChange={(e) => setNewCourse({...newCourse, isFeatured: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-gold-500"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">أهداف الدورة</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={newObjective} onChange={e => setNewObjective(e.target.value)} onKeyPress={e => e.key === 'Enter' && addObjective()} placeholder="مثال: كسر حاجز الخوف من التحدث" className="sketch-input flex-1 py-2" />
                      <button onClick={addObjective} className="sketch-button-primary px-3 py-2" title="إضافة">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {(newCourse.objectives || []).length > 0 && (
                      <div className="space-y-1 p-2 bg-blue-50 dark:bg-blue-900/20 sketch-border-sm border-blue-300">
                        {(newCourse.objectives || []).map((obj, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-sketch-ink dark:text-gray-300">
                              <CheckCircle className="w-3 h-3 text-blue-500" />
                              {obj}
                            </span>
                            <button onClick={() => removeObjective(i)} className="text-accent-500 hover:text-accent-600 p-1" title="حذف">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">تظهر في القسم المميز عند تفعيل "دورة مميزة"</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">ملاحظات للمدرب</label>
                    <textarea value={newCourse.notes || ''} onChange={e => setNewCourse({...newCourse, notes: e.target.value})} placeholder="ملاحظات إضافية للمدرب أو المشرف..." rows={2} className="sketch-input w-full py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">ملف PDF</label>
                  <input type="file" ref={pdfInputRef} accept=".pdf" onChange={e => { if (e.target.files?.[0]) setNewCourse({...newCourse, pdfFile: e.target.files[0]}); }} className="hidden" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => pdfInputRef.current?.click()} className="sketch-button-secondary flex items-center gap-2 px-4 py-2 flex-1">
                      <Upload className="w-4 h-4" />
                      {newCourse.pdfFile ? newCourse.pdfFile.name : (newCourse.pdfUrl ? 'تغيير الملف' : 'رفع ملف PDF')}
                    </button>
                    {(newCourse.pdfFile || newCourse.pdfUrl) && (
                      <button type="button" onClick={() => setNewCourse({...newCourse, pdfFile: null, pdfUrl: ''})} className="sketch-button-secondary border-accent-300 text-accent-600 px-3 py-2">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {newCourse.pdfUrl && !newCourse.pdfFile && (
                    <a href={newCourse.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-500 hover:underline flex items-center gap-1 mt-1">
                      <FileText className="w-3 h-3" />
                      عرض الملف الحالي
                    </a>
                  )}
                  {uploadingPdf && <p className="text-xs text-sketch-pencil mt-1">جاري رفع الملف...</p>}
                  </div>
                </div>

                {/* Section: Course Content */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <GraduationCap className="w-4 h-4 text-primary-500" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">محتوى الدورة</h4>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">ماذا سيتعلم الطالب؟</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={newFeature} onChange={e => setNewFeature(e.target.value)} onKeyPress={e => e.key === 'Enter' && addFeature()} placeholder="اكتب نقطة واضغط Enter أو +" className="sketch-input flex-1 py-2" />
                      <button onClick={addFeature} className="sketch-button-primary px-3 py-2" title="إضافة">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {(newCourse.features || []).length > 0 && (
                      <div className="space-y-1 p-2 bg-primary-50 dark:bg-primary-900/20 sketch-border-sm border-primary-300">
                        {(newCourse.features || []).map((f, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-sketch-ink dark:text-gray-300">
                              <CheckCircle className="w-3 h-3 text-primary-500" />
                              {f}
                            </span>
                            <button onClick={() => removeFeature(i)} className="text-accent-500 hover:text-accent-600 p-1" title="حذف">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">هذه النقاط تظهر في صفحة الدورة</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">ما يحصل عليه الطالب</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={newValueItem} onChange={e => setNewValueItem(e.target.value)} onKeyPress={e => e.key === 'Enter' && addValueItem()} placeholder="مثال: خطة دراسية مخصصة لمستواك" className="sketch-input flex-1 py-2" />
                      <button onClick={addValueItem} className="sketch-button-primary px-3 py-2" title="إضافة">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {(newCourse.valueBreakdown || []).length > 0 && (
                      <div className="space-y-1 p-2 bg-success-50 dark:bg-success-900/20 sketch-border-sm border-success-300">
                        {(newCourse.valueBreakdown || []).map((item, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-sketch-ink dark:text-gray-300">
                              <DollarSign className="w-3 h-3 text-success-500" />
                              {item}
                            </span>
                            <button onClick={() => removeValueItem(i)} className="text-accent-500 hover:text-accent-600 p-1" title="حذف">
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">هذه تظهر كقيمة مقابل السعر في بطاقة الدورة</p>
                  </div>
                </div>
                {/* Error Message */}
                {saveError && (
                  <div className="p-3 bg-accent-50 dark:bg-accent-900/20 sketch-border-sm border-accent-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-accent-500" />
                    <p className="text-sm text-accent-600 dark:text-accent-400">{saveError}</p>
                  </div>
                )}

                {/* Validation Summary */}
                {Object.keys(validation).length > 0 && Object.keys(touchedFields).length > 0 && (
                  <div className="p-3 bg-gold-50 dark:bg-gold-900/20 sketch-border-sm border-gold-300">
                    <p className="text-xs text-gold-700 dark:text-gold-300 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      يرجى تصحيح الحقول المطلوبة قبل الحفظ
                    </p>
                  </div>
                )}

                <button 
                  onClick={handleSaveCourse} 
                  disabled={isSaving} 
                  className="sketch-button-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {uploadingPdf ? 'جاري رفع الملف...' : 'جاري الحفظ...'}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {editingCourse ? 'حفظ التعديلات' : 'إضافة الدورة'}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showConfirmDialog && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowConfirmDialog(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white dark:bg-dark-800 sketch-border shadow-sketch p-6">
              <div className="text-center">
                <Trash2 className="w-12 h-12 text-accent-500 mx-auto mb-4" />
                <h3 className="font-bold text-sketch-ink dark:text-white mb-2">تأكيد {showConfirmDialog.action}</h3>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">هل أنت متأكد من {showConfirmDialog.action} "{showConfirmDialog.target}"؟</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowConfirmDialog(null)} className="flex-1 sketch-button-secondary py-2">إلغاء</button>
                  <button onClick={() => handleDeleteCourse(showConfirmDialog.courseId)} className="flex-1 sketch-button bg-accent-500 border-accent-600 py-2">تأكيد</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Preview Modal */}
        {previewCourse && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" 
            onClick={() => setPreviewCourse(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e) => e.stopPropagation()} 
              className="w-full max-w-md bg-gray-100 dark:bg-dark-900 p-6 sketch-border shadow-sketch"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary-500" />
                  معاينة الدورة في الموقع
                </h3>
                <button 
                  onClick={() => setPreviewCourse(null)} 
                  className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-200 dark:hover:bg-dark-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {/* Website Course Card Preview */}
              <div className="sketch-card p-4 bg-white dark:bg-dark-800">
                <div className="relative mb-4">
                  <div className="w-full h-32 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/20 dark:to-primary-800/20 sketch-border-sm flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-primary-400" />
                  </div>
                  <div className={`absolute top-2 right-2 px-2 py-1 sketch-border-sm text-xs font-medium ${
                    previewCourse.status === 'active' 
                      ? 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-400' 
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {getCategoryLabel(previewCourse.category)}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-sketch-ink dark:text-white line-clamp-2">
                    {previewCourse.name}
                  </h3>
                  {previewCourse.nameEn && (
                    <p className="text-xs text-primary-500 font-medium -mt-1">{previewCourse.nameEn}</p>
                  )}
                  
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 line-clamp-2">
                    {previewCourse.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-sketch-pencil">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-primary-500" />
                      <span>{previewCourse.duration} دقيقة</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4 text-primary-500" />
                      <span>{previewCourse.sessions} جلسة</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-gold-500" />
                      <span>4.8</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-sketch-pencil dark:text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>0 طالب</span>
                    </div>
                    <span>•</span>
                    <span>بواسطة: مدرب معتمد</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-dashed border-sketch-border dark:border-dark-600">
                    <div className="text-lg font-bold text-primary-500">
                      ${previewCourse.basePrice}
                    </div>
                    <button className="sketch-button-primary text-sm px-4 py-2">
                      التسجيل
                    </button>
                  </div>
                </div>
              </div>

              {/* Features Preview */}
              {previewCourse.features && previewCourse.features.length > 0 && (
                <div className="mt-4 p-3 bg-white dark:bg-dark-800 sketch-border-sm">
                  <h4 className="text-sm font-bold text-sketch-ink dark:text-white mb-2">ماذا ستتعلم:</h4>
                  <ul className="space-y-1">
                    {previewCourse.features.slice(0, 4).map((f, i) => (
                      <li key={i} className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-success-500 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                    {previewCourse.features.length > 4 && (
                      <li className="text-xs text-primary-500">+ {previewCourse.features.length - 4} المزيد...</li>
                    )}
                  </ul>
                </div>
              )}

              {previewCourse.slug && (
                <div className="mt-4 p-3 bg-white dark:bg-dark-800 sketch-border-sm">
                  <h4 className="text-sm font-bold text-sketch-ink dark:text-white mb-1">رابط الصفحة:</h4>
                  <a 
                    href={`/courses/${previewCourse.slug}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-primary-500 hover:underline break-all"
                  >
                    /courses/{previewCourse.slug}
                  </a>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                <button 
                  onClick={() => { setPreviewCourse(null); handleEditCourse(previewCourse); }} 
                  className="flex-1 sketch-button-secondary py-2 flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  تعديل الدورة
                </button>
                <button 
                  onClick={() => setPreviewCourse(null)} 
                  className="flex-1 sketch-button-primary py-2"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface PendingCourse {
  id: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  courseType?: string;
  individualPrice?: number;
  centerNameAr?: string | null;
  centerSlug?: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  conversation: 'محادثة', foundation: 'تأسيس', exam: 'اختبارات', kids: 'أطفال',
  embassy: 'سفارة', business: 'أعمال', assessment: 'تحديد مستوى', ielts: 'IELTS', general: 'عام',
};

const CenterCoursesReview: React.FC<{ onChanged: () => Promise<void> | void }> = ({ onChanged }) => {
  const [items, setItems] = useState<PendingCourse[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await fetch('/api/admin/courses/pending', { credentials: 'include' });
      if (!res.ok) throw new Error('فشل تحميل الدورات المعلّقة');
      setItems(await res.json());
    } catch (e: any) {
      setError(e.message);
      setItems([]);
    }
  };
  useEffect(() => { load(); }, []);

  const review = async (id: string, action: 'approve' | 'reject', reviewNotes?: string) => {
    setBusyId(id); setError('');
    try {
      const res = await fetch(`/api/courses/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action, notes: reviewNotes || '' }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'فشل تنفيذ الإجراء');
      setItems((rows) => (rows || []).filter((r) => r.id !== id));
      setRejectingId(null); setNotes('');
      await onChanged();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (error && (!items || items.length === 0)) {
    return (
      <div className="sketch-card border-accent-300 dark:border-accent-700 bg-accent-50/50 dark:bg-accent-900/10 p-3 flex items-center gap-2 text-sm text-accent-600 dark:text-accent-400">
        <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
      </div>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <div className="sketch-card border-gold-300 dark:border-gold-700 bg-gold-50/50 dark:bg-gold-900/10 p-4 space-y-3">
      <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
        <Clock className="w-5 h-5 text-gold-500" />
        دورات المراكز بانتظار المراجعة
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gold-500 text-white">{items.length}</span>
      </h3>
      {error && (
        <div className="p-2 bg-accent-50 dark:bg-accent-900/20 sketch-border-sm border-accent-300 text-sm text-accent-600 dark:text-accent-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
      <div className="space-y-2">
        {items.map((c) => (
          <div key={c.id} className="bg-white dark:bg-dark-800 sketch-border-sm p-3">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-sketch-ink dark:text-white">{c.nameAr}</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-300">{TYPE_LABELS[c.courseType || ''] || c.courseType || 'عام'}</span>
                </div>
                {c.centerNameAr && (
                  <p className="text-xs text-sketch-pencil dark:text-gray-400 flex items-center gap-1 mt-1">
                    <Building2 className="w-3 h-3" /> {c.centerNameAr}
                  </p>
                )}
                {c.descriptionAr && <p className="text-sm text-sketch-pencil dark:text-gray-400 line-clamp-2 mt-1 max-w-xl">{c.descriptionAr}</p>}
                <p className="text-sm font-bold text-success-600 dark:text-success-400 mt-1">${c.individualPrice ?? 0}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => review(c.id, 'approve')} disabled={busyId === c.id} className="sketch-button bg-success-500 border-success-600 text-white px-3 py-1.5 text-sm flex items-center gap-1.5 disabled:opacity-50">
                  {busyId === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />} اعتماد
                </button>
                <button onClick={() => { setRejectingId(rejectingId === c.id ? null : c.id); setNotes(''); }} disabled={busyId === c.id} className="sketch-button bg-accent-500 border-accent-600 text-white px-3 py-1.5 text-sm flex items-center gap-1.5 disabled:opacity-50">
                  <XCircle className="w-4 h-4" /> رفض
                </button>
              </div>
            </div>
            {rejectingId === c.id && (
              <div className="mt-3 pt-3 border-t border-dashed border-sketch-border dark:border-dark-600 space-y-2">
                <label className="block text-xs font-medium text-sketch-ink dark:text-white">سبب الرفض (يظهر للمركز ليُصحّح الدورة)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="sketch-input w-full text-sm" placeholder="اكتب سبب الرفض..." />
                <div className="flex gap-2">
                  <button onClick={() => review(c.id, 'reject', notes.trim())} disabled={busyId === c.id || !notes.trim()} className="sketch-button bg-accent-500 border-accent-600 text-white px-4 py-1.5 text-sm disabled:opacity-50">
                    تأكيد الرفض
                  </button>
                  <button onClick={() => { setRejectingId(null); setNotes(''); }} className="sketch-button-secondary px-4 py-1.5 text-sm">إلغاء</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Courses;
