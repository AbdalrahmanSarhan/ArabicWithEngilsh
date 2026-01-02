import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, User, Phone, 
  GraduationCap, ChevronLeft, ChevronRight,
  BookOpen, MessageCircle, Award, CheckCircle,
  Sparkles, Zap, Clock, UserCheck,
  Calendar, Star, Briefcase, Plane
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
    level: '',
    dream: '',
    studyTime: '',
    specialization: '',
    trainerPreference: '',
    selectedPlan: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const totalSteps = 6;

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

  const stepLabels = ['مستواك', 'أوقاتك', 'أحلامك', 'المدرب', 'الخطة', 'معلوماتك'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      // إذا كان في الخطوة 4 (المدرب) واختار "أفضل الانتظار"، تخطي الخطوة 5 (الخطة) وانتقل للخطوة 6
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

  const canProceedStep1 = formData.level !== '';
  const canProceedStep2 = formData.studyTime !== '' && formData.specialization !== '';
  const canProceedStep3 = formData.dream !== '';
  const canProceedStep4 = formData.trainerPreference !== '';
  const canProceedStep5 = formData.trainerPreference === 'wait' || formData.selectedPlan !== '';
  const canSubmitStep6 = formData.name && formData.email && formData.phone && acceptTerms;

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
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-5">
                <Logo size="lg" className="w-10 h-10 filter brightness-0 invert" />
              </div>
              <h2 className="text-3xl font-bold mb-2">حوّل حلمك إلى واقع</h2>
              <p className="text-primary-100 text-base leading-relaxed">
                انضم لـ <span className="font-bold text-white">5,000+ طالب</span> حققوا أهدافهم معنا — من القبول الجامعي إلى الترقية الوظيفية.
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

                {/* الخطوة 2: أوقاتك وتخصصك */}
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

                    {/* قسم أوقاتك */}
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

                    {/* قسم تخصصك */}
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

                {/* الخطوة 3: ما هي أحلامك؟ */}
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
                        كيف تفضل أن تبدأ؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        ابدأ فوراً مع مدرب متخصص أو انتظر إطلاق المنصة الكاملة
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
                        اختر ما يناسب ميزانيتك
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        جميع الخطط تشمل نفس جودة التعليم — الفرق فقط في عدد الطلاب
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
                          الخطوة الأخيرة!
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          أدخل بياناتك وانطلق نحو تحقيق حلمك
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
                              {formData.trainerPreference === 'now' ? 'احجز مقعدك الآن' : 'انطلق نحو هدفك'}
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
