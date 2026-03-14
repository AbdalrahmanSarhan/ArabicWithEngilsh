import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, Mail, MessageCircle, Sparkles, ShieldCheck, Users, CheckCircle } from 'lucide-react';
import { useToast } from './ui/ToastContainer';
import { getUtmSource } from '../utils/utm';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useNavigate } from 'react-router-dom';

interface QuickRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  source?: string;
}

const QuickRegisterModal: React.FC<QuickRegisterModalProps> = ({ isOpen, onClose, source = 'modal' }) => {
  const { showToast } = useToast();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const whatsappNumber = settings?.socialLinks?.whatsapp || '962776812429';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    countryCode: '+962',
    phone: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const countryCodes = [
    { code: '+962', flag: '🇯🇴' },
    { code: '+966', flag: '🇸🇦' },
    { code: '+971', flag: '🇦🇪' },
    { code: '+965', flag: '🇰🇼' },
    { code: '+20', flag: '🇪🇬' },
    { code: '+970', flag: '🇵🇸' },
    { code: '+961', flag: '🇱🇧' },
    { code: '+963', flag: '🇸🇾' },
    { code: '+964', flag: '🇮🇶' },
    { code: '+1', flag: '🇺🇸' },
    { code: '+44', flag: '🇬🇧' },
  ];

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = (phone: string) => /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(phone.replace(/\s/g, ''));
  const sanitizeInput = (input: string) => input.trim().replace(/<[^>]*>/g, '').replace(/[<>\"\'`;]/g, '').substring(0, 500);

  const validateField = (field: string, value: string) => {
    let error = '';
    switch (field) {
      case 'name':
        if (!value || value.trim().length < 3) error = 'الاسم يجب أن يكون 3 أحرف على الأقل';
        break;
      case 'email':
        if (!value || !isValidEmail(value)) error = 'البريد الإلكتروني غير صالح';
        break;
      case 'phone':
        if (!value || !isValidPhone(value)) error = 'رقم الهاتف غير صالح';
        break;
    }
    setErrors(prev => {
      if (error) return { ...prev, [field]: error };
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const canSubmit = formData.name.trim().length >= 3 && isValidEmail(formData.email) && isValidPhone(formData.phone);

  const handleSubmit = async () => {
    if (!canSubmit) {
      validateField('name', formData.name);
      validateField('email', formData.email);
      validateField('phone', formData.phone);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: sanitizeInput(formData.name),
          email: formData.email.toLowerCase().trim(),
          phone: `${formData.countryCode}${formData.phone.replace(/[^\d]/g, '')}`.trim(),
          registrationPath: 'wait',
          level: null,
          courseType: null,
          studyTimes: [],
          goals: null,
          packageType: 'individual',
          durationMonths: 1,
          friends: [],
          paymentMethod: 'cliq',
          basePrice: 0,
          durationDiscount: 0,
          couponDiscount: 0,
          finalPrice: 0,
          couponCode: null,
          wantsAssessment: false,
          utmSource: getUtmSource() || source,
        }),
      });

      if (!response.ok) throw new Error('Failed');
      setIsSuccess(true);
    } catch {
      showToast({
        type: 'error',
        title: 'خطأ',
        message: 'حدث خطأ. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueRegistration = () => {
    const params = new URLSearchParams({
      step: '2',
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      countryCode: formData.countryCode,
    });
    handleClose();
    navigate(`/register?${params.toString()}`);
  };

  const handleClose = () => {
    setIsSuccess(false);
    setFormData({ name: '', email: '', countryCode: '+962', phone: '' });
    setErrors({});
    onClose();
  };

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('مرحباً، أريد التسجيل في دورة الإنجليزية 🎓')}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
          dir="rtl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="تسجيل سريع"
            className="bg-white dark:bg-dark-800 sketch-card p-5 sm:p-6 shadow-2xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-cairo font-bold text-lg text-sketch-ink flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-500" />
                سجّل في 30 ثانية
              </h3>
              <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-dark-700">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            {!isSuccess ? (
              <div className="space-y-3">
                <div className="bg-success-50 sketch-border-sm border-success-300 p-2.5 flex items-center gap-2 text-success-700 text-xs">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  <span>تسجيل مجاني — بدون بطاقة ائتمان</span>
                </div>

                <div>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => { setFormData(prev => ({ ...prev, name: e.target.value })); setErrors(prev => { const n = { ...prev }; delete n.name; return n; }); }}
                      onBlur={() => validateField('name', formData.name)}
                      className={`sketch-input w-full !pr-9 text-sm ${errors.name ? 'border-accent-500' : ''}`}
                      placeholder="الاسم الكامل"
                    />
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {errors.name && <p className="text-[11px] text-red-500 mt-0.5">{errors.name}</p>}
                </div>

                <div>
                  <div className="flex gap-1.5" dir="ltr">
                    <select
                      value={formData.countryCode}
                      onChange={(e) => setFormData(prev => ({ ...prev, countryCode: e.target.value }))}
                      className="sketch-input w-24 text-xs py-2"
                    >
                      {countryCodes.map(cc => (
                        <option key={cc.code} value={cc.code}>{cc.flag} {cc.code}</option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => { setFormData(prev => ({ ...prev, phone: e.target.value })); setErrors(prev => { const n = { ...prev }; delete n.phone; return n; }); }}
                        onBlur={() => validateField('phone', formData.phone)}
                        className={`sketch-input w-full !pl-9 text-sm ${errors.phone ? 'border-accent-500' : ''}`}
                        placeholder="7X XXX XXXX"
                      />
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  {errors.phone && <p className="text-[11px] text-red-500 mt-0.5">{errors.phone}</p>}
                </div>

                <div>
                  <div className="relative">
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => { setFormData(prev => ({ ...prev, email: e.target.value })); setErrors(prev => { const n = { ...prev }; delete n.email; return n; }); }}
                      onBlur={() => validateField('email', formData.email)}
                      className={`sketch-input w-full !pr-9 text-sm ${errors.email ? 'border-accent-500' : ''}`}
                      placeholder="البريد الإلكتروني"
                      dir="ltr"
                    />
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  {errors.email && <p className="text-[11px] text-red-500 mt-0.5">{errors.email}</p>}
                </div>

                <div className="flex items-center justify-center gap-2 text-[11px] text-sketch-pencil">
                  <Users className="w-3 h-3" />
                  <span> انضم لأكثر من 2,500 طالب حققوا أهدافهم مع مدربينا </span>
                </div>

                <motion.button
                  whileHover={canSubmit ? { y: -1 } : {}}
                  whileTap={canSubmit ? { y: 1 } : {}}
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`w-full sketch-button-success py-3 text-sm font-bold disabled:opacity-50 ${!canSubmit ? 'opacity-60' : ''}`}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      سجّل الآن — مجاناً
                      <Sparkles className="w-4 h-4" />
                    </span>
                  )}
                </motion.button>

                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-dashed border-gray-300"></div>
                  </div>
                  <span className="relative bg-white dark:bg-dark-800 px-3 text-[11px] text-sketch-pencil">أو</span>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 sketch-border-sm border-success-400 bg-success-50 hover:bg-success-100 text-success-700 font-bold text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  سجّل عبر واتساب
                </a>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4"
              >
                <div className="text-center mb-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.1 }}
                    className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-3"
                  >
                    <CheckCircle className="w-8 h-8 text-success-600" />
                  </motion.div>
                  <h4 className="font-bold text-lg text-sketch-ink dark:text-white mb-1">تم التسجيل بنجاح!</h4>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">أكمل الخطوات التالية لتأكيد مقعدك</p>
                </div>

                <div className="space-y-2.5 mb-4">
                  <div className="flex items-start gap-3 p-2.5 bg-success-50 dark:bg-success-900/20 sketch-border-sm border-success-200 dark:border-success-800">
                    <span className="shrink-0 w-6 h-6 bg-success-500 text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">1</span>
                    <div>
                      <p className="text-sm font-bold text-success-700 dark:text-success-400">تم تسجيل بياناتك</p>
                      <p className="text-xs text-success-600 dark:text-success-500">الاسم والبريد ورقم الهاتف</p>
                    </div>
                    <CheckCircle className="w-5 h-5 text-success-500 shrink-0 mt-0.5 mr-auto" />
                  </div>

                  <div className="flex items-start gap-3 p-2.5 bg-primary-50 dark:bg-primary-900/20 sketch-border-sm border-primary-200 dark:border-primary-800">
                    <span className="shrink-0 w-6 h-6 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">2</span>
                    <div>
                      <p className="text-sm font-bold text-primary-700 dark:text-primary-400">اختر الدورة والمستوى</p>
                      <p className="text-xs text-primary-600 dark:text-primary-500">حدد الدورة المناسبة وخطة الدفع</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 bg-gray-50 dark:bg-dark-700 sketch-border-sm border-gray-200 dark:border-dark-600">
                    <span className="shrink-0 w-6 h-6 bg-gray-400 text-white text-xs font-bold rounded-full flex items-center justify-center mt-0.5">3</span>
                    <div>
                      <p className="text-sm font-bold text-sketch-pencil dark:text-gray-400">أكّد الدفع وابدأ التعلم</p>
                      <p className="text-xs text-sketch-pencil/70 dark:text-gray-500">استلم رابط الدخول خلال 24 ساعة</p>
                    </div>
                  </div>
                </div>

                <button onClick={handleContinueRegistration} className="w-full sketch-button-primary py-3 text-sm font-bold">
                  أكمل الخطوة التالية
                </button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default QuickRegisterModal;
