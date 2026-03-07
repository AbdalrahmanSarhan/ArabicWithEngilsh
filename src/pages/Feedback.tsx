import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, Send, Gift, ArrowLeft, ArrowRight, CheckCircle, 
  MessageCircle, BookOpen, Monitor, Headphones, DollarSign,
  Copy, Check, Sparkles, Heart, ThumbsUp
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

interface RatingCategory {
  key: string;
  label: string;
  icon: React.ElementType;
  description: string;
}

const ratingCategories: RatingCategory[] = [
  { key: 'overallRating', label: 'التقييم العام', icon: Star, description: 'ما رأيك بتجربتك بشكل عام مع المنصة؟' },
  { key: 'teachingRating', label: 'جودة التدريس', icon: BookOpen, description: 'كيف تقيّم أسلوب التدريس وجودة المحتوى التعليمي؟' },
  { key: 'contentRating', label: 'المحتوى التعليمي', icon: MessageCircle, description: 'هل المحتوى واضح ومفيد وشامل؟' },
  { key: 'platformRating', label: 'سهولة المنصة', icon: Monitor, description: 'هل المنصة سهلة الاستخدام والتصفح؟' },
  { key: 'supportRating', label: 'الدعم والتواصل', icon: Headphones, description: 'كيف تقيّم تجاوب الفريق ومساعدتك؟' },
  { key: 'valueRating', label: 'القيمة مقابل السعر', icon: DollarSign, description: 'هل تشعر أن الخدمة تستحق الاستثمار؟' },
];

const StarRating: React.FC<{ value: number; onChange: (val: number) => void; size?: number }> = ({ value, onChange, size = 36 }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1 justify-center" dir="ltr">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110 focus:outline-none"
        >
          <Star
            size={size}
            className={`transition-colors ${
              star <= (hover || value)
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const Feedback: React.FC = () => {
  const { theme } = useTheme();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '',
    studentEmail: '',
    studentPhone: '',
    overallRating: 0,
    teachingRating: 0,
    contentRating: 0,
    platformRating: 0,
    supportRating: 0,
    valueRating: 0,
    favoriteFeature: '',
    improvements: '',
    testimonial: '',
    wouldRecommend: true,
  });

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'شاركنا رأيك - تقييم تجربتك التعليمية | عربي مع إنجليزي',
      description: 'شاركنا رأيك في تجربتك مع منصة عربي مع إنجليزي واحصل على هدية خاصة - كوبون خصم 40% وقسيمة 10 دولار',
      canonical: `${baseUrl}/feedback`,
      keywords: ['تقييم', 'رأي الطلاب', 'عربي مع إنجليزي', 'كوبون خصم'],
    });
    return () => cleanupSEO();
  }, []);

  const totalSteps = 3;

  const updateRating = (key: string, value: number) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setCouponCode(data.couponCode);
        setEmailSent(data.emailSent);
        setIsComplete(true);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return formData.studentName && formData.studentEmail;
    if (step === 2) return formData.overallRating > 0;
    return true;
  };

  const ratingLabel = (val: number) => {
    if (val === 0) return '';
    if (val === 1) return 'ضعيف';
    if (val === 2) return 'مقبول';
    if (val === 3) return 'جيد';
    if (val === 4) return 'ممتاز';
    return 'استثنائي';
  };

  if (isComplete) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen doodle-bg relative" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto"
            >
              <div className="card-taped p-8 md:p-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center sketch-border"
                >
                  <Gift className="w-10 h-10 text-white" />
                </motion.div>

                <h2 className="text-3xl md:text-4xl font-bold font-cairo text-sketch-ink dark:text-white mb-4">
                  شكراً لك! 🎉
                </h2>
                <p className="text-lg text-sketch-pencil dark:text-gray-300 mb-8">
                  تقييمك يعني لنا الكثير ويساعدنا على التطوير المستمر
                </p>

                <div className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-6 rounded-2xl sketch-border border-yellow-400"
                  >
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <Sparkles className="w-5 h-5 text-yellow-500" />
                      <h3 className="text-lg font-bold text-yellow-700 dark:text-yellow-400">كوبون خصم 40% + قسيمة 10$</h3>
                      <Sparkles className="w-5 h-5 text-yellow-500" />
                    </div>
                    <div className="flex items-center justify-center gap-3 my-4">
                      <span className="text-2xl md:text-3xl font-mono font-bold text-amber-600 dark:text-amber-400 bg-white dark:bg-gray-800 px-6 py-3 rounded-xl border-2 border-dashed border-amber-400 tracking-widest">
                        {couponCode}
                      </span>
                      <button
                        onClick={handleCopy}
                        className="p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-500" />}
                      </button>
                    </div>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      استخدم هذا الكوبون عند التسجيل في أي كورس!
                    </p>
                  </motion.div>

                  {emailSent && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-4 rounded-xl sketch-border border-green-400"
                    >
                      <CheckCircle className="w-5 h-5" />
                      <span>تم إرسال الهدية إلى بريدك الإلكتروني أيضاً!</span>
                    </motion.div>
                  )}

                  <motion.a
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    href="/register"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-8 py-4 rounded-xl font-bold text-lg sketch-border hover:shadow-lg transition-all"
                  >
                    سجّل الآن واستخدم هديتك
                    <ArrowLeft className="w-5 h-5" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <PublicNavbar pageContext="default" />
        <main id="main-content" className="relative z-10 container-responsive pt-24 pb-16">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 px-4 py-2 rounded-full sketch-border border-yellow-400 mb-4">
                <Gift className="w-4 h-4 text-yellow-600" />
                <span className="text-sm font-bold text-yellow-700 dark:text-yellow-400">قيّم تجربتك واحصل على هدية!</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold font-cairo text-sketch-ink dark:text-white mb-3">
                شاركنا رأيك
              </h1>
              <p className="text-sketch-pencil dark:text-gray-400">
                رأيك يهمنا ويساعدنا على تحسين تجربتك التعليمية
              </p>
            </motion.div>

            <div className="flex items-center justify-center gap-2 mb-8">
              {[1, 2, 3].map((s) => (
                <React.Fragment key={s}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm sketch-border transition-colors ${
                    s <= step
                      ? 'bg-primary-500 text-white border-primary-600'
                      : 'bg-white dark:bg-gray-800 text-gray-400'
                  }`}>
                    {s === 1 ? '👤' : s === 2 ? '⭐' : '💬'}
                  </div>
                  {s < 3 && (
                    <div className={`w-12 h-1 rounded-full transition-colors ${
                      s < step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="card-taped p-6 md:p-8"
              >
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        معلوماتك الأساسية
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        أخبرنا عن نفسك حتى نتمكن من إرسال هديتك
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">الاسم الكامل *</label>
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                        placeholder="أدخل اسمك الكامل"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">البريد الإلكتروني *</label>
                      <input
                        type="email"
                        value={formData.studentEmail}
                        onChange={(e) => setFormData(prev => ({ ...prev, studentEmail: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                        placeholder="example@email.com"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">رقم الهاتف (اختياري)</label>
                      <input
                        type="tel"
                        value={formData.studentPhone}
                        onChange={(e) => setFormData(prev => ({ ...prev, studentPhone: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none"
                        placeholder="+962 7XX XXX XXX"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        قيّم تجربتك
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        اضغط على النجوم لتقييم كل جانب
                      </p>
                    </div>

                    {ratingCategories.map((cat) => {
                      const Icon = cat.icon;
                      const val = formData[cat.key as keyof typeof formData] as number;
                      return (
                        <motion.div
                          key={cat.key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl sketch-border"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Icon className="w-5 h-5 text-primary-500" />
                            <span className="font-bold text-sketch-ink dark:text-white">{cat.label}</span>
                          </div>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-3">{cat.description}</p>
                          <div className="flex items-center justify-between">
                            <StarRating value={val} onChange={(v) => updateRating(cat.key, v)} size={28} />
                            {val > 0 && (
                              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                                val >= 4 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : val >= 3 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              }`}>
                                {ratingLabel(val)}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                        شاركنا المزيد
                      </h2>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        هذه الخطوة اختيارية لكنها تساعدنا كثيراً!
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                        <Heart className="w-4 h-4 inline-block ml-1 text-red-400" />
                        ما أكثر شيء أعجبك في المنصة؟
                      </label>
                      <textarea
                        value={formData.favoriteFeature}
                        onChange={(e) => setFormData(prev => ({ ...prev, favoriteFeature: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none resize-none"
                        rows={3}
                        placeholder="مثلاً: أسلوب الشرح، التمارين التفاعلية، المحتوى..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                        <Sparkles className="w-4 h-4 inline-block ml-1 text-purple-400" />
                        ما الذي تقترح تحسينه؟
                      </label>
                      <textarea
                        value={formData.improvements}
                        onChange={(e) => setFormData(prev => ({ ...prev, improvements: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none resize-none"
                        rows={3}
                        placeholder="نرحب بأي اقتراحات للتطوير..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
                        <MessageCircle className="w-4 h-4 inline-block ml-1 text-blue-400" />
                        هل تود مشاركة شهادتك؟ (قد ننشرها على موقعنا)
                      </label>
                      <textarea
                        value={formData.testimonial}
                        onChange={(e) => setFormData(prev => ({ ...prev, testimonial: e.target.value }))}
                        className="w-full p-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-primary-400 outline-none resize-none"
                        rows={3}
                        placeholder="شاركنا تجربتك بكلماتك..."
                      />
                    </div>

                    <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-xl sketch-border">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <div
                          onClick={() => setFormData(prev => ({ ...prev, wouldRecommend: !prev.wouldRecommend }))}
                          className={`w-12 h-7 rounded-full relative transition-colors cursor-pointer ${
                            formData.wouldRecommend ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                        >
                          <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${
                            formData.wouldRecommend ? 'left-0.5' : 'left-5'
                          }`} />
                        </div>
                        <div>
                          <span className="font-bold text-sketch-ink dark:text-white flex items-center gap-1">
                            <ThumbsUp className="w-4 h-4 text-green-500" />
                            هل تنصح أصدقاءك بالمنصة؟
                          </span>
                          <span className="text-xs text-sketch-pencil dark:text-gray-400">
                            {formData.wouldRecommend ? 'نعم، بالتأكيد!' : 'ليس بعد'}
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between mt-6">
              {step > 1 ? (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl sketch-border bg-white dark:bg-gray-800 text-sketch-ink dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-bold"
                >
                  <ArrowRight className="w-4 h-4" />
                  السابق
                </button>
              ) : <div />}

              {step < totalSteps ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-500 text-white font-bold sketch-border hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  التالي
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !canProceed()}
                  className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-bold sketch-border hover:from-yellow-600 hover:to-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      إرسال واستلام الهدية
                      <Gift className="w-5 h-5" />
                    </>
                  )}
                </button>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 text-center"
            >
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 px-4 py-2 rounded-full sketch-border border-green-400">
                <Gift className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 dark:text-green-400">
                  عند الإكمال: كوبون خصم <strong>40%</strong> + قسيمة <strong>10$</strong> على بريدك!
                </span>
              </div>
            </motion.div>
          </div>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default Feedback;
