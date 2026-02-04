import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Edit2, Trash2, CheckCircle, XCircle, X, Save, Clock, DollarSign, Users, FileText, Upload, User, UsersRound, GraduationCap, Settings, Layers, AlertCircle, Loader2 } from 'lucide-react';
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
}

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
    courseCategory: '', levels: ['all'], overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group']
  });
  const [isSaving, setIsSaving] = useState(false);
  const [newFeature, setNewFeature] = useState('');
  const [newValueItem, setNewValueItem] = useState('');
  const [showConfirmDialog, setShowConfirmDialog] = useState<{show: boolean; action: string; target: string; courseId: number} | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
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

      const courseData = {
        nameAr: newCourse.name,
        nameEn: newCourse.name,
        descriptionAr: newCourse.description,
        descriptionEn: newCourse.description,
        courseType: newCourse.category || 'conversation',
        courseCategory: newCourse.courseCategory || null,
        level: (newCourse.levels && newCourse.levels.length > 0) ? newCourse.levels.join(',') : 'all',
        overview: newCourse.overview || null,
        notes: newCourse.notes || null,
        pdfUrl: pdfUrl || null,
        individualPrice: newCourse.basePrice,
        duoPrice: Math.round((newCourse.basePrice || 380) * 0.85),
        groupPrice: Math.round((newCourse.basePrice || 380) * 0.7),
        sessionsPerPackage: newCourse.sessions || 12,
        sessionDurationMinutes: newCourse.duration || 40,
        isActive: newCourse.status === 'active',
        tags: newCourse.features || [],
        allowedPlans: newCourse.allowedPlans || ['individual', 'duo', 'group'],
        valueBreakdown: newCourse.valueBreakdown || [],
      };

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
      setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', features: [], courseCategory: '', levels: ['all'], overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group'] });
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
      description: course.description,
      sessions: course.sessions,
      duration: course.duration,
      basePrice: course.basePrice,
      status: course.status,
      category: course.category,
      features: [...course.features],
      courseCategory: (course as any).courseCategory || '',
      levels: levelsArr,
      overview: (course as any).overview || '',
      notes: (course as any).notes || '',
      pdfFile: null,
      pdfUrl: (course as any).pdfUrl || '',
      allowedPlans: (course as any).allowedPlans || ['individual', 'duo', 'group'],
      valueBreakdown: (course as any).valueBreakdown || [],
    });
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

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      conversation: 'محادثة',
      foundation: 'تأسيس',
      exam: 'اختبارات',
      kids: 'أطفال',
      embassy: 'سفارة',
      business: 'أعمال',
    };
    return labels[category] || category;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />
          إدارة الدورات
        </h2>
        <button onClick={() => { setEditingCourse(null); setNewCourse({ name: '', description: '', sessions: 12, duration: 40, basePrice: 380, status: 'active', category: 'conversation', levels: ['all'], features: [], courseCategory: '', overview: '', notes: '', pdfFile: null, pdfUrl: '', allowedPlans: ['individual', 'duo', 'group'], valueBreakdown: [] }); setShowCourseModal(true); }} className="sketch-button-primary flex items-center gap-2 px-4 py-2">
          <Plus className="w-4 h-4" />
          إضافة دورة
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(course => (
          <motion.div key={course.id} className="sketch-card p-4" whileHover={{ y: -2 }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-sketch-ink dark:text-white">{course.name}</h3>
                <span className="text-xs text-sketch-pencil dark:text-gray-400">{getCategoryLabel(course.category)}</span>
              </div>
              {getStatusBadge(course.status)}
            </div>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-3 line-clamp-2">{course.description}</p>
            <div className="grid grid-cols-3 gap-2 mb-3 text-center">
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
              <button onClick={() => handleEditCourse(course)} className="flex-1 sketch-button-secondary py-2 flex items-center justify-center gap-1 text-sm">
                <Edit2 className="w-3 h-3" />
                تعديل
              </button>
              <button onClick={() => handleCourseStatusChange(course.id, course.status === 'active' ? 'inactive' : 'active')} className={`flex-1 sketch-button py-2 flex items-center justify-center gap-1 text-sm ${course.status === 'active' ? 'bg-gray-500 border-gray-600' : 'bg-success-500 border-success-600'}`}>
                {course.status === 'active' ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                {course.status === 'active' ? 'تعطيل' : 'تفعيل'}
              </button>
              <button onClick={() => setShowConfirmDialog({ show: true, action: 'حذف', target: course.name, courseId: course.id })} className="sketch-button-secondary border-accent-300 text-accent-600 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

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
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">التصنيف</label>
                      <select value={newCourse.category} onChange={e => setNewCourse({...newCourse, category: e.target.value})} className="sketch-input w-full py-2">
                        <option value="conversation">محادثة</option>
                        <option value="foundation">تأسيس</option>
                        <option value="exam">اختبارات</option>
                        <option value="kids">أطفال</option>
                        <option value="embassy">سفارة</option>
                        <option value="business">أعمال</option>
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
                </div>

                {/* Section: Sessions & Pricing */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-dashed border-sketch-border dark:border-dark-600">
                    <DollarSign className="w-4 h-4 text-success-500" />
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">الجلسات والتسعير</h4>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                        عدد الجلسات <span className="text-accent-500">*</span>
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
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">
                        السعر <span className="text-accent-500">*</span>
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
                  {/* Price Preview */}
                  {newCourse.basePrice && newCourse.basePrice > 0 && (
                    <div className="p-3 bg-success-50 dark:bg-success-900/20 sketch-border-sm border-success-300">
                      <p className="text-xs text-success-700 dark:text-success-300 font-medium mb-2">معاينة الأسعار:</p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-xs text-sketch-pencil">فردي</p>
                          <p className="font-bold text-success-600">${newCourse.basePrice}</p>
                        </div>
                        <div>
                          <p className="text-xs text-sketch-pencil">ثنائي</p>
                          <p className="font-bold text-success-600">${Math.round(newCourse.basePrice * 0.85)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-sketch-pencil">جماعي</p>
                          <p className="font-bold text-success-600">${Math.round(newCourse.basePrice * 0.7)}</p>
                        </div>
                      </div>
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
                    <div className="grid grid-cols-3 gap-2">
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
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نبذة عن الدورة</label>
                    <textarea value={newCourse.overview || ''} onChange={e => setNewCourse({...newCourse, overview: e.target.value})} placeholder="نبذة مختصرة عن محتوى الدورة وأهدافها..." rows={3} className="sketch-input w-full py-2" />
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
      </AnimatePresence>
    </motion.div>
  );
};

export default Courses;
