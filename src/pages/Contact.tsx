import React, { useState, useEffect } from 'react';
import { getUtmSource } from '../utils/utm';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Send, Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { useSiteSettings } from '../hooks/useSiteSettings';

const Contact: React.FC = () => {
  const { theme } = useTheme();
  const { settings } = useSiteSettings();

  useEffect(() => {
    const baseUrl = getBaseUrl();
    const contactJsonLd: Record<string, any>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'تواصل معنا',
        description: 'تواصل مع فريق عربي مع إنجليزي للاستفسارات والدعم',
        url: `${baseUrl}/contact`,
        mainEntity: {
          '@type': 'Organization',
          name: 'عربي مع إنجليزي',
          url: baseUrl,
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+962776812429',
            contactType: 'customer service',
            availableLanguage: ['Arabic', 'English'],
          },
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'عمان',
            addressCountry: 'JO',
          },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'كيف يمكنني حجز جلسة تجريبية؟',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'يمكنك التسجيل والحصول على جلسة استشارية مع أحد مدربينا.',
            },
          },
          {
            '@type': 'Question',
            name: 'ما هي طرق الدفع المتاحة؟',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'نقبل الدفع النقدي، التحويل البنكي، والمحافظ الإلكترونية.',
            },
          },
          {
            '@type': 'Question',
            name: 'هل يمكنني استرداد أموالي؟',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'نعم، نقدم ضمان استرجاع 100% خلال 7 أيام من بدء الاشتراك. يسري الضمان في حال عدم إكمال أكثر من 3 جلسات مباشرة.',
            },
          },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'الرئيسية',
            item: baseUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'تواصل معنا',
            item: `${baseUrl}/contact`,
          },
        ],
      },
    ];
    setPageSEO({
      title: 'تواصل معنا - استفسارات ودعم | عربي مع إنجليزي',
      description: 'تواصل مع فريق عربي مع إنجليزي للاستفسارات والدعم',
      canonical: `${baseUrl}/contact`,
      keywords: ['تواصل معنا', 'دعم', 'استفسارات', 'عربي مع إنجليزي'],
      jsonLd: contactJsonLd,
    });
    return () => cleanupSEO();
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, utmSource: getUtmSource() }),
      });
      
      if (!response.ok) {
        throw new Error('فشل إرسال الرسالة');
      }
      
      setIsSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setSubmitError('حدث خطأ أثناء إرسال رسالتك. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.');
    } finally {
      setIsLoading(false);
    }
  };

  const phone = settings?.contactInfo?.phone || '+962 77 681 2429';
  const email = settings?.contactInfo?.email || 'support@arabicwithenglish.com';
  const address = settings?.contactInfo?.address || 'عمان، الأردن';
  const whatsapp = settings?.socialLinks?.whatsapp || '';
  const phoneClean = phone.replace(/[\s\-()]/g, '');
  const contactInfo = [
    { icon: Phone, label: 'الهاتف', value: phone, href: `tel:${phoneClean}` },
    ...(whatsapp ? [{ icon: MessageCircle, label: 'واتساب', value: phone, href: `https://wa.me/${whatsapp}` }] : []),
    { icon: Mail, label: 'البريد الإلكتروني', value: email, href: `mailto:${email}` },
    { icon: MapPin, label: 'العنوان', value: address, href: '#' },
  ];

  const workingHours = [
    { day: 'السبت - الخميس', hours: '9:00 ص - 9:00 م' },
    { day: 'الجمعة', hours: '2:00 م - 8:00 م' },
  ];

  const faqs = [
    { q: 'كيف يمكنني حجز جلسة تجريبية؟', a: 'يمكنك التسجيل والحصول على جلسة استشارية مع أحد مدربينا.' },
    { q: 'ما هي طرق الدفع المتاحة؟', a: 'نقبل الدفع النقدي، التحويل البنكي، والمحافظ الإلكترونية.' },
    { q: 'هل يمكنني استرداد أموالي؟', a: 'نعم، نقدم ضمان استرجاع 100% خلال 7 أيام من بدء الاشتراك — بدون أسئلة وبدون تعقيد. يسري الضمان في حال عدم إكمال أكثر من 3 جلسات مباشرة.' },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
    <div className="min-h-screen doodle-bg relative" dir="rtl">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#f39c12" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketch-dots)"/>
      </svg>

        <PublicNavbar pageContext="utility" />

        <main id="main-content" className="relative z-10 container mx-auto px-3 sm:px-4 pt-20 sm:pt-24">
        <Breadcrumbs items={[
          { label: 'الرئيسية', href: '/' },
          { label: 'تواصل معنا' },
        ]} className="max-w-6xl mx-auto" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div className="text-center mb-6 sm:mb-10 px-1">
            <h1 className="font-cairo text-2xl sm:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3 flex items-center justify-center gap-2 sm:gap-3">
              تواصل معنا
              <MessageCircle className="w-6 h-6 sm:w-8 sm:h-8 text-primary-500 flex-shrink-0" aria-hidden="true" />
            </h1>
            <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-lg max-w-2xl mx-auto px-2">
              نحن هنا لمساعدتك! تواصل معنا عبر أي من القنوات التالية
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4 sm:gap-8">
            <div className="space-y-4 sm:space-y-6">
              <div className="sketch-card p-4 sm:p-6 dark:bg-dark-800 dark:border-dark-600">
                <h2 className="font-cairo text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-gold-500" />
                  معلومات التواصل
                </h2>
                <div className="space-y-3 sm:space-y-4">
                  {contactInfo.map((item, index) => (
                    <motion.a
                      key={index}
                      href={item.href}
                      {...(item.href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 option-sketch hover:border-primary-400 dark:bg-dark-700 dark:border-dark-500 overflow-hidden"
                      aria-label={`${item.label}: ${item.value}`}
                    >
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-300 flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">{item.label}</p>
                        <p className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white truncate" dir="ltr">{item.value}</p>
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>

              <div className="sketch-card p-4 sm:p-6 dark:bg-dark-800 dark:border-dark-600">
                <h2 className="font-cairo text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-500" />
                  ساعات العمل
                </h2>
                <div className="space-y-2 sm:space-y-3">
                  {workingHours.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 dark:bg-dark-700 sketch-border-sm">
                      <span className="text-sm sm:text-base text-sketch-ink dark:text-white">{item.day}</span>
                      <span className="text-sm sm:text-base font-bold text-primary-500">{item.hours}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sketch-card p-4 sm:p-6 dark:bg-dark-800 dark:border-dark-600">
                <h2 className="font-cairo text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-4">
                  تواصل معنا
                </h2>
                <div className="flex items-center gap-3">
                  {whatsapp && (
                    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا عبر واتساب" className="w-12 h-12 bg-green-500 sketch-border flex items-center justify-center text-white hover:shadow-sketch-lg transition-all">
                      <MessageCircle className="w-6 h-6" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="sketch-card p-4 sm:p-6 dark:bg-dark-800 dark:border-dark-600">
                <h2 className="font-cairo text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5 text-primary-500" />
                  أرسل رسالة
                </h2>

                {isSubmitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8 sm:py-12"
                  >
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-success-100 dark:bg-success-900 sketch-border border-success-400 flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-success-600" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-2 flex items-center justify-center gap-2">تم إرسال رسالتك! <Sparkles className="w-6 h-6 text-gold-500" /></h3>
                    <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base">سنرد عليك في أقرب وقت ممكن</p>
                    <button
                      onClick={() => setIsSubmitted(false)}
                      className="mt-4 sketch-button-secondary"
                    >
                      إرسال رسالة أخرى
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                    <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs sm:text-sm font-bold text-sketch-ink dark:text-white mb-1.5">الاسم الكامل</label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="sketch-input dark:bg-dark-700 dark:border-dark-500 dark:text-white text-sm sm:text-base"
                          placeholder="أدخل اسمك"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-xs sm:text-sm font-bold text-sketch-ink dark:text-white mb-1.5">البريد الإلكتروني</label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="sketch-input dark:bg-dark-700 dark:border-dark-500 dark:text-white text-sm sm:text-base"
                          placeholder="example@email.com"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label htmlFor="contact-phone" className="block text-xs sm:text-sm font-bold text-sketch-ink dark:text-white mb-1.5">رقم الهاتف</label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="sketch-input dark:bg-dark-700 dark:border-dark-500 dark:text-white text-sm sm:text-base"
                          placeholder="+962 79 xxx xxxx"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-subject" className="block text-xs sm:text-sm font-bold text-sketch-ink dark:text-white mb-1.5">الموضوع</label>
                        <select
                          id="contact-subject"
                          value={formData.subject}
                          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                          className="sketch-input dark:bg-dark-700 dark:border-dark-500 dark:text-white text-sm sm:text-base"
                        >
                          <option value="">اختر الموضوع</option>
                          <option value="inquiry">استفسار عام</option>
                          <option value="registration">التسجيل والاشتراكات</option>
                          <option value="technical">دعم فني</option>
                          <option value="complaint">شكوى أو اقتراح</option>
                          <option value="partnership">شراكات وتعاون</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-xs sm:text-sm font-bold text-sketch-ink dark:text-white mb-1.5">الرسالة</label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="sketch-input dark:bg-dark-700 dark:border-dark-500 dark:text-white text-sm sm:text-base resize-none"
                        placeholder="اكتب رسالتك هنا..."
                      />
                    </div>
                    {submitError && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400 text-center"
                      >
                        {submitError}
                      </motion.div>
                    )}
                    <motion.button
                      whileHover={{ x: -3, y: -3 }}
                      whileTap={{ x: 2, y: 2 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full sketch-button py-3 sm:py-4 text-sm sm:text-lg disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                          </svg>
                          جارٍ الإرسال...
                        </span>
                      ) : (
                        <>
                          <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                          إرسال الرسالة
                        </>
                      )}
                    </motion.button>
                  </form>
                )}
              </div>

              <div className="sketch-card p-4 sm:p-6 dark:bg-dark-800 dark:border-dark-600">
                <h2 className="font-cairo text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-4">
                  الأسئلة الشائعة ❓
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <div key={index} className="p-3 sm:p-4 bg-gray-50 dark:bg-dark-700 sketch-border-sm">
                      <p className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white mb-1">{faq.q}</p>
                      <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 sm:mt-8 text-center">
            <nav aria-label="روابط مفيدة">
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">
              <Link to="/terms" className="hover:text-primary-500 transition-colors">الشروط والأحكام</Link>
              <span>•</span>
              <Link to="/privacy" className="hover:text-primary-500 transition-colors">سياسة الخصوصية</Link>
              <span>•</span>
              <Link to="/register" className="hover:text-primary-500 transition-colors">سجل الآن</Link>
            </div>
            </nav>
          </div>
        </motion.div>
      </main>
      <PublicFooter />
    </div>
    </div>
  );
};

export default Contact;
