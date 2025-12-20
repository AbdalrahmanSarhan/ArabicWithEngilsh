import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, EyeOff, Mail, Lock, User, Phone, 
  GraduationCap, Target, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, Award, CheckCircle,
  Sparkles, Globe, Zap, Clock, UserCheck,
  Calendar, Star, Heart
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/ui/Logo';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    level: '',
    goal: '',
    studyHours: '',
    learningStyle: '',
    trainerPreference: '',
    selectedPlan: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const totalSteps = 6;

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'أبدأ من الصفر', icon: '🌱' },
    { id: 'elementary', label: 'أساسي', desc: 'أعرف بعض الكلمات', icon: '📖' },
    { id: 'intermediate', label: 'متوسط', desc: 'أستطيع التحدث قليلاً', icon: '💬' },
    { id: 'advanced', label: 'متقدم', desc: 'أريد تحسين مهاراتي', icon: '🚀' }
  ];

  const goals = [
    { id: 'travel', label: 'السفر والسياحة', icon: Globe, color: 'text-blue-500' },
    { id: 'work', label: 'العمل والوظيفة', icon: Target, color: 'text-green-500' },
    { id: 'study', label: 'الدراسة والتعليم', icon: GraduationCap, color: 'text-purple-500' },
    { id: 'personal', label: 'التطوير الشخصي', icon: Sparkles, color: 'text-orange-500' }
  ];

  const studyHoursOptions = [
    { id: '15min', label: '15 دقيقة', desc: 'يومياً' },
    { id: '30min', label: '30 دقيقة', desc: 'يومياً' },
    { id: '1hour', label: 'ساعة واحدة', desc: 'يومياً' },
    { id: 'flexible', label: 'مرن', desc: 'حسب وقتي' }
  ];

  const learningStyles = [
    { id: 'visual', label: 'التعلم البصري', desc: 'أفضل الفيديوهات والصور', icon: '👁️' },
    { id: 'audio', label: 'التعلم السمعي', desc: 'أفضل الاستماع والمحادثة', icon: '🎧' },
    { id: 'reading', label: 'القراءة والكتابة', desc: 'أفضل النصوص والتمارين', icon: '📝' },
    { id: 'interactive', label: 'التعلم التفاعلي', desc: 'أفضل الممارسة العملية', icon: '🎮' }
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
      price: 150,
      sessions: 12,
      popular: false,
      features: [
        'جلسات فردية مخصصة',
        'مرونة في تحديد المواعيد',
        'تركيز على احتياجاتك الخاصة',
        'مواد تعليمية شاملة',
        'تدريبات وواجبات منزلية',
        'دعم مستمر خارج الجلسات'
      ]
    },
    {
      id: 'duo',
      name: 'خطة شخصين',
      price: 125,
      sessions: 12,
      popular: true,
      features: [
        'جلسات لشخصين (يشترط أن يكونوا أصدقاء)',
        'مرونة في تحديد المواعيد',
        'بيئة تعليمية مريحة ومحفزة',
        'مواد تعليمية شاملة',
        'تدريبات وواجبات منزلية',
        'دعم مستمر خارج الجلسات'
      ]
    },
    {
      id: 'group',
      name: 'الدروس الجماعية',
      price: 100,
      sessions: 12,
      popular: false,
      features: [
        'مجموعات صغيرة (3-5 طلاب)',
        'جدول ثابت للجلسات',
        'تفاعل مع زملاء التعلم',
        'مواد تعليمية شاملة',
        'تدريبات وواجبات منزلية',
        'دعم مستمر خارج الجلسات'
      ]
    }
  ];

  const features = [
    { icon: BookOpen, text: 'دروس تفاعلية ممتعة', color: 'bg-blue-100 text-blue-600' },
    { icon: MessageCircle, text: 'محادثات واقعية', color: 'bg-green-100 text-green-600' },
    { icon: Award, text: 'شهادات معتمدة', color: 'bg-purple-100 text-purple-600' },
    { icon: Zap, text: 'تعلم سريع وفعال', color: 'bg-orange-100 text-orange-600' }
  ];

  const stepLabels = ['مستواك', 'أهدافك', 'ماذا تفضل', 'المدرب', 'الخطة', 'معلوماتك'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('كلمات المرور غير متطابقة');
      return;
    }
    if (!acceptTerms) {
      alert('يجب الموافقة على الشروط والأحكام');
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
      // إذا كان في الخطوة 4 واختار "أفضل الانتظار"، تخطي الخطوة 5 وانتقل للخطوة 6
      if (currentStep === 4 && formData.trainerPreference === 'wait') {
        setCurrentStep(6);
      } else {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      // إذا كان في الخطوة 6 واختار "أفضل الانتظار"، ارجع للخطوة 4 مباشرة
      if (currentStep === 6 && formData.trainerPreference === 'wait') {
        setCurrentStep(4);
      } else {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['ضعيفة جداً', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جداً'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-400', 'bg-green-600'];

  const canProceedStep1 = formData.level !== '';
  const canProceedStep2 = formData.goal !== '' && formData.studyHours !== '';
  const canProceedStep3 = formData.learningStyle !== '';
  const canProceedStep4 = formData.trainerPreference !== '';
  const canProceedStep5 = formData.trainerPreference === 'wait' || formData.selectedPlan !== '';
  const canSubmitStep6 = formData.name && formData.email && formData.phone && 
                         formData.password && formData.confirmPassword && acceptTerms;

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8">
        
        {/* القسم الجانبي - المميزات */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:flex lg:w-2/5 flex-col justify-center"
        >
          <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl p-8 text-white shadow-2xl">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-6">
                <Logo size="lg" className="w-10 h-10 filter brightness-0 invert" />
              </div>
              <h2 className="text-3xl font-bold mb-3">ابدأ رحلتك معنا</h2>
              <p className="text-primary-100 text-lg">
                انضم لآلاف الطلاب الذين يتعلمون الإنجليزية بطريقة ممتعة وفعالة
              </p>
            </div>

            <div className="space-y-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4"
                >
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <span className="font-medium text-lg">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/20">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3 rtl:space-x-reverse">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full bg-white/30 border-2 border-white flex items-center justify-center text-sm font-bold">
                      {['أ', 'م', 'س', 'ع'][i-1]}
                    </div>
                  ))}
                </div>
                <div className="text-sm">
                  <p className="font-bold">+5000 طالب</p>
                  <p className="text-primary-200">انضموا هذا الشهر</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* نموذج التسجيل */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full lg:w-3/5"
        >
          <div className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl overflow-hidden">
            {/* شريط التقدم */}
            <div className="bg-gray-50 dark:bg-dark-700 px-6 py-5">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                  التسجيل المسبق
                </h1>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  الخطوة {currentStep} من {totalSteps}
                </span>
              </div>
              <div className="flex gap-1">
                {[...Array(totalSteps)].map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                      index + 1 <= currentStep 
                        ? 'bg-primary-500' 
                        : 'bg-gray-200 dark:bg-dark-600'
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                {stepLabels.map((label, index) => (
                  <span 
                    key={index}
                    className={`${currentStep >= index + 1 ? 'text-primary-500 font-medium' : ''} ${index > 2 ? 'hidden md:inline' : ''}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 md:p-8">
              <AnimatePresence mode="wait" custom={currentStep}>
                {/* الخطوة 1: اختيار المستوى */}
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
                        ما هو مستواك في الإنجليزية؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر المستوى الأقرب لك حتى نخصص لك تجربة تعلم مناسبة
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

                {/* الخطوة 2: الأهداف وساعات الدراسة */}
                {currentStep === 2 && (
                  <motion.div
                    key="step2"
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
                        <Target className="w-7 h-7 text-green-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        ما هو هدفك من تعلم الإنجليزية؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        سنصمم لك مسار تعلم يناسب احتياجاتك
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {goals.map((goal, index) => (
                        <motion.button
                          key={goal.id}
                          type="button"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, goal: goal.id }))}
                          className={`p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                            formData.goal === goal.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                          }`}
                        >
                          <goal.icon className={`w-5 h-5 ${goal.color}`} />
                          <span className="font-medium text-gray-900 dark:text-white text-sm">
                            {goal.label}
                          </span>
                        </motion.button>
                      ))}
                    </div>

                    <div className="pt-3">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2 text-sm">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        كم تستطيع أن تدرس يومياً؟
                      </h3>
                      <div className="grid grid-cols-4 gap-2">
                        {studyHoursOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, studyHours: option.id }))}
                            className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                              formData.studyHours === option.id
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-gray-200 dark:border-dark-600 hover:border-primary-300'
                            }`}
                          >
                            <p className="font-bold text-gray-900 dark:text-white text-xs">
                              {option.label}
                            </p>
                            <p className="text-xs text-gray-500">{option.desc}</p>
                          </button>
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

                {/* الخطوة 3: ماذا تفضل */}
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
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
                        <Heart className="w-7 h-7 text-purple-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        ماذا تفضل في التعلم؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر أسلوب التعلم المفضل لديك
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {learningStyles.map((style, index) => (
                        <motion.button
                          key={style.id}
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, learningStyle: style.id }))}
                          className={`relative p-5 rounded-xl border-2 transition-all duration-300 text-right ${
                            formData.learningStyle === style.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          {formData.learningStyle === style.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 left-2"
                            >
                              <CheckCircle className="w-5 h-5 text-primary-500" />
                            </motion.div>
                          )}
                          <span className="text-2xl mb-2 block">{style.icon}</span>
                          <h3 className="font-bold text-gray-900 dark:text-white text-sm">
                            {style.label}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {style.desc}
                          </p>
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

                {/* الخطوة 4: هل تريد مدرب الآن أم الانتظار */}
                {currentStep === 4 && (
                  <motion.div
                    key="step4"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl mb-4">
                        <UserCheck className="w-7 h-7 text-orange-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        هل تريد مدرب الآن؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        اختر ما يناسبك - يمكنك البدء مباشرة أو الانتظار لإطلاق المنصة
                      </p>
                    </div>

                    <div className="space-y-4">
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
                        disabled={!canProceedStep4}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* الخطوة 5: اختيار الخطة */}
                {currentStep === 5 && (
                  <motion.div
                    key="step5"
                    custom={1}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-5">
                      <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-4">
                        <Calendar className="w-7 h-7 text-blue-500" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {formData.trainerPreference === 'now' ? 'اختر خطتك المفضلة' : 'تعرف على خططنا'}
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {formData.trainerPreference === 'now' 
                          ? 'اختر الخطة التي تناسب احتياجاتك وميزانيتك'
                          : 'سنخبرك عند توفر هذه الخطط مع إطلاق المنصة'
                        }
                      </p>
                    </div>

                    <div className="grid gap-4">
                      {plans.map((plan, index) => (
                        <motion.button
                          key={plan.id}
                          type="button"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, selectedPlan: plan.id }))}
                          className={`relative p-5 rounded-xl border-2 transition-all duration-300 text-right ${
                            formData.selectedPlan === plan.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          {plan.popular && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              الأكثر شعبية
                            </div>
                          )}
                          
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">
                                {plan.name}
                              </h3>
                              <p className="text-sm text-gray-500">{plan.sessions} جلسة</p>
                            </div>
                            <div className="text-left">
                              <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-bold text-primary-500">{plan.price}</span>
                                <span className="text-gray-500 text-sm">د.أ</span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {plan.features.slice(0, 4).map((feature, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>

                          {formData.selectedPlan === plan.id && (
                            <div className="absolute top-4 left-4">
                              <CheckCircle className="w-6 h-6 text-primary-500" />
                            </div>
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

                {/* الخطوة 6: المعلومات الشخصية */}
                {currentStep === 6 && (
                  <motion.div
                    key="step6"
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
                          <User className="w-7 h-7 text-indigo-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          أخبرنا عن نفسك
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          أدخل بياناتك لإتمام التسجيل المسبق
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

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            كلمة المرور
                          </label>
                          <div className="relative">
                            <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              className="w-full pr-10 pl-12 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              placeholder="كلمة المرور"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                          {formData.password && (
                            <div className="mt-2">
                              <div className="flex gap-1 mb-1">
                                {[...Array(5)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`h-1 flex-1 rounded-full transition-all ${
                                      i < passwordStrength ? strengthColors[passwordStrength - 1] : 'bg-gray-200 dark:bg-dark-600'
                                    }`}
                                  />
                                ))}
                              </div>
                              <p className="text-xs text-gray-500">
                                قوة كلمة المرور: {strengthLabels[passwordStrength - 1] || 'ضعيفة جداً'}
                              </p>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            تأكيد كلمة المرور
                          </label>
                          <div className="relative">
                            <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              className={`w-full pr-10 pl-12 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm ${
                                formData.confirmPassword && formData.password !== formData.confirmPassword
                                  ? 'border-red-500'
                                  : formData.confirmPassword && formData.password === formData.confirmPassword
                                  ? 'border-green-500'
                                  : 'border-gray-300 dark:border-dark-600'
                              }`}
                              placeholder="تأكيد كلمة المرور"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                          {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                            <p className="text-xs text-red-500 mt-1">كلمات المرور غير متطابقة</p>
                          )}
                          {formData.confirmPassword && formData.password === formData.confirmPassword && (
                            <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> متطابقة
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start bg-gray-50 dark:bg-dark-700 p-4 rounded-xl">
                        <input
                          type="checkbox"
                          id="terms"
                          checked={acceptTerms}
                          onChange={(e) => setAcceptTerms(e.target.checked)}
                          className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="terms" className="mr-3 text-sm text-gray-600 dark:text-gray-400">
                          أوافق على{' '}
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
                          disabled={isLoading || !canSubmitStep6}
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
                              {formData.trainerPreference === 'now' ? 'احجز الآن' : 'سجل مسبقاً'}
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* رابط تسجيل الدخول */}
              <div className="mt-6 pt-5 border-t border-gray-200 dark:border-dark-600 text-center">
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  لديك حساب بالفعل؟{' '}
                  <Link
                    to="/login"
                    className="text-primary-600 hover:text-primary-500 font-medium"
                  >
                    سجل دخولك
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
