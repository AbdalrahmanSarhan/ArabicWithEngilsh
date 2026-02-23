import React, { useState } from 'react';
import { getUtmSource } from '../utils/utm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, GraduationCap, BookOpen, Users, CheckCircle, Check,
  ChevronLeft, ChevronRight, DollarSign, Clock, Zap, TrendingUp,
  Shield, ArrowLeft, Sparkles, Globe, Monitor,
  FileText, Send, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Logo from '../components/ui/Logo';

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  gender: string;
  country: string;
  city: string;
  nationality: string;
  yearsExperience: string;
  currentJob: string;
  teachingMethod: string;
  certifications: string[];
  bio: string;
  specializations: string[];
  targetAudience: string[];
  teachingLevels: string[];
  hasStudents: string;
  currentStudentsCount: string;
  canBringStudents: string;
  availableHours: string;
  preferredSchedule: string[];
  preferredContact: string;
  heardAboutUs: string;
  linkedIn: string;
  portfolio: string;
  motivation: string;
}

const TrainerRegistration: React.FC = () => {
  const { theme } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    phone: '',
    whatsapp: '',
    gender: '',
    country: '',
    city: '',
    nationality: '',
    yearsExperience: '',
    currentJob: '',
    teachingMethod: '',
    certifications: [],
    bio: '',
    specializations: [],
    targetAudience: [],
    teachingLevels: [],
    hasStudents: '',
    currentStudentsCount: '',
    canBringStudents: '',
    availableHours: '',
    preferredSchedule: [],
    preferredContact: '',
    heardAboutUs: '',
    linkedIn: '',
    portfolio: '',
    motivation: '',
  });

  const totalSteps = 5;
  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const steps = [
    { label: 'البيانات الشخصية', icon: User },
    { label: 'الخبرة التدريسية', icon: GraduationCap },
    { label: 'التخصصات', icon: BookOpen },
    { label: 'الطلاب والتوفر', icon: Users },
    { label: 'المراجعة والإرسال', icon: CheckCircle },
  ];

  const benefits = [
    { icon: DollarSign, title: 'دخل مجزي', desc: 'نظام عمولات تنافسي مع مكافآت على الأداء المتميز' },
    { icon: Clock, title: 'مرونة كاملة', desc: 'حدد أوقاتك وعدد ساعاتك بما يناسب جدولك' },
    { icon: Zap, title: 'منصة متطورة', desc: 'أدوات تعليمية حديثة وبيئة تدريس تفاعلية' },
    { icon: TrendingUp, title: 'تطوير مستمر', desc: 'تدريب وتأهيل مستمر لتطوير مهاراتك التدريسية' },
    { icon: Shield, title: 'دعم متكامل', desc: 'فريق دعم فني وإداري متاح لمساعدتك دائماً' },
  ];

  const joinSteps = [
    { num: 1, title: 'أكمل نموذج التسجيل', desc: 'املأ بياناتك وخبراتك في النموذج أدناه', icon: FileText },
    { num: 2, title: 'مقابلة قصيرة', desc: 'سنتواصل معك لمقابلة تعريفية سريعة', icon: Users },
    { num: 3, title: 'ابدأ التدريس', desc: 'بعد القبول، ستحصل على تدريب وتبدأ فوراً', icon: Send },
  ];

  const remoteFeatures = [
    'فصول افتراضية تفاعلية بجودة عالية',
    'أدوات تعليمية مدمجة (ألعاب تعليمية، اختبارات، أسئلة تفاعلية) جميعها قابلة للتخصيص حسب احتياجات الطلاب',
    'نظام إدارة الطلاب والجدول الزمني',
    'تقارير أداء مفصلة ومتابعة مستمرة',
  ];

  const specializationOptions = [
    { id: 'general_english', label: 'إنجليزي عام' },
    { id: 'business_english', label: 'إنجليزي أعمال' },
    { id: 'ielts', label: 'IELTS' },
    { id: 'toefl', label: 'TOEFL' },
    { id: 'conversation', label: 'محادثة' },
    { id: 'kids', label: 'تعليم الأطفال' },
    { id: 'academic', label: 'إنجليزي أكاديمي' },
    { id: 'grammar', label: 'قواعد اللغة' },
    { id: 'pronunciation', label: 'النطق واللهجة' },
    { id: 'writing', label: 'الكتابة' },
    { id: 'arabic_for_non_native', label: 'عربي لغير الناطقين' },
    { id: 'translation', label: 'الترجمة' },
  ];

  const certificationOptions = [
    'CELTA', 'DELTA', 'TESOL', 'TEFL', 'IELTS Trainer', 'Cambridge TKT', 'شهادة تعليم اللغة العربية', 'أخرى'
  ];

  const targetAudienceOptions = [
    'أطفال (4-12 سنة)', 'مراهقين (13-17 سنة)', 'بالغين (18-30 سنة)', 'محترفين (30+ سنة)', 'طلاب جامعات', 'موظفين شركات'
  ];

  const teachingLevelOptions = ['مبتدئ', 'أساسي', 'متوسط', 'فوق المتوسط', 'متقدم', 'احترافي'];

  const scheduleOptions = ['صباحاً (8-12)', 'ظهراً (12-4)', 'مساءً (4-8)', 'ليلاً (8-12)', 'عطلة نهاية الأسبوع', 'أيام الأسبوع فقط'];

  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const toggleArrayField = (field: keyof FormData, value: string) => {
    const arr = formData[field] as string[];
    if (arr.includes(value)) {
      updateField(field, arr.filter(v => v !== value));
    } else {
      updateField(field, [...arr, value]);
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.fullName || formData.fullName.trim().length < 3) newErrors.fullName = 'الاسم يجب أن يكون 3 أحرف على الأقل';
      if (!formData.email || !isValidEmail(formData.email)) newErrors.email = 'البريد الإلكتروني غير صالح';
      if (!formData.phone || formData.phone.trim().length < 6) newErrors.phone = 'رقم الهاتف مطلوب';
      if (!formData.country || formData.country.trim().length === 0) newErrors.country = 'الدولة مطلوبة';
    }

    if (step === 2) {
      if (!formData.yearsExperience) newErrors.yearsExperience = 'يرجى اختيار سنوات الخبرة';
      if (!formData.teachingMethod) newErrors.teachingMethod = 'يرجى اختيار طريقة التدريس';
    }

    if (step === 3) {
      if (formData.specializations.length === 0) newErrors.specializations = 'يرجى اختيار تخصص واحد على الأقل';
    }

    if (step === 4) {
      if (!formData.hasStudents) newErrors.hasStudents = 'يرجى الإجابة على هذا السؤال';
      if (!formData.availableHours) newErrors.availableHours = 'يرجى تحديد عدد الساعات المتاحة';
      if (!formData.preferredContact) newErrors.preferredContact = 'يرجى اختيار طريقة التواصل المفضلة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const scrollToFormTop = () => {
    document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
        setTimeout(scrollToFormTop, 100);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setTimeout(scrollToFormTop, 100);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/trainer-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, utmSource: getUtmSource() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'حدث خطأ أثناء إرسال الطلب');
      }

      setIsSubmitted(true);
    } catch (error: any) {
      setSubmitError(error.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToForm = () => {
    document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isSubmitted) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <div className="max-w-2xl mx-auto px-4 py-20 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="sketch-card p-8 sm:p-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-20 h-20 mx-auto mb-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center"
              >
                <CheckCircle className="w-10 h-10 text-green-500" />
              </motion.div>

              <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                تم استلام طلبك بنجاح!
              </h2>
              <p className="text-sketch-pencil dark:text-gray-300 text-base sm:text-lg mb-6 leading-relaxed">
                شكراً لك <span className="font-bold text-primary-500">{formData.fullName}</span> على اهتمامك بالانضمام لفريق مدربي عربي مع إنجليزي. سيقوم فريقنا بمراجعة طلبك والتواصل معك خلال 48 ساعة.
              </p>

              <div className="sketch-card p-4 sm:p-6 mb-6 text-right">
                <h3 className="font-bold text-sketch-ink dark:text-white mb-3">الخطوات التالية:</h3>
                <ul className="space-y-2 text-sketch-pencil dark:text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                    <span>تم استلام طلبك وسيتم مراجعته</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary-500 mt-1 flex-shrink-0" />
                    <span>سنتواصل معك خلال 48 ساعة عبر {{ whatsapp: 'واتساب', email: 'البريد الإلكتروني', phone: 'الاتصال الهاتفي', any: 'أي طريقة متاحة' }[formData.preferredContact] || formData.preferredContact || 'البريد الإلكتروني'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary-500 mt-1 flex-shrink-0" />
                    <span>سيتم جدولة مقابلة تعريفية قصيرة</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary-500 mt-1 flex-shrink-0" />
                    <span>بعد القبول، ستحصل على تدريب وتبدأ فوراً</span>
                  </li>
                </ul>
              </div>

              <Link to="/">
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="sketch-button py-3 px-8 inline-flex items-center gap-2"
                >
                  <span>العودة للموقع الرئيسي</span>
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  const renderStep1 = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الاسم الكامل <span className="text-red-500">*</span></label>
        <input
          type="text"
          value={formData.fullName}
          onChange={e => updateField('fullName', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${errors.fullName ? 'border-red-500' : ''}`}
          placeholder="أدخل اسمك الكامل"
        />
        {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">البريد الإلكتروني <span className="text-red-500">*</span></label>
        <input
          type="email"
          dir="ltr"
          value={formData.email}
          onChange={e => updateField('email', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-left ${errors.email ? 'border-red-500' : ''}`}
          placeholder="example@email.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">رقم الهاتف <span className="text-red-500">*</span></label>
          <input
            type="tel"
            dir="ltr"
            value={formData.phone}
            onChange={e => updateField('phone', e.target.value)}
            className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-left ${errors.phone ? 'border-red-500' : ''}`}
            placeholder="+962 7XX XXX XXX"
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">واتساب (اختياري)</label>
          <input
            type="tel"
            dir="ltr"
            value={formData.whatsapp}
            onChange={e => updateField('whatsapp', e.target.value)}
            className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-left"
            placeholder="+962 7XX XXX XXX"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الجنس</label>
        <select
          value={formData.gender}
          onChange={e => updateField('gender', e.target.value)}
          className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
        >
          <option value="">اختر...</option>
          <option value="male">ذكر</option>
          <option value="female">أنثى</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الدولة <span className="text-red-500">*</span></label>
        <input
          type="text"
          value={formData.country}
          onChange={e => updateField('country', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${errors.country ? 'border-red-500' : ''}`}
          placeholder="مثال: الأردن"
        />
        {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">المدينة (اختياري)</label>
          <input
            type="text"
            value={formData.city}
            onChange={e => updateField('city', e.target.value)}
            className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            placeholder="مثال: عمان"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الجنسية (اختياري)</label>
          <input
            type="text"
            value={formData.nationality}
            onChange={e => updateField('nationality', e.target.value)}
            className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            placeholder="مثال: أردني"
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">سنوات الخبرة في التدريس <span className="text-red-500">*</span></label>
        <select
          value={formData.yearsExperience}
          onChange={e => updateField('yearsExperience', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${errors.yearsExperience ? 'border-red-500' : ''}`}
        >
          <option value="">اختر...</option>
          <option value="none">لا يوجد خبرة (مبتدئ)</option>
          <option value="1-2">1-2 سنوات</option>
          <option value="3-5">3-5 سنوات</option>
          <option value="5-10">5-10 سنوات</option>
          <option value="10+">أكثر من 10 سنوات</option>
        </select>
        {errors.yearsExperience && <p className="text-red-500 text-xs mt-1">{errors.yearsExperience}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الوظيفة الحالية (اختياري)</label>
        <input
          type="text"
          value={formData.currentJob}
          onChange={e => updateField('currentJob', e.target.value)}
          className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
          placeholder="مثال: مدرس لغة إنجليزية"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">طريقة التدريس المفضلة <span className="text-red-500">*</span></label>
        {errors.teachingMethod && <p className="text-red-500 text-xs mb-2">{errors.teachingMethod}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'online', label: 'تدريس أونلاين', icon: Monitor },
            { id: 'offline', label: 'تدريس حضوري', icon: Users },
            { id: 'both', label: 'كلاهما', icon: Globe },
          ].map(method => (
            <motion.button
              key={method.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateField('teachingMethod', method.id)}
              className={`sketch-card p-4 text-center cursor-pointer transition-all ${formData.teachingMethod === method.id ? 'ring-2 ring-primary-500 border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}
            >
              <method.icon className={`w-6 h-6 mx-auto mb-2 ${formData.teachingMethod === method.id ? 'text-primary-500' : 'text-sketch-pencil'}`} />
              <span className={`text-sm font-bold ${formData.teachingMethod === method.id ? 'text-primary-500' : 'text-sketch-ink dark:text-white'}`}>{method.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الشهادات والتأهيلات (اختياري)</label>
        <div className="flex flex-wrap gap-2">
          {certificationOptions.map(cert => (
            <button
              key={cert}
              type="button"
              onClick={() => toggleArrayField('certifications', cert)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium sketch-border transition-all ${formData.certifications.includes(cert) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
            >
              {cert}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">نبذة عنك (اختياري)</label>
        <textarea
          value={formData.bio}
          onChange={e => updateField('bio', e.target.value)}
          rows={3}
          className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
          placeholder="أخبرنا عن خبرتك في التدريس وما يميزك..."
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">التخصصات والمجالات <span className="text-red-500">*</span> (اختر واحداً على الأقل)</label>
        {errors.specializations && <p className="text-red-500 text-xs mb-2">{errors.specializations}</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {specializationOptions.map(spec => (
            <motion.button
              key={spec.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleArrayField('specializations', spec.id)}
              className={`sketch-card p-3 text-center cursor-pointer transition-all ${formData.specializations.includes(spec.id) ? 'ring-2 ring-primary-500 border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}
            >
              <span className={`text-sm font-bold ${formData.specializations.includes(spec.id) ? 'text-primary-500' : 'text-sketch-ink dark:text-white'}`}>{spec.label}</span>
              {formData.specializations.includes(spec.id) && (
                <Check className="w-4 h-4 text-primary-500 mx-auto mt-1" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الفئة العمرية المستهدفة (اختياري)</label>
        <div className="flex flex-wrap gap-2">
          {targetAudienceOptions.map(audience => (
            <button
              key={audience}
              type="button"
              onClick={() => toggleArrayField('targetAudience', audience)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium sketch-border transition-all ${formData.targetAudience.includes(audience) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
            >
              {audience}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">مستويات التدريس (اختياري)</label>
        <div className="flex flex-wrap gap-2">
          {teachingLevelOptions.map(level => (
            <button
              key={level}
              type="button"
              onClick={() => toggleArrayField('teachingLevels', level)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium sketch-border transition-all ${formData.teachingLevels.includes(level) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">هل لديك طلاب حالياً؟ <span className="text-red-500">*</span></label>
        {errors.hasStudents && <p className="text-red-500 text-xs mb-2">{errors.hasStudents}</p>}
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'yes', label: 'نعم، لدي طلاب' },
            { id: 'no', label: 'لا، ليس لدي طلاب حالياً' },
          ].map(opt => (
            <motion.button
              key={opt.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateField('hasStudents', opt.id)}
              className={`sketch-card p-4 text-center cursor-pointer transition-all ${formData.hasStudents === opt.id ? 'ring-2 ring-primary-500 border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}
            >
              <span className={`text-sm font-bold ${formData.hasStudents === opt.id ? 'text-primary-500' : 'text-sketch-ink dark:text-white'}`}>{opt.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {formData.hasStudents === 'yes' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 overflow-hidden"
          >
            <div>
              <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">كم عدد طلابك الحاليين؟</label>
              <select
                value={formData.currentStudentsCount}
                onChange={e => updateField('currentStudentsCount', e.target.value)}
                className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="">اختر...</option>
                <option value="1-5">1-5</option>
                <option value="6-15">6-15</option>
                <option value="16-30">16-30</option>
                <option value="30+">30+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">هل يمكنك إحضار طلابك للمنصة؟</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'yes', label: 'نعم، بالتأكيد' },
                  { id: 'some', label: 'ربما بعضهم' },
                  { id: 'no', label: 'لا أعتقد' },
                ].map(opt => (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateField('canBringStudents', opt.id)}
                    className={`sketch-card p-3 text-center cursor-pointer transition-all text-xs sm:text-sm ${formData.canBringStudents === opt.id ? 'ring-2 ring-primary-500 border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}
                  >
                    <span className={`font-bold ${formData.canBringStudents === opt.id ? 'text-primary-500' : 'text-sketch-ink dark:text-white'}`}>{opt.label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">عدد الساعات المتاحة أسبوعياً <span className="text-red-500">*</span></label>
        <select
          value={formData.availableHours}
          onChange={e => updateField('availableHours', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${errors.availableHours ? 'border-red-500' : ''}`}
        >
          <option value="">اختر...</option>
          <option value="1-5">1-5 ساعات</option>
          <option value="6-10">6-10 ساعات</option>
          <option value="11-20">11-20 ساعة</option>
          <option value="20+">أكثر من 20 ساعة</option>
        </select>
        {errors.availableHours && <p className="text-red-500 text-xs mt-1">{errors.availableHours}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الأوقات المفضلة (اختياري)</label>
        <div className="flex flex-wrap gap-2">
          {scheduleOptions.map(schedule => (
            <button
              key={schedule}
              type="button"
              onClick={() => toggleArrayField('preferredSchedule', schedule)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium sketch-border transition-all ${formData.preferredSchedule.includes(schedule) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
            >
              {schedule}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">طريقة التواصل المفضلة <span className="text-red-500">*</span></label>
        <select
          value={formData.preferredContact}
          onChange={e => updateField('preferredContact', e.target.value)}
          className={`w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none ${errors.preferredContact ? 'border-red-500' : ''}`}
        >
          <option value="">اختر...</option>
          <option value="whatsapp">واتساب</option>
          <option value="email">بريد إلكتروني</option>
          <option value="phone">اتصال هاتفي</option>
          <option value="any">أي طريقة</option>
        </select>
        {errors.preferredContact && <p className="text-red-500 text-xs mt-1">{errors.preferredContact}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">كيف سمعت عنا؟ (اختياري)</label>
        <select
          value={formData.heardAboutUs}
          onChange={e => updateField('heardAboutUs', e.target.value)}
          className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
        >
          <option value="">اختر...</option>
          <option value="وسائل التواصل الاجتماعي">وسائل التواصل الاجتماعي</option>
          <option value="صديق أو زميل">صديق أو زميل</option>
          <option value="محرك بحث">محرك بحث</option>
          <option value="إعلان">إعلان</option>
          <option value="أخرى">أخرى</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">LinkedIn (اختياري)</label>
          <input
            type="url"
            dir="ltr"
            value={formData.linkedIn}
            onChange={e => updateField('linkedIn', e.target.value)}
            className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-left"
            placeholder="https://linkedin.com/in/..."
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الموقع / Portfolio (اختياري)</label>
          <input
            type="url"
            dir="ltr"
            value={formData.portfolio}
            onChange={e => updateField('portfolio', e.target.value)}
            className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-left"
            placeholder="https://..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">لماذا تريد الانضمام لفريقنا؟ (اختياري)</label>
        <textarea
          value={formData.motivation}
          onChange={e => updateField('motivation', e.target.value)}
          rows={3}
          className="w-full p-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
          placeholder="أخبرنا عن دوافعك للانضمام..."
        />
      </div>
    </div>
  );

  const experienceLabels: Record<string, string> = {
    'none': 'لا يوجد خبرة (مبتدئ)',
    '1-2': '1-2 سنوات',
    '3-5': '3-5 سنوات',
    '5-10': '5-10 سنوات',
    '10+': 'أكثر من 10 سنوات',
  };

  const methodLabels: Record<string, string> = {
    'online': 'تدريس أونلاين',
    'offline': 'تدريس حضوري',
    'both': 'كلاهما',
  };

  const hasStudentsLabels: Record<string, string> = {
    'yes': 'نعم، لدي طلاب',
    'no': 'لا، ليس لدي طلاب حالياً',
  };

  const bringStudentsLabels: Record<string, string> = {
    'yes': 'نعم، بالتأكيد',
    'some': 'ربما بعضهم',
    'no': 'لا أعتقد',
  };

  const renderStep5 = () => (
    <div className="space-y-5">
      <div className="sketch-card p-4">
        <h4 className="font-bold text-primary-500 mb-3 flex items-center gap-2"><User className="w-4 h-4" /> البيانات الشخصية</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-sketch-pencil">الاسم:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.fullName}</span></div>
          <div><span className="text-sketch-pencil">البريد:</span> <span className="font-bold text-sketch-ink dark:text-white" dir="ltr">{formData.email}</span></div>
          <div><span className="text-sketch-pencil">الهاتف:</span> <span className="font-bold text-sketch-ink dark:text-white" dir="ltr">{formData.phone}</span></div>
          {formData.whatsapp && <div><span className="text-sketch-pencil">واتساب:</span> <span className="font-bold text-sketch-ink dark:text-white" dir="ltr">{formData.whatsapp}</span></div>}
          {formData.gender && <div><span className="text-sketch-pencil">الجنس:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.gender === 'male' ? 'ذكر' : 'أنثى'}</span></div>}
          <div><span className="text-sketch-pencil">الدولة:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.country}</span></div>
          {formData.city && <div><span className="text-sketch-pencil">المدينة:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.city}</span></div>}
          {formData.nationality && <div><span className="text-sketch-pencil">الجنسية:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.nationality}</span></div>}
        </div>
      </div>

      <div className="sketch-card p-4">
        <h4 className="font-bold text-primary-500 mb-3 flex items-center gap-2"><GraduationCap className="w-4 h-4" /> الخبرة التدريسية</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-sketch-pencil">سنوات الخبرة:</span> <span className="font-bold text-sketch-ink dark:text-white">{experienceLabels[formData.yearsExperience] || formData.yearsExperience}</span></div>
          {formData.currentJob && <div><span className="text-sketch-pencil">الوظيفة الحالية:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.currentJob}</span></div>}
          <div><span className="text-sketch-pencil">طريقة التدريس:</span> <span className="font-bold text-sketch-ink dark:text-white">{methodLabels[formData.teachingMethod] || formData.teachingMethod}</span></div>
          {formData.certifications.length > 0 && (
            <div className="col-span-2"><span className="text-sketch-pencil">الشهادات:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.certifications.join('، ')}</span></div>
          )}
        </div>
      </div>

      <div className="sketch-card p-4">
        <h4 className="font-bold text-primary-500 mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> التخصصات</h4>
        <div className="text-sm">
          <div className="mb-2">
            <span className="text-sketch-pencil">التخصصات:</span>{' '}
            <span className="font-bold text-sketch-ink dark:text-white">
              {formData.specializations.map(s => specializationOptions.find(o => o.id === s)?.label || s).join('، ')}
            </span>
          </div>
          {formData.targetAudience.length > 0 && (
            <div className="mb-2"><span className="text-sketch-pencil">الفئة المستهدفة:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.targetAudience.join('، ')}</span></div>
          )}
          {formData.teachingLevels.length > 0 && (
            <div><span className="text-sketch-pencil">مستويات التدريس:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.teachingLevels.join('، ')}</span></div>
          )}
        </div>
      </div>

      <div className="sketch-card p-4">
        <h4 className="font-bold text-primary-500 mb-3 flex items-center gap-2"><Users className="w-4 h-4" /> الطلاب والتوفر</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="text-sketch-pencil">طلاب حالياً:</span> <span className="font-bold text-sketch-ink dark:text-white">{hasStudentsLabels[formData.hasStudents] || formData.hasStudents}</span></div>
          {formData.hasStudents === 'yes' && formData.currentStudentsCount && (
            <div><span className="text-sketch-pencil">عدد الطلاب:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.currentStudentsCount}</span></div>
          )}
          {formData.hasStudents === 'yes' && formData.canBringStudents && (
            <div><span className="text-sketch-pencil">إحضار طلاب:</span> <span className="font-bold text-sketch-ink dark:text-white">{bringStudentsLabels[formData.canBringStudents] || formData.canBringStudents}</span></div>
          )}
          <div><span className="text-sketch-pencil">الساعات المتاحة:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.availableHours} ساعات/أسبوع</span></div>
          <div><span className="text-sketch-pencil">طريقة التواصل:</span> <span className="font-bold text-sketch-ink dark:text-white">{{ whatsapp: 'واتساب', email: 'بريد إلكتروني', phone: 'اتصال هاتفي', any: 'أي طريقة' }[formData.preferredContact] || formData.preferredContact}</span></div>
          {formData.preferredSchedule.length > 0 && (
            <div className="col-span-2"><span className="text-sketch-pencil">الأوقات المفضلة:</span> <span className="font-bold text-sketch-ink dark:text-white">{formData.preferredSchedule.join('، ')}</span></div>
          )}
        </div>
      </div>

      <div className="sketch-card p-4 bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
        <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-300 leading-relaxed">
          بالضغط على "إرسال الطلب"، أنت توافق على مشاركة هذه البيانات مع فريق عربي مع إنجليزي للتواصل معك بخصوص فرص التدريس.
        </p>
      </div>

      {submitError && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
          {submitError}
        </div>
      )}
    </div>
  );

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/90 dark:bg-dark-800/90 backdrop-blur-md sketch-border border-t-0 border-x-0">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Logo size="sm" />
              <span className="font-bold text-sketch-ink dark:text-white font-cairo text-sm sm:text-base">عربي مع إنجليزي</span>
            </Link>
            <Link to="/" className="text-sm text-primary-500 hover:text-primary-600 font-medium flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" />
              العودة للموقع
            </Link>
          </div>
        </header>

        <main>
          {/* Hero Section */}
          <section className="pt-12 sm:pt-20 pb-12 sm:pb-16 px-4 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-20 right-[10%] w-72 h-72 bg-primary-400/5 rounded-full blur-3xl" />
              <div className="absolute bottom-10 left-[15%] w-96 h-96 bg-primary-300/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-7xl mx-auto relative">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-right"
                >
                  <motion.div
                    initial={{ opacity: 0, y: -20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border text-xs sm:text-sm px-4 py-2 mb-6"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span className="font-semibold">انضم لفريق المدربين المحترفين</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-sketch-ink dark:text-white leading-[1.15] mb-5 font-cairo"
                  >
                    شارك خبرتك وأثّر في حياة{' '}
                    <span className="bg-gradient-to-l from-primary-500 to-primary-700 bg-clip-text text-transparent">آلاف المتعلمين</span>
                  </motion.h1>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mb-5 rounded-full mr-0"
                  />

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 mb-8 leading-relaxed max-w-xl"
                  >
                    نبحث عن مدربين متميزين للانضمام لمنصة عربي مع إنجليزي. سواء كان لديك طلاب حاليون أو تبحث عن فرصة جديدة، نحن هنا لدعمك.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <motion.button
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={scrollToForm}
                      className="sketch-button text-sm sm:text-lg py-3.5 px-8 inline-flex items-center gap-2"
                    >
                      <GraduationCap className="w-5 h-5" />
                      <span>سجّل الآن كمدرب</span>
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="relative"
                >
                  <div className="relative rounded-2xl overflow-hidden sketch-border">
                    <img
                      src="/images/trainer-hero.jpg"
                      alt="مدرب"
                      className="w-full h-64 sm:h-80 lg:h-96 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                      className="absolute bottom-4 right-4 bg-white/95 dark:bg-dark-800/95 backdrop-blur-sm rounded-xl px-4 py-2 sketch-border"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400">رضا المدربين</p>
                          <p className="font-bold text-sketch-ink dark:text-white text-sm">97%</p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Benefits Section */}
          <section className="py-12 sm:py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10"
              >
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                  لماذا تنضم لفريقنا؟
                </h2>
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                  نوفر لك بيئة تدريسية متكاملة تساعدك على التركيز على ما تحبه: التعليم
                </p>
              </motion.div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {benefits.map((benefit, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="sketch-card p-4 sm:p-6 text-center"
                  >
                    <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <benefit.icon className="w-6 h-6 text-primary-500" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white mb-1">{benefit.title}</h3>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400">{benefit.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Steps Section */}
          <section className="py-12 sm:py-16 px-4 bg-primary-50/50 dark:bg-primary-900/10">
            <div className="max-w-5xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10"
              >
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                  كيف تنضم إلينا؟
                </h2>
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300">
                  عملية بسيطة وسريعة للانضمام لفريق المدربين
                </p>
              </motion.div>

              <div className="grid sm:grid-cols-3 gap-6">
                {joinSteps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="sketch-card p-6 text-center relative"
                  >
                    <div className="absolute -top-4 right-1/2 translate-x-1/2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {step.num}
                    </div>
                    <div className="w-14 h-14 mx-auto mb-4 mt-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <step.icon className="w-7 h-7 text-primary-500" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Remote Teaching Section */}
          <section className="py-12 sm:py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                    درّس من أي مكان في العالم
                  </h2>
                  <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 mb-6 leading-relaxed">
                    منصتنا تتيح لك التدريس عن بعد بأدوات تفاعلية متطورة. سواء كنت في السعودية أو أي مكان آخر، يمكنك الوصول لطلابك وتقديم تجربة تعليمية استثنائية.
                  </p>
                  <div className="space-y-3">
                    {remoteFeatures.map((feature, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        </div>
                        <p className="text-sm sm:text-base text-sketch-ink dark:text-gray-200">{feature}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="rounded-2xl overflow-hidden sketch-border">
                    <img
                      src="/images/trainer-online.jpg"
                      alt="التدريس عن بعد"
                      className="w-full h-64 sm:h-80 object-cover"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Community Banner */}
          <section className="py-16 sm:py-20 px-4 relative overflow-hidden">
            <div className="absolute inset-0">
              <img src="/images/trainer-team.jpg" alt="فريق المدربين" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-primary-900/80" />
            </div>
            <div className="max-w-3xl mx-auto relative text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 font-cairo">
                  كن جزءاً من فريق متميز
                </h2>
                <p className="text-base sm:text-lg text-white/80 leading-relaxed">
                  انضم لمجتمع من المدربين المحترفين الذين يشاركونك الشغف بالتعليم وتطوير المهارات اللغوية
                </p>
              </motion.div>
            </div>
          </section>

          {/* Multi-Step Form */}
          <section id="registration-form" className="py-12 sm:py-16 px-4">
            <div className="max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-8"
              >
                <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-2 font-cairo">
                  سجّل الآن كمدرب
                </h2>
                <p className="text-sketch-pencil dark:text-gray-300">
                  أكمل النموذج التالي وسنتواصل معك خلال 48 ساعة
                </p>
              </motion.div>

              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  {steps.map((step, i) => (
                    <div key={i} className="flex flex-col items-center flex-1">
                      <div
                        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all ${
                          i + 1 <= currentStep
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-200 dark:bg-dark-600 text-sketch-pencil'
                        }`}
                      >
                        {i + 1 < currentStep ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <step.icon className="w-4 h-4" />
                        )}
                      </div>
                      <span className={`text-[10px] sm:text-xs mt-1 text-center hidden sm:block ${i + 1 <= currentStep ? 'text-primary-500 font-bold' : 'text-sketch-pencil'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="relative h-1.5 bg-gray-200 dark:bg-dark-600 rounded-full">
                  <motion.div
                    className="absolute top-0 right-0 h-full bg-primary-500 rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Form Content */}
              <div className="sketch-card p-5 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-5 font-cairo flex items-center gap-2">
                      {React.createElement(steps[currentStep - 1].icon, { className: 'w-5 h-5 text-primary-500' })}
                      {steps[currentStep - 1].label}
                    </h3>

                    {currentStep === 1 && renderStep1()}
                    {currentStep === 2 && renderStep2()}
                    {currentStep === 3 && renderStep3()}
                    {currentStep === 4 && renderStep4()}
                    {currentStep === 5 && renderStep5()}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-5 border-t border-gray-200 dark:border-dark-600">
                  {currentStep > 1 ? (
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={prevStep}
                      className="sketch-button-secondary py-2.5 px-6 inline-flex items-center gap-2 text-sm"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span>السابق</span>
                    </motion.button>
                  ) : <div />}

                  {currentStep < totalSteps ? (
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={nextStep}
                      className="sketch-button py-2.5 px-6 inline-flex items-center gap-2 text-sm"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="sketch-button-success py-2.5 px-8 inline-flex items-center gap-2 text-sm disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري الإرسال...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>إرسال الطلب</span>
                        </>
                      )}
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="py-8 px-4 border-t border-gray-200 dark:border-dark-600">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Logo size="sm" />
                <span className="font-bold text-sketch-ink dark:text-white font-cairo text-sm">عربي مع إنجليزي</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-sketch-pencil dark:text-gray-400">
                <Link to="/" className="hover:text-primary-500 transition-colors">الموقع الرئيسي</Link>
                <Link to="/register" className="hover:text-primary-500 transition-colors">تسجيل الطلاب</Link>
              </div>
              <p className="text-xs text-sketch-pencil dark:text-gray-400">
                © 2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default TrainerRegistration;
