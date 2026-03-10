import React, { useState, useCallback, useEffect } from 'react';
import { getUtmSource } from '../utils/utm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, GraduationCap, BookOpen, Users, CheckCircle, Check,
  ChevronLeft, ChevronRight, DollarSign, Clock, Zap, TrendingUp,
  Shield, ArrowLeft, Sparkles, Globe, Monitor,
  FileText, Send, Loader2, Mail, Phone, MapPin, Heart
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import Logo from '../components/ui/Logo';
import PublicFooter from '../components/layout/PublicFooter';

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

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'المدربون | عربي مع إنجليزي',
      description: 'تعرف على مدربينا المتخصصين في تعليم اللغة الإنجليزية',
      canonical: `${baseUrl}/trainers`,
      keywords: ['مدربون', 'تعليم إنجليزي', 'مدربين متخصصين', 'عربي مع إنجليزي'],
    });
    return () => cleanupSEO();
  }, []);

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
                شكراً لك <span className="font-bold text-primary-500">{formData.fullName}</span> على اهتمامك بالانضمام لفريق مدربي عربي مع إنجليزي. سيقوم فريقنا بمراجعة طلبك والتواصل معك خلال 48 ساعة .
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

  const inputClass = useCallback((hasError?: boolean) =>
    `w-full px-3.5 sm:px-4 py-3 sm:py-3.5 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-xl border-2 transition-all outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm sm:text-base min-h-[44px] ${hasError ? 'border-red-400 dark:border-red-500' : 'border-gray-200 dark:border-dark-600 hover:border-gray-300 dark:hover:border-dark-500'}`, []);

  const labelClass = "block text-sm font-bold text-sketch-ink dark:text-white mb-2";
  const errorClass = "text-red-500 text-xs mt-1.5 flex items-center gap-1";
  const optionalClass = "text-sketch-pencil dark:text-gray-500 font-normal text-xs mr-1";

  const renderStep1 = () => (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-primary-500" />
            الاسم الكامل <span className="text-red-500">*</span>
          </span>
        </label>
        <input
          type="text"
          value={formData.fullName}
          onChange={e => updateField('fullName', e.target.value)}
          className={inputClass(!!errors.fullName)}
          placeholder="أدخل اسمك الكامل"
        />
        {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
      </div>

      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-primary-500" />
            البريد الإلكتروني <span className="text-red-500">*</span>
          </span>
        </label>
        <input
          type="email"
          dir="ltr"
          value={formData.email}
          onChange={e => updateField('email', e.target.value)}
          className={`${inputClass(!!errors.email)} text-left`}
          placeholder="example@email.com"
        />
        {errors.email && <p className={errorClass}>{errors.email}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-primary-500" />
              رقم الهاتف <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="tel"
            dir="ltr"
            value={formData.phone}
            onChange={e => updateField('phone', e.target.value)}
            className={`${inputClass(!!errors.phone)} text-left`}
            placeholder="+962 7XX XXX XXX"
          />
          {errors.phone && <p className={errorClass}>{errors.phone}</p>}
        </div>
        <div>
          <label className={labelClass}>واتساب <span className={optionalClass}>(اختياري)</span></label>
          <input
            type="tel"
            dir="ltr"
            value={formData.whatsapp}
            onChange={e => updateField('whatsapp', e.target.value)}
            className={`${inputClass()} text-left`}
            placeholder="+962 7XX XXX XXX"
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>الجنس <span className={optionalClass}>(اختياري)</span></label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'male', label: 'ذكر' },
            { id: 'female', label: 'أنثى' },
          ].map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateField('gender', opt.id)}
              className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all ${formData.gender === opt.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:border-gray-300'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary-500" />
            الدولة <span className="text-red-500">*</span>
          </span>
        </label>
        <input
          type="text"
          value={formData.country}
          onChange={e => updateField('country', e.target.value)}
          className={inputClass(!!errors.country)}
          placeholder="مثال: الأردن"
        />
        {errors.country && <p className={errorClass}>{errors.country}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>المدينة <span className={optionalClass}>(اختياري)</span></label>
          <input
            type="text"
            value={formData.city}
            onChange={e => updateField('city', e.target.value)}
            className={inputClass()}
            placeholder="مثال: عمان"
          />
        </div>
        <div>
          <label className={labelClass}>الجنسية <span className={optionalClass}>(اختياري)</span></label>
          <input
            type="text"
            value={formData.nationality}
            onChange={e => updateField('nationality', e.target.value)}
            className={inputClass()}
            placeholder="مثال: أردني"
          />
        </div>
      </div>
    </div>
  );

  const selectClass = useCallback((hasError?: boolean) =>
    `w-full px-3.5 sm:px-4 py-3 sm:py-3.5 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white rounded-xl border-2 transition-all outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 appearance-none cursor-pointer text-sm sm:text-base min-h-[44px] ${hasError ? 'border-red-400 dark:border-red-500' : 'border-gray-200 dark:border-dark-600 hover:border-gray-300 dark:hover:border-dark-500'}`, []);

  const renderStep2 = () => (
    <div className="space-y-5">
      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary-500" />
            سنوات الخبرة في التدريس <span className="text-red-500">*</span>
          </span>
        </label>
        <select
          value={formData.yearsExperience}
          onChange={e => updateField('yearsExperience', e.target.value)}
          className={selectClass(!!errors.yearsExperience)}
        >
          <option value="">اختر سنوات الخبرة...</option>
          <option value="none">لا يوجد خبرة (مبتدئ)</option>
          <option value="1-2">1-2 سنوات</option>
          <option value="3-5">3-5 سنوات</option>
          <option value="5-10">5-10 سنوات</option>
          <option value="10+">أكثر من 10 سنوات</option>
        </select>
        {errors.yearsExperience && <p className={errorClass}>{errors.yearsExperience}</p>}
      </div>

      <div>
        <label className={labelClass}>الوظيفة الحالية <span className={optionalClass}>(اختياري)</span></label>
        <input
          type="text"
          value={formData.currentJob}
          onChange={e => updateField('currentJob', e.target.value)}
          className={inputClass()}
          placeholder="مثال: مدرس لغة إنجليزية"
        />
      </div>

      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-primary-500" />
            طريقة التدريس المفضلة <span className="text-red-500">*</span>
          </span>
        </label>
        {errors.teachingMethod && <p className={errorClass}>{errors.teachingMethod}</p>}
        <div className="grid grid-cols-3 gap-3 mt-1">
          {[
            { id: 'online', label: 'أونلاين', icon: Monitor },
            { id: 'offline', label: 'حضوري', icon: Users },
            { id: 'both', label: 'كلاهما', icon: Globe },
          ].map(method => (
            <button
              key={method.id}
              type="button"
              onClick={() => updateField('teachingMethod', method.id)}
              className={`rounded-xl border-2 p-4 text-center transition-all ${formData.teachingMethod === method.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 hover:border-gray-300'}`}
            >
              <method.icon className={`w-6 h-6 mx-auto mb-2 ${formData.teachingMethod === method.id ? 'text-primary-500' : 'text-sketch-pencil dark:text-gray-400'}`} />
              <span className={`text-sm font-bold ${formData.teachingMethod === method.id ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{method.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>الشهادات والتأهيلات <span className={optionalClass}>(اختياري)</span></label>
        <div className="flex flex-wrap gap-2">
          {certificationOptions.map(cert => (
            <button
              key={cert}
              type="button"
              onClick={() => toggleArrayField('certifications', cert)}
              className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold border-2 transition-all min-h-[44px] ${formData.certifications.includes(cert) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700'}`}
            >
              {formData.certifications.includes(cert) && <Check className="w-3 h-3 inline-block ml-1" />}
              {cert}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>نبذة عنك <span className={optionalClass}>(اختياري)</span></label>
        <textarea
          value={formData.bio}
          onChange={e => updateField('bio', e.target.value)}
          rows={3}
          className={`${inputClass()} resize-none`}
          placeholder="أخبرنا عن خبرتك في التدريس وما يميزك..."
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-primary-500" />
            التخصصات والمجالات <span className="text-red-500">*</span>
          </span>
        </label>
        <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-3">اختر تخصصاً واحداً على الأقل</p>
        {errors.specializations && <p className={errorClass}>{errors.specializations}</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {specializationOptions.map(spec => {
            const selected = formData.specializations.includes(spec.id);
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => toggleArrayField('specializations', spec.id)}
                className={`rounded-xl border-2 p-3 sm:p-3.5 text-center transition-all min-h-[44px] ${selected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 hover:border-gray-300'}`}
              >
                <span className={`text-xs sm:text-sm font-bold ${selected ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{spec.label}</span>
                {selected && <Check className="w-4 h-4 text-primary-500 mx-auto mt-1" />}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className={labelClass}>الفئة العمرية المستهدفة <span className={optionalClass}>(اختياري)</span></label>
        <div className="flex flex-wrap gap-2">
          {targetAudienceOptions.map(audience => (
            <button
              key={audience}
              type="button"
              onClick={() => toggleArrayField('targetAudience', audience)}
              className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold border-2 transition-all min-h-[44px] ${formData.targetAudience.includes(audience) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700'}`}
            >
              {audience}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>مستويات التدريس <span className={optionalClass}>(اختياري)</span></label>
        <div className="flex flex-wrap gap-2">
          {teachingLevelOptions.map(level => (
            <button
              key={level}
              type="button"
              onClick={() => toggleArrayField('teachingLevels', level)}
              className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold border-2 transition-all min-h-[44px] ${formData.teachingLevels.includes(level) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700'}`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-primary-500" />
            هل لديك طلاب حالياً؟ <span className="text-red-500">*</span>
          </span>
        </label>
        {errors.hasStudents && <p className={errorClass}>{errors.hasStudents}</p>}
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'yes', label: 'نعم، لدي طلاب' },
            { id: 'no', label: 'لا، ليس لدي حالياً' },
          ].map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateField('hasStudents', opt.id)}
              className={`rounded-xl border-2 p-4 text-center transition-all ${formData.hasStudents === opt.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 hover:border-gray-300'}`}
            >
              <span className={`text-sm font-bold ${formData.hasStudents === opt.id ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {formData.hasStudents === 'yes' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-5 overflow-hidden rounded-xl border-2 border-primary-100 dark:border-primary-900/30 bg-primary-50/30 dark:bg-primary-900/10 p-4"
          >
            <div>
              <label className={labelClass}>كم عدد طلابك الحاليين؟</label>
              <select
                value={formData.currentStudentsCount}
                onChange={e => updateField('currentStudentsCount', e.target.value)}
                className={selectClass()}
              >
                <option value="">اختر عدد الطلاب...</option>
                <option value="1-5">1-5</option>
                <option value="6-15">6-15</option>
                <option value="16-30">16-30</option>
                <option value="30+">30+</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>هل يمكنك إحضار طلابك للمنصة؟</label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'yes', label: 'نعم' },
                  { id: 'some', label: 'ربما بعضهم' },
                  { id: 'no', label: 'لا أعتقد' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField('canBringStudents', opt.id)}
                    className={`rounded-xl border-2 p-3 text-center transition-all text-xs sm:text-sm min-h-[44px] ${formData.canBringStudents === opt.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 hover:border-gray-300'}`}
                  >
                    <span className={`font-bold ${formData.canBringStudents === opt.id ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary-500" />
              ساعات متاحة أسبوعياً <span className="text-red-500">*</span>
            </span>
          </label>
          <select
            value={formData.availableHours}
            onChange={e => updateField('availableHours', e.target.value)}
            className={selectClass(!!errors.availableHours)}
          >
            <option value="">اختر...</option>
            <option value="1-5">1-5 ساعات</option>
            <option value="6-10">6-10 ساعات</option>
            <option value="11-20">11-20 ساعة</option>
            <option value="20+">أكثر من 20 ساعة</option>
          </select>
          {errors.availableHours && <p className={errorClass}>{errors.availableHours}</p>}
        </div>

        <div>
          <label className={labelClass}>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-primary-500" />
              طريقة التواصل <span className="text-red-500">*</span>
            </span>
          </label>
          <select
            value={formData.preferredContact}
            onChange={e => updateField('preferredContact', e.target.value)}
            className={selectClass(!!errors.preferredContact)}
          >
            <option value="">اختر...</option>
            <option value="whatsapp">واتساب</option>
            <option value="email">بريد إلكتروني</option>
            <option value="phone">اتصال هاتفي</option>
            <option value="any">أي طريقة</option>
          </select>
          {errors.preferredContact && <p className={errorClass}>{errors.preferredContact}</p>}
        </div>
      </div>

      <div>
        <label className={labelClass}>الأوقات المفضلة <span className={optionalClass}>(اختياري)</span></label>
        <div className="flex flex-wrap gap-2">
          {scheduleOptions.map(schedule => (
            <button
              key={schedule}
              type="button"
              onClick={() => toggleArrayField('preferredSchedule', schedule)}
              className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-bold border-2 transition-all min-h-[44px] ${formData.preferredSchedule.includes(schedule) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-dark-700 text-sketch-ink dark:text-white border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700'}`}
            >
              {schedule}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>كيف سمعت عنا؟ <span className={optionalClass}>(اختياري)</span></label>
        <select
          value={formData.heardAboutUs}
          onChange={e => updateField('heardAboutUs', e.target.value)}
          className={selectClass()}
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
          <label className={labelClass}>LinkedIn <span className={optionalClass}>(اختياري)</span></label>
          <input
            type="url"
            dir="ltr"
            value={formData.linkedIn}
            onChange={e => updateField('linkedIn', e.target.value)}
            className={`${inputClass()} text-left`}
            placeholder="https://linkedin.com/in/..."
          />
        </div>
        <div>
          <label className={labelClass}>Portfolio <span className={optionalClass}>(اختياري)</span></label>
          <input
            type="url"
            dir="ltr"
            value={formData.portfolio}
            onChange={e => updateField('portfolio', e.target.value)}
            className={`${inputClass()} text-left`}
            placeholder="https://..."
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>
          <span className="flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-primary-500" />
            لماذا تريد الانضمام لفريقنا؟ <span className={optionalClass}>(اختياري)</span>
          </span>
        </label>
        <textarea
          value={formData.motivation}
          onChange={e => updateField('motivation', e.target.value)}
          rows={3}
          className={`${inputClass()} resize-none`}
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

  const ReviewRow = ({ label, value }: { label: string; value: string | undefined }) => {
    if (!value) return null;
    return (
      <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 py-1.5">
        <span className="text-xs text-sketch-pencil dark:text-gray-400 flex-shrink-0">{label}</span>
        <span className="font-bold text-sm text-sketch-ink dark:text-white">{value}</span>
      </div>
    );
  };

  const renderStep5 = () => (
    <div className="space-y-4">
      <div className="rounded-xl border-2 border-gray-100 dark:border-dark-600 p-4 sm:p-5">
        <h4 className="font-bold text-primary-600 dark:text-primary-400 mb-2 flex items-center gap-2 text-sm">
          <User className="w-4 h-4" /> البيانات الشخصية
        </h4>
        <div className="divide-y divide-gray-100 dark:divide-dark-600">
          <ReviewRow label="الاسم" value={formData.fullName} />
          <ReviewRow label="البريد" value={formData.email} />
          <ReviewRow label="الهاتف" value={formData.phone} />
          <ReviewRow label="واتساب" value={formData.whatsapp} />
          <ReviewRow label="الجنس" value={formData.gender ? (formData.gender === 'male' ? 'ذكر' : 'أنثى') : undefined} />
          <ReviewRow label="الدولة" value={formData.country} />
          <ReviewRow label="المدينة" value={formData.city} />
        </div>
      </div>

      <div className="rounded-xl border-2 border-gray-100 dark:border-dark-600 p-4 sm:p-5">
        <h4 className="font-bold text-primary-600 dark:text-primary-400 mb-2 flex items-center gap-2 text-sm">
          <GraduationCap className="w-4 h-4" /> الخبرة التدريسية
        </h4>
        <div className="divide-y divide-gray-100 dark:divide-dark-600">
          <ReviewRow label="سنوات الخبرة" value={experienceLabels[formData.yearsExperience]} />
          <ReviewRow label="الوظيفة الحالية" value={formData.currentJob} />
          <ReviewRow label="طريقة التدريس" value={methodLabels[formData.teachingMethod]} />
          <ReviewRow label="الشهادات" value={formData.certifications.length > 0 ? formData.certifications.join('، ') : undefined} />
        </div>
      </div>

      <div className="rounded-xl border-2 border-gray-100 dark:border-dark-600 p-4 sm:p-5">
        <h4 className="font-bold text-primary-600 dark:text-primary-400 mb-2 flex items-center gap-2 text-sm">
          <BookOpen className="w-4 h-4" /> التخصصات
        </h4>
        <div className="divide-y divide-gray-100 dark:divide-dark-600">
          <ReviewRow label="التخصصات" value={formData.specializations.map(s => specializationOptions.find(o => o.id === s)?.label || s).join('، ')} />
          <ReviewRow label="الفئة المستهدفة" value={formData.targetAudience.length > 0 ? formData.targetAudience.join('، ') : undefined} />
          <ReviewRow label="مستويات التدريس" value={formData.teachingLevels.length > 0 ? formData.teachingLevels.join('، ') : undefined} />
        </div>
      </div>

      <div className="rounded-xl border-2 border-gray-100 dark:border-dark-600 p-4 sm:p-5">
        <h4 className="font-bold text-primary-600 dark:text-primary-400 mb-2 flex items-center gap-2 text-sm">
          <Users className="w-4 h-4" /> الطلاب والتوفر
        </h4>
        <div className="divide-y divide-gray-100 dark:divide-dark-600">
          <ReviewRow label="طلاب حالياً" value={hasStudentsLabels[formData.hasStudents]} />
          {formData.hasStudents === 'yes' && <ReviewRow label="عدد الطلاب" value={formData.currentStudentsCount} />}
          {formData.hasStudents === 'yes' && <ReviewRow label="إحضار طلاب" value={bringStudentsLabels[formData.canBringStudents]} />}
          <ReviewRow label="الساعات المتاحة" value={formData.availableHours ? `${formData.availableHours} ساعات/أسبوع` : undefined} />
          <ReviewRow label="طريقة التواصل" value={{ whatsapp: 'واتساب', email: 'بريد إلكتروني', phone: 'اتصال هاتفي', any: 'أي طريقة' }[formData.preferredContact]} />
          <ReviewRow label="الأوقات المفضلة" value={formData.preferredSchedule.length > 0 ? formData.preferredSchedule.join('، ') : undefined} />
        </div>
      </div>

      <div className="rounded-xl border-2 border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/15 p-4">
        <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-300 leading-relaxed">
          بالضغط على "إرسال الطلب"، أنت توافق على مشاركة هذه البيانات مع فريق عربي مع إنجليزي للتواصل معك بخصوص فرص التدريس.
        </p>
      </div>

      {submitError && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm font-medium">
          {submitError}
        </div>
      )}
    </div>
  );

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal overflow-x-hidden" dir="rtl">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/90 dark:bg-dark-800/90 backdrop-blur-md sketch-border border-t-0 border-x-0">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <Logo size="sm" />
              <span className="font-bold text-sketch-ink dark:text-white font-cairo text-sm sm:text-base">عربي مع إنجليزي</span>
            </Link>
            <Link to="/" className="text-sm text-primary-500 hover:text-primary-600 font-medium flex items-center gap-1 min-h-[44px] py-2">
              <ArrowLeft className="w-4 h-4" />
              العودة للموقع
            </Link>
          </div>
        </header>

        <main id="main-content" className="touch-manipulation" style={{ overscrollBehavior: 'contain' }}>
          {/* Hero Section */}
          <section className="pt-10 sm:pt-16 md:pt-24 pb-8 sm:pb-12 md:pb-16 px-3 sm:px-4 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-20 right-[10%] w-72 h-72 bg-primary-400/5 rounded-full blur-3xl" />
              <div className="absolute bottom-10 left-[15%] w-96 h-96 bg-primary-300/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-7xl mx-auto relative">
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-right order-1 min-w-0"
                >
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border text-xs sm:text-sm px-3 sm:px-4 py-2 mb-4 sm:mb-6 max-w-full"
                  >
                    <Sparkles className="w-4 h-4 flex-shrink-0" />
                    <span className="font-semibold truncate">انضم لفريق المدربين المحترفين</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-[22px] sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-sketch-ink dark:text-white leading-[1.3] sm:leading-[1.2] md:leading-[1.15] mb-3 sm:mb-5 font-cairo break-words"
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
                    className="text-sm sm:text-base md:text-lg text-sketch-pencil dark:text-gray-300 mb-6 sm:mb-8 leading-relaxed max-w-xl"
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
                      className="sketch-button text-sm sm:text-lg py-3 sm:py-3.5 px-6 sm:px-8 w-full sm:w-auto justify-center inline-flex items-center gap-2"
                    >
                      <GraduationCap className="w-5 h-5" />
                      <span>سجّل الآن كمدرب</span>
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="relative order-2 min-w-0"
                >
                  <div className="relative rounded-2xl overflow-hidden sketch-border">
                    <picture>
                      <source srcSet="/images/trainer-hero.webp" type="image/webp" />
                      <img
                        src="/images/trainer-hero.jpg"
                        alt="مدرب"
                        width="1280"
                        height="855"
                        className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover"
                      />
                    </picture>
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
          <section className="py-8 sm:py-12 md:py-16 px-3 sm:px-4">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-6 sm:mb-10"
              >
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3 font-cairo">
                  لماذا تنضم لفريقنا؟
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                  نوفر لك بيئة تدريسية متكاملة تساعدك على التركيز على ما تحبه: التعليم
                </p>
              </motion.div>

              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {benefits.map((benefit, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="sketch-card p-4 sm:p-5 md:p-6 text-center [@media(pointer:coarse)]:hover:transform-none"
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <benefit.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white mb-1">{benefit.title}</h3>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed">{benefit.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Steps Section */}
          <section className="py-8 sm:py-12 md:py-16 px-3 sm:px-4 bg-primary-50/50 dark:bg-primary-900/10">
            <div className="max-w-5xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-6 sm:mb-10"
              >
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3 font-cairo">
                  كيف تنضم إلينا؟
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-sketch-pencil dark:text-gray-300">
                  عملية بسيطة وسريعة للانضمام لفريق المدربين
                </p>
              </motion.div>

              <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
                {joinSteps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="sketch-card p-5 sm:p-6 text-center relative"
                  >
                    <div className="absolute -top-3 sm:-top-4 right-1/2 translate-x-1/2 w-7 h-7 sm:w-8 sm:h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm">
                      {step.num}
                    </div>
                    <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 mt-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <step.icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary-500" />
                    </div>
                    <h3 className="text-sm sm:text-base md:text-lg font-bold text-sketch-ink dark:text-white mb-1.5 sm:mb-2">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">{step.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Remote Teaching Section */}
          <section className="py-8 sm:py-12 md:py-16 px-3 sm:px-4">
            <div className="max-w-7xl mx-auto">
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="order-1 min-w-0"
                >
                  <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo">
                    درّس من أي مكان في العالم
                  </h2>
                  <p className="text-sm sm:text-base md:text-lg text-sketch-pencil dark:text-gray-300 mb-4 sm:mb-6 leading-relaxed">
                    منصتنا تتيح لك التدريس عن بعد بأدوات تفاعلية متطورة. سواء كنت في السعودية أو أي مكان آخر، يمكنك الوصول لطلابك وتقديم تجربة تعليمية استثنائية.
                  </p>
                  <div className="space-y-3">
                    {remoteFeatures.map((feature, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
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
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="relative order-2 min-w-0"
                >
                  <div className="rounded-2xl overflow-hidden sketch-border">
                    <picture>
                      <source srcSet="/images/trainer-online.webp" type="image/webp" />
                      <img
                        src="/images/trainer-online.jpg"
                        alt="التدريس عن بعد"
                        width="1280"
                        height="853"
                        className="w-full h-48 sm:h-64 md:h-80 object-cover"
                      />
                    </picture>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Community Banner */}
          <section className="py-10 sm:py-14 md:py-20 px-3 sm:px-4 relative overflow-hidden">
            <div className="absolute inset-0">
              <picture>
                <source srcSet="/images/trainer-team.webp" type="image/webp" />
                <img src="/images/trainer-team.jpg" alt="فريق المدربين" loading="lazy" width="1280" height="800" className="w-full h-full object-cover" />
              </picture>
              <div className="absolute inset-0 bg-primary-900/80" />
            </div>
            <div className="max-w-3xl mx-auto relative text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4 font-cairo">
                  كن جزءاً من فريق متميز
                </h2>
                <p className="text-sm sm:text-base md:text-lg text-white/80 leading-relaxed px-2">
                  انضم لمجتمع من المدربين المحترفين الذين يشاركونك الشغف بالتعليم وتطوير المهارات اللغوية
                </p>
              </motion.div>
            </div>
          </section>

          {/* Multi-Step Form */}
          <section id="registration-form" className="py-8 sm:py-12 md:py-16 px-3 sm:px-4">
            <div className="max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-6 sm:mb-8"
              >
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-sketch-ink dark:text-white mb-2 font-cairo">
                  سجّل الآن كمدرب
                </h2>
                <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-300">
                  أكمل النموذج التالي وسنتواصل معك خلال 48 ساعة
                </p>
              </motion.div>

              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between mb-1 sm:mb-2 px-1">
                  <span className="text-xs font-bold text-primary-500">الخطوة {currentStep} من {totalSteps}</span>
                  <span className="text-xs font-bold text-primary-500">{Math.round(((currentStep - 1) / (totalSteps - 1)) * 100)}%</span>
                </div>
                <div className="relative h-1.5 sm:h-2 bg-gray-200 dark:bg-dark-600 rounded-full mb-3 sm:mb-4">
                  <motion.div
                    className="absolute top-0 right-0 h-full bg-gradient-to-l from-primary-400 to-primary-600 rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  {steps.map((step, i) => (
                    <div key={i} className="flex flex-col items-center flex-1">
                      <div
                        className={`w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all border-2 ${
                          i + 1 < currentStep
                            ? 'bg-primary-500 text-white border-primary-500'
                            : i + 1 === currentStep
                            ? 'bg-primary-500 text-white border-primary-500 ring-2 sm:ring-4 ring-primary-500/20'
                            : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 border-gray-200 dark:border-dark-600'
                        }`}
                      >
                        {i + 1 < currentStep ? (
                          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        ) : (
                          <step.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        )}
                      </div>
                      <span className={`text-[10px] sm:text-xs mt-1 sm:mt-1.5 text-center leading-tight ${i + 1 <= currentStep ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-sketch-pencil dark:text-gray-500'} hidden sm:block`}>
                        {step.label}
                      </span>
                      <span className={`text-[10px] mt-0.5 sm:hidden text-center max-w-[56px] leading-tight ${i + 1 === currentStep ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-sketch-pencil/60 dark:text-gray-600'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Content */}
              <div className="sketch-card p-4 sm:p-6 md:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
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

                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mt-6 sm:mt-8 pt-5 sm:pt-6 border-t-2 border-gray-100 dark:border-dark-600">
                  {currentStep > 1 ? (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={prevStep}
                      className="py-3 px-5 sm:px-7 rounded-xl border-2 border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white hover:border-gray-300 dark:hover:border-dark-500 inline-flex items-center justify-center gap-2 text-sm font-bold transition-all min-h-[44px]"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span>السابق</span>
                    </motion.button>
                  ) : <div className="hidden sm:block" />}

                  {currentStep < totalSteps ? (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={nextStep}
                      className="sketch-button py-3 px-7 sm:px-10 inline-flex items-center justify-center gap-2 text-sm sm:text-base min-h-[44px]"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="sketch-button py-3 px-8 sm:px-10 inline-flex items-center justify-center gap-2 text-sm sm:text-base bg-green-500 hover:bg-green-600 border-green-600 disabled:opacity-50 min-h-[44px]"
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

        <PublicFooter />
      </div>
    </div>
  );
};

export default TrainerRegistration;
