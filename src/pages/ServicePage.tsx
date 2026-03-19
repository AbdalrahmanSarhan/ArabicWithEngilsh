import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, Check, DollarSign,
  Sparkles, BookOpen, MessageCircle, Target, Star, Building,
  GraduationCap, Zap, AlertCircle
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import Breadcrumbs from '../components/ui/Breadcrumbs';

interface Service {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  shortDescriptionAr?: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescriptionAr?: string;
  seoDescriptionEn?: string;
  serviceType?: string;
  category?: string;
  icon?: string;
  iconColor?: string;
  thumbnailUrl?: string;
  bannerUrl?: string;
  features?: string[];
  showPricing?: boolean;
  priceFrom?: number;
  priceTo?: number;
  currency?: string;
  ctaText?: string;
  ctaLink?: string;
  isActive: boolean;
  isFeatured?: boolean;
  relatedCourseIds?: string[];
}

interface Course {
  id: string;
  nameAr: string;
  nameEn?: string;
  courseType: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  isActive: boolean;
}

const iconMap: Record<string, any> = {
  MessageCircle,
  BookOpen,
  Target,
  Star,
  Building,
  GraduationCap,
  Zap,
  Sparkles,
};

const ServicePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [service, setService] = useState<Service | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!slug) {
        setError('الخدمة غير موجودة');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/services/slug/${slug}/with-discounts`);
        if (res.ok) {
          const data = await res.json();
          setService(data);
          
          // Fetch related courses if any
          if (data.relatedCourseIds && data.relatedCourseIds.length > 0) {
            try {
              const coursesRes = await fetch('/api/courses/with-discounts');
              if (coursesRes.ok) {
                const allCourses = await coursesRes.json();
                const related = allCourses.filter((c: Course) => 
                  data.relatedCourseIds.includes(c.id) && c.isActive
                );
                setRelatedCourses(related);
              }
            } catch (err) {
              console.error('Error fetching related courses:', err);
            }
          }
          
          const baseUrl = getBaseUrl();
          const serviceJsonLd: Record<string, any>[] = [
            {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: data.nameAr,
              description: data.descriptionAr || data.shortDescriptionAr || '',
              provider: {
                '@type': 'Organization',
                name: 'عربي مع إنجليزي',
                url: baseUrl,
              },
              url: `${baseUrl}/services/${slug}`,
              ...(data.nameEn ? { alternateName: data.nameEn } : {}),
              ...(data.category ? { category: data.category } : {}),
              ...(data.showPricing && data.priceFrom ? {
                offers: {
                  '@type': 'Offer',
                  price: data.priceFrom,
                  ...(data.priceTo && data.priceTo !== data.priceFrom ? { highPrice: data.priceTo } : {}),
                  priceCurrency: data.currency || 'USD',
                  availability: 'https://schema.org/InStock',
                },
              } : {}),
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
                  name: 'الخدمات',
                  item: `${baseUrl}/services`,
                },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: data.nameAr,
                  item: `${baseUrl}/services/${slug}`,
                },
              ],
            },
          ];
          setPageSEO({
            title: data.seoTitleAr || `${data.nameAr} | عربي مع إنجليزي`,
            description: data.seoDescriptionAr || data.shortDescriptionAr || data.descriptionAr || '',
            canonical: data.canonicalUrl || `${baseUrl}/services/${slug}`,
            keywords: data.seoKeywords || [],
            ogImage: data.thumbnailUrl || data.bannerUrl,
            ogType: 'website',
            jsonLd: serviceJsonLd,
          });
        } else if (res.status === 404) {
          setError('الخدمة غير موجودة');
          // Add noindex for 404 pages
          let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
          if (!robots) {
            robots = document.createElement('meta');
            robots.name = 'robots';
            document.head.appendChild(robots);
          }
          robots.content = 'noindex, nofollow';
        } else {
          setError('حدث خطأ في تحميل الخدمة');
        }
      } catch (err) {
        console.error('Error fetching service:', err);
        setError('حدث خطأ في تحميل الخدمة');
      } finally {
        setLoading(false);
      }
    };

    fetchService();

    return () => {
      cleanupSEO();
      const robots = document.querySelector('meta[name="robots"]');
      if (robots) {
        robots.remove();
      }
    };
  }, [slug]);

  const IconComponent = service?.icon && iconMap[service.icon] ? iconMap[service.icon] : Sparkles;

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4">
              <div className="card-taped p-8 animate-pulse">
                <div className="h-16 w-16 bg-gray-200 dark:bg-dark-700 rounded-lg mb-4"></div>
                <div className="h-8 bg-gray-200 dark:bg-dark-700 rounded w-1/2 mb-4"></div>
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar pageContext="default" />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-taped p-12"
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 sketch-border-sm flex items-center justify-center">
                  <AlertCircle className="w-12 h-12 text-red-500" />
                </div>
                <h2 className="text-3xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                  404 - الصفحة غير موجودة
                </h2>
                <p className="text-sketch-pencil dark:text-gray-400 mb-8">
                  {error || 'الخدمة التي تبحث عنها غير موجودة أو تم إيقافها'}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/services">
                    <motion.button
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 1, y: 1 }}
                      className="sketch-button"
                    >
                      <ArrowRight className="w-5 h-5" />
                      <span>عرض جميع الخدمات</span>
                    </motion.button>
                  </Link>
                  <Link to="/">
                    <motion.button
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 1, y: 1 }}
                      className="sketch-button-secondary"
                    >
                      <span>العودة للرئيسية</span>
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    );
  }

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
        
        <main id="main-content" className="pt-24 pb-16 relative z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <Breadcrumbs items={[
              { label: 'الرئيسية', href: '/' },
              { label: 'الخدمات', href: '/services' },
              { label: service.nameAr },
            ]} />

            {/* Service Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-taped mb-8"
            >
              <div className="p-6 sm:p-8 bg-gradient-to-br from-primary-50 to-gold-50 dark:from-dark-800 dark:to-dark-700 sketch-border-sm">
                <div className="flex items-start gap-4 sm:gap-6">
                  <div className={`w-16 h-16 sm:w-20 sm:h-20 sketch-border-sm flex items-center justify-center flex-shrink-0 ${service.iconColor || 'bg-primary-500 text-white'}`}>
                    <IconComponent className="w-8 h-8 sm:w-10 sm:h-10" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {service.isFeatured && (
                        <span className="inline-flex items-center gap-1 bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400 text-xs px-2 py-1 sketch-border-sm border-gold-400">
                          <Star className="w-3 h-3" />
                          مميز
                        </span>
                      )}
                      {service.category && (
                        <span className="text-xs text-primary-500 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-1 sketch-border-sm">
                          {service.category}
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white font-cairo mb-2">
                      {service.nameAr}
                    </h1>
                    {service.nameEn && (
                      <p className="text-sm text-sketch-pencil dark:text-gray-400 font-inter" lang="en">
                        {service.nameEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Description */}
            {service.descriptionAr && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card-taped mb-8"
              >
                <div className="p-6 sm:p-8 sketch-border-sm bg-white dark:bg-dark-800">
                  <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-500" />
                    عن الخدمة
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {service.descriptionAr}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Features */}
            {service.features && service.features.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="card-taped mb-8"
              >
                <div className="p-6 sm:p-8 sketch-border-sm bg-white dark:bg-dark-800">
                  <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-6 font-cairo flex items-center gap-2">
                    <Zap className="w-5 h-5 text-gold-500" />
                    مميزات الخدمة
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {service.features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + index * 0.05 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-6 h-6 bg-success-100 dark:bg-success-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                          <Check className="w-4 h-4 text-success-600" />
                        </div>
                        <span className="text-sketch-pencil dark:text-gray-300">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Related Courses */}
            {relatedCourses.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="card-taped mb-8"
              >
                <div className="p-6 sm:p-8 sketch-border-sm bg-white dark:bg-dark-800">
                  <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-6 font-cairo flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary-500" />
                    الدورات المتاحة
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relatedCourses.map((course, index) => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 + index * 0.05 }}
                        className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-primary-500 text-white sketch-border-sm flex items-center justify-center flex-shrink-0">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-sketch-ink dark:text-white mb-1">
                              {course.nameAr}
                            </h3>
                            <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-2">
                              {course.sessionsPerPackage} جلسة • {course.sessionDurationMinutes} دقيقة/جلسة
                            </p>
                            <div className="flex items-center gap-1">
                              {(() => {
                                const c = course as any;
                                const origPrice = c.originalIndividualPrice || 0;
                                const basePrice = course.individualPrice || 0;
                                const hasAdminDiscount = c.adminPrice && c.adminPrice < basePrice;
                                const currPrice = hasAdminDiscount ? c.adminPrice : basePrice;
                                const showOrigPrice = hasAdminDiscount ? basePrice : ((c.hasDiscount && c.showOnWebsite && origPrice > currPrice) ? origPrice : 0);
                                const isRealDiscount = showOrigPrice > currPrice;
                                const pctDiff = showOrigPrice > 0 ? Math.round(Math.abs(showOrigPrice - currPrice) / showOrigPrice * 100) : 0;
                                return (
                                  <>
                                    {isRealDiscount && showOrigPrice > 0 && (
                                      <span className="text-xs text-gray-400 line-through">{showOrigPrice}$</span>
                                    )}
                                    <span className={`font-bold ${isRealDiscount ? 'text-primary-600 dark:text-primary-400' : 'text-primary-600 dark:text-primary-400'}`}>
                                      {currPrice}
                                    </span>
                                    <span className="text-xs text-sketch-pencil">$</span>
                                    {isRealDiscount && pctDiff > 0 && (
                                      <span className="text-[8px] font-bold px-1 py-0.5 rounded-md bg-red-50 text-red-500 border border-red-200">
                                        -{pctDiff}%
                                      </span>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Pricing */}
            {service.showPricing && (service.priceFrom || service.priceTo) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="card-taped mb-8"
              >
                <div className="p-6 sm:p-8 sketch-border-sm bg-gradient-to-br from-success-50 to-primary-50 dark:from-dark-800 dark:to-dark-700">
                  <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-success-500" />
                    الأسعار
                  </h2>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const s = service as any;
                      const origFrom = s.originalPriceFrom || 0;
                      const currFrom = service.priceFrom || 0;
                      const isRealDiscount = s.hasDiscount && s.showOnWebsite && origFrom > currFrom;
                      const pctDiff = origFrom > 0 ? Math.round(Math.abs(origFrom - currFrom) / origFrom * 100) : 0;
                      return (
                        <>
                          {isRealDiscount && (
                            <span className="text-xl text-gray-400 line-through font-cairo">
                              {origFrom}
                              {s.originalPriceTo && s.originalPriceTo !== origFrom && (
                                <span> - {s.originalPriceTo}</span>
                              )}
                              $
                            </span>
                          )}
                          <span className={`text-3xl sm:text-4xl font-bold font-cairo ${isRealDiscount ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`}>
                            {service.priceFrom}
                            {service.priceTo && service.priceTo !== service.priceFrom && (
                              <span> - {service.priceTo}</span>
                            )}
                          </span>
                          {isRealDiscount && pctDiff > 0 && (
                            <span className="text-xs font-bold px-2 py-1 rounded-md bg-red-50 text-red-500 border border-red-200">
                              -{pctDiff}%
                            </span>
                          )}
                        </>
                      );
                    })()}
                    <span className="text-lg text-sketch-pencil dark:text-gray-400">
                      $
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center"
            >
              <Link to={service.ctaLink || '/register'}>
                <motion.button
                  whileHover={{ x: -3, y: -3 }}
                  whileTap={{ x: 2, y: 2 }}
                  className="sketch-button text-lg py-4 px-10"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{service.ctaText || 'سجل الآن'}</span>
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </main>

        <footer className="py-8 border-t-2 border-dashed border-sketch-border dark:border-dark-700 relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-sketch-pencil dark:text-gray-400">
              2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default ServicePage;
