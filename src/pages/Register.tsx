import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, CheckCircle, Check,
  Sparkles, Clock, Star, Briefcase, Plane,
  Users, Percent, CreditCard, Trash2, Plus, Shield, Gift,
  Smartphone, Building, Wallet, Lock, Target,
  Rocket, Pencil, Heart, Crown, HelpCircle, X
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface Friend {
  name: string;
  phone: string;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    level: '',
    dream: '',
    studyTime: '',
    courseType: '',
    trainerPreference: '',
    wantsAssessment: true,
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
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const getTotalSteps = () => formData.trainerPreference === 'wait' ? 4 : 6;
  const totalSteps = getTotalSteps();

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'لا مشكلة! سنبدأ معك من الصفر', emoji: '🌱', students: '+2,500 طالب' },
    { id: 'elementary', label: 'أساسي', desc: 'رائع! لديك أساس نبني عليه', emoji: '📖', students: '+1,800 طالب' },
    { id: 'intermediate', label: 'متوسط', desc: 'ممتاز! سنطلق إمكانياتك', emoji: '💬', students: '+1,200 طالب' },
    { id: 'advanced', label: 'متقدم', desc: 'مذهل! سنصل للاحترافية', emoji: '🚀', students: '+600 طالب' }
  ];

  const dreams = [
    { id: 'career', label: 'التطور الوظيفي', desc: 'راتب أعلى + ترقية', icon: Briefcase, color: 'text-accent-500', stat: '73% حصلوا على ترقية' },
    { id: 'study_abroad', label: 'الدراسة بالخارج', desc: 'منح + قبول جامعي', icon: GraduationCap, color: 'text-secondary-500', stat: '156 قبول جامعي' },
    { id: 'personal', label: 'التطوير الشخصي', desc: 'ثقة + مهارات جديدة', icon: Star, color: 'text-gold-500', stat: '94% راضون تماماً' },
    { id: 'travel', label: 'السفر والهجرة', desc: 'تأشيرات + فرص عمل', icon: Plane, color: 'text-primary-500', stat: '89 تأشيرة ناجحة' }
  ];

  const studyTimes = [
    { id: 'morning', label: 'صباحاً', time: '8-12', emoji: '🌅', slots: '12 موعد متاح' },
    { id: 'afternoon', label: 'ظهراً', time: '12-4', emoji: '☀️', slots: '8 مواعيد متاحة' },
    { id: 'evening', label: 'مساءً', time: '4-8', emoji: '🌆', slots: '5 مواعيد فقط!' },
    { id: 'night', label: 'ليلاً', time: '8-12', emoji: '🌙', slots: '3 مواعيد فقط!' }
  ];

  const courseTypes = [
    { id: 'conversation', label: 'المحادثة', icon: MessageCircle, popular: true, desc: 'كسر حاجز الخوف والخجل', basePrice: 244, sessions: 12, duration: 40, details: ['كسر حاجز الخوف والخجل عند التحدث', 'تمارين تطبيقية ولعب أدوار ونقاشات واقعية', 'تصحيح فوري للأخطاء مع شرح واضح', '3 مستويات تدريجية - كل مستوى 4 أسابيع'] },
    { id: 'foundation', label: 'التأسيس', icon: BookOpen, popular: false, desc: 'ابدأ من الصفر بثقة', basePrice: 294, sessions: 15, duration: 40, details: ['بناء أساس قوي للمبتدئين تماماً', 'تكوين الجمل والنطق الصحيح', 'الاستماع والفهم السريع للمحادثات', 'تدريبات تطبيقية وتمارين تفاعلية'] },
    { id: 'ielts', label: 'IELTS', icon: Target, popular: false, desc: 'اجتياز قسم المحادثة بثقة', basePrice: 294, sessions: 15, duration: 40, details: ['تدريب على Part 1, Part 2, Part 3', 'محاكاة واقعية للاختبار Mock Interviews', 'تصحيح فوري وتحسين النطق', 'تعلم تعابير وتراكيب متقدمة لرفع العلامة'] },
    { id: 'kids', label: 'الأطفال', icon: Star, popular: false, desc: 'لهجة أمريكية وطلاقة', basePrice: 244, sessions: 12, duration: 40, details: ['تطوير لهجة أمريكية بالتقليد', 'زيادة الطلاقة والشجاعة للتحدث', 'تحسين المخزون اللغوي', 'اهتمام شخصي لتطوير اللغة'] },
    { id: 'embassy', label: 'مقابلة السفارة', icon: Building, popular: false, desc: 'تدريب عملي للمقابلة', basePrice: 36, sessions: 1, duration: 50, details: ['التعريف عن النفس والأسئلة الشائعة', 'شرح المستندات باختصار', 'نبرة الصوت ولغة الجسد والثقة', 'إجابات نموذجية مميزة وشخصية'] }
  ];

  const [showCourseDetails, setShowCourseDetails] = useState<string | null>(null);

  const trainerOptions = [
    { id: 'now', label: 'ابدأ فوراً!', desc: 'احجز مقعدك الآن - 7 مقاعد متبقية', icon: Rocket, urgency: true },
    { id: 'wait', label: 'سجل اهتمامك', desc: 'احصل على خصم 40% عند الإطلاق', icon: Clock, urgency: false }
  ];

  const plans = [
    { id: 'individual', name: 'فردي', basePrice: 262, sessions: 12, friendsRequired: 0, icon: User, benefit: 'اهتمام شخصي كامل' },
    { id: 'duo', name: 'ثنائي', basePrice: 217, sessions: 12, friendsRequired: 1, popular: true, icon: Users, benefit: 'وفر 17% + تعلم مع صديق', savings: 45 },
    { id: 'group', name: 'جماعي', basePrice: 174, sessions: 12, friendsRequired: 4, icon: Users, benefit: 'وفر 33% + جو تفاعلي', savings: 88 }
  ];

  const durations = [
    { id: '1', label: 'شهر', months: 1, discount: 0, tag: 'للتجربة' },
    { id: '2', label: 'شهرين', months: 2, discount: 5, tag: 'الأكثر شيوعاً' },
    { id: '3', label: '3 أشهر', months: 3, discount: 10, tag: 'توفير جيد' },
    { id: '12', label: 'سنة كاملة', months: 12, discount: 25, tag: 'أفضل قيمة! 🔥' }
  ];

  const paymentMethods = [
    { id: 'cliq', label: 'CliQ', desc: 'تحويل فوري وآمن', icon: Smartphone, recommended: true },
    { id: 'wallet', label: 'محفظة إلكترونية', desc: 'زين كاش، أورانج', icon: Wallet, recommended: false },
    { id: 'card', label: 'بطاقة ائتمان', desc: 'Visa, Mastercard', icon: CreditCard, recommended: false },
    { id: 'bank', label: 'تحويل بنكي', desc: 'Western Union', icon: Building, recommended: false }
  ];

  const preLaunchCouponExpiry = new Date('2026-03-01T23:59:59');
  const isPreLaunchCouponValid = new Date() <= preLaunchCouponExpiry;
  
  const coupons: { [key: string]: { discount: number; expiry?: Date } } = { 
    'PRELAUNCH40': { discount: 40, expiry: preLaunchCouponExpiry },
    'ARWITHEN': { discount: 50 }, 
    'EARLY50': { discount: 50 }, 
    'WELCOME20': { discount: 20 }, 
    'FRIEND15': { discount: 15 }, 
    'START10': { discount: 10 } 
  };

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
    
    const assessmentFee = formData.wantsAssessment ? 6 : 0;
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

  const applyCoupon = () => {
    const code = formData.couponCode.toUpperCase().trim();
    const coupon = coupons[code];
    if (coupon) {
      if (coupon.expiry && new Date() > coupon.expiry) {
        return;
      }
      setFormData(prev => ({ ...prev, couponApplied: true, couponDiscount: coupon.discount }));
    }
  };

  const updateFriend = (index: number, field: 'name' | 'phone', value: string) => {
    setFormData(prev => ({
      ...prev,
      friends: prev.friends.map((f, i) => i === index ? { ...f, [field]: value } : f)
    }));
  };

  const canProceedStep1 = formData.level && formData.dream;
  const canProceedStep2 = formData.studyTime && formData.courseType && formData.trainerPreference;
  const canProceedStep3Wait = formData.name && formData.email && formData.phone;
  const canProceedStep6 = formData.paymentMethod && formData.name && formData.email && formData.phone && acceptTerms;

  const checkFriendsValid = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    if (!plan || plan.friendsRequired === 0) return true;
    return formData.friends.length === plan.friendsRequired && formData.friends.every(f => f.name.trim() && f.phone.trim());
  };

  const nextStep = () => {
    const max = formData.trainerPreference === 'wait' ? 4 : 6;
    if (currentStep < max) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    navigate(formData.trainerPreference === 'wait' ? '/welcome?type=early' : '/welcome?type=registered');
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

  const SummaryCard = () => {
    const pricing = getOrderPricing();
    
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sketch-card-primary p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-primary-100 sketch-border-sm border-primary-500 flex items-center justify-center">
            <Pencil className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-sketch-ink">ملخص طلبك</h3>
          </div>
        </div>

        <div className="space-y-2 mb-4 text-sm">
          {formData.level && (
            <div className="flex items-center justify-between py-1.5 border-b border-dashed border-gray-200">
              <span className="text-sketch-pencil">المستوى</span>
              <span className="font-bold text-sketch-ink">{levels.find(l => l.id === formData.level)?.label}</span>
            </div>
          )}
          {formData.courseType && (
            <div className="flex items-center justify-between py-1.5 border-b border-dashed border-gray-200">
              <span className="text-sketch-pencil">الكورس</span>
              <div className="text-left">
                <span className="font-bold text-sketch-ink">{pricing.courseLabel}</span>
                <span className="text-xs text-primary-500 mr-1">({pricing.courseBasePrice} $/شهر)</span>
              </div>
            </div>
          )}
          {formData.selectedPlan && (
            <div className="flex items-center justify-between py-1.5 border-b border-dashed border-gray-200">
              <span className="text-sketch-pencil">نوع التعلم</span>
              <span className="font-bold text-sketch-ink">{pricing.planLabel}</span>
            </div>
          )}
          {!pricing.isIndividual && pricing.participantCount > 1 && (
            <div className="flex items-center justify-between py-1.5 border-b border-dashed border-gray-200">
              <span className="text-sketch-pencil">عدد المشتركين</span>
              <span className="font-bold text-sketch-ink">{pricing.participantCount} أشخاص</span>
            </div>
          )}
          {formData.packageDuration && (
            <div className="flex items-center justify-between py-1.5 border-b border-dashed border-gray-200">
              <span className="text-sketch-pencil">المدة</span>
              <span className="font-bold text-sketch-ink">{durations.find(d => d.id === formData.packageDuration)?.label}</span>
            </div>
          )}
        </div>

        {formData.courseType && (
          <div className="bg-gray-50 sketch-border-sm p-3 mb-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-sketch-pencil">السعر الأساسي ({pricing.participantCount} أشخاص × {pricing.months} شهر)</span>
              <span className="text-sketch-ink">{pricing.subtotalAll} $</span>
            </div>
            
            {pricing.friendsDiscountAmount > 0 && (
              <div className="flex justify-between text-success-600">
                <span>خصم الأصدقاء ({pricing.friendsDiscountPercent}%)</span>
                <span>- {pricing.friendsDiscountAmount} $</span>
              </div>
            )}
            
            {pricing.durationDiscountAmount > 0 && (
              <div className="flex justify-between text-success-600">
                <span>خصم المدة ({pricing.durationDiscountPercent}%)</span>
                <span>- {pricing.durationDiscountAmount} $</span>
              </div>
            )}
            
            {pricing.couponDiscountAmount > 0 && (
              <div className="flex justify-between text-gold-600">
                <span>كوبون الخصم ({pricing.couponDiscountPercent}%)</span>
                <span>- {pricing.couponDiscountAmount} $</span>
              </div>
            )}
            
            {pricing.assessmentFee > 0 && (
              <div className="flex justify-between text-secondary-600">
                <span>جلسة التقييم</span>
                <span>+ {pricing.assessmentFee} $</span>
              </div>
            )}
          </div>
        )}

        {formData.courseType && (
          <div className="bg-success-50 sketch-border-sm border-success-500 p-4 text-center">
            <span className="text-sketch-pencil text-xs">الإجمالي</span>
            <div className="text-2xl font-bold text-success-600">{pricing.finalTotal} <span className="text-sm">$</span></div>
            {pricing.totalSavings > 0 && (
              <p className="text-xs text-success-500 mt-1">وفرت {pricing.totalSavings} $! 🎉</p>
            )}
          </div>
        )}

        <div className="mt-4 space-y-1.5">
          {['ضمان استرداد 100%', 'دعم على مدار الساعة'].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-sketch-pencil">
              <CheckCircle className="w-3.5 h-3.5 text-success-500" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </motion.div>
    );
  };

  const [couponCopied, setCouponCopied] = useState(false);

  const EarlyBirdCard = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sketch-card p-6 bg-gradient-to-br from-gold-50 to-secondary-50 border-gold-400"
    >
      <div className="text-center mb-5">
        <span className="inline-block sketch-badge-gold text-xs mb-3">عرض حصري للمسجلين المبكرين</span>
        <h3 className="font-bold text-xl text-sketch-ink mb-1">احصل على العضوية المميزة! 🎁</h3>
        <p className="text-sm text-sketch-pencil">سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية لن تتكرر</p>
      </div>

      {isPreLaunchCouponValid && (
        <motion.div 
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="mb-5 p-4 bg-gradient-to-r from-primary-500 to-primary-600 sketch-border border-primary-700 text-white text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute -top-4 -left-4 w-16 h-16 border-4 border-white rounded-full"></div>
            <div className="absolute -bottom-4 -right-4 w-20 h-20 border-4 border-white rounded-full"></div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span className="text-sm font-bold">عرض ما قبل الإطلاق 🚀</span>
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-3xl font-bold tracking-wider mb-2 font-mono">PRELAUNCH40</div>
            <div className="inline-block bg-white text-primary-600 px-3 py-1 rounded-full text-sm font-bold mb-2">
              خصم 40% على جميع الدورات!
            </div>
            <div className="text-xs opacity-90 mb-3">
              ⏰ ينتهي العرض: 1 مارس 2026
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText('PRELAUNCH40');
                setCouponCopied(true);
                setTimeout(() => setCouponCopied(false), 2000);
              }}
              className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all border border-white/30"
            >
              {couponCopied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">تم النسخ!</span>
                </>
              ) : (
                <>
                  <span className="text-sm font-medium">انسخ الكود الآن</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}

      <div className="space-y-3 mb-5">
        {[
          { icon: Crown, text: 'عضوية مميزة لمدة سنة كاملة' },
          { icon: Percent, text: 'خصومات حصرية تصل إلى 40% على الباقات' },
          { icon: Star, text: 'أولوية الحجز مع أفضل المدربين' },
          { icon: MessageCircle, text: 'جلسة تعارف مع المدرب' },
          { icon: Sparkles, text: 'شارة "رائد" المميزة على ملفك الشخصي' },
          { icon: Shield, text: 'دعم فني أولوي على مدار الساعة' }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3 bg-white sketch-border-sm p-3">
            <div className="w-8 h-8 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center flex-shrink-0">
              <item.icon className="w-4 h-4 text-gold-600" />
            </div>
            <span className="text-sm text-sketch-ink font-medium">{item.text}</span>
          </div>
        ))}
      </div>

      <div className="bg-success-50 sketch-border-sm border-success-400 p-4 text-center">
        <p className="text-success-700 font-bold text-sm">احصل على العضوية المميزة الآن</p>
        <p className="text-xs text-success-600 mt-1">سجل الآن واحجز مقعدك!</p>
      </div>
    </motion.div>
  );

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

        <PublicNavbar showRegisterButton={false} />

        <div className="relative z-10 container mx-auto px-4 pt-20 sm:pt-24 min-h-screen flex flex-col">
        <div className="flex-1 flex items-start sm:items-center justify-center py-2 sm:py-4">
          <div className="w-full max-w-6xl grid lg:grid-cols-3 gap-4 sm:gap-8">
            <div className="lg:col-span-2 order-1">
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
                    {currentStep === 1 && '🎯 رحلتك تبدأ هنا!'}
                    {currentStep === 2 && '⏰ نحجز لك أفضل وقت'}
                    {currentStep === 3 && formData.trainerPreference === 'now' && '🎁 هدية حصرية لك!'}
                    {currentStep === 3 && formData.trainerPreference === 'wait' && '🌟 انضم لقائمة الانتظار VIP'}
                    {currentStep === 4 && formData.trainerPreference === 'now' && '💎 اختر استثمارك في نفسك'}
                    {currentStep === 4 && formData.trainerPreference === 'wait' && '🎉 تهانينا! أنت على القائمة'}
                    {currentStep === 5 && '🔥 خصم إضافي؟ لماذا لا!'}
                    {currentStep === 6 && '🚀 خطوة واحدة للانطلاق!'}
                  </motion.h2>
                  <p className="text-sketch-pencil text-xs sm:text-sm">
                    {currentStep === 1 && 'دقيقة واحدة فقط لنفهم احتياجاتك'}
                    {currentStep === 2 && 'المواعيد تنفد بسرعة!'}
                    {currentStep === 3 && formData.trainerPreference === 'now' && 'عرض ينتهي خلال 24 ساعة'}
                    {currentStep === 3 && formData.trainerPreference === 'wait' && 'احصل على مزايا حصرية'}
                    {currentStep === 4 && formData.trainerPreference === 'now' && 'استثمار صغير = نتائج كبيرة'}
                    {currentStep === 4 && formData.trainerPreference === 'wait' && 'سنتواصل معك قريباً'}
                    {currentStep === 5 && 'هل لديك كود خصم؟'}
                    {currentStep === 6 && 'دفع آمن 100% + ضمان استرداد'}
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
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                          {levels.map((level, i) => (
                            <motion.button
                              key={level.id}
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.08 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, level: level.id }))}
                              className={`option-sketch text-center p-2 sm:p-4 ${formData.level === level.id ? 'selected' : ''}`}
                            >
                              <div className="text-2xl sm:text-4xl mb-1 sm:mb-2">{level.emoji}</div>
                              <h4 className="font-bold text-sketch-ink text-xs sm:text-base">{level.label}</h4>
                              <p className="text-[10px] sm:text-xs text-sketch-pencil mt-0.5 sm:mt-1 hidden xs:block">{level.desc}</p>
                              <p className="text-[9px] sm:text-[10px] text-primary-500 font-medium mt-1 hidden sm:block">{level.students}</p>
                              {formData.level === level.id && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-1 left-1 sm:top-2 sm:left-2">
                                  <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6 text-primary-500" />
                                </motion.div>
                              )}
                            </motion.button>
                          ))}
                        </div>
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
                              <div className="text-xl sm:text-2xl mb-0.5 sm:mb-1">{time.emoji}</div>
                              <p className="font-bold text-xs sm:text-sm text-sketch-ink">{time.label}</p>
                              <p className="text-[10px] sm:text-xs text-sketch-pencil">{time.time}</p>
                              <p className={`text-[9px] sm:text-[10px] font-medium mt-1 ${time.id === 'evening' || time.id === 'night' ? 'text-accent-500' : 'text-success-500'}`}>{time.slots}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-bold text-sketch-ink mb-2 sm:mb-4">
                          <span className="sketch-highlight">ماذا تريد أن تتعلم؟</span>
                        </label>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                          {courseTypes.map((course, i) => (
                            <motion.div
                              key={course.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.06 }}
                              className="relative"
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowCourseDetails(showCourseDetails === course.id ? null : course.id);
                                }}
                                className="absolute top-2 left-2 z-10 w-6 h-6 bg-white sketch-border-sm border-gray-300 flex items-center justify-center hover:border-primary-400 hover:bg-primary-50 transition-all"
                              >
                                <HelpCircle className="w-4 h-4 text-gray-500" />
                              </button>
                              
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, courseType: course.id }))}
                                className={`w-full option-sketch flex flex-col items-center text-center p-4 ${formData.courseType === course.id ? 'selected' : ''}`}
                              >
                                {course.popular && (
                                  <span className="absolute -top-2 right-1/2 translate-x-1/2 sketch-badge text-[9px]">الأكثر طلباً</span>
                                )}
                                <div className={`w-12 h-12 mb-2 sketch-border-sm flex items-center justify-center ${course.popular ? 'bg-primary-100 border-primary-500' : 'bg-gray-100 border-gray-400'}`}>
                                  <course.icon className={`w-6 h-6 ${course.popular ? 'text-primary-600' : 'text-gray-600'}`} />
                                </div>
                                <span className="font-bold text-sketch-ink">{course.label}</span>
                                <span className="text-[10px] text-sketch-pencil">{course.desc}</span>
                                <div className="mt-2 bg-primary-50 sketch-border-sm border-primary-300 px-2 py-1">
                                  <span className="text-sm font-bold text-primary-600">{course.basePrice}</span>
                                  <span className="text-[10px] text-primary-500"> $</span>
                                </div>
                                <span className="text-[9px] text-sketch-pencil mt-1">{course.sessions} حصة × {course.duration} دقيقة</span>
                              </button>

                              <AnimatePresence>
                                {showCourseDetails === course.id && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute top-full left-0 right-0 mt-2 z-20 bg-white sketch-card p-4 shadow-lg"
                                  >
                                    <div className="flex items-center justify-between mb-3">
                                      <h4 className="font-bold text-sketch-ink text-sm">ماذا ستتعلم؟</h4>
                                      <button type="button" onClick={() => setShowCourseDetails(null)} className="text-gray-400 hover:text-gray-600">
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                    <ul className="space-y-2">
                                      {course.details.map((detail, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-xs text-sketch-pencil">
                                          <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                                          <span>{detail}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          ))}
                        </div>
                      </div>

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
                    <motion.div key="step3-offer" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div className={`sketch-card p-6 lg:p-8 ${formData.wantsAssessment ? 'border-primary-500 shadow-sketch-primary' : ''}`}>
                        <div className="flex items-start gap-4 mb-6">
                          <div className="w-16 h-16 bg-gold-100 sketch-border-sm border-gold-500 flex items-center justify-center">
                            <Gift className="w-8 h-8 text-gold-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-xl text-sketch-ink">جلسة التقييم المتخصصة</h3>
                              <span className="sketch-badge-danger">خصم 80%</span>
                            </div>
                            <p className="text-sketch-pencil">45 دقيقة مع مدرب محترف</p>
                          </div>
                          <div className="text-left">
                            <p className="text-sm text-sketch-pencil line-through">$33</p>
                            <p className="text-3xl font-bold text-primary-500">$7</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                          {['تحديد مستواك الحقيقي', 'خطة دراسة مخصصة', 'تقرير مفصل', 'خصم $7 من أول باقة'].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 bg-success-50 sketch-border-sm border-success-300 p-3">
                              <CheckCircle className="w-5 h-5 text-success-500 flex-shrink-0" />
                              <span className="text-sm text-sketch-ink">{item}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: true }))}
                            className={`flex-1 py-4 font-bold text-lg transition-all sketch-border ${
                              formData.wantsAssessment
                                ? 'bg-primary-500 text-white border-sketch-ink shadow-sketch'
                                : 'bg-white text-sketch-ink'
                            }`}
                          >
                            <span className="flex items-center justify-center gap-2">
                              <Heart className="w-5 h-5" />
                              نعم، أريد التقييم
                            </span>
                          </motion.button>
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: false }))}
                            className={`flex-1 py-4 font-bold text-lg transition-all sketch-border ${
                              !formData.wantsAssessment
                                ? 'bg-gray-500 text-white'
                                : 'bg-white text-sketch-pencil'
                            }`}
                          >
                            تخطي
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-2 text-success-600">
                          <Shield className="w-4 h-4" />
                          <span className="text-sm font-medium">ضمان استرداد كامل المبلغ</span>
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

                  {currentStep === 3 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step3-wait" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div className="grid gap-4">
                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-2">الاسم الكامل</label>
                          <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} className="sketch-input" placeholder="أدخل اسمك الكامل" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-2">البريد الإلكتروني</label>
                          <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} className="sketch-input" placeholder="example@email.com" dir="ltr" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-sketch-ink mb-2">رقم الهاتف</label>
                          <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} className="sketch-input" placeholder="07X XXX XXXX" dir="ltr" />
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} type="button" onClick={nextStep} disabled={!canProceedStep3Wait} className="flex-1 sketch-button py-4 disabled:opacity-50">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 4 && formData.trainerPreference === 'now' && (
                    <motion.div key="step4-plan" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink mb-4 flex items-center gap-2">
                          <span className="sketch-highlight">اختر نوع التعلم</span>
                          <span className="text-[10px] font-normal text-gold-600 bg-gold-50 px-2 py-0.5 sketch-border-sm border-gold-300">كل صديق = خصم إضافي!</span>
                        </label>
                        <div className="grid grid-cols-2 gap-4">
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
                            <h4 className="font-bold text-lg text-sketch-ink">فردي</h4>
                            <p className="text-xs text-sketch-pencil mt-1">تعلم بمفردك مع مدرب خاص</p>
                          </motion.button>

                          <motion.button
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, selectedPlan: 'friends', friends: prev.friends.length === 0 ? [{ name: '', phone: '' }] : prev.friends }))}
                            className={`relative option-sketch p-5 text-center ${formData.selectedPlan === 'friends' ? 'selected' : ''} border-primary-400 bg-primary-50/50`}
                          >
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 sketch-badge animate-bounce">الأكثر توفيراً!</div>
                            <div className="w-14 h-14 mx-auto mb-3 sketch-border-sm flex items-center justify-center bg-primary-100 border-primary-500">
                              <Users className="w-7 h-7 text-primary-600" />
                            </div>
                            <h4 className="font-bold text-lg text-sketch-ink">أصدقاء</h4>
                            <p className="text-xs text-sketch-pencil mt-1">تعلم مع أصدقائك واحصل على خصم</p>
                          </motion.button>
                        </div>
                      </div>

                      {formData.selectedPlan === 'friends' && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="sketch-card p-5 bg-primary-50/30 border-primary-300"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h4 className="font-bold text-sketch-ink flex items-center gap-2">
                                <Users className="w-5 h-5 text-primary-500" />
                                عدد الأصدقاء
                              </h4>
                              <p className="text-xs text-sketch-pencil">الحد الأقصى 5 أصدقاء (6 أشخاص بما فيهم أنت)</p>
                            </div>
                            <div className="flex items-center gap-2 bg-success-50 sketch-border-sm border-success-300 px-3 py-1">
                              <Percent className="w-4 h-4 text-success-600" />
                              <span className="font-bold text-success-600">{formData.friends.length * 5}% خصم</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 mb-4">
                            {[1, 2, 3, 4, 5].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => {
                                  const newFriends = Array(num).fill(null).map((_, i) => formData.friends[i] || { name: '', phone: '' });
                                  setFormData(prev => ({ ...prev, friends: newFriends }));
                                }}
                                className={`w-10 h-10 sketch-border-sm font-bold text-lg transition-all ${
                                  formData.friends.length === num 
                                    ? 'bg-primary-500 text-white border-primary-600' 
                                    : 'bg-white text-sketch-ink border-gray-300 hover:border-primary-400'
                                }`}
                              >
                                {num}
                              </button>
                            ))}
                          </div>

                          {formData.friends.length > 0 && formData.friends.length < 5 && (
                            <div className="bg-gold-50 sketch-border-sm border-gold-300 p-3 mb-4 flex items-center gap-2">
                              <Plus className="w-5 h-5 text-gold-600" />
                              <span className="text-sm text-gold-700 font-medium">
                                أضف صديقاً آخر واحصل على خصم إضافي 5%
                              </span>
                            </div>
                          )}

                          <div className="space-y-3">
                            {formData.friends.map((friend, index) => (
                              <div key={index} className="flex gap-3">
                                <div className="w-8 h-8 flex-shrink-0 sketch-border-sm bg-primary-100 border-primary-400 flex items-center justify-center font-bold text-primary-600">
                                  {index + 1}
                                </div>
                                <input 
                                  type="text" 
                                  value={friend.name} 
                                  onChange={(e) => updateFriend(index, 'name', e.target.value)} 
                                  placeholder={`اسم الصديق ${index + 1}`} 
                                  className="flex-1 sketch-input" 
                                />
                                <input 
                                  type="tel" 
                                  value={friend.phone} 
                                  onChange={(e) => updateFriend(index, 'phone', e.target.value)} 
                                  placeholder="رقم الهاتف" 
                                  className="flex-1 sketch-input" 
                                  dir="ltr" 
                                />
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {formData.selectedPlan && formData.courseType && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="sketch-card p-5 bg-gradient-to-br from-success-50 to-primary-50 border-success-400"
                        >
                          {(() => {
                            const pricing = getOrderPricing();
                            const pricePerPersonPerMonth = pricing.participantCount > 0 && pricing.months > 0
                              ? Math.round(pricing.afterFriendsDiscount / pricing.participantCount / pricing.months)
                              : pricing.courseBasePrice;
                            const savedPerPersonPerMonth = pricing.courseBasePrice - pricePerPersonPerMonth;
                            
                            return (
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm text-sketch-pencil">السعر للفرد الواحد / شهر</p>
                                  <div className="flex items-center gap-3">
                                    {pricing.friendsDiscountPercent > 0 && (
                                      <span className="text-xl text-gray-400 line-through">${pricing.courseBasePrice}</span>
                                    )}
                                    <span className="text-3xl font-bold text-primary-600">
                                      ${pricePerPersonPerMonth}
                                    </span>
                                  </div>
                                </div>
                                {pricing.friendsDiscountPercent > 0 && (
                                  <div className="text-left">
                                    <div className="sketch-badge-success px-3 py-1">
                                      خصم {pricing.friendsDiscountPercent}% = ${savedPerPersonPerMonth} وفرت!
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </motion.div>
                      )}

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

                  {currentStep === 4 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step4-wait-confirm" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="sketch-card p-6 bg-secondary-50 border-secondary-300">
                          <h4 className="font-bold text-sketch-ink mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-secondary-500" />
                            مزاياك الحصرية
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            {['خصم 40% عند الإطلاق', 'أولوية اختيار المدرب', 'عضوية بريميوم حصرية', 'الوصول المبكر للميزات'].map((item, i) => (
                              <div key={i} className="flex items-center gap-2 bg-white sketch-border-sm p-3">
                                <CheckCircle className="w-5 h-5 text-success-500" />
                                <span className="text-sm text-sketch-ink">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 sketch-card hover:shadow-sketch-lg transition-all">
                          <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 mt-0.5" />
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

                  {currentStep === 5 && formData.trainerPreference === 'now' && (
                    <motion.div key="step5-coupon" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }} className="space-y-6">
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

                      <div className="sketch-card bg-primary-500 text-white p-6 border-sketch-ink">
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

                  {currentStep === 6 && formData.trainerPreference === 'now' && (
                    <motion.div key="step6-payment" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="الاسم الكامل" className="sketch-input md:col-span-2" />
                          <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="البريد الإلكتروني" className="sketch-input" dir="ltr" />
                          <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} placeholder="رقم الهاتف" className="sketch-input" dir="ltr" />
                        </div>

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
                                <a href="https://wa.me/962791234567" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-success-300 bg-success-50 hover:bg-success-100 transition-colors">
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
                                  <span className="font-bold text-lg text-gold-700 font-mono">0791234567</span>
                                  <button type="button" onClick={() => navigator.clipboard.writeText('0791234567')} className="text-gold-500 hover:text-gold-700 p-1">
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
                                <a href="https://wa.me/962791234567" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 p-4 sketch-border-sm border-success-300 bg-success-50 hover:bg-success-100 transition-colors">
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
                            <input type="text" value={formData.cardNumber} onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 16); setFormData(prev => ({ ...prev, cardNumber: v.replace(/(\d{4})/g, '$1 ').trim() })); }} placeholder="رقم البطاقة" className="sketch-input" dir="ltr" />
                            <div className="grid grid-cols-2 gap-3">
                              <input type="text" value={formData.cardExpiry} onChange={(e) => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2); setFormData(prev => ({ ...prev, cardExpiry: v })); }} placeholder="MM/YY" className="sketch-input" dir="ltr" />
                              <input type="text" value={formData.cardCvv} onChange={(e) => setFormData(prev => ({ ...prev, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="CVV" className="sketch-input" dir="ltr" />
                            </div>
                            <input type="text" value={formData.cardName} onChange={(e) => setFormData(prev => ({ ...prev, cardName: e.target.value }))} placeholder="الاسم على البطاقة" className="sketch-input" dir="ltr" />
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
                              <a href="https://wa.me/962791234567" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-success-500 text-white px-4 py-2 sketch-border-sm border-success-600 hover:bg-success-600 transition-colors">
                                <MessageCircle className="w-4 h-4" />
                                <span>تواصل عبر WhatsApp</span>
                              </a>
                            </div>
                          </motion.div>
                        )}

                        <div className="sketch-card bg-success-500 text-white p-5 border-success-700">
                          <div className="flex items-center justify-between">
                            <span>المبلغ المطلوب</span>
                            <span className="text-3xl font-bold">{calculatePrice()} $</span>
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 sketch-card hover:shadow-sketch-lg transition-all">
                          <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 mt-0.5" />
                          <span className="text-sm text-sketch-ink">
                            أوافق على <Link to="/terms" className="text-primary-500 underline font-bold">الشروط</Link> و<Link to="/privacy" className="text-primary-500 underline font-bold">سياسة الخصوصية</Link>
                          </span>
                        </label>

                        <div className="flex gap-4">
                          <button type="button" onClick={prevStep} className="flex-1 sketch-button-secondary py-4 flex items-center justify-center gap-2">
                            <ChevronRight className="w-5 h-5" /> السابق
                          </button>
                          <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} type="submit" disabled={!canProceedStep6 || isLoading} className="flex-1 sketch-button-success py-4 font-bold disabled:opacity-50">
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

            <div className="hidden lg:block">
              {(formData.selectedPlan || formData.wantsAssessment) && formData.trainerPreference === 'now' ? <SummaryCard /> : <EarlyBirdCard />}

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 sketch-card p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-gold-500" />
                  <h4 className="font-bold text-sketch-ink">ماذا يقول طلابنا</h4>
                </div>
                <div className="space-y-4">
                  {[
                    { text: 'بعد 3 أشهر، حصلت على وظيفة أحلامي!', name: 'سارة، الأردن' },
                    { text: 'اجتزت IELTS بدرجة 7.5', name: 'أحمد، مصر' }
                  ].map((review, i) => (
                    <div key={i} className="bg-gray-50 sketch-border-sm p-4">
                      <p className="text-sm text-sketch-ink mb-2">"{review.text}"</p>
                      <p className="text-xs text-sketch-pencil">- {review.name}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default Register;
