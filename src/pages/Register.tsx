import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, User, Phone, 
  GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, Award, CheckCircle,
  Sparkles, Zap, Clock, UserCheck,
  Calendar, Star, Briefcase, Plane,
  Users, Percent, CreditCard, MessageSquare,
  Trash2, Plus, Shield, FileText
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/ui/Logo';

interface Friend {
  name: string;
  phone: string;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    level: '',
    dream: '',
    studyTime: '',
    specialization: '',
    courseType: '',
    trainerPreference: '',
    selectedPlan: '',
    packageDuration: '',
    friends: [] as Friend[],
    couponCode: '',
    couponApplied: false,
    couponDiscount: 0,
    paymentMethod: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  const getTotalSteps = () => {
    if (formData.trainerPreference === 'wait') {
      return 7;
    }
    return 12;
  };

  const totalSteps = getTotalSteps();

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'أبدأ من الصفر', icon: '🌱' },
    { id: 'elementary', label: 'أساسي', desc: 'أعرف بعض الكلمات', icon: '📖' },
    { id: 'intermediate', label: 'متوسط', desc: 'أستطيع التحدث قليلاً', icon: '💬' },
    { id: 'advanced', label: 'متقدم', desc: 'أريد تحسين مهاراتي', icon: '🚀' }
  ];

  const dreams = [
    { 
      id: 'career', 
      label: 'التطور الوظيفي', 
      desc: 'اجتاز مقابلات العمل وتقدم في مسيرتك المهنية بثقة',
      icon: 'briefcase',
      gradient: 'from-pink-400 via-pink-500 to-purple-500'
    },
    { 
      id: 'study_abroad', 
      label: 'الدراسة في الخارج', 
      desc: 'احصل على القبول الجامعي وحقق حلمك بالدراسة في أفضل الجامعات العالمية',
      icon: 'graduation',
      gradient: 'from-purple-500 via-purple-600 to-indigo-600'
    },
    { 
      id: 'personal', 
      label: 'التطوير الشخصي', 
      desc: 'طور مهاراتك وثقتك بنفسك وافتح آفاقاً جديدة',
      icon: 'star',
      gradient: 'from-emerald-400 via-green-500 to-teal-500'
    },
    { 
      id: 'travel', 
      label: 'السفر والهجرة', 
      desc: 'استعد للسفر والتواصل بثقة في أي مكان حول العالم',
      icon: 'plane',
      gradient: 'from-cyan-400 via-sky-500 to-blue-500'
    }
  ];

  const studyTimes = [
    { id: 'morning', label: 'صباحاً', desc: '8:00 - 12:00', icon: '🌅' },
    { id: 'afternoon', label: 'ظهراً', desc: '12:00 - 4:00', icon: '☀️' },
    { id: 'evening', label: 'مساءً', desc: '4:00 - 8:00', icon: '🌆' },
    { id: 'night', label: 'ليلاً', desc: '8:00 - 12:00', icon: '🌙' }
  ];

  const specializations = [
    { id: 'medicine', label: 'الطب والصحة', icon: '🏥' },
    { id: 'engineering', label: 'الهندسة', icon: '⚙️' },
    { id: 'business', label: 'إدارة الأعمال', icon: '💼' },
    { id: 'it', label: 'تكنولوجيا المعلومات', icon: '💻' },
    { id: 'education', label: 'التعليم', icon: '📚' },
    { id: 'law', label: 'القانون', icon: '⚖️' },
    { id: 'arts', label: 'الفنون والإعلام', icon: '🎨' },
    { id: 'other', label: 'أخرى', icon: '📋' }
  ];

  const courseTypes = [
    { 
      id: 'conversation', 
      label: 'المحادثة', 
      desc: 'تحدث بطلاقة وثقة في المواقف اليومية',
      icon: '💬',
      popular: true
    },
    { 
      id: 'ielts', 
      label: 'IELTS', 
      desc: 'استعد للامتحان واحصل على الدرجة المطلوبة',
      icon: '📝',
      popular: false
    },
    { 
      id: 'toefl', 
      label: 'TOEFL', 
      desc: 'تأهل للقبول في الجامعات الأمريكية',
      icon: '🎓',
      popular: false
    },
    { 
      id: 'business', 
      label: 'الإنجليزية للأعمال', 
      desc: 'أتقن لغة الأعمال والمراسلات الرسمية',
      icon: '💼',
      popular: false
    },
    { 
      id: 'general', 
      label: 'الإنجليزية العامة', 
      desc: 'أسس قوية في القراءة والكتابة والاستماع',
      icon: '📚',
      popular: false
    }
  ];

  const trainerOptions = [
    { 
      id: 'now', 
      label: 'أريد مدرب الآن', 
      desc: 'ابدأ التعلم مباشرة مع مدرب متخصص',
      icon: UserCheck,
      color: 'from-green-500 to-green-600'
    },
    { 
      id: 'wait', 
      label: 'أفضل الانتظار', 
      desc: 'أعلمني عند إطلاق المنصة الكاملة',
      icon: Clock,
      color: 'from-blue-500 to-blue-600'
    }
  ];

  const plans = [
    {
      id: 'individual',
      name: 'الدروس الفردية',
      basePrice: 150,
      sessions: 12,
      popular: false,
      friendsRequired: 0,
      features: [
        'جلسات فردية مخصصة',
        'مرونة في تحديد المواعيد',
        'تركيز على احتياجاتك الخاصة',
        'مواد تعليمية شاملة'
      ]
    },
    {
      id: 'duo',
      name: 'خطة شخصين',
      basePrice: 125,
      sessions: 12,
      popular: true,
      friendsRequired: 1,
      features: [
        'جلسات لشخصين',
        'مرونة في تحديد المواعيد',
        'بيئة تعليمية محفزة',
        'مواد تعليمية شاملة'
      ]
    },
    {
      id: 'group',
      name: 'الدروس الجماعية',
      basePrice: 100,
      sessions: 12,
      popular: false,
      friendsRequired: 4,
      features: [
        'مجموعات صغيرة (3-5 طلاب)',
        'جدول ثابت للجلسات',
        'تفاعل مع زملاء التعلم',
        'مواد تعليمية شاملة'
      ]
    }
  ];

  const durations = [
    { id: '1', label: 'شهر واحد', months: 1, discount: 0 },
    { id: '2', label: 'شهرين', months: 2, discount: 5 },
    { id: '3', label: '3 أشهر', months: 3, discount: 10 }
  ];

  const paymentMethods = [
    { 
      id: 'cash', 
      label: 'الدفع نقداً', 
      desc: 'ادفع نقداً عند الحضور أو عبر التحويل البنكي',
      icon: CreditCard
    },
    { 
      id: 'contact', 
      label: 'تواصل معنا', 
      desc: 'سنتواصل معك لتحديد طريقة الدفع المناسبة',
      icon: MessageSquare
    }
  ];

  const validCoupons: { [key: string]: number } = {
    'EARLY50': 50,
    'WELCOME20': 20,
    'FRIEND15': 15
  };

  const features = [
    { icon: BookOpen, text: 'دروس قصيرة ومركزة', subtext: '15 دقيقة يومياً تكفي' },
    { icon: MessageCircle, text: 'محادثات مع متحدثين أصليين', subtext: 'مواقف حقيقية' },
    { icon: Award, text: 'شهادات معترف بها', subtext: 'أضفها لسيرتك الذاتية' },
    { icon: Zap, text: 'نتائج خلال 30 يوم', subtext: 'أو نعيد لك أموالك' }
  ];

  const testimonials = [
    { name: 'سارة', country: 'الأردن', text: 'بعد 3 أشهر، حصلت على وظيفة أحلامي!' },
    { name: 'أحمد', country: 'السعودية', text: 'اجتزت IELTS بدرجة 7.5' },
    { name: 'نور', country: 'الإمارات', text: 'أصبحت أتحدث بثقة في اجتماعات العمل' }
  ];

  const trustSignals = [
    'بدون التزام — ألغِ في أي وقت',
    'ضمان استرداد الأموال خلال 14 يوم',
    'دعم فني متاح 7 أيام في الأسبوع',
    'خصوصيتك محمية 100%'
  ];

  const getStepLabels = () => {
    if (formData.trainerPreference === 'wait') {
      return ['مستواك', 'أوقاتك', 'أحلامك', 'الكورس', 'المدرب', 'معلوماتك', 'السياسة'];
    }
    return ['مستواك', 'أوقاتك', 'أحلامك', 'الكورس', 'المدرب', 'العرض', 'الباقة', 'الأصدقاء', 'الخصم', 'الدفع', 'السياسة', 'تأكيد'];
  };

  const stepLabels = getStepLabels();

  const trainerPolicy = `
سياسة التسجيل مع المدرب

1. الالتزام بالمواعيد:
   - يجب الالتزام بمواعيد الجلسات المحددة
   - في حال الرغبة بتغيير الموعد، يرجى الإبلاغ قبل 24 ساعة على الأقل
   - التأخر المتكرر قد يؤثر على استمرارية الحجز

2. سياسة الإلغاء:
   - يمكن إلغاء الجلسة قبل 24 ساعة دون أي رسوم
   - الإلغاء قبل أقل من 24 ساعة يحتسب كجلسة مستخدمة
   - عدم الحضور دون إبلاغ يحتسب كجلستين

3. الدفع:
   - يتم الدفع مقدماً للباقة كاملة
   - لا يمكن استرداد المبلغ بعد البدء بالجلسات
   - يمكن تجميد الباقة لمدة أسبوعين كحد أقصى

4. حقوقك:
   - الحصول على جلسة تعويضية في حال إلغاء المدرب
   - طلب تغيير المدرب مرة واحدة خلال الباقة
   - الحصول على شهادة إتمام عند انتهاء الباقة

5. التزاماتك:
   - الالتزام بأداء الواجبات والتدريبات
   - التعامل باحترام مع المدربين
   - عدم مشاركة مواد الدورة مع آخرين
  `;

  const memberPolicy = `
سياسة العضوية المبكرة

1. مزايا العضوية المبكرة:
   - عضوية مميزة مجانية لمدة سنة كاملة
   - خصومات حصرية تصل إلى 50% على الباقات
   - أولوية الحجز مع أفضل المدربين
   - شارة "رائد" المميزة على ملفك الشخصي

2. التواصل:
   - سنتواصل معك عبر البريد الإلكتروني عند إطلاق المنصة
   - يمكنك إلغاء الاشتراك في أي وقت
   - بياناتك محمية ولن تُشارك مع أطراف ثالثة

3. حقوقك:
   - الحصول على جميع المزايا المذكورة عند الإطلاق
   - الوصول المبكر للميزات الجديدة
   - دعم فني أولوي

4. ملاحظات:
   - العضوية المبكرة مجانية ولا تتطلب أي دفع
   - الخصومات تطبق على أول باقة تشتريها
   - المزايا قابلة للتغيير قبل الإطلاق الرسمي
  `;

  const calculatePrice = () => {
    const selectedPlanData = plans.find(p => p.id === formData.selectedPlan);
    const selectedDuration = durations.find(d => d.id === formData.packageDuration);
    
    if (!selectedPlanData || !selectedDuration) return 0;
    
    let price = selectedPlanData.basePrice * selectedDuration.months;
    
    if (selectedDuration.discount > 0) {
      price = price * (1 - selectedDuration.discount / 100);
    }
    
    if (formData.couponApplied && formData.couponDiscount > 0) {
      price = price * (1 - formData.couponDiscount / 100);
    }
    
    return Math.round(price);
  };

  const applyCoupon = () => {
    const discount = validCoupons[formData.couponCode.toUpperCase()];
    if (discount) {
      setFormData(prev => ({
        ...prev,
        couponApplied: true,
        couponDiscount: discount
      }));
    } else {
      alert('كود الخصم غير صالح');
    }
  };

  const removeCoupon = () => {
    setFormData(prev => ({
      ...prev,
      couponCode: '',
      couponApplied: false,
      couponDiscount: 0
    }));
  };

  const addFriend = () => {
    const selectedPlanData = plans.find(p => p.id === formData.selectedPlan);
    const maxFriends = selectedPlanData?.friendsRequired || 0;
    
    if (formData.friends.length < maxFriends) {
      setFormData(prev => ({
        ...prev,
        friends: [...prev.friends, { name: '', phone: '' }]
      }));
    }
  };

  const removeFriend = (index: number) => {
    setFormData(prev => ({
      ...prev,
      friends: prev.friends.filter((_, i) => i !== index)
    }));
  };

  const updateFriend = (index: number, field: 'name' | 'phone', value: string) => {
    setFormData(prev => ({
      ...prev,
      friends: prev.friends.map((friend, i) => 
        i === index ? { ...friend, [field]: value } : friend
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      alert('يجب الموافقة على السياسة والشروط');
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      navigate('/login');
    }, 2000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      if (currentStep === 5 && formData.trainerPreference === 'wait') {
        setCurrentStep(6);
      } else if (currentStep === 8 && formData.selectedPlan === 'individual') {
        setCurrentStep(10);
      } else {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      if (currentStep === 6 && formData.trainerPreference === 'wait') {
        setCurrentStep(5);
      } else if (currentStep === 10 && formData.selectedPlan === 'individual') {
        setCurrentStep(8);
      } else {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const canProceedStep1 = formData.level !== '';
  const canProceedStep2 = formData.studyTime !== '' && formData.specialization !== '';
  const canProceedStep3 = formData.dream !== '';
  const canProceedStep4 = formData.courseType !== '';
  const canProceedStep5 = formData.trainerPreference !== '';
  const canProceedStep6Offer = true;
  const canProceedStep7 = formData.selectedPlan !== '' && formData.packageDuration !== '';
  
  const canProceedStep8Friends = () => {
    const selectedPlanData = plans.find(p => p.id === formData.selectedPlan);
    if (!selectedPlanData || selectedPlanData.friendsRequired === 0) return true;
    
    const validFriends = formData.friends.filter(f => f.name.trim() && f.phone.trim());
    return validFriends.length >= selectedPlanData.friendsRequired;
  };
  
  const canProceedStep10 = formData.paymentMethod !== '';
  const canSubmitFinal = formData.name && formData.email && formData.phone && acceptTerms;

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0
    })
  };

  const renderProgressBar = () => {
    const displaySteps = formData.trainerPreference === 'wait' ? 7 : 12;
    const currentDisplayStep = formData.trainerPreference === 'wait' 
      ? (currentStep <= 5 ? currentStep : currentStep === 6 ? 6 : 7)
      : currentStep;

    return (
      <div className="bg-gray-50 dark:bg-dark-700 px-6 py-5">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            التسجيل المسبق
          </h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            الخطوة {currentDisplayStep} من {displaySteps}
          </span>
        </div>
        <div className="flex gap-1">
          {[...Array(displaySteps)].map((_, index) => (
            <div
              key={index}
              className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                index + 1 <= currentDisplayStep 
                  ? 'bg-primary-500' 
                  : 'bg-gray-200 dark:bg-dark-600'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400 overflow-x-auto">
          {stepLabels.slice(0, Math.min(6, stepLabels.length)).map((label, index) => (
            <span 
              key={index}
              className={`${currentDisplayStep >= index + 1 ? 'text-primary-500 font-medium' : ''} whitespace-nowrap px-1`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8">
        
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex lg:w-2/5 flex-col justify-center"
        >
          <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl p-8 text-white shadow-2xl">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-5">
                <Logo size="lg" className="w-10 h-10 filter brightness-0 invert" />
              </div>
              <h2 className="text-3xl font-bold mb-2">حوّل حلمك إلى واقع</h2>
              <p className="text-primary-100 text-base leading-relaxed">
                كن من <span className="font-bold text-white">أوائل المنضمين</span> واحصل على مزايا حصرية قبل إطلاق المنصة رسمياً.
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-3"
                >
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-medium text-sm block">{feature.text}</span>
                    <span className="text-primary-200 text-xs">{feature.subtext}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mb-6">
              <p className="text-sm font-medium mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-300" />
                ماذا يقول طلابنا؟
              </p>
              <div className="space-y-2">
                {testimonials.map((t, i) => (
                  <div key={i} className="text-xs bg-white/10 rounded-lg p-2">
                    <p className="text-primary-100">"{t.text}"</p>
                    <p className="text-primary-200 mt-1">— {t.name}، {t.country}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/20 pt-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {trustSignals.map((signal, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-300 flex-shrink-0" />
                    <span className="text-primary-100">{signal}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Award className="w-5 h-5" />
                <p className="font-bold">مزايا حصرية للمسجلين المبكرين</p>
              </div>
              <p className="text-xs text-white/90 leading-relaxed">
                عضوية مميزة لسنة كاملة + خصومات تصل إلى 50%
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full lg:w-3/5"
        >
          <div className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl overflow-hidden">
            {renderProgressBar()}

            <div className="p-6 md:p-8">
              <AnimatePresence mode="wait" custom={currentStep}>
                {currentStep === 1 && (
                  <motion.div
                    key="step1"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
                        <GraduationCap className="w-7 h-7 text-primary-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        من أين نبدأ معك؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        حدد مستواك الحالي لنخصص لك رحلة تعلم مثالية
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {levels.map((level, index) => (
                        <motion.button
                          key={level.id}
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, level: level.id }))}
                          className={`relative p-5 rounded-xl border-2 transition-all duration-300 text-right ${
                            formData.level === level.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          {formData.level === level.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 left-2"
                            >
                              <CheckCircle className="w-5 h-5 text-primary-500" />
                            </motion.div>
                          )}
                          <span className="text-2xl mb-2 block">{level.icon}</span>
                          <h3 className="font-bold text-gray-900 dark:text-white text-sm">
                            {level.label}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {level.desc}
                          </p>
                        </motion.button>
                      ))}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      disabled={!canProceedStep1}
                      className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                )}

                {currentStep === 2 && (
                  <motion.div
                    key="step2"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
                        <Clock className="w-7 h-7 text-purple-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        متى تحب أن تتعلم؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر الوقت المناسب لك وأخبرنا عن مجالك
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-primary-500" />
                        أوقاتك المفضلة
                      </h3>
                      <div className="grid grid-cols-4 gap-2">
                        {studyTimes.map((time) => (
                          <motion.button
                            key={time.id}
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setFormData(prev => ({ ...prev, studyTime: time.id }))}
                            className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                              formData.studyTime === time.id
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                            }`}
                          >
                            <span className="text-xl block mb-1">{time.icon}</span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white block">{time.label}</span>
                            <span className="text-[10px] text-gray-500">{time.desc}</span>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-dark-600">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-primary-500" />
                        تخصصك أو مجالك
                      </h3>
                      <div className="grid grid-cols-4 gap-2">
                        {specializations.map((spec) => (
                          <motion.button
                            key={spec.id}
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setFormData(prev => ({ ...prev, specialization: spec.id }))}
                            className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                              formData.specialization === spec.id
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                            }`}
                          >
                            <span className="text-xl block mb-1">{spec.icon}</span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white">{spec.label}</span>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep2}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 3 && (
                  <motion.div
                    key="step3"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center justify-center gap-2">
                        <span className="text-yellow-400">✨</span>
                        ما الذي يحفزك؟
                        <span className="text-yellow-400">✨</span>
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        أخبرنا عن حلمك وسنساعدك على تحقيقه خطوة بخطوة
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {dreams.map((dream, index) => (
                        <motion.button
                          key={dream.id}
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, dream: dream.id }))}
                          className={`relative p-5 rounded-2xl transition-all duration-300 text-right overflow-hidden ${
                            formData.dream === dream.id
                              ? 'ring-4 ring-primary-500 ring-offset-2'
                              : 'hover:scale-[1.02]'
                          }`}
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${dream.gradient}`} />
                          <div className="relative z-10 text-white">
                            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3">
                              {dream.icon === 'briefcase' && <Briefcase className="w-5 h-5" />}
                              {dream.icon === 'graduation' && <GraduationCap className="w-5 h-5" />}
                              {dream.icon === 'star' && <Star className="w-5 h-5" />}
                              {dream.icon === 'plane' && <Plane className="w-5 h-5" />}
                            </div>
                            <h3 className="font-bold text-base mb-1">
                              {dream.label}
                            </h3>
                            <p className="text-xs text-white/80 leading-relaxed">
                              {dream.desc}
                            </p>
                          </div>
                          {formData.dream === dream.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 left-2 z-20"
                            >
                              <CheckCircle className="w-6 h-6 text-white" />
                            </motion.div>
                          )}
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep3}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 4 && (
                  <motion.div
                    key="step4-course"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-5">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
                        <BookOpen className="w-7 h-7 text-purple-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        ما الذي تريد تعلمه؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر نوع الدورة التي تناسب احتياجاتك
                      </p>
                    </div>

                    <div className="grid gap-3">
                      {courseTypes.map((course, index) => (
                        <motion.button
                          key={course.id}
                          type="button"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          onClick={() => setFormData(prev => ({ ...prev, courseType: course.id }))}
                          className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-right flex items-center gap-4 ${
                            formData.courseType === course.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          {course.popular && (
                            <div className="absolute -top-2 left-4 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              الأكثر طلباً
                            </div>
                          )}
                          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                            {course.icon}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-0.5">
                              {course.label}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {course.desc}
                            </p>
                          </div>
                          {formData.courseType === course.id && (
                            <CheckCircle className="w-5 h-5 text-primary-500" />
                          )}
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep4}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 5 && (
                  <motion.div
                    key="step5-trainer"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-5">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-2xl mb-4">
                        <UserCheck className="w-7 h-7 text-green-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        متى تريد البدء؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر الوقت المناسب لبدء رحلتك التعليمية
                      </p>
                    </div>

                    <div className="space-y-3">
                      {trainerOptions.map((option, index) => (
                        <motion.button
                          key={option.id}
                          type="button"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, trainerPreference: option.id }))}
                          className={`w-full p-5 rounded-xl border-2 transition-all duration-300 text-right flex items-center gap-4 ${
                            formData.trainerPreference === option.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center`}>
                            <option.icon className="w-7 h-7 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                              {option.label}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {option.desc}
                            </p>
                          </div>
                          {formData.trainerPreference === option.id && (
                            <CheckCircle className="w-6 h-6 text-primary-500" />
                          )}
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep5}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 6 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step6-offer"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-5">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl mb-4">
                        <Sparkles className="w-7 h-7 text-white" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        عرض خاص للمسجلين الأوائل!
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        احصل على جلسة تقييم كاملة بسعر رمزي
                      </p>
                    </div>

                    <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border-2 border-amber-300 dark:border-amber-700">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                        عرض محدود
                      </div>
                      
                      <div className="text-center mb-4">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <span className="text-3xl font-bold text-gray-400 line-through">25 د.أ</span>
                          <span className="text-4xl font-bold text-green-600">5 د.أ</span>
                        </div>
                        <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                          وفر 80% — لفترة محدودة فقط!
                        </p>
                      </div>
                      
                      <div className="space-y-3 mt-4">
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span>جلسة تقييم شاملة (45 دقيقة) مع مدرب متخصص</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span>تحديد مستواك بدقة وفق معايير CEFR</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span>خطة تعليمية مخصصة لأهدافك</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span>تقرير مفصل بنقاط القوة والضعف</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span>خصم الـ 5 د.أ من أول باقة تشترك فيها!</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-start gap-3">
                      <Award className="w-5 h-5 text-blue-500 mt-0.5" />
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        <strong>ضمان الجودة:</strong> إذا لم تستفد من الجلسة، نعيد لك المبلغ كاملاً!
                      </p>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep6Offer}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 5 && formData.trainerPreference === 'wait' && (
                  <motion.div
                    key="step5-info-wait"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                  >
                    <form onSubmit={(e) => { e.preventDefault(); nextStep(); }} className="space-y-4">
                      <div className="text-center mb-5">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl mb-4">
                          <User className="w-7 h-7 text-indigo-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          معلوماتك الشخصية
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          أدخل بياناتك لنتواصل معك عند إطلاق المنصة
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            الاسم الكامل
                          </label>
                          <div className="relative">
                            <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              placeholder="اسمك الكامل"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            رقم الهاتف
                          </label>
                          <div className="relative">
                            <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              placeholder="رقم هاتفك"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          البريد الإلكتروني
                        </label>
                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                            placeholder="بريدك الإلكتروني"
                            required
                          />
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <ChevronRight className="w-5 h-5" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={!formData.name || !formData.email || !formData.phone}
                          className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          التالي
                          <ChevronLeft className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 6 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step6-plan-duration"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-4">
                        <Calendar className="w-7 h-7 text-blue-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        اختر الباقة والمدة
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        جميع الخطط تشمل نفس جودة التعليم — الفرق في عدد الطلاب والسعر
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">نوع الباقة:</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {plans.map((plan) => (
                          <motion.button
                            key={plan.id}
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setFormData(prev => ({ ...prev, selectedPlan: plan.id, friends: [] }))}
                            className={`relative p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                              formData.selectedPlan === plan.id
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                            }`}
                          >
                            {plan.popular && (
                              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                                الأكثر شعبية
                              </div>
                            )}
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                              {plan.name}
                            </h4>
                            <p className="text-lg font-bold text-primary-500">{plan.basePrice} د.أ</p>
                            <p className="text-xs text-gray-500">{plan.sessions} جلسة/شهر</p>
                            {formData.selectedPlan === plan.id && (
                              <CheckCircle className="absolute top-2 left-2 w-4 h-4 text-primary-500" />
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {formData.selectedPlan && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3"
                      >
                        <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">مدة الاشتراك:</h3>
                        <div className="space-y-2">
                          {durations.map((duration) => {
                            const selectedPlanData = plans.find(p => p.id === formData.selectedPlan);
                            const monthlyPrice = selectedPlanData?.basePrice || 0;
                            const totalPrice = monthlyPrice * duration.months;
                            const discountedPrice = totalPrice * (1 - duration.discount / 100);
                            
                            return (
                              <motion.button
                                key={duration.id}
                                type="button"
                                whileHover={{ scale: 1.01 }}
                                onClick={() => setFormData(prev => ({ ...prev, packageDuration: duration.id }))}
                                className={`w-full p-4 rounded-xl border-2 transition-all duration-300 text-right flex items-center justify-between ${
                                  formData.packageDuration === duration.id
                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                    : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                    formData.packageDuration === duration.id 
                                      ? 'bg-primary-500 text-white' 
                                      : 'bg-gray-100 dark:bg-dark-600 text-gray-600 dark:text-gray-400'
                                  }`}>
                                    <span className="font-bold">{duration.months}</span>
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                                      {duration.label}
                                    </h4>
                                    {duration.discount > 0 && (
                                      <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                                        وفر {duration.discount}%
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="text-left">
                                  {duration.discount > 0 && (
                                    <span className="text-xs text-gray-400 line-through block">{totalPrice} د.أ</span>
                                  )}
                                  <span className="text-lg font-bold text-primary-500">{Math.round(discountedPrice)} د.أ</span>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {formData.selectedPlan && formData.packageDuration && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">الإجمالي:</span>
                          <span className="text-2xl font-bold text-primary-500">
                            {(() => {
                              const plan = plans.find(p => p.id === formData.selectedPlan);
                              const dur = durations.find(d => d.id === formData.packageDuration);
                              if (!plan || !dur) return 0;
                              const total = plan.basePrice * dur.months;
                              return Math.round(total * (1 - dur.discount / 100));
                            })()} د.أ
                          </span>
                        </div>
                      </motion.div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep7}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 6 && formData.trainerPreference === 'wait' && (
                  <motion.div
                    key="step6-policy-wait"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                  >
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="text-center mb-5">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
                          <Shield className="w-7 h-7 text-purple-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          سياسة العضوية المبكرة
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          اقرأ السياسة ووافق عليها للمتابعة
                        </p>
                      </div>

                      <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 max-h-64 overflow-y-auto text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                        {memberPolicy}
                      </div>

                      <div className="flex items-start bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl">
                        <input
                          type="checkbox"
                          id="terms"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="terms" className="mr-3 text-sm text-gray-600 dark:text-gray-400">
                          أوافق على سياسة العضوية المبكرة و{' '}
                          <Link to="/terms" className="text-primary-600 hover:text-primary-500 font-medium">
                            الشروط والأحكام
                          </Link>
                          {' '}و{' '}
                          <Link to="/privacy" className="text-primary-600 hover:text-primary-500 font-medium">
                            سياسة الخصوصية
                          </Link>
                        </label>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <ChevronRight className="w-5 h-5" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={isLoading || !canSubmitFinal}
                          className="flex-[2] bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                              جاري التسجيل...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5" />
                              سجّل واحصل على المزايا
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 7 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step7-friends"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-pink-100 dark:bg-pink-900/30 rounded-2xl mb-4">
                        <Users className="w-7 h-7 text-pink-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        أضف أصدقاءك
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {formData.selectedPlan === 'duo' 
                          ? 'أضف صديق واحد للانضمام معك' 
                          : 'أضف 2-4 أصدقاء للمجموعة'}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {formData.friends.map((friend, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              صديق {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFriend(index)}
                              className="text-red-500 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={friend.name}
                              onChange={(e) => updateFriend(index, 'name', e.target.value)}
                              placeholder="اسم الصديق"
                              className="w-full px-4 py-2.5 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                            />
                            <input
                              type="tel"
                              value={friend.phone}
                              onChange={(e) => updateFriend(index, 'phone', e.target.value)}
                              placeholder="رقم الهاتف"
                              className="w-full px-4 py-2.5 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                            />
                          </div>
                        </motion.div>
                      ))}

                      {(() => {
                        const selectedPlanData = plans.find(p => p.id === formData.selectedPlan);
                        const maxFriends = selectedPlanData?.friendsRequired || 0;
                        
                        if (formData.friends.length < maxFriends) {
                          return (
                            <button
                              type="button"
                              onClick={addFriend}
                              className="w-full p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl text-gray-500 dark:text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-all flex items-center justify-center gap-2"
                            >
                              <Plus className="w-5 h-5" />
                              إضافة صديق
                            </button>
                          );
                        }
                        return null;
                      })()}
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        <strong>ملاحظة:</strong> سنتواصل مع أصدقائك للتأكيد على مشاركتهم قبل تثبيت الحجز.
                      </p>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep8Friends()}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 8 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step8-coupon"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-amber-100 dark:bg-amber-900/30 rounded-2xl mb-4">
                        <Percent className="w-7 h-7 text-amber-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        هل لديك كوبون خصم؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        أدخل الكوبون إن وجد للحصول على خصم إضافي
                      </p>
                    </div>

                    <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-6">
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={formData.couponCode}
                          onChange={(e) => setFormData(prev => ({ ...prev, couponCode: e.target.value.toUpperCase() }))}
                          placeholder="أدخل كود الخصم"
                          disabled={formData.couponApplied}
                          className="flex-1 px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm disabled:bg-gray-100 disabled:text-gray-500"
                        />
                        {!formData.couponApplied ? (
                          <button
                            type="button"
                            onClick={applyCoupon}
                            disabled={!formData.couponCode}
                            className="px-6 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 text-white font-medium rounded-xl transition-all"
                          >
                            تطبيق
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={removeCoupon}
                            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all"
                          >
                            إزالة
                          </button>
                        )}
                      </div>

                      {formData.couponApplied && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg p-3 flex items-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" />
                          <span>تم تطبيق خصم {formData.couponDiscount}% بنجاح!</span>
                        </motion.div>
                      )}
                    </div>

                    <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-5">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3">ملخص الطلب</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">الباقة:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {plans.find(p => p.id === formData.selectedPlan)?.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">المدة:</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {durations.find(d => d.id === formData.packageDuration)?.label}
                          </span>
                        </div>
                        {formData.couponApplied && (
                          <div className="flex justify-between text-green-600">
                            <span>خصم الكوبون:</span>
                            <span>-{formData.couponDiscount}%</span>
                          </div>
                        )}
                        <div className="border-t border-gray-200 dark:border-dark-600 pt-2 mt-2">
                          <div className="flex justify-between text-lg font-bold">
                            <span className="text-gray-900 dark:text-white">الإجمالي:</span>
                            <span className="text-primary-500">{calculatePrice()} د.أ</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 9 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step9-payment"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl mb-4">
                        <CreditCard className="w-7 h-7 text-emerald-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        طريقة الدفع
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر الطريقة المناسبة لك
                      </p>
                    </div>

                    <div className="space-y-4">
                      {paymentMethods.map((method, index) => (
                        <motion.button
                          key={method.id}
                          type="button"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                          className={`w-full p-5 rounded-xl border-2 transition-all duration-300 text-right flex items-center gap-4 ${
                            formData.paymentMethod === method.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                            formData.paymentMethod === method.id 
                              ? 'bg-primary-500 text-white' 
                              : 'bg-gray-100 dark:bg-dark-600 text-gray-600 dark:text-gray-400'
                          }`}>
                            <method.icon className="w-7 h-7" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                              {method.label}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {method.desc}
                            </p>
                          </div>
                          {formData.paymentMethod === method.id && (
                            <CheckCircle className="w-6 h-6 text-primary-500" />
                          )}
                        </motion.button>
                      ))}
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
                      <div className="flex items-center gap-3 text-amber-700 dark:text-amber-300">
                        <div className="text-2xl font-bold">{calculatePrice()} د.أ</div>
                        <div className="text-sm">المبلغ المطلوب</div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep10}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {currentStep === 10 && formData.trainerPreference === 'now' && (
                  <motion.div
                    key="step10-policy"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                  >
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="text-center mb-5">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl mb-4">
                          <FileText className="w-7 h-7 text-indigo-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          معلوماتك وسياسة التسجيل
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          أكمل بياناتك ووافق على السياسة
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            الاسم الكامل
                          </label>
                          <div className="relative">
                            <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              placeholder="اسمك الكامل"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            رقم الهاتف
                          </label>
                          <div className="relative">
                            <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              placeholder="رقم هاتفك"
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          البريد الإلكتروني
                        </label>
                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pr-10 pl-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                            placeholder="بريدك الإلكتروني"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => setShowPolicy(!showPolicy)}
                          className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-700 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-600 transition-all"
                        >
                          <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary-500" />
                            <span className="font-medium">قراءة سياسة التسجيل مع المدرب</span>
                          </div>
                          <ChevronLeft className={`w-5 h-5 transition-transform ${showPolicy ? 'rotate-90' : ''}`} />
                        </button>
                        
                        {showPolicy && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-2 bg-gray-50 dark:bg-dark-700 rounded-xl p-4 max-h-48 overflow-y-auto text-xs text-gray-600 dark:text-gray-400 whitespace-pre-line leading-relaxed"
                          >
                            {trainerPolicy}
                          </motion.div>
                        )}
                      </div>

                      <div className="flex items-start bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl">
                        <input
                          type="checkbox"
                          id="terms"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="terms" className="mr-3 text-sm text-gray-600 dark:text-gray-400">
                          قرأت ووافقت على سياسة التسجيل مع المدرب و{' '}
                          <Link to="/terms" className="text-primary-600 hover:text-primary-500 font-medium">
                            الشروط والأحكام
                          </Link>
                          {' '}و{' '}
                          <Link to="/privacy" className="text-primary-600 hover:text-primary-500 font-medium">
                            سياسة الخصوصية
                          </Link>
                        </label>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <ChevronRight className="w-5 h-5" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={isLoading || !canSubmitFinal}
                          className="flex-[2] bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          {isLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                              جاري التسجيل...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5" />
                              احجز مقعدك الآن — {calculatePrice()} د.أ
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
