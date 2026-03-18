import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, BookOpen, Target, Star, Building, 
  Clock, Users, ArrowLeft,
  Sparkles, GraduationCap, Award, Zap, Gift,
  CheckCircle2, TrendingUp, Heart, Mic
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { setPageSEO, setJsonLd, cleanupSEO, getBaseUrl } from '../utils/seo';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import Breadcrumbs from '../components/ui/Breadcrumbs';

interface CourseService {
  id: string;
  nameAr: string;
  descriptionAr: string;
  courseType: string;
  courseCategory?: string;
  level?: string;
  individualPrice: number;
  duoPrice?: number;
  groupPrice?: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  tags: string[];
  overview?: string;
  notes?: string;
  valueBreakdown?: string[];
}

interface DynamicService {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  shortDescriptionAr?: string;
  serviceType?: string;
  category?: string;
  icon?: string;
  iconColor?: string;
  features?: string[];
  showPricing?: boolean;
  priceFrom?: number;
  priceTo?: number;
  currency?: string;
  ctaText?: string;
  ctaLink?: string;
  isFeatured?: boolean;
}

const Services: React.FC = () => {
  const { theme } = useTheme();
  const [services, setServices] = useState<CourseService[]>([]);
  const [dynamicServices, setDynamicServices] = useState<DynamicService[]>([]);
  const [loading, setLoading] = useState(true);

  const courseIconMap: Record<string, any> = {
    conversation: MessageCircle,
    foundation: BookOpen,
    ielts: Target,
    kids: Star,
    embassy: Building,
    exam: Target,
    business: GraduationCap,
  };

  const courseBgMap: Record<string, string> = {
    conversation: 'bg-primary-50 dark:bg-primary-900/30 border-primary-300',
    foundation: 'bg-primary-50 dark:bg-primary-900/30 border-primary-300',
    ielts: 'bg-gold-50 dark:bg-gold-900/30 border-gold-300',
    kids: 'bg-primary-50 dark:bg-primary-900/30 border-primary-300',
    embassy: 'bg-gold-50 dark:bg-gold-900/30 border-gold-300',
    exam: 'bg-primary-50 dark:bg-primary-900/30 border-primary-300',
    business: 'bg-gold-50 dark:bg-gold-900/30 border-gold-300',
  };

  const courseIconBgMap: Record<string, string> = {
    conversation: 'bg-primary-500 text-white',
    foundation: 'bg-primary-600 text-white',
    ielts: 'bg-gold-500 text-white',
    kids: 'bg-primary-400 text-white',
    embassy: 'bg-gold-600 text-white',
    exam: 'bg-primary-500 text-white',
    business: 'bg-gold-500 text-white',
  };

  const levelLabels: Record<string, string> = {
    all: 'جميع المستويات',
    beginner: 'مبتدئ',
    elementary: 'أساسي',
    intermediate: 'متوسط',
    advanced: 'متقدم',
  };

  const formatLevels = (levelStr?: string): string => {
    if (!levelStr) return 'جميع المستويات';
    const levels = levelStr.split(',').map(l => l.trim());
    if (levels.includes('all')) return 'جميع المستويات';
    return levels.map(l => levelLabels[l] || l).join(' • ');
  };

  const serviceIconMap: Record<string, any> = {
    MessageCircle,
    BookOpen,
    Target,
    Star,
    Building,
    GraduationCap,
    Sparkles,
    Zap,
  };

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: 'خدماتنا | عربي مع إنجليزي',
      description: 'اكتشف خدماتنا التعليمية المتنوعة لتعلم اللغة الإنجليزية - كورسات فردية وجماعية ومحادثة',
      canonical: `${baseUrl}/services`,
      keywords: ['خدمات تعليمية', 'كورسات إنجليزي', 'دروس فردية', 'دروس جماعية', 'محادثة إنجليزي'],
      jsonLd: [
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
              name: 'خدماتنا',
              item: `${baseUrl}/services`,
            },
          ],
        },
      ],
    });
    return () => cleanupSEO();
  }, []);

  useEffect(() => {
    if (services.length === 0 && dynamicServices.length === 0) return;
    const baseUrl = getBaseUrl();
    const itemListElements = [
      ...services.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.nameAr,
        url: `${baseUrl}/register`,
      })),
      ...dynamicServices.map((s, i) => ({
        '@type': 'ListItem',
        position: services.length + i + 1,
        name: s.nameAr,
        url: `${baseUrl}/services/${s.slug}`,
      })),
    ];
    setJsonLd({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'خدماتنا التعليمية',
      url: `${baseUrl}/services`,
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements,
    }, 'seo-jsonld-services-itemlist');
  }, [services, dynamicServices]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [coursesRes, servicesRes] = await Promise.all([
          fetch('/api/courses/with-discounts'),
          fetch('/api/services/with-discounts')
        ]);
        
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setServices(coursesData.filter((c: any) => c.isActive));
        }
        
        if (servicesRes.ok) {
          const servicesData = await servicesRes.json();
          setDynamicServices(servicesData);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
        <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
        </svg>

        <PublicNavbar pageContext="default" />
        
        <main id="main-content" className="pt-20 sm:pt-24 pb-16 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Breadcrumbs items={[
              { label: 'الرئيسية', href: '/' },
              { label: 'الخدمات والدورات' },
            ]} />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10 sm:mb-14"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-base px-4 sm:px-6 py-2 mb-4"
              >
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-bold">خدماتنا التعليمية</span>
              </motion.div>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center justify-center gap-3 flex-wrap">
                <span className="sketch-highlight">دورات متخصصة</span> لتعلم الإنجليزية
                <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
              </h1>
              
              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="w-24 sm:w-32 h-1 bg-gradient-to-r from-primary-400 via-gold-400 to-accent-400 mx-auto mb-4 rounded-full"
              />
              
              <p className="text-base sm:text-xl text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                اختر الدورة المناسبة لك وابدأ رحلتك في تعلم اللغة الإنجليزية مع أفضل المدربين
              </p>
            </motion.div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card-taped p-4 sm:p-5 animate-pulse">
                    <div className="h-12 w-12 bg-gray-200 dark:bg-dark-700 sketch-border-sm mb-3"></div>
                    <div className="h-5 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-3"></div>
                    <div className="h-10 bg-gray-200 dark:bg-dark-700 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                {services.filter(s => !s.overview).map((service, index) => {
                  const IconComponent = courseIconMap[service.courseType] || MessageCircle;
                  const bgClass = courseBgMap[service.courseType] || 'bg-primary-100 dark:bg-primary-900/40 border-primary-400';
                  const iconBgClass = courseIconBgMap[service.courseType] || 'bg-primary-500 text-white';
                  const hasExtras = (service.tags && service.tags.length > 0) || (service.valueBreakdown && service.valueBreakdown.length > 0);
                  
                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={{ y: -6, rotate: -0.5 }}
                      className="card-taped group"
                      style={{ display: 'flex', flexDirection: 'column' }}
                    >
                      <div className={`p-4 sm:p-5 sketch-border-sm ${bgClass} flex-1 flex flex-col`}>
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-12 h-12 sm:w-14 sm:h-14 sketch-border-sm ${iconBgClass} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                            <IconComponent className="w-6 h-6 sm:w-7 sm:h-7" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo leading-tight mb-1">
                              {service.nameAr}
                            </h3>
                            {service.level && (
                              <span className="inline-block text-[10px] sm:text-xs bg-white/80 dark:bg-dark-600 sketch-border-sm px-2 py-0.5 text-sketch-pencil dark:text-gray-400">
                                {formatLevels(service.level)}
                              </span>
                            )}
                          </div>
                        </div>

                        {service.courseCategory && (
                          <p className="text-xs text-primary-500 dark:text-primary-400 font-medium mb-2">
                            {service.courseCategory}
                          </p>
                        )}
                        
                        <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-3 line-clamp-2 flex-grow-0">
                          {service.descriptionAr}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <div className="flex items-center gap-1 bg-white dark:bg-dark-700 sketch-border-sm px-2 py-1 text-xs">
                            <Clock className="w-3 h-3 text-primary-500" />
                            <span className="text-sketch-ink dark:text-white font-medium">{service.sessionsPerPackage} جلسة</span>
                          </div>
                          <div className="flex items-center gap-1 bg-white dark:bg-dark-700 sketch-border-sm px-2 py-1 text-xs">
                            <Users className="w-3 h-3 text-gold-500" />
                            <span className="text-sketch-ink dark:text-white font-medium">{service.sessionDurationMinutes} دقيقة</span>
                          </div>
                        </div>

                        {hasExtras && (
                          <div className="mb-3 bg-gradient-to-br from-white/60 to-success-50/60 dark:from-dark-800/60 dark:to-success-900/20 sketch-border-sm p-2.5 flex-grow">
                            <div className="grid grid-cols-1 gap-1.5">
                              {service.tags && service.tags.slice(0, 2).map((tag, idx) => (
                                <div key={`tag-${idx}`} className="flex items-center gap-1.5 text-xs text-sketch-pencil dark:text-gray-400">
                                  <Zap className="w-3 h-3 text-gold-500 flex-shrink-0" />
                                  <span className="truncate">{tag}</span>
                                </div>
                              ))}
                              {service.valueBreakdown && service.valueBreakdown.slice(0, 2).map((item, idx) => (
                                <div key={`val-${idx}`} className="flex items-center gap-1.5 text-xs text-success-700 dark:text-success-400">
                                  <Gift className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex-grow"></div>

                        <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-sketch-border dark:border-dark-600 mt-auto">
                          <div className="flex items-center gap-1.5">
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (service as any).originalIndividualPrice && (service as any).adjustmentType !== 'markup' && (
                              <span className="text-xs text-gray-400 line-through font-cairo">
                                {(service as any).originalIndividualPrice}$
                              </span>
                            )}
                            <div className="flex items-baseline gap-0.5">
                              <span className={`text-xl sm:text-2xl font-bold font-cairo ${(service as any).hasDiscount && (service as any).showOnWebsite ? ((service as any).adjustmentType === 'markup' ? 'text-orange-600' : 'text-primary-600 dark:text-primary-400') : 'text-sketch-ink dark:text-white'}`}>
                                {service.individualPrice}
                              </span>
                              <span className="text-xs text-sketch-pencil font-medium">$</span>
                            </div>
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${(service as any).adjustmentType === 'markup' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>
                                {(service as any).adjustmentType === 'markup' ? '+' : '-'}{(service as any).adjustmentPercent || (service as any).discountPercent}%
                              </span>
                            )}
                          </div>
                          
                          <Link to="/register">
                            <motion.button
                              whileHover={{ x: -2, y: -2 }}
                              whileTap={{ x: 1, y: 1 }}
                              className="sketch-button text-xs py-2 px-3 sm:px-4"
                            >
                              <span>سجل الآن</span>
                              <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </motion.button>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {services.filter(s => s.overview).map((service, index) => {
                const objectives = service.overview ? service.overview.split('|') : [];
                const IconComponent = courseIconMap[service.courseType] || MessageCircle;
                const iconBgClass = courseIconBgMap[service.courseType] || 'bg-primary-500 text-white';
                
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-10 sm:mt-14"
                  >
                    <div className="relative sketch-card overflow-hidden bg-gradient-to-br from-primary-50/90 via-white to-gold-50/60 dark:from-dark-800 dark:via-dark-800 dark:to-dark-700 border-primary-300 dark:border-dark-600">
                      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary-400 via-gold-400 to-accent-400"></div>
                      <div className="absolute top-4 left-4 opacity-10">
                        <Mic className="w-24 h-24 text-primary-400" />
                      </div>
                      <div className="absolute bottom-4 right-4 opacity-10">
                        <MessageCircle className="w-20 h-20 text-gold-400" />
                      </div>

                      <div className="relative z-10 p-5 sm:p-8">
                        <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-6">
                          <div className={`w-16 h-16 sm:w-20 sm:h-20 sketch-border-sm ${iconBgClass} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                            <IconComponent className="w-8 h-8 sm:w-10 sm:h-10" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo">
                                {service.nameAr}
                              </h3>
                              {service.level && (
                                <span className="inline-block text-[10px] sm:text-xs bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 sketch-border-sm px-3 py-1 font-medium">
                                  {formatLevels(service.level)}
                                </span>
                              )}
                            </div>
                            <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 leading-relaxed max-w-3xl">
                              {service.descriptionAr}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-3">
                              <div className="flex items-center gap-1.5 bg-white dark:bg-dark-700 sketch-border-sm px-3 py-1.5 text-sm">
                                <Clock className="w-4 h-4 text-primary-500" />
                                <span className="text-sketch-ink dark:text-white font-medium">{service.sessionsPerPackage} جلسة</span>
                              </div>
                              <div className="flex items-center gap-1.5 bg-white dark:bg-dark-700 sketch-border-sm px-3 py-1.5 text-sm">
                                <Users className="w-4 h-4 text-gold-500" />
                                <span className="text-sketch-ink dark:text-white font-medium">{service.sessionDurationMinutes} دقيقة</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-6">
                          <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/40 sketch-border-sm flex items-center justify-center">
                                <Target className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                أهداف الدورة
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {objectives.slice(0, 4).map((obj, idx) => (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.3 + idx * 0.05 }}
                                  className="flex items-start gap-2"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-primary-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{obj}</span>
                                </motion.div>
                              ))}
                              {objectives.length > 4 && objectives.slice(4).map((obj, idx) => (
                                <motion.div
                                  key={`extra-${idx}`}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.5 + idx * 0.05 }}
                                  className="flex items-start gap-2"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-primary-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{obj}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-8 h-8 bg-gold-100 dark:bg-gold-900/40 sketch-border-sm flex items-center justify-center">
                                <Star className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                مميزات الدورة
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {service.tags && service.tags.map((tag, idx) => (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.35 + idx * 0.05 }}
                                  className="flex items-start gap-2"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-gold-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{tag}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-8 h-8 bg-success-100 dark:bg-success-900/40 sketch-border-sm flex items-center justify-center">
                                <Gift className="w-4 h-4 text-success-600 dark:text-success-400" />
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                ماذا ستحصل عليه
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {service.valueBreakdown && service.valueBreakdown.map((item, idx) => (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.4 + idx * 0.05 }}
                                  className="flex items-start gap-2"
                                >
                                  <Heart className="w-3.5 h-3.5 text-success-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">{item}</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t-2 border-dashed border-primary-200 dark:border-dark-600">
                          <div className="flex items-center gap-3">
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (service as any).originalIndividualPrice && (service as any).adjustmentType !== 'markup' && (
                              <span className="text-sm text-gray-400 line-through font-cairo">
                                {(service as any).originalIndividualPrice}$
                              </span>
                            )}
                            <div className="flex items-baseline gap-1">
                              <span className="text-xs text-sketch-pencil dark:text-gray-400">يبدأ من</span>
                              <span className={`text-3xl sm:text-4xl font-bold font-cairo ${(service as any).hasDiscount && (service as any).showOnWebsite ? ((service as any).adjustmentType === 'markup' ? 'text-orange-600' : 'text-primary-600 dark:text-primary-400') : 'text-sketch-ink dark:text-white'}`}>
                                {service.individualPrice}
                              </span>
                              <span className="text-sm text-sketch-pencil font-medium">$</span>
                            </div>
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (
                              <span className={`text-xs font-bold px-2 py-1 rounded-md ${(service as any).adjustmentType === 'markup' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>
                                {(service as any).adjustmentType === 'markup' ? '+' : '-'}{(service as any).adjustmentPercent || (service as any).discountPercent}%
                              </span>
                            )}
                          </div>
                          
                          <Link to="/register">
                            <motion.button
                              whileHover={{ x: -3, y: -3 }}
                              whileTap={{ x: 2, y: 2 }}
                              className="sketch-button text-sm sm:text-base py-3 px-6 sm:px-8"
                            >
                              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                              <span>ابدأ رحلتك الآن</span>
                              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                            </motion.button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              </div>
            )}

            {!loading && services.length === 0 && dynamicServices.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <div className="sketch-card p-8 sm:p-12 lg:p-16 bg-gradient-to-br from-primary-50/80 to-gold-50/80 dark:from-dark-800 dark:to-dark-700 border-primary-300 dark:border-dark-600 max-w-2xl mx-auto">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 bg-gradient-to-br from-primary-100 to-gold-100 dark:from-primary-900/30 dark:to-gold-900/30 sketch-border-sm flex items-center justify-center">
                    <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12 text-primary-600 dark:text-primary-400" />
                  </div>
                  
                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                    نحن نعد الخدمات
                  </h2>
                  
                  <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 mb-4 max-w-lg mx-auto">
                    يسعدنا إخبارك أن فريقنا يعمل حالياً على إطلاق خدمات تعليمية متميزة ومتخصصة لك
                  </p>
                  
                  <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-400 mb-8 max-w-lg mx-auto">
                    كن من أول المخبرين بإطلاق الخدمات الجديدة. تواصل معنا أو سجل الآن لتحصل على أفضل العروض!
                  </p>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                    <Link to="/register">
                      <motion.button
                        whileHover={{ x: -2, y: -2 }}
                        whileTap={{ x: 1, y: 1 }}
                        className="sketch-button text-sm sm:text-base py-3 px-6 sm:px-8"
                      >
                        <span>سجل الآن</span>
                        <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </motion.button>
                    </Link>
                    
                    <Link to="/contact">
                      <motion.button
                        whileHover={{ x: 2, y: -2 }}
                        whileTap={{ x: -1, y: 1 }}
                        className="sketch-button-outline text-sm sm:text-base py-3 px-6 sm:px-8"
                      >
                        <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>تواصل معنا</span>
                      </motion.button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Dynamic Services Section */}
            {!loading && dynamicServices.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo mb-2">
                    خدمات إضافية
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-400">اكتشف المزيد من خدماتنا المتميزة</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                  {dynamicServices.map((service, index) => {
                    const IconComponent = service.icon && serviceIconMap[service.icon] ? serviceIconMap[service.icon] : Sparkles;
                    
                    return (
                      <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                        whileHover={{ y: -6, rotate: -0.5 }}
                        className="card-taped group"
                        style={{ display: 'flex', flexDirection: 'column' }}
                      >
                        <Link to={`/services/${service.slug}`} className="flex-1 flex flex-col">
                          <div className={`p-4 sm:p-5 sketch-border-sm bg-white dark:bg-dark-800 flex-1 flex flex-col`}>
                            <div className="flex items-start gap-3 mb-3">
                              <div className={`w-12 h-12 sm:w-14 sm:h-14 sketch-border-sm ${service.iconColor || 'bg-primary-500 text-white'} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                                <IconComponent className="w-6 h-6 sm:w-7 sm:h-7" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo leading-tight mb-1">
                                  {service.nameAr}
                                </h3>
                                {service.category && (
                                  <span className="inline-block text-[10px] sm:text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border-sm px-2 py-0.5">
                                    {service.category}
                                  </span>
                                )}
                              </div>
                              {service.isFeatured && (
                                <Star className="w-5 h-5 text-gold-500 flex-shrink-0" />
                              )}
                            </div>
                            
                            <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-3 line-clamp-2 flex-grow-0">
                              {service.shortDescriptionAr || service.descriptionAr}
                            </p>

                            {service.features && service.features.length > 0 && (
                              <div className="mb-3 flex-grow">
                                {service.features.slice(0, 2).map((feature, idx) => (
                                  <div key={idx} className="flex items-center gap-1.5 text-xs text-success-700 dark:text-success-400 mb-1">
                                    <Zap className="w-3 h-3 flex-shrink-0" />
                                    <span className="truncate">{feature}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-sketch-border dark:border-dark-600 mt-auto">
                              {service.showPricing && service.priceFrom ? (
                                <div className="flex items-center gap-1.5">
                                  {(service as any).hasDiscount && (service as any).showOnWebsite && (service as any).originalPriceFrom && (service as any).adjustmentType !== 'markup' && (
                                    <span className="text-xs text-gray-400 line-through font-cairo">
                                      {(service as any).originalPriceFrom}$
                                    </span>
                                  )}
                                  <div className="flex items-baseline gap-0.5">
                                    <span className={`text-xl sm:text-2xl font-bold font-cairo ${(service as any).hasDiscount && (service as any).showOnWebsite ? ((service as any).adjustmentType === 'markup' ? 'text-orange-600' : 'text-primary-600 dark:text-primary-400') : 'text-sketch-ink dark:text-white'}`}>
                                      {service.priceFrom}
                                    </span>
                                    <span className="text-xs text-sketch-pencil font-medium">$</span>
                                  </div>
                                  {(service as any).hasDiscount && (service as any).showOnWebsite && (
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${(service as any).adjustmentType === 'markup' ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>
                                      {(service as any).adjustmentType === 'markup' ? '+' : '-'}{(service as any).adjustmentPercent}%
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-sm text-primary-500 dark:text-primary-400">اعرف المزيد</span>
                              )}
                              
                              <motion.span
                                whileHover={{ x: -2, y: -2 }}
                                className="sketch-button text-xs py-2 px-3 sm:px-4 inline-flex items-center gap-1"
                              >
                                <span>التفاصيل</span>
                                <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              </motion.span>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 sm:mt-16"
            >
              <div className="sketch-card p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-gold-50 to-primary-50 dark:from-dark-800 dark:to-dark-700 border-gold-400 max-w-4xl mx-auto relative overflow-hidden">
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 opacity-20">
                  <Gift className="w-10 h-10 sm:w-14 sm:h-14 text-gold-500" />
                </div>
                <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 opacity-20">
                  <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
                </div>
                
                <div className="text-center relative z-10">
                  <div className="inline-flex items-center gap-2 bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400 sketch-border-sm border-gold-400 px-4 py-1.5 text-sm font-bold mb-4">
                    <Award className="w-4 h-4" />
                    عرض حصري
                  </div>
                  
                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3">
                    خصم 40% للمسجلين المبكرين!
                    <Target className="w-7 h-7 text-accent-500" />
                  </h2>
                  
                  <p className="text-sketch-pencil dark:text-gray-400 mb-6 text-sm sm:text-base max-w-xl mx-auto">
                    احصل على خصم 40% على جميع الدورات عند التسجيل المبكر. الكود مطبق تلقائياً!
                  </p>
                  
                  <div className="inline-block bg-white dark:bg-dark-700 sketch-border-sm border-gold-400 px-4 sm:px-6 py-2 mb-6">
                    <span className="text-lg sm:text-xl font-bold text-gold-600 dark:text-gold-400 font-mono tracking-wider">PRELAUNCH40</span>
                  </div>
                  
                  <div>
                    <Link to="/register">
                      <motion.button
                        whileHover={{ x: -3, y: -3 }}
                        whileTap={{ x: 2, y: 2 }}
                        className="sketch-button text-base sm:text-lg py-3 sm:py-4 px-6 sm:px-10"
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>سجل الآن واحصل على الخصم</span>
                        <ArrowLeft className="w-5 h-5" />
                      </motion.button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </main>

        <PublicFooter />
      </div>
    </div>
  );
};

export default Services;
