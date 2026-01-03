import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, CheckCircle, Check,
  Sparkles, Clock, Star, Briefcase, Plane,
  Users, Percent, CreditCard, Trash2, Plus, Shield, Gift,
  Smartphone, Building, Wallet, Lock, ArrowLeft, Target,
  Trophy, Globe, Rocket
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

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

  const getTotalSteps = () => formData.trainerPreference === 'wait' ? 4 : 6;
  const totalSteps = getTotalSteps();

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'أبدأ من الصفر', icon: '🌱', color: 'from-emerald-400 to-green-500' },
    { id: 'elementary', label: 'أساسي', desc: 'أعرف بعض الكلمات', icon: '📖', color: 'from-blue-400 to-cyan-500' },
    { id: 'intermediate', label: 'متوسط', desc: 'أستطيع التحدث قليلاً', icon: '💬', color: 'from-purple-400 to-indigo-500' },
    { id: 'advanced', label: 'متقدم', desc: 'أريد التحسين', icon: '🚀', color: 'from-orange-400 to-red-500' }
  ];

  const dreams = [
    { id: 'career', label: 'التطور الوظيفي', icon: Briefcase, color: 'from-rose-500 to-pink-600', bg: 'bg-rose-50 dark:bg-rose-900/20' },
    { id: 'study_abroad', label: 'الدراسة بالخارج', icon: GraduationCap, color: 'from-violet-500 to-purple-600', bg: 'bg-violet-50 dark:bg-violet-900/20' },
    { id: 'personal', label: 'التطوير الشخصي', icon: Star, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { id: 'travel', label: 'السفر والهجرة', icon: Plane, color: 'from-sky-500 to-blue-600', bg: 'bg-sky-50 dark:bg-sky-900/20' }
  ];

  const studyTimes = [
    { id: 'morning', label: 'صباحاً', time: '8-12', icon: '🌅', gradient: 'from-amber-200 to-orange-300' },
    { id: 'afternoon', label: 'ظهراً', time: '12-4', icon: '☀️', gradient: 'from-yellow-200 to-amber-300' },
    { id: 'evening', label: 'مساءً', time: '4-8', icon: '🌆', gradient: 'from-orange-200 to-rose-300' },
    { id: 'night', label: 'ليلاً', time: '8-12', icon: '🌙', gradient: 'from-indigo-200 to-purple-300' }
  ];

  const courseTypes = [
    { id: 'conversation', label: 'المحادثة', icon: MessageCircle, popular: true, color: 'text-emerald-500' },
    { id: 'ielts', label: 'IELTS', icon: Target, popular: false, color: 'text-blue-500' },
    { id: 'toefl', label: 'TOEFL', icon: Trophy, popular: false, color: 'text-purple-500' },
    { id: 'business', label: 'الأعمال', icon: Briefcase, popular: false, color: 'text-amber-500' },
    { id: 'general', label: 'عامة', icon: Globe, popular: false, color: 'text-sky-500' }
  ];

  const trainerOptions = [
    { id: 'now', label: 'أريد البدء الآن', desc: 'ابدأ رحلتك فوراً', icon: Rocket, color: 'from-emerald-500 to-teal-600' },
    { id: 'wait', label: 'أفضل الانتظار', desc: 'أعلمني عند الإطلاق', icon: Clock, color: 'from-slate-500 to-gray-600' }
  ];

  const plans = [
    { id: 'individual', name: 'فردي', basePrice: 150, sessions: 12, friendsRequired: 0, icon: User, color: 'from-blue-500 to-cyan-600' },
    { id: 'duo', name: 'ثنائي', basePrice: 125, sessions: 12, friendsRequired: 1, popular: true, icon: Users, color: 'from-purple-500 to-pink-600' },
    { id: 'group', name: 'جماعي', basePrice: 100, sessions: 12, friendsRequired: 4, icon: Users, color: 'from-amber-500 to-orange-600' }
  ];

  const durations = [
    { id: '1', label: 'شهر', months: 1, discount: 0 },
    { id: '2', label: 'شهرين', months: 2, discount: 5 },
    { id: '3', label: '3 أشهر', months: 3, discount: 10 }
  ];

  const paymentMethods = [
    { id: 'card', label: 'بطاقة ائتمان', desc: 'Visa, Mastercard', icon: CreditCard, color: 'from-blue-500 to-indigo-600' },
    { id: 'wallet', label: 'محفظة إلكترونية', desc: 'Orange, Zain', icon: Smartphone, color: 'from-orange-500 to-red-600' },
    { id: 'bank', label: 'تحويل بنكي', desc: 'حوالة مباشرة', icon: Building, color: 'from-slate-500 to-gray-600' },
    { id: 'cash', label: 'نقداً', desc: 'عند الحضور', icon: Wallet, color: 'from-emerald-500 to-green-600' }
  ];

  const coupons: { [key: string]: number } = { 'EARLY50': 50, 'WELCOME20': 20, 'FRIEND15': 15, 'START10': 10 };

  const calculatePrice = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    const dur = durations.find(d => d.id === formData.packageDuration);
    if (!plan || !dur) return 0;
    let total = plan.basePrice * dur.months * (1 - dur.discount / 100);
    if (formData.couponApplied) total = total * (1 - formData.couponDiscount / 100);
    if (formData.wantsAssessment) total += 5;
    return Math.round(total);
  };

  const applyCoupon = () => {
    const code = formData.couponCode.toUpperCase().trim();
    if (coupons[code]) {
      setFormData(prev => ({ ...prev, couponApplied: true, couponDiscount: coupons[code] }));
    }
  };

  const addFriend = () => {
    const plan = plans.find(p => p.id === formData.selectedPlan);
    if (plan && formData.friends.length < plan.friendsRequired) {
      setFormData(prev => ({ ...prev, friends: [...prev.friends, { name: '', phone: '' }] }));
    }
  };

  const removeFriend = (index: number) => {
    setFormData(prev => ({ ...prev, friends: prev.friends.filter((_, i) => i !== index) }));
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

  const slideVariants = {
    enter: { x: 100, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -100, opacity: 0 }
  };

  const StepProgress = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <React.Fragment key={i}>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: i + 1 === currentStep ? 1.1 : 1 }}
            className={`step-indicator ${
              i + 1 < currentStep ? 'completed' : i + 1 === currentStep ? 'active' : 'pending'
            }`}
          >
            {i + 1 < currentStep ? <Check className="w-5 h-5" /> : i + 1}
          </motion.div>
          {i < totalSteps - 1 && (
            <div className={`w-8 h-1 rounded-full transition-all duration-500 ${
              i + 1 < currentStep ? 'bg-green-500' : 'bg-gray-200 dark:bg-dark-700'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const SummaryCard = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-primary-500 via-primary-600 to-purple-600 rounded-3xl p-6 text-white shadow-glow-lg"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-lg">ملخص طلبك</h3>
          <p className="text-white/70 text-sm">مراجعة اختياراتك</p>
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {formData.level && (
          <div className="flex items-center justify-between py-2 border-b border-white/10">
            <span className="text-white/70 text-sm">المستوى</span>
            <span className="font-medium">{levels.find(l => l.id === formData.level)?.label}</span>
          </div>
        )}
        {formData.courseType && (
          <div className="flex items-center justify-between py-2 border-b border-white/10">
            <span className="text-white/70 text-sm">الكورس</span>
            <span className="font-medium">{courseTypes.find(c => c.id === formData.courseType)?.label}</span>
          </div>
        )}
        {formData.selectedPlan && (
          <div className="flex items-center justify-between py-2 border-b border-white/10">
            <span className="text-white/70 text-sm">الباقة</span>
            <span className="font-medium">{plans.find(p => p.id === formData.selectedPlan)?.name}</span>
          </div>
        )}
        {formData.packageDuration && (
          <div className="flex items-center justify-between py-2 border-b border-white/10">
            <span className="text-white/70 text-sm">المدة</span>
            <span className="font-medium">{durations.find(d => d.id === formData.packageDuration)?.label}</span>
          </div>
        )}
      </div>

      {(formData.selectedPlan && formData.packageDuration) && (
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-white/80">الإجمالي</span>
            <div className="text-left">
              <span className="text-3xl font-bold">{calculatePrice()}</span>
              <span className="text-lg mr-1">د.أ</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-2">
        {['ضمان استرداد 100%', 'دعم على مدار الساعة', 'مواد تعليمية مجانية'].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-white/80">
            <CheckCircle className="w-4 h-4 text-green-300" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-dark-950 relative overflow-hidden" dir="rtl">
      <div className="floating-shapes">
        <div className="floating-shape w-96 h-96 bg-primary-400 top-0 right-0 translate-x-1/2 -translate-y-1/2" />
        <div className="floating-shape w-80 h-80 bg-purple-400 bottom-0 left-0 -translate-x-1/2 translate-y-1/2" style={{ animationDelay: '2s' }} />
        <div className="floating-shape w-64 h-64 bg-amber-400 top-1/2 left-1/4" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col">
        <header className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-glow transition-all">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-cairo font-bold text-xl text-gray-900 dark:text-white">عربي مع إنجليزي</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">منصة تعلم اللغة الإنجليزية</p>
            </div>
          </Link>
          <Link to="/login" className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-primary-500 transition-colors">
            <span className="text-sm font-medium">لديك حساب؟</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </header>

        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-6xl grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-3xl p-6 lg:p-10 shadow-xl"
              >
                <div className="text-center mb-6">
                  <motion.h2 
                    key={currentStep}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-cairo text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2"
                  >
                    {currentStep === 1 && 'أخبرنا عن نفسك'}
                    {currentStep === 2 && 'تفضيلات الدراسة'}
                    {currentStep === 3 && formData.trainerPreference === 'now' && 'عرض خاص لك!'}
                    {currentStep === 3 && formData.trainerPreference === 'wait' && 'بياناتك الشخصية'}
                    {currentStep === 4 && formData.trainerPreference === 'now' && 'اختر باقتك'}
                    {currentStep === 4 && formData.trainerPreference === 'wait' && 'تأكيد التسجيل'}
                    {currentStep === 5 && 'كوبون الخصم'}
                    {currentStep === 6 && 'الدفع والتأكيد'}
                  </motion.h2>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    الخطوة {currentStep} من {totalSteps}
                  </p>
                </div>

                <StepProgress />

                <AnimatePresence mode="wait">
                  {currentStep === 1 && (
                    <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-8">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">ما هو مستواك الحالي؟</label>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {levels.map((level, i) => (
                            <motion.button
                              key={level.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.1 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, level: level.id }))}
                              className={`option-card text-center p-5 ${formData.level === level.id ? 'selected' : ''}`}
                            >
                              <div className={`w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br ${level.color} flex items-center justify-center text-3xl shadow-lg`}>
                                {level.icon}
                              </div>
                              <h4 className="font-bold text-gray-900 dark:text-white">{level.label}</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{level.desc}</p>
                              {formData.level === level.id && (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 left-2 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                                  <Check className="w-4 h-4 text-white" />
                                </motion.div>
                              )}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">ما هو هدفك من التعلم؟</label>
                        <div className="grid grid-cols-2 gap-4">
                          {dreams.map((dream, i) => (
                            <motion.button
                              key={dream.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.1 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, dream: dream.id }))}
                              className={`option-card flex items-center gap-4 p-4 ${formData.dream === dream.id ? 'selected' : ''}`}
                            >
                              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${dream.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                                <dream.icon className="w-7 h-7 text-white" />
                              </div>
                              <span className="font-bold text-gray-900 dark:text-white text-right">{dream.label}</span>
                              {formData.dream === dream.id && (
                                <CheckCircle className="w-6 h-6 text-primary-500 mr-auto" />
                              )}
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep1}
                        className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        <span className="flex items-center justify-center gap-2">
                          التالي
                          <ChevronLeft className="w-5 h-5" />
                        </span>
                      </motion.button>
                    </motion.div>
                  )}

                  {currentStep === 2 && (
                    <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-8">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">الوقت المفضل للدراسة</label>
                        <div className="grid grid-cols-4 gap-3">
                          {studyTimes.map((time, i) => (
                            <motion.button
                              key={time.id}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: i * 0.1 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, studyTime: time.id }))}
                              className={`option-card text-center p-4 ${formData.studyTime === time.id ? 'selected' : ''}`}
                            >
                              <div className={`w-12 h-12 mx-auto mb-2 rounded-xl bg-gradient-to-br ${time.gradient} flex items-center justify-center text-2xl`}>
                                {time.icon}
                              </div>
                              <p className="font-bold text-sm text-gray-900 dark:text-white">{time.label}</p>
                              <p className="text-xs text-gray-500">{time.time}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">نوع الكورس</label>
                        <div className="flex flex-wrap gap-3">
                          {courseTypes.map((course, i) => (
                            <motion.button
                              key={course.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.08 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, courseType: course.id }))}
                              className={`relative flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all ${
                                formData.courseType === course.id
                                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-glow'
                                  : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 bg-white dark:bg-dark-800'
                              }`}
                            >
                              {course.popular && (
                                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">
                                  الأكثر
                                </span>
                              )}
                              <course.icon className={`w-5 h-5 ${course.color}`} />
                              <span className="font-medium text-gray-900 dark:text-white">{course.label}</span>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">متى تريد البدء؟</label>
                        <div className="grid grid-cols-2 gap-4">
                          {trainerOptions.map((option, i) => (
                            <motion.button
                              key={option.id}
                              initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, trainerPreference: option.id }))}
                              className={`option-card p-6 text-center ${formData.trainerPreference === option.id ? 'selected' : ''}`}
                            >
                              <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${option.color} flex items-center justify-center shadow-lg`}>
                                <option.icon className="w-8 h-8 text-white" />
                              </div>
                              <h4 className="font-bold text-lg text-gray-900 dark:text-white">{option.label}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{option.desc}</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" />
                          السابق
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={nextStep}
                          disabled={!canProceedStep2}
                          className="flex-1 btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    <motion.div key="step3-offer" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                      <div className={`relative overflow-hidden rounded-3xl border-2 transition-all ${
                        formData.wantsAssessment ? 'border-primary-500 shadow-glow-lg' : 'border-gray-200 dark:border-dark-600'
                      }`}>
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary-500 via-purple-500 to-pink-500" />
                        <div className="p-6 lg:p-8">
                          <div className="flex items-start gap-4 mb-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                              <Gift className="w-8 h-8 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold text-xl text-gray-900 dark:text-white">جلسة التقييم المتخصصة</h3>
                                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">خصم 80%</span>
                              </div>
                              <p className="text-gray-500 dark:text-gray-400">45 دقيقة مع مدرب محترف</p>
                            </div>
                            <div className="text-left">
                              <p className="text-sm text-gray-400 line-through">25 د.أ</p>
                              <p className="text-3xl font-bold text-primary-500">5 <span className="text-lg">د.أ</span></p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 mb-6">
                            {['تحديد مستواك الحقيقي (CEFR)', 'خطة دراسة مخصصة لك', 'تقرير مفصل عن نقاط القوة', 'خصم 5 د.أ من أول باقة'].map((item, i) => (
                              <div key={i} className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 p-3 rounded-xl">
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                                <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-3">
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: true }))}
                              className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all ${
                                formData.wantsAssessment
                                  ? 'bg-gradient-to-r from-primary-500 to-purple-600 text-white shadow-glow'
                                  : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
                              }`}
                            >
                              نعم، أريد التقييم
                            </motion.button>
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, wantsAssessment: false }))}
                              className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all ${
                                !formData.wantsAssessment
                                  ? 'bg-gray-600 text-white'
                                  : 'bg-gray-100 dark:bg-dark-700 text-gray-500'
                              }`}
                            >
                              تخطي
                            </button>
                          </div>

                          <div className="mt-4 flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                            <Shield className="w-4 h-4" />
                            <span className="text-sm font-medium">ضمان استرداد كامل المبلغ إذا لم تستفد</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={nextStep} className="flex-1 btn-primary py-4">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 3 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step3-wait" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                      <div className="grid gap-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">الاسم الكامل</label>
                          <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} className="input-modern" placeholder="أدخل اسمك الكامل" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">البريد الإلكتروني</label>
                          <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} className="input-modern" placeholder="example@email.com" dir="ltr" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">رقم الهاتف</label>
                          <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} className="input-modern" placeholder="07X XXX XXXX" dir="ltr" />
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={nextStep} disabled={!canProceedStep3Wait} className="flex-1 btn-primary py-4 disabled:opacity-50">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 4 && formData.trainerPreference === 'now' && (
                    <motion.div key="step4-plan" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">اختر الباقة المناسبة</label>
                        <div className="grid grid-cols-3 gap-4">
                          {plans.map((plan, i) => (
                            <motion.button
                              key={plan.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.1 }}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, selectedPlan: plan.id, friends: [] }))}
                              className={`relative option-card p-5 text-center ${formData.selectedPlan === plan.id ? 'selected' : ''}`}
                            >
                              {plan.popular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                                  الأفضل قيمة
                                </div>
                              )}
                              <div className={`w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br ${plan.color} flex items-center justify-center shadow-lg`}>
                                <plan.icon className="w-7 h-7 text-white" />
                              </div>
                              <h4 className="font-bold text-lg text-gray-900 dark:text-white">{plan.name}</h4>
                              <p className="text-2xl font-bold text-primary-500 my-2">{plan.basePrice} <span className="text-sm">د.أ</span></p>
                              <p className="text-xs text-gray-500">{plan.sessions} جلسة / شهر</p>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">مدة الاشتراك</label>
                        <div className="grid grid-cols-3 gap-4">
                          {durations.map((dur) => (
                            <button
                              key={dur.id}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, packageDuration: dur.id }))}
                              className={`option-card p-4 text-center ${formData.packageDuration === dur.id ? 'selected' : ''}`}
                            >
                              <p className="font-bold text-lg text-gray-900 dark:text-white">{dur.label}</p>
                              {dur.discount > 0 && (
                                <span className="inline-block mt-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-bold px-2 py-0.5 rounded-full">
                                  وفر {dur.discount}%
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {formData.selectedPlan && formData.selectedPlan !== 'individual' && (
                        <div className="bg-gray-50 dark:bg-dark-800 rounded-2xl p-5">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-bold text-gray-900 dark:text-white">أضف {plans.find(p => p.id === formData.selectedPlan)?.friendsRequired} صديق</h4>
                            {formData.friends.length < (plans.find(p => p.id === formData.selectedPlan)?.friendsRequired || 0) && (
                              <button type="button" onClick={addFriend} className="flex items-center gap-1 text-primary-500 font-medium">
                                <Plus className="w-4 h-4" /> إضافة
                              </button>
                            )}
                          </div>
                          {formData.friends.map((friend, index) => (
                            <div key={index} className="flex gap-3 mb-3">
                              <input type="text" value={friend.name} onChange={(e) => updateFriend(index, 'name', e.target.value)} placeholder="الاسم" className="flex-1 input-modern" />
                              <input type="tel" value={friend.phone} onChange={(e) => updateFriend(index, 'phone', e.target.value)} placeholder="الهاتف" className="flex-1 input-modern" dir="ltr" />
                              <button type="button" onClick={() => removeFriend(index)} className="p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={nextStep} disabled={!canProceedStep4 || !checkFriendsValid()} className="flex-1 btn-primary py-4 disabled:opacity-50">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 4 && formData.trainerPreference === 'wait' && (
                    <motion.div key="step4-wait-confirm" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-6">
                          <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-purple-500" />
                            مزاياك الحصرية
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            {['خصم 50% عند الإطلاق', 'أولوية اختيار المدرب', 'عضوية بريميوم مجانية', 'الوصول المبكر للميزات'].map((item, i) => (
                              <div key={i} className="flex items-center gap-2 bg-white dark:bg-dark-800 p-3 rounded-xl">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                                <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors">
                          <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500 mt-0.5" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            أوافق على <Link to="/terms" className="text-primary-500 underline">الشروط والأحكام</Link> وسياسة الخصوصية
                          </span>
                        </label>

                        <div className="flex gap-4">
                          <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                            <ChevronRight className="w-5 h-5" /> السابق
                          </button>
                          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={!acceptTerms || isLoading} className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-4 rounded-xl shadow-lg disabled:opacity-50">
                            {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (
                              <span className="flex items-center justify-center gap-2">تأكيد التسجيل <Sparkles className="w-5 h-5" /></span>
                            )}
                          </motion.button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {currentStep === 5 && formData.trainerPreference === 'now' && (
                    <motion.div key="step5-coupon" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                            <Percent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 dark:text-white">هل لديك كوبون خصم؟</h4>
                            <p className="text-sm text-gray-500">أدخله للحصول على خصم إضافي</p>
                          </div>
                        </div>

                        {!formData.couponApplied ? (
                          <div className="flex gap-3">
                            <input
                              type="text"
                              value={formData.couponCode}
                              onChange={(e) => setFormData(prev => ({ ...prev, couponCode: e.target.value }))}
                              placeholder="أدخل كود الخصم"
                              className="flex-1 input-modern"
                              dir="ltr"
                            />
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={applyCoupon} disabled={!formData.couponCode} className="px-8 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold rounded-xl">
                              تطبيق
                            </motion.button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between bg-green-100 dark:bg-green-900/30 p-4 rounded-xl">
                            <div className="flex items-center gap-3">
                              <CheckCircle className="w-8 h-8 text-green-500" />
                              <div>
                                <p className="font-bold text-green-700 dark:text-green-400">{formData.couponCode}</p>
                                <p className="text-sm text-green-600">خصم {formData.couponDiscount}% تم تطبيقه</p>
                              </div>
                            </div>
                            <button type="button" onClick={() => setFormData(prev => ({ ...prev, couponCode: '', couponApplied: false, couponDiscount: 0 }))} className="text-red-500 hover:text-red-600 p-2">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="bg-gradient-to-r from-primary-500 to-purple-600 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between">
                          <span className="text-white/80">المبلغ الإجمالي</span>
                          <div>
                            <span className="text-4xl font-bold">{calculatePrice()}</span>
                            <span className="text-lg mr-1">د.أ</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                          <ChevronRight className="w-5 h-5" /> السابق
                        </button>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={nextStep} className="flex-1 btn-primary py-4">
                          <span className="flex items-center justify-center gap-2">التالي <ChevronLeft className="w-5 h-5" /></span>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {currentStep === 6 && formData.trainerPreference === 'now' && (
                    <motion.div key="step6-payment" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <input type="text" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="الاسم الكامل" className="input-modern md:col-span-2" />
                          <input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="البريد الإلكتروني" className="input-modern" dir="ltr" />
                          <input type="tel" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} placeholder="رقم الهاتف" className="input-modern" dir="ltr" />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">طريقة الدفع</label>
                          <div className="grid grid-cols-2 gap-3">
                            {paymentMethods.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.id }))}
                                className={`option-card flex items-center gap-3 p-4 ${formData.paymentMethod === method.id ? 'selected' : ''}`}
                              >
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center flex-shrink-0`}>
                                  <method.icon className="w-5 h-5 text-white" />
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-sm text-gray-900 dark:text-white">{method.label}</p>
                                  <p className="text-xs text-gray-500">{method.desc}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {formData.paymentMethod === 'card' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-gray-50 dark:bg-dark-800 rounded-2xl p-5 space-y-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Lock className="w-4 h-4" />
                              <span>بياناتك محمية ومشفرة بالكامل</span>
                            </div>
                            <input type="text" value={formData.cardNumber} onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 16); setFormData(prev => ({ ...prev, cardNumber: v.replace(/(\d{4})/g, '$1 ').trim() })); }} placeholder="رقم البطاقة" className="input-modern" dir="ltr" />
                            <div className="grid grid-cols-2 gap-3">
                              <input type="text" value={formData.cardExpiry} onChange={(e) => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2); setFormData(prev => ({ ...prev, cardExpiry: v })); }} placeholder="MM/YY" className="input-modern" dir="ltr" />
                              <input type="text" value={formData.cardCvv} onChange={(e) => setFormData(prev => ({ ...prev, cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="CVV" className="input-modern" dir="ltr" />
                            </div>
                            <input type="text" value={formData.cardName} onChange={(e) => setFormData(prev => ({ ...prev, cardName: e.target.value }))} placeholder="الاسم على البطاقة" className="input-modern" dir="ltr" />
                          </motion.div>
                        )}

                        {formData.paymentMethod === 'wallet' && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl p-5">
                            <p className="text-orange-700 dark:text-orange-300 flex items-center gap-2">
                              <Smartphone className="w-5 h-5" />
                              سيتم إرسال رابط الدفع عبر WhatsApp
                            </p>
                          </motion.div>
                        )}

                        {formData.paymentMethod === 'bank' && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-5 space-y-2">
                            <p className="font-bold text-blue-700 dark:text-blue-300">تفاصيل الحوالة:</p>
                            <p className="text-blue-600 dark:text-blue-400 text-sm">البنك: Arab Bank</p>
                            <p className="text-blue-600 dark:text-blue-400 text-sm font-mono">IBAN: JO94 ARAB 1060 0000 1234 5678 90</p>
                          </motion.div>
                        )}

                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-5 text-white">
                          <div className="flex items-center justify-between">
                            <span>المبلغ المطلوب</span>
                            <span className="text-3xl font-bold">{calculatePrice()} د.أ</span>
                          </div>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors">
                          <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500 mt-0.5" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            أوافق على <Link to="/terms" className="text-primary-500 underline">الشروط</Link> و<Link to="/privacy" className="text-primary-500 underline">سياسة الخصوصية</Link>
                          </span>
                        </label>

                        <div className="flex gap-4">
                          <button type="button" onClick={prevStep} className="flex-1 btn-secondary py-4 flex items-center justify-center gap-2">
                            <ChevronRight className="w-5 h-5" /> السابق
                          </button>
                          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={!canProceedStep6 || isLoading} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg disabled:opacity-50">
                            {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /> : (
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
              <SummaryCard />

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6 bg-white dark:bg-dark-800 rounded-2xl p-5 shadow-lg"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-amber-500" />
                  <h4 className="font-bold text-gray-900 dark:text-white">ماذا يقول طلابنا</h4>
                </div>
                <div className="space-y-4">
                  {[
                    { text: 'بعد 3 أشهر، حصلت على وظيفة أحلامي!', name: 'سارة، الأردن' },
                    { text: 'اجتزت IELTS بدرجة 7.5', name: 'أحمد، مصر' }
                  ].map((review, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">"{review.text}"</p>
                      <p className="text-xs text-gray-500">- {review.name}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
