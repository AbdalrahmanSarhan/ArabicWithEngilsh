import React, { useState, useMemo, useEffect } from 'react';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import { getUtmSource } from '../utils/utm';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, CheckCircle, Check,
  Sparkles, Clock, Star, Briefcase, Plane,
  Users, Percent, CreditCard, Trash2, Plus,
  Smartphone, Building, Wallet, Lock, Target,
  Rocket, HelpCircle, X, Globe, ShieldCheck,
  Sprout, Sun, Moon, Sunset, Sunrise, Flame, PartyPopper,
  Compass
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useToast } from '../components/ui/ToastContainer';

interface CourseFromDB {
  id: string;
  courseType: string;
  nameAr: string;
  descriptionAr: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  isActive: boolean;
  tags: string[];
  allowedPlans?: string[];
  valueBreakdown?: string[];
}

interface Friend {
  name: string;
  phone: string;
}

const STORAGE_KEY = 'register_form_draft';

const loadSavedFormData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        receiptImage: null as File | null,
      };
    }
  } catch {}
  return null;
};

const loadSavedStep = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY + '_step');
    if (saved) return parseInt(saved, 10) || 1;
  } catch {}
  return 1;
};

const Register: React.FC = () => {
  useNavigate();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const defaultFormData = {
    name: '',
    email: '',
    countryCode: '+962',
    phone: '',
    level: '',
    dream: '',
    studyTime: '',
    courseType: '',
    trainerPreference: '',
    wantsAssessment: false,
    selectedPlan: '',
    packageDuration: '',
    friends: [] as Friend[],
    couponCode: '',
    couponApplied: false,
    couponDiscount: 0,
    paymentMethod: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
    receiptImage: null as File | null,
  };

  const [currentStep, setCurrentStep] = useState(() => loadSavedStep());
  const [formData, setFormData] = useState(() => loadSavedFormData() || defaultFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [dbCourses, setDbCourses] = useState<CourseFromDB[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  const countryCodes = [
    { code: '+962', country: 'الأردن', flag: '🇯🇴' },
    { code: '+966', country: 'السعودية', flag: '🇸🇦' },
    { code: '+971', country: 'الإمارات', flag: '🇦🇪' },
    { code: '+965', country: 'الكويت', flag: '🇰🇼' },
    { code: '+973', country: 'البحرين', flag: '🇧🇭' },
    { code: '+974', country: 'قطر', flag: '🇶🇦' },
    { code: '+968', country: 'عمان', flag: '🇴🇲' },
    { code: '+20', country: 'مصر', flag: '🇪🇬' },
    { code: '+970', country: 'فلسطين', flag: '🇵🇸' },
    { code: '+961', country: 'لبنان', flag: '🇱🇧' },
    { code: '+963', country: 'سوريا', flag: '🇸🇾' },
    { code: '+964', country: 'العراق', flag: '🇮🇶' },
    { code: '+967', country: 'اليمن', flag: '🇾🇪' },
    { code: '+249', country: 'السودان', flag: '🇸🇩' },
    { code: '+212', country: 'المغرب', flag: '🇲🇦' },
    { code: '+213', country: 'الجزائر', flag: '🇩🇿' },
    { code: '+216', country: 'تونس', flag: '🇹🇳' },
    { code: '+218', country: 'ليبيا', flag: '🇱🇾' },
    { code: '+1', country: 'أمريكا/كندا', flag: '🇺🇸' },
    { code: '+44', country: 'بريطانيا', flag: '🇬🇧' },
    { code: '+49', country: 'ألمانيا', flag: '🇩🇪' },
    { code: '+33', country: 'فرنسا', flag: '🇫🇷' },
    { code: '+90', country: 'تركيا', flag: '🇹🇷' },
  ];

  // Validation helpers
  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = (phone: string) => /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(phone.replace(/\s/g, ''));
  const sanitizeInput = (input: string) => input.trim().replace(/<[^>]*>/g, '').replace(/[<>\"\'`;]/g, '').substring(0, 500);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name || formData.name.trim().length < 3) {
      newErrors.name = 'الاسم يجب أن يكون 3 أحرف على الأقل';
    }
    if (!formData.email || !isValidEmail(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صالح';
    }
    if (!formData.phone || !isValidPhone(formData.phone)) {
      newErrors.phone = 'رقم الهاتف غير صالح';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    try {
      const { receiptImage, ...dataToSave } = formData;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch {}
  }, [formData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_step', String(currentStep));
    } catch {}
  }, [currentStep]);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'سجل الآن في دورات الإنجليزية | عربي مع إنجليزي',
      description: 'سجّل الآن في كورسات تعلم اللغة الإنجليزية مع أفضل المدربين العرب',
      canonical: `${baseUrl}/register`,
      keywords: ['تسجيل', 'كورسات إنجليزي', 'تعلم الإنجليزية', 'مدربين عرب'],
    });
    return () => cleanupSEO();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, paymentRes, couponRes] = await Promise.all([
          fetch('/api/courses/with-discounts'),
          fetch('/api/payment-settings'),
          fetch('/api/coupons/auto-apply')
        ]);
        
        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setDbCourses(data.filter((c: CourseFromDB) => c.isActive));
        }
        
        if (paymentRes.ok) {
          const methods = await paymentRes.json();
          const iconMap: Record<string, any> = {
            'Smartphone': Smartphone,
            'Wallet': Wallet,
            'CreditCard': CreditCard,
            'Building2': Building,
            'Globe': Globe,
          };
          const transformedMethods = methods
            .filter((m: any) => m.isActive)
            .map((m: any) => ({
              id: m.methodId,
              label: m.nameAr,
              desc: m.description || '',
              icon: iconMap[m.icon] || CreditCard,
              recommended: m.methodId === 'cliq',
            }));
          setPaymentMethods(transformedMethods);
        }
        
        if (couponRes.ok) {
          const couponData = await couponRes.json();
          if (couponData && couponData.coupon && couponData.coupon.code) {
            setAutoCoupon({
              code: couponData.coupon.code,
              discount: couponData.coupon.discountValue,
              nameAr: couponData.coupon.nameAr || 'خصم خاص'
            });
            setFormData(prev => ({
              ...prev,
              couponCode: couponData.coupon.code,
              couponApplied: true,
              couponDiscount: couponData.coupon.discountValue
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const getTotalSteps = () => formData.trainerPreference === 'wait' ? 4 : 5;
  const totalSteps = getTotalSteps();

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'لا مشكلة! سنبدأ معك من الصفر', icon: Sprout, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', students: '+2,500 طالب' },
    { id: 'elementary', label: 'أساسي', desc: 'رائع! لديك أساس نبني عليه', icon: BookOpen, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', students: '+1,800 طالب' },
    { id: 'intermediate', label: 'متوسط', desc: 'ممتاز! سنطلق إمكانياتك', icon: MessageCircle, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', students: '+1,200 طالب' },
    { id: 'advanced', label: 'متقدم', desc: 'مذهل! سنصل للاحترافية', icon: Rocket, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', students: '+600 طالب' }
  ];

  const dreams = [
    { id: 'career', label: 'التطور الوظيفي', desc: 'راتب أعلى + ترقية', icon: Briefcase, color: 'text-primary-500', stat: '73% حصلوا على ترقية' },
    { id: 'study_abroad', label: 'الدراسة بالخارج', desc: 'منح + قبول جامعي', icon: GraduationCap, color: 'text-primary-500', stat: '156 قبول جامعي' },
    { id: 'personal', label: 'التطوير الشخصي', desc: 'ثقة + مهارات جديدة', icon: Star, color: 'text-primary-500', stat: '94% راضون تماماً' },
    { id: 'travel', label: 'السفر والهجرة', desc: 'تأشيرات + فرص عمل', icon: Plane, color: 'text-primary-500', stat: '89 تأشيرة ناجحة' }
  ];

  const studyTimes = [
    { id: 'morning', label: 'صباحاً', time: '8-12', icon: Sunrise, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', slots: '12 موعد متاح' },
    { id: 'afternoon', label: 'ظهراً', time: '12-4', icon: Sun, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', slots: '8 مواعيد متاحة' },
    { id: 'evening', label: 'مساءً', time: '4-8', icon: Sunset, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', slots: '5 مواعيد فقط!' },
    { id: 'night', label: 'ليلاً', time: '8-12', icon: Moon, color: 'text-primary-500', bgColor: 'bg-primary-100 dark:bg-primary-900/30', slots: '3 مواعيد فقط!' }
  ];

  const courseIconMap: Record<string, any> = {
    conversation: MessageCircle,
    foundation: BookOpen,
    ielts: Target,
    kids: Star,
    embassy: Building,
  };

  const courseAccentText: Record<string, string> = {
    conversation: 'text-primary-600',
    foundation: 'text-primary-600',
    ielts: 'text-primary-600',
    kids: 'text-primary-600',
    embassy: 'text-primary-600',
    exam: 'text-primary-600',
    business: 'text-primary-600',
    assessment: 'text-primary-600',
  };

  const defaultCourseDetails: Record<string, string[]> = {
    conversation: ['كسر حاجز الخوف والخجل عند التحدث', 'تمارين تطبيقية ولعب أدوار ونقاشات واقعية', 'تصحيح فوري للأخطاء مع شرح واضح', '3 مستويات تدريجية - كل مستوى 4 أسابيع'],
    foundation: ['بناء أساس قوي للمبتدئين تماماً', 'تكوين الجمل والنطق الصحيح', 'الاستماع والفهم السريع للمحادثات', 'تدريبات تطبيقية وتمارين تفاعلية'],
    ielts: ['تدريب على Part 1, Part 2, Part 3', 'محاكاة واقعية للاختبار Mock Interviews', 'تصحيح فوري وتحسين النطق', 'تعلم تعابير وتراكيب متقدمة لرفع العلامة'],
    kids: ['تطوير لهجة أمريكية بالتقليد', 'زيادة الطلاقة والشجاعة للتحدث', 'تحسين المخزون اللغوي', 'اهتمام شخصي لتطوير اللغة'],
    embassy: ['التعريف عن النفس والأسئلة الشائعة', 'شرح المستندات باختصار', 'نبرة الصوت ولغة الجسد والثقة', 'إجابات نموذجية مميزة وشخصية'],
  };

  const courseTypes = useMemo(() => {
    if (dbCourses.length > 0) {
      return dbCourses.map((c: any, index: number) => ({
        id: c.id,
        courseType: c.courseType,
        label: c.nameAr,
        icon: courseIconMap[c.courseType] || MessageCircle,
        popular: index === 0,
        desc: c.descriptionAr,
        basePrice: c.individualPrice,
        originalBasePrice: c.originalIndividualPrice || c.individualPrice,
        sessions: c.sessionsPerPackage,
        duration: c.sessionDurationMinutes,
        details: c.tags?.length > 0 ? c.tags : (defaultCourseDetails[c.courseType] || []),
        allowedPlans: c.allowedPlans || ['individual', 'duo', 'group'],
        hasDiscount: c.hasDiscount || false,
        showOnWebsite: c.showOnWebsite !== false,
        discountPercent: c.discountPercent || 0,
        adjustmentType: c.adjustmentType || 'discount',
        adjustmentPercent: c.adjustmentPercent || c.discountPercent || 0,
        discountName: c.discountName || '',
        originalDuoPrice: c.originalDuoPrice || c.duoPrice,
        originalGroupPrice: c.originalGroupPrice || c.groupPrice,
        duoPrice: c.duoPrice,
        groupPrice: c.groupPrice,
      }));
    }
    return [
      { id: 'conversation', courseType: 'conversation', label: 'المحادثة', icon: MessageCircle, popular: true, desc: 'كسر حاجز الخوف والخجل', basePrice: 380, sessions: 12, duration: 40, details: defaultCourseDetails.conversation, allowedPlans: ['individual', 'duo', 'group'] },
      { id: 'foundation', courseType: 'foundation', label: 'التأسيس', icon: BookOpen, popular: false, desc: 'ابدأ من الصفر بثقة', basePrice: 458, sessions: 15, duration: 40, details: defaultCourseDetails.foundation, allowedPlans: ['individual', 'duo', 'group'] },
      { id: 'ielts', courseType: 'ielts', label: 'IELTS', icon: Target, popular: false, desc: 'اجتياز قسم المحادثة بثقة', basePrice: 458, sessions: 15, duration: 40, details: defaultCourseDetails.ielts, allowedPlans: ['individual', 'duo', 'group'] },
      { id: 'kids', courseType: 'kids', label: 'الأطفال', icon: Star, popular: false, desc: 'لهجة أمريكية وطلاقة', basePrice: 380, sessions: 12, duration: 40, details: defaultCourseDetails.kids, allowedPlans: ['individual', 'duo', 'group'] },
      { id: 'embassy', courseType: 'embassy', label: 'مقابلة السفارة', icon: Building, popular: false, desc: 'تدريب عملي للمقابلة', basePrice: 56, sessions: 1, duration: 50, details: defaultCourseDetails.embassy, allowedPlans: ['individual'] },
    ];
  }, [dbCourses]);

  const selectedCourse = useMemo(() => {
    return courseTypes.find(c => c.id === formData.courseType);
  }, [courseTypes, formData.courseType]);

  const allowsFriends = useMemo(() => {
    if (!selectedCourse) return true;
    const plans = selectedCourse.allowedPlans || ['individual', 'duo', 'group'];
    return plans.includes('duo') || plans.includes('group');
  }, [selectedCourse]);

  const [showCourseDetails, setShowCourseDetails] = useState<string | null>(null);
  const [autoCoupon, setAutoCoupon] = useState<{code: string; discount: number; nameAr: string} | null>(null);

  const trainerOptions = useMemo(() => [
    { id: 'now', label: 'ابدأ فوراً!', desc: 'احجز مقعدك الآن - 7 مقاعد متبقية', icon: Rocket, urgency: true },
    { id: 'wait', label: 'سجل اهتمامك', desc: autoCoupon ? `احصل على خصم ${autoCoupon.discount}% عند الإطلاق` : 'احصل على خصم حصري عند الإطلاق', icon: Clock, urgency: false }
  ], [autoCoupon]);

  const plans = useMemo(() => {
    const sc = selectedCourse as any;
    if (sc && sc.duoPrice !== undefined && sc.groupPrice !== undefined) {
      return [
        { id: 'individual', name: 'فردي', basePrice: sc.basePrice, sessions: sc.sessions, friendsRequired: 0, icon: User, benefit: 'اهتمام شخصي كامل' },
        { id: 'duo', name: 'ثنائي', basePrice: sc.duoPrice || Math.round(sc.basePrice * 0.83), sessions: sc.sessions, friendsRequired: 1, popular: true, icon: Users, benefit: 'وفر 17% + تعلم مع صديق' },
        { id: 'group', name: 'جماعي', basePrice: sc.groupPrice || Math.round(sc.basePrice * 0.67), sessions: sc.sessions, friendsRequired: 4, icon: Users, benefit: 'وفر 33% + جو تفاعلي' }
      ];
    }
    return [
      { id: 'individual', name: 'فردي', basePrice: 409, sessions: 12, friendsRequired: 0, icon: User, benefit: 'اهتمام شخصي كامل' },
      { id: 'duo', name: 'ثنائي', basePrice: 338, sessions: 12, friendsRequired: 1, popular: true, icon: Users, benefit: 'وفر 17% + تعلم مع صديق' },
      { id: 'group', name: 'جماعي', basePrice: 271, sessions: 12, friendsRequired: 4, icon: Users, benefit: 'وفر 33% + جو تفاعلي' }
    ];
  }, [selectedCourse]);

  const durations = [
    { id: '1', label: 'شهر', months: 1, discount: 0, tag: 'للتجربة' },
    { id: '2', label: 'شهرين', months: 2, discount: 5, tag: 'الأكثر شيوعاً' },
    { id: '3', label: '3 أشهر', months: 3, discount: 10, tag: 'توفير جيد' },
    { id: '12', label: 'سنة كاملة', months: 12, discount: 25, tag: 'أفضل قيمة!', hasFire: true }
  ];

  const getOrderPricing = () => {
    const course = courseTypes.find(c => c.id === formData.courseType);
    const dur = durations.find(d => d.id === formData.packageDuration);
    
    const courseBasePrice = course?.basePrice || 120;
    const months = dur?.months || 1;
    const isIndividual = formData.selectedPlan === 'individual' || formData.selectedPlan === '';
    const participantCount = isIndividual ? 1 : (1 + formData.friends.length);
    const friendsDiscountPercent = isIndividual ? 0 : Math.min(formData.friends.length, 5) * 5;
    const durationDiscountPercent = dur?.discount || 0;
    const couponDiscountPercent = formData.couponApplied ? formData.couponDiscount : 0;
    
    const pricePerPersonPerMonth = courseBasePrice;
    const subtotalPerPerson = pricePerPersonPerMonth * months;
    const subtotalAll = subtotalPerPerson * participantCount;
    
    const friendsDiscountAmount = Math.round(subtotalAll * friendsDiscountPercent / 100);
    const afterFriendsDiscount = subtotalAll - friendsDiscountAmount;
    
    const durationDiscountAmount = Math.round(afterFriendsDiscount * durationDiscountPercent / 100);
    const afterDurationDiscount = afterFriendsDiscount - durationDiscountAmount;
    
    const couponDiscountAmount = Math.round(afterDurationDiscount * couponDiscountPercent / 100);
    const afterCouponDiscount = afterDurationDiscount - couponDiscountAmount;
    
    const assessmentFee = formData.wantsAssessment ? (formData.selectedPlan ? 0 : 25) : 0;
    const finalTotal = Math.round(afterCouponDiscount + assessmentFee);
    
    const totalSavings = friendsDiscountAmount + durationDiscountAmount + couponDiscountAmount;
    
    const planLabel = isIndividual ? 'فردي' : `مع ${formData.friends.length} ${formData.friends.length === 1 ? 'صديق' : 'أصدقاء'}`;
    
    return {
      courseLabel: course?.label || '',
      courseBasePrice,
      pricePerPersonPerMonth,
      months,
      participantCount,
      isIndividual,
      planLabel,
      friendsDiscountPercent,
      friendsDiscountAmount,
      durationDiscountPercent,
      durationDiscountAmount,
      couponDiscountPercent,
      couponDiscountAmount,
      subtotalPerPerson,
      subtotalAll,
      afterFriendsDiscount,
      afterDurationDiscount,
      afterCouponDiscount,
      assessmentFee,
      finalTotal,
      totalSavings
    };
  };

  const calculatePrice = () => getOrderPricing().finalTotal;

  const [_couponError, setCouponError] = useState('');
  const [_couponLoading, setCouponLoading] = useState(false);
  
  const applyCoupon = async () => {
    const code = formData.couponCode.toUpperCase().trim();
    if (!code) return;
    
    setCouponLoading(true);
    setCouponError('');
    
    try {
      const res = await fetch(`/api/coupons/validate/${encodeURIComponent(code)}`);
      const data = await res.json();
      
      if (data.valid && data.coupon) {
        setFormData(prev => ({ 
          ...prev, 
          couponApplied: true, 
          couponDiscount: data.coupon.discountValue,
          couponCode: data.coupon.code
        }));
      } else {
        setCouponError(data.message || 'كود الخصم غير صالح');
      }
    } catch (error) {
      console.error('Error validating coupon:', error);
      setCouponError('حدث خطأ في التحقق من الكود');
    } finally {
      setCouponLoading(false);
    }
  };

  const canProceedStep1 = formData.level && formData.dream;
  const canProceedStep2 = formData.studyTime && formData.courseType && formData.trainerPreference;
  const canProceedStep3Wait = formData.name && formData.name.trim().length >= 3 && formData.email && isValidEmail(formData.email) && formData.phone && isValidPhone(formData.phone);
  const canProceedStep5 = formData.paymentMethod && formData.name && formData.name.trim().length >= 3 && formData.email && isValidEmail(formData.email) && formData.phone && isValidPhone(formData.phone) && acceptTerms;

  const validateField = (field: string, value: string) => {
    let error = '';
    switch (field) {
      case 'name':
        if (!value || value.trim().length === 0) error = 'الاسم مطلوب';
        else if (value.trim().length < 3) error = 'الاسم يجب أن يكون 3 أحرف على الأقل';
        break;
      case 'email':
        if (!value || value.trim().length === 0) error = 'البريد الإلكتروني مطلوب';
        else if (!isValidEmail(value)) error = 'البريد الإلكتروني غير صالح';
        break;
      case 'phone':
        if (!value || value.trim().length === 0) error = 'رقم الهاتف مطلوب';
        else if (!isValidPhone(value)) error = 'رقم الهاتف غير صالح';
        break;
    }
    setErrors(prev => {
      if (error) return { ...prev, [field]: error };
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const checkFriendsValid = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    if (!plan || plan.friendsRequired === 0) return true;
    return formData.friends.length === plan.friendsRequired && formData.friends.every(f => f.name.trim() && f.phone.trim());
  };

  const nextStep = () => {
    const max = formData.trainerPreference === 'wait' ? 4 : 5;
    if (currentStep < max) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const pricing = getOrderPricing();
      const registrationData = {
        fullName: sanitizeInput(formData.name),
        email: formData.email.toLowerCase().trim(),
        phone: formData.phone.replace(/[^\d+\-\s()]/g, '').trim(),
        registrationPath: formData.trainerPreference,
        level: formData.level,
        courseType: formData.courseType,
        studyTimes: [formData.studyTime],
        goals: formData.dream,
        packageType: formData.selectedPlan,
        durationMonths: parseInt(formData.packageDuration) || 1,
        friends: formData.friends,
        paymentMethod: formData.paymentMethod,
        basePrice: pricing.courseBasePrice,
        durationDiscount: pricing.durationDiscountAmount,
        couponDiscount: pricing.couponDiscountAmount,
        finalPrice: pricing.finalTotal,
        couponCode: formData.couponApplied ? formData.couponCode : null,
        wantsAssessment: formData.wantsAssessment,
      };

      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...registrationData, utmSource: getUtmSource() }),
      });

      if (!response.ok) {
        throw new Error('فشل في إرسال التسجيل');
      }

      const registration = await response.json();

      const paymentProviders: Record<string, string> = {
        cliq: 'manual',
        wallet: 'orange_money',
        card: 'stripe',
        bank: 'manual',
      };

      const paymentData = {
        registrationId: registration.id,
        amount: pricing.finalTotal,
        paymentMethod: formData.paymentMethod,
        paymentProvider: paymentProviders[formData.paymentMethod] || 'manual',
        status: 'pending',
        description: `دفعة تسجيل - ${formData.courseType}`,
      };

      const paymentRes = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });

      if (paymentRes.ok && formData.receiptImage) {
        const paymentResult = await paymentRes.json();
        const uploadData = new FormData();
        uploadData.append('file', formData.receiptImage);
        uploadData.append('paymentId', paymentResult.id);
        
        await fetch('/api/upload/payment-proof', {
          method: 'POST',
          body: uploadData,
        });
      }

      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY + '_step');
      } catch {}
      setIsSubmitted(true);
    } catch (error) {
      console.error('Registration error:', error);
      showToast({
        type: 'error',
        title: 'خطأ في التسجيل',
        message: 'حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const SuccessPage = () => {
    const pricing = getOrderPricing();
    const level = levels.find(l => l.id === formData.level);
    const dream = dreams.find(d => d.id === formData.dream);
    const studyTime = studyTimes.find(s => s.id === formData.studyTime);
    const course = courseTypes.find(c => c.id === formData.courseType);
    const plan = plans.find(p => p.id === formData.selectedPlan);
    const duration = durations.find(d => d.id === formData.packageDuration);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen doodle-bg py-8 px-4"
      >
        <div className="max-w-2xl mx-auto">
          <div className="sketch-card p-6 sm:p-8 text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-20 h-20 bg-success-100 sketch-border border-success-500 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle className="w-10 h-10 text-success-600" />
            </motion.div>
            <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink mb-2 flex items-center justify-center gap-2">تم التسجيل بنجاح! <PartyPopper className="w-7 h-7 text-gold-500" /></h2>
            <p className="text-sketch-pencil">شكراً لك على التسجيل! لقد استلمنا معلوماتك واختيار الدورة.</p>
          </div>

          <div className="sketch-card p-6 mb-6">
            <h2 className="font-bold text-lg text-sketch-ink mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-500" />
              معلوماتك
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-dashed border-sketch-pencil/30">
                <span className="text-sketch-pencil">الاسم الكامل:</span>
                <span className="font-bold text-sketch-ink">{formData.name}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-dashed border-sketch-pencil/30">
                <span className="text-sketch-pencil">البريد الإلكتروني:</span>
                <span className="font-bold text-sketch-ink text-sm">{formData.email}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sketch-pencil">رقم الهاتف:</span>
                <span className="font-bold text-sketch-ink" dir="ltr">{formData.phone}</span>
              </div>
            </div>
          </div>

          <div className="sketch-card p-6 mb-6">
            <h2 className="font-bold text-lg text-sketch-ink mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-500" />
              ملخص الدورة
            </h2>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {level && (
                <div className="bg-primary-50 sketch-border-sm border-primary-300 p-3 text-center">
                  <div className={`w-10 h-10 mx-auto mb-1 ${level.bgColor} sketch-border-sm flex items-center justify-center`}>
                    <level.icon className={`w-5 h-5 ${level.color}`} />
                  </div>
                  <div className="text-sm font-bold text-primary-700">{level.label}</div>
                </div>
              )}
              {studyTime && (
                <div className="bg-gold-50 sketch-border-sm border-gold-300 p-3 text-center">
                  <div className={`w-10 h-10 mx-auto mb-1 ${studyTime.bgColor} sketch-border-sm flex items-center justify-center`}>
                    <studyTime.icon className={`w-5 h-5 ${studyTime.color}`} />
                  </div>
                  <div className="text-sm font-bold text-gold-700">{studyTime.label}</div>
                </div>
              )}
              {dream && (
                <div className="bg-secondary-50 sketch-border-sm border-secondary-300 p-3 text-center">
                  <dream.icon className="w-6 h-6 mx-auto mb-1 text-secondary-600" />
                  <div className="text-sm font-bold text-secondary-700">{dream.label}</div>
                </div>
              )}
              {plan && (
                <div className="bg-success-50 sketch-border-sm border-success-300 p-3 text-center">
                  <plan.icon className="w-6 h-6 mx-auto mb-1 text-success-600" />
                  <div className="text-sm font-bold text-success-700">{plan.name}</div>
                </div>
              )}
            </div>
            {course && (
              <div className="bg-accent-50 sketch-border-sm border-accent-300 p-3 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <course.icon className="w-5 h-5 text-accent-600" />
                  <span className="font-bold text-accent-700">{course.label}</span>
                </div>
                <p className="text-xs text-accent-600">{course.desc}</p>
              </div>
            )}
            <div className="bg-sketch-paper sketch-border p-4">
              <div className="flex justify-between items-center text-lg">
                <span className="font-bold text-sketch-ink">السعر الإجمالي:</span>
                <span className="font-bold text-primary-600 text-xl">${pricing.finalTotal}</span>
              </div>
              {duration && (
                <div className="text-sm text-sketch-pencil text-center mt-1">
                  لمدة {duration.months} {duration.months === 1 ? 'شهر' : 'أشهر'}
                </div>
              )}
            </div>
          </div>

          <div className="sketch-card p-6 mb-6 bg-gradient-to-br from-primary-50 to-secondary-50">
            <h2 className="font-bold text-lg text-sketch-ink mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-500" />
              ماذا يحدث بعد ذلك؟
            </h2>
            <div className="space-y-3">
              {[
                'سنراجع تسجيلك خلال 24 ساعة',
                'سيتواصل معك فريقنا لتأكيد التفاصيل والجدولة',
                'ستتلقى بريد إلكتروني للتأكيد مع الخطوات التالية'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-sketch-ink">{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/" className="flex-1 sketch-button-primary py-3 text-center flex items-center justify-center gap-2">
              <ChevronRight className="w-5 h-5" />
              العودة للرئيسية
            </Link>
            <Link to="/contact" className="flex-1 sketch-button-secondary py-3 text-center flex items-center justify-center gap-2">
              <MessageCircle className="w-5 h-5" />
              تواصل معنا
            </Link>
          </div>
        </div>
      </motion.div>
    );
  };

  const slideVariants = useMemo(() => ({
    enter: { x: 50, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 }
  }), []);

  const stepProgressElement = useMemo(() => (
    <div className="flex items-center justify-center gap-0.5 sm:gap-1 mb-4 sm:mb-8 overflow-x-auto px-2">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <React.Fragment key={i}>
          <div
            className={`step-sketch flex-shrink-0 ${
              i + 1 < currentStep ? 'completed' : i + 1 === currentStep ? 'active' : 'pending'
            }`}
          >
            {i + 1 < currentStep ? <Check className="w-3 h-3 sm:w-5 sm:h-5" /> : i + 1}
          </div>
          {i < totalSteps - 1 && (
            <div className={`w-4 sm:w-6 md:w-10 sketch-line flex-shrink-0 ${i + 1 < currentStep ? 'completed' : ''}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  ), [currentStep, totalSteps]);


  if (isSubmitted) {
    return <SuccessPage />;
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
    <div className="min-h-screen doodle-bg relative" dir="rtl">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketch-dots)"/>
      </svg>

        <PublicNavbar pageContext="register" />

        <main id="main-content" className="relative z-10 container mx-auto px-4 pt-20 sm:pt-24 min-h-screen flex flex-col">
        <div className="flex-1 flex items-start sm:items-center justify-center py-2 sm:py-4">
          <div className="w-full max-w-4xl">
            <div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="sketch-card p-4 sm:p-6 lg:p-10"
              >
                <div className="text-center mb-4 sm:mb-6">
                  <motion.h2 
                    key={currentStep}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-cairo text-xl sm:text-2xl lg:text-3xl font-bold text-sketch-ink mb-1 sm:mb-2"
                  >
                    {currentStep === 1 && <span className="flex items-center justify-center gap-2"><Target className="w-6 h-6 text-accent-500" /> رحلتك تبدأ هنا!</span>}
                    {currentStep === 2 && <span className="flex items-center justify-center gap-2"><Clock className="w-6 h-6 text-primary-500" /> نحجز لك أفضل وقت</span>}
                    {currentStep === 3 && formData.trainerPreference === 'now' && <span className="flex items-center justify-center gap-2"><Users className="w-6 h-6 text-primary-500" /> كيف تفضل التعلم؟</span>}
                    {currentStep === 3 && formData.trainerPreference === 'wait' && <span className="flex items-center justify-center gap-2"><Star className="w-6 h-6 text-gold-500" /> انضم لقائمة الانتظار VIP</span>}
                    {currentStep === 4 && formData.trainerPreference === 'now' && <span className="flex items-center justify-center gap-2"><Flame className="w-6 h-6 text-accent-500" /> خصم إضافي؟ لماذا لا!</span>}
                    {currentStep === 4 && formData.trainerPreference === 'wait' && <span className="flex items-center justify-center gap-2"><PartyPopper className="w-6 h-6 text-gold-500" /> تهانينا! أنت على القائمة</span>}
                    {currentStep === 5 && <span className="flex items-center justify-center gap-2"><Rocket className="w-6 h-6 text-success-500" /> خطوة واحدة للانطلاق!</span>}
                  </motion.h2>
                  <p className="text-sketch-pencil text-xs sm:text-sm">
                    {currentStep === 1 && 'دقيقة واحدة فقط لنفهم احتياجاتك'}
                    {currentStep === 2 && 'المواعيد تنفد بسرعة!'}
                    {currentStep === 3 && formData.trainerPreference === 'now' && 'كل صديق = خصم إضافي!'}
                    {currentStep === 3 && formData.trainerPreference === 'wait' && 'احصل على مزايا حصرية'}
                    {currentStep === 4 && formData.trainerPreference === 'now' && 'هل لديك كود خصم؟'}
                    {currentStep === 4 && formData.trainerPreference === 'wait' && 'سنتواصل معك قريباً'}
                    {currentStep === 5 && 'دفع آمن 100% + ضمان استرداد'}
                  </p>
                </div>

                {stepProgressElement}

                <AnimatePresence mode="wait">
                  {currentStep === 1 && (
                    <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-4 sm:space-y-8">
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-sketch-ink mb-2 sm:mb-4 flex items-center gap-2">
                          <span className="sketch-highlight">ما هو مستواك الحالي؟</span>
                          <span className="text-[10px] sm:text-xs font-normal text-success-600 bg-success-50 px-2 py-0.5 sketch-border-sm border-success-300">لا توجد إجابة خاطئة!</span>
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                          {levels.map((level, i) => (
                            <motion.button
                              key={level.id}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.08 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, level: level.id, wantsAssessment: false }))}
                              className={`option-sketch text-center p-2 sm:p-4 ${formData.level === level.id && !formData.wantsAssessment ? 'selected' : ''}`}
                            >
                              <div className={`w-10 h-10 sm:w-14 sm:h-14 mx-auto mb-1 sm:mb-2 ${level.bgColor} sketch-border-sm flex items-center justify-center`}>
                                <level.icon className={`w-5 h-5 sm:w-8 sm:h-8 ${level.color}`} />
                              </div>
                              <h4 className="font-bold text-sketch-ink text-xs sm:text-base">{level.label}</h4>
                              <p className="text-[10px] sm:text-xs text-sketch-pencil mt-0.5 sm:mt-1 hidden xs:block">{level.desc}</p>
                              <p className="text-[9px] sm:text-[10px] text-primary-500 font-medium mt-1 hidden sm:block">{level.students}</p>
                              {formData.level === level.id && !formData.wantsAssessment && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-1 left-1 sm:top-2 sm:left-2">
                                  <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-primary-500" />
                                </motion.div>
                              )}
                            </motion.button>
                          ))}
                        </div>

                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, level: 'assessment', wantsAssessment: true }))}
                          className={`w-full mt-3 option-sketch p-3 sm:p-4 ${formData.wantsAssessment && formData.level === 'assessment' ? 'selected border-gold-500' : 'border-dashed'}`}
                        >
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center flex-shrink-0">
                              <HelpCircle className="w-5 h-5 sm:w-7 sm:h-7 text-gold-600" />
                            </div>
                            <div className="flex-1 text-right">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-bold text-sketch-ink text-xs sm:text-base">غير متأكد من مستواك؟</span>
                                <span className="sketch-badge-gold text-[9px] sm:text-[10px]">$25 أو مجاناً مع الدورة</span>
                              </div>
                              <p className="text-[10px] sm:text-xs text-sketch-pencil">دع مدربنا المتخصص يحدد مستواك بدقة في جلسة تقييم شاملة</p>
                            </div>
                            {formData.wantsAssessment && formData.level === 'assessment' && (
                              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-gold-500 flex-shrink-0" />
                            )}
                          </div>
                          
                          <AnimatePresence>
                            {formData.wantsAssessment && formData.level === 'assessment' && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-3 pt-3 border-t border-dashed border-gold-300">
                                  <div className="grid grid-cols-2 gap-2">
                                    {['تحديد مستواك بدقة', 'خطة دراسة مخصصة', 'تقرير مفصل', '45 دقيقة مع مدرب'].map((item, i) => (
                                      <div key={i} className="flex items-center gap-1.5 text-[10px] sm:text-xs text-success-700">
                                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-success-500 flex-shrink-0" />
                                        <span>{item}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-sketch-ink mb-2 sm:mb-4">
                          <span className="sketch-highlight">ما هو حلمك من تعلم الإنجليزية؟</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2 sm:gap-4">
                          {dreams.map((dream, i) => (
                            <motion.button
                              key={dream.id}
                              initial={{ opacity: 0, x: -15 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, dream: dream.id }))}
                              className={`option-sketch flex flex-col sm:flex-row items-center gap-2 sm:gap-4 p-3 sm:p-4 ${formData.dream === dream.id ? 'selected' : ''}`}
                            >
                              <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-white sketch-border-sm flex items-center justify-center flex-shrink-0 ${dream.color}`}>
                                <dream.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                              </div>
                              <div className="text-center sm:text-right flex-1">
                                <span className="font-bold text-sketch-ink text-xs sm:text-base block">{dream.label}</span>
                                <span className="text-[10px] sm:text-xs text-sketch-pencil hidden sm:block">{dream.desc}</span>
                                <span className="text-[9px] sm:text-[10px] text-success-600 font-medium mt-0.5 hidden sm:block">{dream.stat}</span>
                              </div>
                              {formData.dream === dream.id && (
                                <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-primary-500 hidden sm:block" />
                              )}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ x: -3, y: -3 }}
                        whileTap={{ x: 2, y: 2 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep1}
                        className="w-full sketch-button py-3 sm:py-4 text-sm sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center justify-center gap-2">
                          التالي
                          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                        </span>
                      </motion.button>
                    </motion.div>
                  )}

                  {currentStep === 2 && (
                    <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-4 sm:space-y-8">
                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-sketch-ink mb-2 sm:mb-4 flex items-center gap-2">
                          <span className="sketch-highlight">متى تفضل الدراسة؟</span>
                          <span className="text-[10px] sm:text-xs font-normal text-accent-600 bg-accent-50 px-2 py-0.5 sketch-border-sm border-accent-300 animate-pulse">المواعيد محدودة!</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                          {studyTimes.map((time, i) => (
                            <motion.button
                              key={time.id}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: i * 0.08 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, studyTime: time.id }))}
                              className={`option-sketch text-center p-2 sm:p-3 ${formData.studyTime === time.id ? 'selected' : ''}`}
                            >
                              <div className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-0.5 sm:mb-1 ${time.bgColor} sketch-border-sm flex items-center justify-center`}>
                                <time.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${time.color}`} />
                              </div>
                              <p className="font-bold text-xs sm:text-sm text-sketch-ink">{time.label}</p>
                              <p className="text-[10px] sm:text-xs text-sketch-pencil">{time.time}</p>
                              <p className={`text-[9px] sm:text-[10px] font-medium mt-1 ${time.id === 'evening' || time.id === 'night' ? 'text-accent-500' : 'text-success-500'}`}>{time.slots}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <fieldset>
                        <legend className="block text-sm sm:text-base font-bold text-sketch-ink mb-3 sm:mb-4">
                          <span className="sketch-highlight">ماذا تريد أن تتعلم؟</span>
                        </legend>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4" role="radiogroup" aria-label="اختر الدورة التي تريد تعلمها">
                          {courseTypes.map((course, i) => {
                            const isSelected = formData.courseType === course.id;

                            return (
                            <motion.div
                              key={course.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.06 }}
                              className="relative"
                            >
                              <button
                                type="button"
                                aria-label={`عرض تفاصيل دورة ${course.label}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowCourseDetails(course.id);
                                }}
                                className="absolute top-2 left-2 z-10 w-8 h-8 sm:w-9 sm:h-9 bg-white shadow-md sketch-border-sm border-primary-300 flex items-center justify-center hover:border-primary-500 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 transition-all rounded-full"
                              >
                                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500" />
                              </button>
                              
                              <button
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${course.label} — ${course.desc} — ${course.sessions} جلسة — ${course.basePrice} دولار`}
                                onClick={() => setFormData(prev => ({ ...prev, courseType: course.id }))}
                                className={`w-full option-sketch flex flex-col items-center text-center transition-all duration-200 p-4 sm:p-5 ${isSelected ? 'selected' : ''}`}
                              >
                                {course.popular && (
                                  <span className="absolute top-2 right-2 z-10 sketch-badge text-[10px] sm:text-xs">الأكثر طلباً</span>
                                )}
                                {(course as any).hasDiscount && (course as any).showOnWebsite && (
                                  <span className={`absolute ${course.popular ? 'top-8' : 'top-2'} right-2 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md z-10 ${(course as any).adjustmentType === 'markup' ? 'bg-orange-500' : 'bg-red-500'}`}>
                                    {(course as any).adjustmentType === 'markup' ? '+' : '-'}{(course as any).adjustmentPercent || (course as any).discountPercent}%
                                  </span>
                                )}

                                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center mb-3 transition-transform">
                                  <course.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                                </div>
                                {isSelected && (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute top-2 left-2 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center shadow-md z-10"
                                  >
                                    <Check className="w-3.5 h-3.5 text-white" />
                                  </motion.div>
                                )}

                                <span className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white leading-tight">{course.label}</span>
                                <span className="block text-xs sm:text-sm text-sketch-pencil mt-1 leading-snug">{course.desc}</span>
                                <div className="flex items-center justify-center gap-2 mt-2 text-xs sm:text-sm text-primary-600 font-medium">
                                  <span>{course.sessions} جلسة</span>
                                  <span className="text-gray-300">|</span>
                                  <span>{course.duration} دقيقة</span>
                                </div>
                                <div className="mt-3 bg-primary-50 dark:bg-primary-900/20 sketch-border-sm border-primary-200 dark:border-primary-700 px-3 py-2 rounded-lg w-full">
                                  {(course as any).hasDiscount && (course as any).showOnWebsite ? (
                                    <div className="flex items-center justify-center gap-2">
                                      <span className="text-xs text-gray-400 line-through">{(course as any).originalBasePrice}$</span>
                                      <span className="text-base sm:text-lg font-bold text-primary-600 dark:text-primary-400">{course.basePrice}$</span>
                                    </div>
                                  ) : (
                                    <span className="text-base sm:text-lg font-bold text-primary-600 dark:text-primary-400">{course.basePrice}$</span>
                                  )}
                                </div>
                              </button>
                            </motion.div>
                            );
                          })}
                        </div>

                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                          className="mt-4 sketch-border-sm bg-gradient-to-br from-primary-50/60 to-white dark:from-primary-900/20 dark:to-dark-800 border-primary-200 dark:border-primary-700 p-3 sm:p-4 overflow-hidden"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-400" />
                            <span className="font-bold text-sketch-ink dark:text-white text-xs sm:text-sm">مش عارف تختار؟ خلينا نساعدك</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            <Link to="/discover" className="block">
                              <motion.div
                                whileHover={{ y: -1, scale: 1.01 }}
                                className="h-full p-2.5 sm:p-3 sketch-border-sm bg-white dark:bg-dark-700 border-primary-200 dark:border-primary-600 flex items-center gap-2.5 hover:border-primary-400 dark:hover:border-primary-500 transition-colors cursor-pointer"
                              >
                                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/40 sketch-border-sm border-primary-300 flex items-center justify-center flex-shrink-0">
                                  <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-400" />
                                </div>
                                <div className="flex-1 text-right">
                                  <div className="flex items-center gap-1.5 mb-0.5">
                                    <span className="font-bold text-primary-700 dark:text-primary-300 text-[11px] sm:text-xs">اكتشف مسارك</span>
                                    <span className="text-[8px] sm:text-[9px] font-medium text-success-600 bg-success-50 dark:bg-success-900/30 px-1.5 py-0.5 sketch-border-sm border-success-300">مجاني</span>
                                  </div>
                                  <p className="text-[9px] sm:text-[10px] text-sketch-pencil dark:text-gray-400 leading-snug">اختبار تفاعلي سريع يحدد مستواك ويقترح لك الدورة المناسبة</p>
                                </div>
                                <ChevronLeft className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
                              </motion.div>
                            </Link>

                            <motion.button
                              type="button"
                              whileHover={{ y: -1, scale: 1.01 }}
                              onClick={() => {
                                setFormData(prev => ({ ...prev, level: 'assessment', wantsAssessment: true }));
                                setCurrentStep(1);
                              }}
                              className="h-full w-full p-2.5 sm:p-3 sketch-border-sm bg-white dark:bg-dark-700 border-gold-200 dark:border-gold-700 flex items-center gap-2.5 hover:border-gold-400 dark:hover:border-gold-500 transition-colors cursor-pointer text-right"
                            >
                              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gold-100 dark:bg-gold-900/30 sketch-border-sm border-gold-300 flex items-center justify-center flex-shrink-0">
                                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gold-600 dark:text-gold-400" />
                              </div>
                              <div className="flex-1 text-right">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="font-bold text-gold-700 dark:text-gold-300 text-[11px] sm:text-xs">جلسة تقييم مع مدرب</span>
                                  <span className="sketch-badge-gold text-[8px] sm:text-[9px]">$25</span>
                                </div>
                                <p className="text-[9px] sm:text-[10px] text-sketch-pencil dark:text-gray-400 leading-snug">45 دقيقة مع مدرب متخصص يحدد مستواك بدقة ويضع لك خطة</p>
                              </div>
                            </motion.button>
                          </div>
                        </motion.div>
                      </fieldset>

                      <AnimatePresence>
                        {showCourseDetails && (() => {
                          const course = courseTypes.find(c => c.id === showCourseDetails);
                          if (!course) return null;
                          const accentTextColor = courseAccentText[course.courseType] || 'text-primary-600';
                          return (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                              onClick={() => setShowCourseDetails(null)}
                              onKeyDown={(e) => { if (e.key === 'Escape') setShowCourseDetails(null); }}
                            >
                              <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                role="dialog"
                                aria-modal="true"
                                aria-label={`تفاصيل دورة ${course.label}`}
                                className="bg-white dark:bg-gray-800 sketch-card p-6 sm:p-8 shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="flex items-start justify-between mb-6">
                                  <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                      <course.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <div>
                                      <h3 className="font-bold text-xl text-sketch-ink dark:text-white">{course.label}</h3>
                                      <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-0.5">{course.desc}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setShowCourseDetails(null)}
                                    aria-label="إغلاق نافذة التفاصيل"
                                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus-visible:ring-2 focus-visible:ring-primary-500"
                                  >
                                    <X className="w-5 h-5 text-gray-500" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-4 mb-6 p-4 bg-primary-50 dark:bg-primary-900/20 sketch-border-sm border-primary-200 rounded-xl">
                                  <div className="text-center flex-1">
                                    <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">{course.sessions}</div>
                                    <div className="text-xs text-sketch-pencil mt-0.5">جلسة</div>
                                  </div>
                                  <div className="w-px h-10 bg-primary-200"></div>
                                  <div className="text-center flex-1">
                                    <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">{course.duration}</div>
                                    <div className="text-xs text-sketch-pencil mt-0.5">دقيقة / جلسة</div>
                                  </div>
                                  <div className="w-px h-10 bg-primary-200"></div>
                                  <div className="text-center flex-1">
                                    <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">{course.basePrice}$</div>
                                    <div className="text-xs text-sketch-pencil mt-0.5">السعر</div>
                                  </div>
                                </div>

                                <div className="mb-6">
                                  <h4 className="font-bold text-base text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-primary-500" />
                                    ماذا ستتعلم في هذه الدورة؟
                                  </h4>
                                  <ul className="space-y-3">
                                    {course.details.map((detail: string, idx: number) => (
                                      <li key={idx} className="flex items-start gap-3">
                                        <div className={`w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0 mt-0.5`}>
                                          <CheckCircle className={`w-4 h-4 ${accentTextColor}`} />
                                        </div>
                                        <span className="text-sm sm:text-base text-sketch-ink dark:text-gray-300 leading-relaxed">{detail}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData(prev => ({ ...prev, courseType: course.id }));
                                    setShowCourseDetails(null);
                                  }}
                                  className="sketch-button w-full justify-center text-base py-3"
                                >
                                  <Check className="w-5 h-5" />
                                  اختيار هذه الدورة
                                </button>
                              </motion.div>
                            </motion.div>
                          );
                        })()}
                      </AnimatePresence>

                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-4">
                          <span className="sketch-highlight">هل أنت جاهز للانطلاق؟</span>
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                          {trainerOptions.map((option, i) => (
                            <motion.button
                              key={option.id}
                              initial={{ opacity: 0, x: i === 0 ? -15 : 15 }}
                              animate={{ opacity: 1, x: 0 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, trainerPreference: option.id }))}
                              className={`relative option-sketch p-6 text-center ${formData.trainerPreference === option.id ? 'selected' : ''} ${option.urgency ? 'border-success-400' : ''}`}
                            >
                              {option.urgency && (
                                <span className="absolute -top-2 left-1/2 -translate-x-1/2 sketch-badge-danger text-[10px] animate-pulse">عرض محدود!</span>
                              )}
                              <div className={`w-16 h-16 mx-auto mb-4 sketch-border-sm flex items-center justify-center ${option.id === 'now' ? 'bg-success-100 border-success-500' : 'bg-primary-50 border-primary-400'}`}>
                                <option.icon className={`w-8 h-8 ${option.id === 'now' ? 'text-success-600' : 'text-primary-600'}`} />
                              </div>
                              <h4 className="font-bold text-lg text-sketch-ink">{option.label}</h4>
                              <p className={`text-sm mt-1 ${option.urgency ? 'text-accent-600 font-medium' : 'text-sketch-pencil'}`}>{option.desc}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ x: -3, y: -3 }}
                          whileTap={{ x: 2, y: 2 }}
                          type="button"
                          onClick={nextStep}
                          disabled={!canProceedStep2}
                          className="flex-1 sketch-button py-4 disabled:opacity-50"
                        >
                          <span className="flex items-center justify-center gap-2">
                            التالي
                            <ChevronLeft className="w-5 h-5" />
                          </span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 3 && formData.trainerPreference === 'now' && (
                    <motion.div key="step3-plan" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-4 flex items-center gap-2">
                          <span className="sketch-highlight">اختر نوع التعلم</span>
                          <span className="text-[10px] font-normal text-gold-600 bg-gold-50 px-2 py-0.5 sketch-border-sm border-gold-300">كل صديق = خصم إضافي!</span>
                        </label>
                        <div className={`grid gap-4 ${allowsFriends ? 'grid-cols-2' : 'grid-cols-1 max-w-xs mx-auto'}`}>
                          <motion.button
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, selectedPlan: 'individual', friends: [] }))}
                            className={`relative option-sketch p-5 text-center ${formData.selectedPlan === 'individual' ? 'selected' : ''}`}
                          >
                            <div className="w-14 h-14 mx-auto mb-3 sketch-border-sm flex items-center justify-center bg-gray-100 border-gray-400">
                              <User className="w-7 h-7 text-gray-600" />
                            </div>
                            <h4 className="font-bold text-sketch-ink">فردي</h4>
                            <p className="text-xs text-sketch-pencil mt-1">اهتمام شخصي كامل</p>
                            {formData.selectedPlan === 'individual' && (
                              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 left-2">
                                <CheckCircle className="w-6 h-6 text-primary-500" />
                              </motion.div>
                            )}
                          </motion.button>

                          {allowsFriends && (
                            <motion.button
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.15 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, selectedPlan: 'friends' }))}
                              className={`relative option-sketch p-5 text-center ${formData.selectedPlan === 'friends' ? 'selected border-gold-500' : ''}`}
                            >
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 sketch-badge-gold text-[10px]">خصم حتى 25%!</span>
                              <div className="w-14 h-14 mx-auto mb-3 sketch-border-sm flex items-center justify-center bg-gold-100 border-gold-500">
                                <Users className="w-7 h-7 text-gold-600" />
                              </div>
                              <h4 className="font-bold text-sketch-ink">مع أصدقاء</h4>
                              <p className="text-xs text-sketch-pencil mt-1">5% خصم لكل صديق</p>
                              {formData.selectedPlan === 'friends' && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 left-2">
                                  <CheckCircle className="w-6 h-6 text-gold-500" />
                                </motion.div>
                              )}
                            </motion.button>
                          )}
                        </div>
                        
                        {!allowsFriends && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 sketch-border-sm border-blue-200 dark:border-blue-800 text-center"
                          >
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                              هذه الدورة متاحة للتعلم الفردي فقط للحصول على أفضل نتائج
                            </p>
                          </motion.div>
                        )}
                      </div>

                      <AnimatePresence>
                        {formData.selectedPlan === 'friends' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="sketch-card p-5 border-dashed">
                              <div className="flex items-center justify-between mb-4">
                                <h4 className="font-bold text-sketch-ink flex items-center gap-2">
                                  <Users className="w-5 h-5 text-gold-500" />
                                  أضف أصدقاءك (حتى 5)
                                </h4>
                                {formData.friends.length < 5 && (
                                  <button
                                    type="button"
                                    onClick={() => setFormData(prev => ({
                                      ...prev,
                                      friends: [...prev.friends, { name: '', phone: '' }]
                                    }))}
                                    className="sketch-button-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                                  >
                                    <Plus className="w-4 h-4" /> إضافة صديق
                                  </button>
                                )}
                              </div>

                              {formData.friends.length === 0 && (
                                <div className="text-center py-6 bg-gray-50 sketch-border-sm border-dashed">
                                  <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                  <p className="text-sm text-sketch-pencil">اضغط "إضافة صديق" للبدء</p>
                                  <p className="text-xs text-gold-600 mt-1">كل صديق = خصم 5% إضافي!</p>
                                </div>
                              )}

                              <div className="space-y-3">
                                {formData.friends.map((friend, idx) => (
                                  <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex gap-2 items-start bg-white p-3 sketch-border-sm"
                                  >
                                    <div className="flex-1 grid grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        placeholder="اسم الصديق"
                                        value={friend.name}
                                        onChange={(e) => {
                                          const newFriends = [...formData.friends];
                                          newFriends[idx].name = e.target.value;
                                          setFormData(prev => ({ ...prev, friends: newFriends }));
                                        }}
                                        className="sketch-input text-sm py-2"
                                      />
                                      <input
                                        type="tel"
                                        placeholder="رقم الهاتف"
                                        value={friend.phone}
                                        onChange={(e) => {
                                          const newFriends = [...formData.friends];
                                          newFriends[idx].phone = e.target.value;
                                          setFormData(prev => ({ ...prev, friends: newFriends }));
                                        }}
                                        className="sketch-input text-sm py-2"
                                        dir="ltr"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const newFriends = formData.friends.filter((_, i) => i !== idx);
                                        setFormData(prev => ({ ...prev, friends: newFriends }));
                                      }}
                                      className="p-2 text-accent-500 hover:text-accent-600 hover:bg-accent-50 sketch-border-sm"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </motion.div>
                                ))}
                              </div>

                              {formData.friends.length > 0 && (
                                <div className="mt-4 bg-success-50 sketch-border-sm border-success-400 p-3 text-center">
                                  <p className="text-success-700 font-bold">
                                    خصم {Math.min(formData.friends.length, 5) * 5}% لكل المشاركين!
                                  </p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} type="button" onClick={nextStep} disabled={!formData.selectedPlan || (formData.selectedPlan === 'friends' && !checkFriendsValid())} className="flex-1 sketch-button py-4 disabled:opacity-50">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 3 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step3-wait" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div className="grid gap-4">
                        <div>
                          <label htmlFor="wait-name" className="block text-sm font-bold text-sketch-ink mb-2">الاسم الكامل</label>
                          <input id="wait-name" type="text" value={formData.name} onChange={(e) => { setFormData(prev => ({ ...prev, name: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.name; return next; }); }} onBlur={() => validateField('name', formData.name)} className={`sketch-input ${errors.name ? 'border-accent-500' : ''}`} placeholder="أدخل اسمك الكامل" aria-describedby={errors.name ? 'wait-name-error' : undefined} />
                          {errors.name && <p id="wait-name-error" role="alert" className="text-xs text-red-500 mt-1">{errors.name}</p>}
                        </div>
                        <div>
                          <label htmlFor="wait-email" className="block text-sm font-bold text-sketch-ink mb-2">البريد الإلكتروني</label>
                          <input id="wait-email" type="email" value={formData.email} onChange={(e) => { setFormData(prev => ({ ...prev, email: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.email; return next; }); }} onBlur={() => validateField('email', formData.email)} className={`sketch-input ${errors.email ? 'border-accent-500' : ''}`} placeholder="example@email.com" dir="ltr" aria-describedby={errors.email ? 'wait-email-error' : undefined} />
                          {errors.email && <p id="wait-email-error" role="alert" className="text-xs text-red-500 mt-1">{errors.email}</p>}
                        </div>
                        <div>
                          <label htmlFor="wait-phone" className="block text-sm font-bold text-sketch-ink mb-2">رقم الهاتف</label>
                          <div className="flex gap-2" dir="ltr">
                            <select
                              id="wait-country-code"
                              value={formData.countryCode}
                              onChange={(e) => setFormData(prev => ({ ...prev, countryCode: e.target.value }))}
                              className="sketch-input w-28 text-sm py-2"
                              aria-label="رمز الدولة"
                            >
                              {countryCodes.map(cc => (
                                <option key={cc.code} value={cc.code}>{cc.flag} {cc.code}</option>
                              ))}
                            </select>
                            <input id="wait-phone" type="tel" value={formData.phone} onChange={(e) => { setFormData(prev => ({ ...prev, phone: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.phone; return next; }); }} onBlur={() => validateField('phone', formData.phone)} className={`sketch-input flex-1 ${errors.phone ? 'border-accent-500' : ''}`} placeholder="7X XXX XXXX" aria-describedby={errors.phone ? 'wait-phone-error' : undefined} />
                          </div>
                          {errors.phone && <p id="wait-phone-error" role="alert" className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={canProceedStep3Wait ? { x: -3, y: -3 } : {}} whileTap={canProceedStep3Wait ? { x: 2, y: 2 } : {}} type="button" onClick={() => { if (canProceedStep3Wait) { nextStep(); } else { validateField('name', formData.name); validateField('email', formData.email); validateField('phone', formData.phone); } }} className={`flex-1 sketch-button py-4 ${!canProceedStep3Wait ? 'opacity-50' : ''}`}>
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 4 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step4-wait-confirm" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="sketch-card p-6 bg-secondary-50 border-secondary-300">
                          <h4 className="font-bold text-sketch-ink mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-secondary-500" />
                            مزاياك الحصرية
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            {[autoCoupon ? `خصم ${autoCoupon.discount}% عند الإطلاق` : 'خصم حصري عند الإطلاق', 'أولوية اختيار المدرب', 'عضوية بريميوم حصرية', 'الوصول المبكر للميزات'].map((item, i) => (
                              <div key={i} className="flex items-center gap-2 bg-white sketch-border-sm p-3">
                                <CheckCircle className="w-5 h-5 text-success-500" />
                                <span className="text-sm text-sketch-ink">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 sketch-card hover:shadow-sketch-lg transition-all">
                          <input id="accept-terms-wait" type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 mt-0.5" aria-label="الموافقة على الشروط والأحكام" />
                          <span className="text-sm text-sketch-ink">
                            أوافق على <Link to="/terms" className="text-primary-500 underline font-bold">الشروط والأحكام</Link>
                          </span>
                        </label>

                        <div className="flex gap-4">
                          <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                            <ChevronRight className="w-5 h-5" /> السابق
                          </button>
                          <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} type="submit" disabled={!acceptTerms || isLoading} className="flex-1 sketch-button-success py-4 font-bold disabled:opacity-50">
                            {isLoading ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (
                              <span className="flex items-center justify-center gap-2">تأكيد التسجيل <Sparkles className="w-5 h-5" /></span>
                            )}
                          </motion.button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {currentStep === 4 && formData.trainerPreference === 'now' && (
                    <motion.div key="step4-coupon" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div className="sketch-card p-6 bg-gold-50 border-gold-400">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-gold-100 sketch-border-sm border-gold-500 flex items-center justify-center">
                            <Percent className="w-6 h-6 text-gold-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sketch-ink">هل لديك كوبون خصم؟</h4>
                            <p className="text-sm text-sketch-pencil">أدخله للحصول على خصم إضافي</p>
                          </div>
                        </div>

                        {!formData.couponApplied ? (
                          <div className="flex gap-3">
                            <input
                              type="text"
                              value={formData.couponCode}
                              onChange={(e) => setFormData(prev => ({ ...prev, couponCode: e.target.value }))}
                              placeholder="أدخل كود الخصم"
                              className="flex-1 sketch-input"
                              dir="ltr"
                            />
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={applyCoupon} disabled={!formData.couponCode} className="px-8 sketch-button bg-gold-500 border-gold-700 disabled:opacity-50">
                              تطبيق
                            </motion.button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between bg-success-100 sketch-border-sm border-success-400 p-4">
                            <div className="flex items-center gap-3">
                              <CheckCircle className="w-8 h-8 text-success-500" />
                              <div>
                                <p className="font-bold text-success-700">{formData.couponCode}</p>
                                <p className="text-sm text-success-600">خصم {formData.couponDiscount}% تم تطبيقه</p>
                              </div>
                            </div>
                            <button type="button" onClick={() => setFormData(prev => ({ ...prev, couponCode: '', couponApplied: false, couponDiscount: 0 }))} className="text-accent-500 hover:text-accent-600 p-2">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="sketch-frame bg-primary-500 text-white p-6 border-sketch-ink">
                        <div className="flex items-center justify-between">
                          <span className="text-white/80">المبلغ الإجمالي</span>
                          <div>
                            <span className="text-4xl font-bold">{calculatePrice()}</span>
                            <span className="text-lg mr-1">$</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} type="button" onClick={nextStep} className="flex-1 sketch-button py-4">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 5 && formData.trainerPreference === 'now' && (
                    <motion.div key="step5-payment" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="md:col-span-2">
                            <input id="now-name" type="text" value={formData.name} onChange={(e) => { setFormData(prev => ({ ...prev, name: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.name; return next; }); }} onBlur={() => validateField('name', formData.name)} placeholder="الاسم الكامل" className={`sketch-input w-full ${errors.name ? 'border-accent-500' : ''}`} aria-label="الاسم الكامل" />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                          </div>
                          <div>
                            <input id="now-email" type="email" value={formData.email} onChange={(e) => { setFormData(prev => ({ ...prev, email: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.email; return next; }); }} onBlur={() => validateField('email', formData.email)} placeholder="البريد الإلكتروني" className={`sketch-input w-full ${errors.email ? 'border-accent-500' : ''}`} dir="ltr" aria-label="البريد الإلكتروني" />
                            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                          </div>
                          <div>
                            <div className="flex gap-2" dir="ltr">
                              <select
                                id="now-country-code"
                                value={formData.countryCode}
                                onChange={(e) => setFormData(prev => ({ ...prev, countryCode: e.target.value }))}
                                className="sketch-input w-24 text-xs py-2"
                                aria-label="رمز الدولة"
                              >
                                {countryCodes.map(cc => (
                                  <option key={cc.code} value={cc.code}>{cc.flag} {cc.code}</option>
                                ))}
                              </select>
                              <input id="now-phone" type="tel" value={formData.phone} onChange={(e) => { setFormData(prev => ({ ...prev, phone: e.target.value })); setErrors(prev => { const next = { ...prev }; delete next.phone; return next; }); }} onBlur={() => validateField('phone', formData.phone)} placeholder="7X XXX XXXX" className={`sketch-input flex-1 ${errors.phone ? 'border-accent-500' : ''}`} aria-label="رقم الهاتف" />
                            </div>
                            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                          </div>
                        </div>

                        <motion.div 
                          initial={{ opacity: 0, y: -10 }} 
                          animate={{ opacity: 1, y: 0 }}
                          className="sketch-card p-4 bg-success-50 border-success-400 border-2"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-success-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_rgba(0,0,0,0.3)]">
                              <ShieldCheck className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-success-700 mb-1 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success-500" /> ضمان استرجاع الأموال لمدة 7 أيام</h4>
                              <p className="text-sm text-success-600 leading-relaxed">
                                نحن واثقون من جودة التجربة التعليمية. إذا شعرت أن الدورة غير مناسبة لك، يمكنك استرجاع المبلغ خلال 7 أيام من تاريخ الاشتراك.
                              </p>
                              <p className="text-xs text-success-500 mt-1">
                                * يسري الضمان في حال عدم إكمال أكثر من 3 جلسات مباشرة من الدورة.
                              </p>
                            </div>
                          </div>
                        </motion.div>

                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-4">
                            <span className="sketch-highlight">طريقة الدفع</span>
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            {paymentMethods.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                                className={`relative option-sketch flex items-center gap-3 p-4 ${formData.paymentMethod === method.id ? 'selected' : ''} ${method.recommended ? 'border-success-400 bg-success-50' : ''}`}
                              >
                                {method.recommended && (
                                  <span className="absolute -top-2 right-2 bg-success-500 text-white text-[9px] px-2 py-0.5 sketch-border-sm border-success-600">مُوصى به</span>
                                )}
                                <div className={`w-10 h-10 sketch-border-sm flex items-center justify-center flex-shrink-0 ${method.recommended ? 'bg-success-100 border-success-400' : 'bg-primary-100 border-primary-300'}`}>
                                  <method.icon className={`w-5 h-5 ${method.recommended ? 'text-success-600' : 'text-primary-600'}`} />
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-sm text-sketch-ink">{method.label}</p>
                                  <p className="text-xs text-sketch-pencil">{method.desc}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {formData.paymentMethod === 'cliq' && (
                          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="sketch-card p-5 bg-success-50 border-success-400 space-y-4">
                            <div className="flex items-center gap-2 text-success-700 font-bold">
                              <CheckCircle className="w-5 h-5" />
                              <span>الدفع عبر CliQ - سريع وآمن</span>
                            </div>
                            <div className="bg-white sketch-border-sm p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sketch-pencil text-sm">الاسم المستعار (Alias)</span>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-lg text-primary-600 font-mono tracking-wide">ARWITHEN</span>
                                  <button type="button" onClick={() => navigator.clipboard.writeText('ARWITHEN')} className="text-primary-500 hover:text-primary-700 p-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                  </button>
                                </div>
                              </div>
                              <div className="border-t border-gray-200 pt-3">
                                <p className="text-xs text-sketch-pencil">المبلغ المطلوب تحويله:</p>
                                <p className="text-2xl font-bold text-success-600">{calculatePrice()} $</p>
                              </div>
                            </div>
                            <div className="bg-white sketch-border-sm p-4 space-y-3">
                              <p className="text-sm font-bold text-sketch-ink">بعد التحويل، اختر إحدى الطريقتين:</p>
                              <div className="grid grid-cols-2 gap-3">
                                <label className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-primary-300 bg-primary-50 cursor-pointer hover:bg-primary-100 transition-colors">
                                  <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                  <span className="text-sm font-bold text-primary-700">إرفاق صورة الإيصال</span>
                                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setFormData(prev => ({ ...prev, receiptImage: e.target.files?.[0] || null }))} />
                                </label>
                                <a href="https://wa.me/962776812429" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-success-300 bg-success-50 hover:bg-success-100 transition-colors">
                                  <MessageCircle className="w-8 h-8 text-success-500" />
                                  <span className="text-sm font-bold text-success-700">تواصل معنا</span>
                                </a>
                              </div>
                              {formData.receiptImage && (
                                <div className="flex items-center gap-2 bg-success-100 p-2 sketch-border-sm border-success-400">
                                  <CheckCircle className="w-4 h-4 text-success-600" />
                                  <span className="text-sm text-success-700">تم إرفاق: {formData.receiptImage.name}</span>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}

                        {formData.paymentMethod === 'wallet' && (
                          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="sketch-card p-5 bg-gold-50 border-gold-300 space-y-4">
                            <div className="flex items-center gap-2 text-gold-700 font-bold">
                              <Wallet className="w-5 h-5" />
                              <span>الدفع عبر المحفظة الإلكترونية</span>
                            </div>
                            <div className="bg-white sketch-border-sm p-4 space-y-3">
                              <p className="text-sm text-sketch-pencil">المحافظ المتاحة:</p>
                              <div className="flex gap-3">
                                <span className="bg-orange-100 text-orange-700 px-3 py-1 sketch-border-sm border-orange-300 text-sm font-bold">زين كاش</span>
                                <span className="bg-orange-100 text-orange-700 px-3 py-1 sketch-border-sm border-orange-300 text-sm font-bold">أورانج موني</span>
                              </div>
                              <div className="border-t border-gray-200 pt-3">
                                <p className="text-xs text-sketch-pencil">رقم المحفظة:</p>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-lg text-gold-700 font-mono">0776812429</span>
                                  <button type="button" onClick={() => navigator.clipboard.writeText('0776812429')} className="text-gold-500 hover:text-gold-700 p-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                  </button>
                                </div>
                              </div>
                              <div className="border-t border-gray-200 pt-3">
                                <p className="text-xs text-sketch-pencil">المبلغ المطلوب:</p>
                                <p className="text-2xl font-bold text-gold-600">{calculatePrice()} $</p>
                              </div>
                            </div>
                            <div className="bg-white sketch-border-sm p-4 space-y-3">
                              <p className="text-sm font-bold text-sketch-ink">بعد التحويل، اختر إحدى الطريقتين:</p>
                              <div className="grid grid-cols-2 gap-3">
                                <label className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-gold-300 bg-gold-50 cursor-pointer hover:bg-gold-100 transition-colors">
                                  <svg className="w-8 h-8 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                  <span className="text-sm font-bold text-gold-700">إرفاق صورة الإيصال</span>
                                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setFormData(prev => ({ ...prev, receiptImage: e.target.files?.[0] || null }))} />
                                </label>
                                <a href="https://wa.me/962776812429" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-success-300 bg-success-50 hover:bg-success-100 transition-colors">
                                  <MessageCircle className="w-8 h-8 text-success-500" />
                                  <span className="text-sm font-bold text-success-700">تواصل معنا</span>
                                </a>
                              </div>
                              {formData.receiptImage && (
                                <div className="flex items-center gap-2 bg-success-100 p-2 sketch-border-sm border-success-400">
                                  <CheckCircle className="w-4 h-4 text-success-600" />
                                  <span className="text-sm text-success-700">تم إرفاق: {formData.receiptImage.name}</span>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}

                        {formData.paymentMethod === 'card' && (
                          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="sketch-card p-5 space-y-4">
                            <div className="flex items-center gap-2 text-sm text-sketch-pencil">
                              <Lock className="w-4 h-4" />
                              <span>بياناتك محمية ومشفرة بالكامل</span>
                            </div>
                            <input id="card-number" type="text" value={formData.cardNumber} onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 16); setFormData(prev => ({ ...prev, cardNumber: v.replace(/(\d{4})/g, '$1 ').trim() })); }} placeholder="رقم البطاقة" className="sketch-input" dir="ltr" aria-label="رقم البطاقة" />
                            <div className="grid grid-cols-2 gap-3">
                              <input id="card-expiry" type="text" value={formData.cardExpiry} onChange={(e) => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2); setFormData(prev => ({ ...prev, cardExpiry: v })); }} placeholder="MM/YY" className="sketch-input" dir="ltr" aria-label="تاريخ الانتهاء" />
                              <input id="card-cvv" type="text" value={formData.cardCvv} onChange={(e) => setFormData(prev => ({ ...prev, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="CVV" className="sketch-input" dir="ltr" aria-label="رمز CVV" />
                            </div>
                            <input id="card-name" type="text" value={formData.cardName} onChange={(e) => setFormData(prev => ({ ...prev, cardName: e.target.value }))} placeholder="الاسم على البطاقة" className="sketch-input" dir="ltr" aria-label="الاسم على البطاقة" />
                          </motion.div>
                        )}

                        {formData.paymentMethod === 'bank' && (
                          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="sketch-card p-5 bg-primary-50 border-primary-300 space-y-3">
                            <div className="flex items-center gap-2 text-primary-700 font-bold">
                              <Building className="w-5 h-5" />
                              <span>التحويل البنكي - Western Union</span>
                            </div>
                            <div className="bg-white sketch-border-sm p-4">
                              <p className="text-sm text-sketch-pencil mb-2">تواصل معنا للحصول على تفاصيل الحوالة:</p>
                              <a href="https://wa.me/962776812429" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-success-500 text-white px-4 py-2 sketch-border-sm border-success-600 hover:bg-success-600 transition-colors">
                                <MessageCircle className="w-4 h-4" />
                                <span>تواصل عبر WhatsApp</span>
                              </a>
                            </div>
                          </motion.div>
                        )}

                        <div className="sketch-frame bg-success-500 text-white p-5 border-success-700">
                          <div className="flex items-center justify-between">
                            <span>المبلغ المطلوب</span>
                            <span className="text-3xl font-bold">{calculatePrice()} $</span>
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 sketch-card hover:shadow-sketch-lg transition-all">
                          <input id="accept-terms-now" type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 mt-0.5" aria-label="الموافقة على الشروط والأحكام" />
                          <span className="text-sm text-sketch-ink">
                            أوافق على <Link to="/terms" className="text-primary-500 underline font-bold">الشروط</Link> و<Link to="/privacy" className="text-primary-500 underline font-bold">سياسة الخصوصية</Link>
                          </span>
                        </label>

                        <div className="flex gap-4">
                          <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                            <ChevronRight className="w-5 h-5" /> السابق
                          </button>
                          <motion.button whileHover={canProceedStep5 ? { x: -3, y: -3 } : {}} whileTap={canProceedStep5 ? { x: 2, y: 2 } : {}} type={canProceedStep5 ? 'submit' : 'button'} onClick={() => { if (!canProceedStep5) { validateField('name', formData.name); validateField('email', formData.email); validateField('phone', formData.phone); } }} disabled={isLoading} className={`flex-1 sketch-button-success py-4 font-bold ${!canProceedStep5 ? 'opacity-50' : ''} ${isLoading ? 'opacity-60 cursor-not-allowed' : ''}`}>
                            {isLoading ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (
                              <span className="flex items-center justify-center gap-2">
                                {formData.paymentMethod === 'card' ? 'ادفع الآن' : 'تأكيد التسجيل'}
                                <Lock className="w-5 h-5" />
                              </span>
                            )}
                          </motion.button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
    </div>
  );
};

export default Register;
