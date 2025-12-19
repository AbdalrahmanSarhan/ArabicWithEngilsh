import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  ChevronLeft, Star, Users, Globe,
  GraduationCap, CheckCircle, User, Mail, Phone,
  UserCheck, Clock, Sparkles
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const Welcome: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    level: '',
    preference: '' // 'now' or 'later'
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const levels = [
    { id: 'beginner', label: 'مبتدئ', desc: 'أبدأ من الصفر', icon: '🌱' },
    { id: 'elementary', label: 'أساسي', desc: 'أعرف بعض الكلمات', icon: '📖' },
    { id: 'intermediate', label: 'متوسط', desc: 'أستطيع التحدث قليلاً', icon: '💬' },
    { id: 'advanced', label: 'متقدم', desc: 'أريد تحسين مهاراتي', icon: '🚀' }
  ];

  const features = [
    { icon: BookOpen, text: 'دروس تفاعلية ممتعة', color: 'bg-blue-500' },
    { icon: MessageCircle, text: 'محادثات واقعية', color: 'bg-green-500' },
    { icon: Award, text: 'شهادات معتمدة', color: 'bg-purple-500' },
    { icon: Zap, text: 'تعلم سريع وفعال', color: 'bg-orange-500' }
  ];

  const stats = [
    { number: '+5,000', label: 'مسجل مسبقاً', icon: Users },
    { number: '+50', label: 'كورس جاهز', icon: BookOpen },
    { number: '+100', label: 'مدرب محترف', icon: GraduationCap }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (formData.preference === 'now') {
        navigate('/register', { 
          state: { 
            preRegData: {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              level: formData.level
            }
          }
        });
      } else {
        setIsSubmitted(true);
      }
    }, 1000);
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const canProceedStep1 = formData.name && formData.email && formData.phone;
  const canProceedStep2 = formData.level !== '';
  const canSubmit = formData.preference !== '';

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

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 flex items-center justify-center p-4 font-tajawal">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl p-12 max-w-lg text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-500" />
          </motion.div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            تم التسجيل بنجاح! 🎉
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
            {formData.preference === 'now' 
              ? 'شكراً لك! سيتواصل معك أحد مدربينا خلال 24 ساعة لبدء رحلتك في تعلم الإنجليزية.'
              : 'شكراً لتسجيلك المسبق! سنتواصل معك فور إطلاق المنصة رسمياً.'}
          </p>

          <div className="bg-primary-50 dark:bg-primary-900/30 rounded-2xl p-6 mb-6">
            <p className="text-primary-600 dark:text-primary-400 font-medium">
              {formData.preference === 'now' 
                ? '✨ أنت على بعد خطوة واحدة من بدء التعلم مع مدرب خاص'
                : '📧 سنرسل لك بريداً إلكترونياً عند الإطلاق'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 text-gray-500 dark:text-gray-400">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <Logo size="sm" className="w-6 h-6 filter brightness-0 invert" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white">عربي مع إنجليزي</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 flex items-center justify-center p-4 font-tajawal">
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
                سجل الآن وكن من أوائل المتعلمين على منصتنا
              </p>
            </div>

            <div className="space-y-4 mb-8">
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

            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/20">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <stat.icon className="w-6 h-6 mx-auto mb-2 opacity-80" />
                  <p className="font-bold text-xl">{stat.number}</p>
                  <p className="text-sm text-primary-200">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* نموذج التسجيل المسبق */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full lg:w-3/5"
        >
          <div className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl overflow-hidden">
            {/* شريط التقدم */}
            <div className="bg-gray-50 dark:bg-dark-700 px-8 py-6">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  التسجيل المسبق
                </h1>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  الخطوة {currentStep} من 3
                </span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map(step => (
                  <div
                    key={step}
                    className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                      step <= currentStep 
                        ? 'bg-primary-500' 
                        : 'bg-gray-200 dark:bg-dark-600'
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                <span className={currentStep >= 1 ? 'text-primary-500 font-medium' : ''}>بياناتك</span>
                <span className={currentStep >= 2 ? 'text-primary-500 font-medium' : ''}>مستواك</span>
                <span className={currentStep >= 3 ? 'text-primary-500 font-medium' : ''}>تفضيلاتك</span>
              </div>
            </div>

            <div className="p-8">
              <AnimatePresence mode="wait" custom={currentStep}>
                {/* الخطوة 1: البيانات الشخصية */}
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
                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
                        <User className="w-8 h-8 text-primary-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        أخبرنا عن نفسك
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        سجل بياناتك لنتواصل معك
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          الاسم الكامل
                        </label>
                        <div className="relative">
                          <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full pr-10 pl-4 py-3.5 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            placeholder="اسمك الكامل"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          البريد الإلكتروني
                        </label>
                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pr-10 pl-4 py-3.5 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            placeholder="بريدك الإلكتروني"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          رقم الهاتف (واتساب)
                        </label>
                        <div className="relative">
                          <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full pr-10 pl-4 py-3.5 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            placeholder="رقم الواتساب"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={nextStep}
                      disabled={!canProceedStep1}
                      className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      التالي
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                )}

                {/* الخطوة 2: اختيار المستوى */}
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
                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl mb-4">
                        <GraduationCap className="w-8 h-8 text-green-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        ما هو مستواك في الإنجليزية؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        اختر المستوى الأقرب لك
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {levels.map((level, index) => (
                        <motion.button
                          key={level.id}
                          type="button"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setFormData(prev => ({ ...prev, level: level.id }))}
                          className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-right ${
                            formData.level === level.id
                              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                              : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                          }`}
                        >
                          {formData.level === level.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-3 left-3"
                            >
                              <CheckCircle className="w-6 h-6 text-primary-500" />
                            </motion.div>
                          )}
                          <span className="text-3xl mb-3 block">{level.icon}</span>
                          <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                            {level.label}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {level.desc}
                          </p>
                        </motion.button>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-4 px-6 rounded-xl transition-all"
                      >
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={nextStep}
                        disabled={!canProceedStep2}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        التالي
                        <ChevronLeft className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* الخطوة 3: اختيار التفضيل */}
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
                    <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl mb-4">
                        <Sparkles className="w-8 h-8 text-purple-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        متى تريد البدء؟
                      </h2>
                      <p className="text-gray-600 dark:text-gray-400">
                        اختر ما يناسبك
                      </p>
                    </div>

                    <div className="space-y-4">
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        onClick={() => setFormData(prev => ({ ...prev, preference: 'now' }))}
                        className={`w-full p-6 rounded-2xl border-2 transition-all duration-300 text-right ${
                          formData.preference === 'now'
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                            : 'border-gray-200 dark:border-dark-600 hover:border-green-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                            formData.preference === 'now' 
                              ? 'bg-green-500 text-white' 
                              : 'bg-green-100 dark:bg-green-900/50 text-green-500'
                          }`}>
                            <UserCheck className="w-7 h-7" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                              أريد مدرب الآن مباشرة
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              ابدأ التعلم فوراً مع مدرب خاص يتواصل معك خلال 24 ساعة
                            </p>
                            <div className="flex items-center gap-2 mt-3 text-green-600 dark:text-green-400">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-sm font-medium">متاح الآن</span>
                            </div>
                          </div>
                          {formData.preference === 'now' && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              <CheckCircle className="w-6 h-6 text-green-500" />
                            </motion.div>
                          )}
                        </div>
                      </motion.button>

                      <motion.button
                        type="button"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        onClick={() => setFormData(prev => ({ ...prev, preference: 'later' }))}
                        className={`w-full p-6 rounded-2xl border-2 transition-all duration-300 text-right ${
                          formData.preference === 'later'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                            : 'border-gray-200 dark:border-dark-600 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-dark-700'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                            formData.preference === 'later' 
                              ? 'bg-blue-500 text-white' 
                              : 'bg-blue-100 dark:bg-blue-900/50 text-blue-500'
                          }`}>
                            <Clock className="w-7 h-7" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                              أفضل الانتظار حتى إطلاق المنصة
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              سنُعلمك فور إطلاق المنصة رسمياً لتبدأ رحلتك معنا
                            </p>
                            <div className="flex items-center gap-2 mt-3 text-blue-600 dark:text-blue-400">
                              <Globe className="w-4 h-4" />
                              <span className="text-sm font-medium">قريباً جداً</span>
                            </div>
                          </div>
                          {formData.preference === 'later' && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              <CheckCircle className="w-6 h-6 text-blue-500" />
                            </motion.div>
                          )}
                        </div>
                      </motion.button>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={prevStep}
                        className="flex-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 font-medium py-4 px-6 rounded-xl transition-all"
                      >
                        السابق
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={handleSubmit}
                        disabled={!canSubmit || isLoading}
                        className="flex-[2] bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            جاري التسجيل...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5" />
                            تسجيل مسبق
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* معلومات إضافية */}
          <div className="mt-6 text-center">
            <div className="flex items-center justify-center gap-4 text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm">4.9 تقييم</span>
              </div>
              <span>•</span>
              <span className="text-sm">+5000 مسجل مسبقاً</span>
              <span>•</span>
              <span className="text-sm">مجاني</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Welcome;
