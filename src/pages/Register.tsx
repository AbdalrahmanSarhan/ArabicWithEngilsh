import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, Award, CheckCircle,
  Sparkles, Zap, Clock, Calendar, Star, Briefcase, Plane,
  Users, Percent, CreditCard, Trash2, Plus, Shield, Gift,
  Smartphone, Building, Wallet, Lock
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
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  const getTotalSteps = () => {
    if (formData.trainerPreference === 'wait') {
      return 4;
    }
    return 6;
  };

  const totalSteps = getTotalSteps();

  const stepLabels = formData.trainerPreference === 'wait' 
    ? ['الملف', 'التفضيلات', 'البيانات', 'التأكيد']
    : ['الملف', 'التفضيلات', 'التقييم', 'الباقة', 'الخصم', 'الدفع'];

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'أبدأ من الصفر', icon: '🌱' },
    { id: 'elementary', label: 'أساسي', desc: 'أعرف بعض الكلمات', icon: '📖' },
    { id: 'intermediate', label: 'متوسط', desc: 'أستطيع التحدث قليلاً', icon: '💬' },
    { id: 'advanced', label: 'متقدم', desc: 'أريد تحسين مهاراتي', icon: '🚀' }
  ];

  const dreams = [
    { id: 'career', label: 'التطور الوظيفي', icon: Briefcase, color: 'from-pink-500 to-purple-500' },
    { id: 'study_abroad', label: 'الدراسة في الخارج', icon: GraduationCap, color: 'from-purple-500 to-indigo-500' },
    { id: 'personal', label: 'التطوير الشخصي', icon: Star, color: 'from-emerald-500 to-teal-500' },
    { id: 'travel', label: 'السفر والهجرة', icon: Plane, color: 'from-cyan-500 to-blue-500' }
  ];

  const studyTimes = [
    { id: 'morning', label: 'صباحاً', time: '8-12', icon: '🌅' },
    { id: 'afternoon', label: 'ظهراً', time: '12-4', icon: '☀️' },
    { id: 'evening', label: 'مساءً', time: '4-8', icon: '🌆' },
    { id: 'night', label: 'ليلاً', time: '8-12', icon: '🌙' }
  ];

  const courseTypes = [
    { id: 'conversation', label: 'المحادثة', icon: '💬', popular: true },
    { id: 'ielts', label: 'IELTS', icon: '📝', popular: false },
    { id: 'toefl', label: 'TOEFL', icon: '🎓', popular: false },
    { id: 'business', label: 'إنجليزية الأعمال', icon: '💼', popular: false },
    { id: 'general', label: 'عامة', icon: '📚', popular: false }
  ];

  const trainerOptions = [
    { id: 'now', label: 'أريد البدء الآن', desc: 'ابدأ مع مدرب فوراً', icon: Zap, color: 'from-green-500 to-emerald-600' },
    { id: 'wait', label: 'أفضل الانتظار', desc: 'أعلمني عند الإطلاق', icon: Clock, color: 'from-blue-500 to-indigo-600' }
  ];

  const plans = [
    { id: 'individual', name: 'فردي', basePrice: 150, sessions: 12, friendsRequired: 0, icon: User },
    { id: 'duo', name: 'ثنائي', basePrice: 125, sessions: 12, friendsRequired: 1, popular: true, icon: Users },
    { id: 'group', name: 'جماعي', basePrice: 100, sessions: 12, friendsRequired: 4, icon: Users }
  ];

  const durations = [
    { id: '1', label: 'شهر', months: 1, discount: 0 },
    { id: '2', label: 'شهرين', months: 2, discount: 5 },
    { id: '3', label: '3 أشهر', months: 3, discount: 10 }
  ];

  const paymentMethods = [
    { id: 'card', label: 'بطاقة ائتمان', desc: 'Visa, Mastercard', icon: CreditCard, electronic: true },
    { id: 'wallet', label: 'المحفظة الإلكترونية', desc: 'Orange Money, Zain Cash', icon: Smartphone, electronic: true },
    { id: 'bank', label: 'تحويل بنكي', desc: 'حوالة مباشرة', icon: Building, electronic: false },
    { id: 'cash', label: 'نقداً', desc: 'عند الحضور', icon: Wallet, electronic: false }
  ];

  const coupons: { [key: string]: number } = {
    'EARLY50': 50,
    'WELCOME20': 20,
    'FRIEND15': 15,
    'START10': 10
  };

  const calculatePrice = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    const dur = durations.find(d => d.id === formData.packageDuration);
    if (!plan || !dur) return 0;
    
    let total = plan.basePrice * dur.months;
    total = total * (1 - dur.discount / 100);
    if (formData.couponApplied) {
      total = total * (1 - formData.couponDiscount / 100);
    }
    if (formData.wantsAssessment) {
      total += 5;
    }
    return Math.round(total);
  };

  const applyCoupon = () => {
    const code = formData.couponCode.toUpperCase().trim();
    if (coupons[code]) {
      setFormData(prev => ({
        ...prev,
        couponApplied: true,
        couponDiscount: coupons[code]
      }));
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
    const plan = plans.find(p => p.id === formData.selectedPlan);
    if (plan && formData.friends.length < plan.friendsRequired) {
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
      friends: prev.friends.map((f, i) => i === index ? { ...f, [field]: value } : f)
    }));
  };

  
  const canProceedStep1 = formData.level && formData.dream;
  const canProceedStep2 = formData.studyTime && formData.courseType && formData.trainerPreference;
  const canProceedStep3Wait = formData.name && formData.email && formData.phone;
  const canProceedStep4 = formData.selectedPlan && formData.packageDuration;
  const canProceedStep6 = formData.paymentMethod && formData.name && formData.email && formData.phone && acceptTerms;

  const checkFriendsValid = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    if (!plan || plan.friendsRequired === 0) return true;
    return formData.friends.length === plan.friendsRequired && 
           formData.friends.every(f => f.name.trim() && f.phone.trim());
  };

  const nextStep = () => {
    if (formData.trainerPreference === 'wait') {
      if (currentStep < 4) setCurrentStep(currentStep + 1);
    } else {
      if (currentStep < 6) setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    
    if (formData.trainerPreference === 'wait') {
      navigate('/welcome?type=early');
    } else {
      navigate('/welcome?type=registered');
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? 300 : -300, opacity: 0 })
  };

  const trainerPolicy = `سياسة التسجيل مع مدرب:

1. تبدأ الدروس خلال أسبوع من التسجيل
2. يمكن إعادة جدولة الحصص قبل 24 ساعة
3. الإلغاء خلال 7 أيام من البدء مع استرداد كامل
4. المواد التعليمية متاحة مدى الحياة
5. شهادة إتمام معتمدة`;

  const memberPolicy = `سياسة العضوية المبكرة:

1. ستحصل على إشعار فوري عند الإطلاق
2. خصم 50% حصري للأعضاء المبكرين
3. أولوية في اختيار المدرب والمواعيد
4. عضوية بريميوم مجانية لمدة سنة
5. الوصول المبكر لجميع الميزات الجديدة`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 flex" dir="rtl">
      <div className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-xl">
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">التسجيل المسبق</h1>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                الخطوة {currentStep} من {totalSteps}
              </span>
            </div>

            <div className="flex gap-1 mb-2">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    i < currentStep ? 'bg-primary-500' : 'bg-gray-200 dark:bg-dark-600'
                  }`}
                />
              ))}
            </div>

            <div className="flex justify-between mb-6 text-[10px] text-gray-500 dark:text-gray-400">
              {stepLabels.map((label, i) => (
                <span key={i} className={i < currentStep ? 'text-primary-500 font-medium' : ''}>
                  {label}
                </span>
              ))}
            </div>

            <AnimatePresence mode="wait" custom={1}>
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl mb-3">
                      <GraduationCap className="w-6 h-6 text-primary-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">أخبرنا عن نفسك</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">اختر مستواك وهدفك</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      مستواك الحالي
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {levels.map((level) => (
                        <button
                          key={level.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, level: level.id }))}
                          className={`p-3 rounded-xl border-2 transition-all text-right ${
                            formData.level === level.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <span className="text-xl mb-1 block">{level.icon}</span>
                          <p className="font-medium text-sm text-gray-900 dark:text-white">{level.label}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{level.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      هدفك من التعلم
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {dreams.map((dream) => (
                        <button
                          key={dream.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, dream: dream.id }))}
                          className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                            formData.dream === dream.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${dream.color} flex items-center justify-center`}>
                            <dream.icon className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-sm text-gray-900 dark:text-white">{dream.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={nextStep}
                    disabled={!canProceedStep1}
                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    التالي
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl mb-3">
                      <Calendar className="w-6 h-6 text-purple-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">تفضيلات الدراسة</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">حدد وقتك ونوع الكورس</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      الوقت المفضل
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {studyTimes.map((time) => (
                        <button
                          key={time.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, studyTime: time.id }))}
                          className={`p-2 rounded-xl border-2 transition-all text-center ${
                            formData.studyTime === time.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <span className="text-lg block">{time.icon}</span>
                          <p className="text-xs font-medium text-gray-900 dark:text-white">{time.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      نوع الكورس
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {courseTypes.map((course) => (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, courseType: course.id }))}
                          className={`relative px-4 py-2 rounded-full border-2 transition-all flex items-center gap-2 ${
                            formData.courseType === course.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          {course.popular && (
                            <span className="absolute -top-2 -right-1 bg-orange-500 text-white text-[8px] px-1.5 py-0.5 rounded-full">
                              الأكثر
                            </span>
                          )}
                          <span>{course.icon}</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{course.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      متى تريد البدء؟
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {trainerOptions.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, trainerPreference: option.id }))}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            formData.trainerPreference === option.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center mb-2 mx-auto`}>
                            <option.icon className="w-5 h-5 text-white" />
                          </div>
                          <p className="font-bold text-sm text-gray-900 dark:text-white">{option.label}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{option.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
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
                      className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && formData.trainerPreference === 'now' && (
                <motion.div
                  key="step3-offer"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl mb-3">
                      <Gift className="w-6 h-6 text-amber-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">عرض خاص لك!</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">جلسة تقييم بسعر رمزي</p>
                  </div>

                  <div className={`p-5 rounded-2xl border-2 transition-all ${
                    formData.wantsAssessment 
                      ? 'border-primary-500 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20' 
                      : 'border-gray-200 dark:border-dark-600'
                  }`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                          <Award className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">جلسة التقييم</h3>
                          <p className="text-xs text-gray-500">45 دقيقة مع مدرب متخصص</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-gray-400 line-through">25 د.أ</p>
                        <p className="text-2xl font-bold text-primary-500">5 د.أ</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {['تحديد مستواك الحقيقي', 'خطة دراسة مخصصة', 'تقرير مفصل', 'خصم 5 د.أ من الباقة'].map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: true }))}
                        className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all ${
                          formData.wantsAssessment
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        نعم، أريد التقييم
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: false }))}
                        className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all ${
                          !formData.wantsAssessment
                            ? 'bg-gray-600 text-white'
                            : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        تخطي
                      </button>
                    </div>

                    <p className="text-xs text-center text-green-600 dark:text-green-400 mt-3 flex items-center justify-center gap-1">
                      <Shield className="w-3 h-3" />
                      ضمان استرداد كامل المبلغ
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <ChevronRight className="w-5 h-5" />
                      السابق
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && formData.trainerPreference === 'wait' && (
                <motion.div
                  key="step3-wait-info"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl mb-3">
                      <User className="w-6 h-6 text-blue-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">بياناتك الشخصية</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">للتواصل معك عند الإطلاق</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        الاسم الكامل
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="أدخل اسمك الكامل"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        البريد الإلكتروني
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="example@email.com"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        رقم الهاتف
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="07X XXX XXXX"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <ChevronRight className="w-5 h-5" />
                      السابق
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      disabled={!canProceedStep3Wait}
                      className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && formData.trainerPreference === 'now' && (
                <motion.div
                  key="step4-plan"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl mb-3">
                      <Users className="w-6 h-6 text-green-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">اختر باقتك</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">الباقة والمدة المناسبة لك</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {plans.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, selectedPlan: plan.id, friends: [] }))}
                        className={`relative p-3 rounded-xl border-2 transition-all text-center ${
                          formData.selectedPlan === plan.id
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                            : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                        }`}
                      >
                        {plan.popular && (
                          <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[8px] px-2 py-0.5 rounded-full whitespace-nowrap">
                            الأفضل
                          </span>
                        )}
                        <plan.icon className="w-6 h-6 mx-auto mb-1 text-gray-600 dark:text-gray-400" />
                        <p className="font-bold text-sm text-gray-900 dark:text-white">{plan.name}</p>
                        <p className="text-lg font-bold text-primary-500">{plan.basePrice} د.أ</p>
                        <p className="text-[10px] text-gray-500">{plan.sessions} جلسة/شهر</p>
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      مدة الاشتراك
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {durations.map((dur) => (
                        <button
                          key={dur.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, packageDuration: dur.id }))}
                          className={`p-3 rounded-xl border-2 transition-all text-center ${
                            formData.packageDuration === dur.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <p className="font-bold text-sm text-gray-900 dark:text-white">{dur.label}</p>
                          {dur.discount > 0 && (
                            <span className="text-xs text-green-500">خصم {dur.discount}%</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formData.selectedPlan && formData.selectedPlan !== 'individual' && (
                    <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                          أضف {plans.find(p => p.id === formData.selectedPlan)?.friendsRequired} صديق
                        </h4>
                        {formData.friends.length < (plans.find(p => p.id === formData.selectedPlan)?.friendsRequired || 0) && (
                          <button
                            type="button"
                            onClick={addFriend}
                            className="text-primary-500 text-sm flex items-center gap-1"
                          >
                            <Plus className="w-4 h-4" /> إضافة
                          </button>
                        )}
                      </div>
                      {formData.friends.map((friend, index) => (
                        <div key={index} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={friend.name}
                            onChange={(e) => updateFriend(index, 'name', e.target.value)}
                            placeholder="الاسم"
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                          />
                          <input
                            type="tel"
                            value={friend.phone}
                            onChange={(e) => updateFriend(index, 'phone', e.target.value)}
                            placeholder="الهاتف"
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                            dir="ltr"
                          />
                          <button
                            type="button"
                            onClick={() => removeFriend(index)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <ChevronRight className="w-5 h-5" />
                      السابق
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      disabled={!canProceedStep4 || !checkFriendsValid()}
                      className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && formData.trainerPreference === 'wait' && (
                <motion.div
                  key="step4-wait-confirm"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl mb-3">
                        <Sparkles className="w-6 h-6 text-purple-500" />
                      </div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">تأكيد التسجيل</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">راجع وأكد تسجيلك</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl p-4">
                      <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">مزاياك الحصرية:</h4>
                      <div className="space-y-2">
                        {['خصم 50% عند الإطلاق', 'أولوية اختيار المدرب', 'عضوية بريميوم مجانية لسنة', 'الوصول المبكر للميزات'].map((item, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 max-h-40 overflow-y-auto text-xs text-gray-600 dark:text-gray-400 whitespace-pre-line">
                      {memberPolicy}
                    </div>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500 mt-0.5"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        أوافق على <Link to="/terms" className="text-primary-500 underline">الشروط والأحكام</Link>
                      </span>
                    </label>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={!acceptTerms || isLoading}
                        className="flex-1 bg-gradient-to-r from-primary-500 to-purple-500 hover:from-primary-600 hover:to-purple-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            تأكيد التسجيل
                            <Sparkles className="w-5 h-5" />
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}

              {currentStep === 5 && formData.trainerPreference === 'now' && (
                <motion.div
                  key="step5-coupon"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl mb-3">
                      <Percent className="w-6 h-6 text-amber-500" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">كوبون الخصم</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">أدخل كوبون إن وجد</p>
                  </div>

                  <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4">
                    {!formData.couponApplied ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.couponCode}
                          onChange={(e) => setFormData(prev => ({ ...prev, couponCode: e.target.value }))}
                          placeholder="أدخل كود الخصم"
                          className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-gray-900 dark:text-white"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={applyCoupon}
                          disabled={!formData.couponCode}
                          className="px-6 py-3 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 text-white font-medium rounded-xl"
                        >
                          تطبيق
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 p-4 rounded-xl">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-green-500" />
                          <div>
                            <p className="font-bold text-green-700 dark:text-green-400">{formData.couponCode}</p>
                            <p className="text-sm text-green-600 dark:text-green-500">خصم {formData.couponDiscount}%</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700 dark:text-gray-300">الإجمالي</span>
                      <span className="text-2xl font-bold text-primary-500">{calculatePrice()} د.أ</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <ChevronRight className="w-5 h-5" />
                      السابق
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {currentStep === 6 && formData.trainerPreference === 'now' && (
                <motion.div
                  key="step6-payment"
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                >
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="text-center mb-4">
                      <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl mb-3">
                        <CreditCard className="w-6 h-6 text-green-500" />
                      </div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">الدفع والتأكيد</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">أكمل بياناتك واختر طريقة الدفع</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="الاسم الكامل"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                        />
                      </div>
                      <div>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="البريد الإلكتروني"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="رقم الهاتف"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        طريقة الدفع
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {paymentMethods.map((method) => (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                            className={`p-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                              formData.paymentMethod === method.id
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                            }`}
                          >
                            <method.icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            <div className="text-right">
                              <p className="font-medium text-sm text-gray-900 dark:text-white">{method.label}</p>
                              <p className="text-[10px] text-gray-500">{method.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {formData.paymentMethod === 'card' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Lock className="w-4 h-4" />
                          <span>بياناتك محمية ومشفرة</span>
                        </div>
                        <input
                          type="text"
                          value={formData.cardNumber}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                            const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
                            setFormData(prev => ({ ...prev, cardNumber: formatted }));
                          }}
                          placeholder="رقم البطاقة"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                          dir="ltr"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={formData.cardExpiry}
                            onChange={(e) => {
                              let value = e.target.value.replace(/\D/g, '').slice(0, 4);
                              if (value.length >= 2) {
                                value = value.slice(0, 2) + '/' + value.slice(2);
                              }
                              setFormData(prev => ({ ...prev, cardExpiry: value }));
                            }}
                            placeholder="MM/YY"
                            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                            dir="ltr"
                          />
                          <input
                            type="text"
                            value={formData.cardCvv}
                            onChange={(e) => setFormData(prev => ({ ...prev, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                            placeholder="CVV"
                            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                            dir="ltr"
                          />
                        </div>
                        <input
                          type="text"
                          value={formData.cardName}
                          onChange={(e) => setFormData(prev => ({ ...prev, cardName: e.target.value }))}
                          placeholder="الاسم على البطاقة"
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 text-sm"
                          dir="ltr"
                        />
                      </motion.div>
                    )}

                    {formData.paymentMethod === 'wallet' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4"
                      >
                        <p className="text-sm text-orange-700 dark:text-orange-300">
                          سيتم إرسال رابط الدفع إلى رقم هاتفك عبر WhatsApp
                        </p>
                      </motion.div>
                    )}

                    {formData.paymentMethod === 'bank' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 space-y-2"
                      >
                        <p className="text-sm font-medium text-blue-700 dark:text-blue-300">تفاصيل الحوالة:</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400">البنك: Arab Bank</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400">IBAN: JO94 ARAB 1060 0000 1234 5678 90</p>
                        <p className="text-sm text-blue-600 dark:text-blue-400">الاسم: عربي مع انجليزي</p>
                      </motion.div>
                    )}

                    <div className="bg-gradient-to-r from-primary-500 to-purple-500 rounded-xl p-4 text-white">
                      <div className="flex items-center justify-between">
                        <span>المبلغ الإجمالي</span>
                        <span className="text-2xl font-bold">{calculatePrice()} د.أ</span>
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-3 max-h-32 overflow-y-auto text-xs text-gray-600 dark:text-gray-400 whitespace-pre-line">
                      {trainerPolicy}
                    </div>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500 mt-0.5"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        أوافق على <Link to="/terms" className="text-primary-500 underline">الشروط</Link> و<Link to="/privacy" className="text-primary-500 underline">السياسة</Link>
                      </span>
                    </label>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        <ChevronRight className="w-5 h-5" />
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={!canProceedStep6 || isLoading}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            {formData.paymentMethod === 'card' ? 'ادفع الآن' : 'تأكيد التسجيل'}
                            <Lock className="w-4 h-4" />
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-primary-500 hover:text-primary-600 font-medium">
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex w-96 bg-gradient-to-br from-primary-600 to-purple-700 p-8 flex-col justify-between">
        <div>
          <Logo size="lg" className="mb-8" />
          <h2 className="text-2xl font-bold text-white mb-3">حوّل حلمك إلى واقع</h2>
          <p className="text-primary-100 text-sm mb-8">انضم لآلاف الطلاب الذين بدأوا رحلتهم معنا</p>
          
          <div className="space-y-4">
            {[
              { icon: BookOpen, text: 'دروس مخصصة لأهدافك' },
              { icon: MessageCircle, text: 'محادثات مع مدربين محترفين' },
              { icon: Award, text: 'شهادات معتمدة' },
              { icon: Zap, text: 'نتائج خلال 30 يوم' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-white/80 text-sm flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-400" />
            ماذا يقول طلابنا؟
          </p>
          <div className="bg-white/10 backdrop-blur rounded-xl p-4">
            <p className="text-white text-sm leading-relaxed">
              "بعد 3 أشهر، حصلت على وظيفة أحلامي!"
            </p>
            <p className="text-white/60 text-xs mt-2">- سارة، الأردن</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
