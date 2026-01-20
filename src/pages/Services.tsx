import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, BookOpen, Target, Star, Building, 
  Clock, Users, DollarSign, CheckCircle, ArrowLeft,
  Sparkles, GraduationCap, Award, Zap, Gift
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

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

const Services: React.FC = () => {
  const { theme } = useTheme();
  const [services, setServices] = useState<CourseService[]>([]);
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

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch('/api/courses');
        if (res.ok) {
          const data = await res.json();
          setServices(data.filter((c: any) => c.isActive));
        }
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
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

        <PublicNavbar />
        
        <main className="pt-20 sm:pt-24 pb-16 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                <span className="sketch-highlight">دورات متخصصة</span> لتعلم الإنجليزية 📚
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
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card-taped p-5 sm:p-6 animate-pulse">
                    <div className="h-14 w-14 bg-gray-200 dark:bg-dark-700 sketch-border-sm mb-4"></div>
                    <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-4"></div>
                    <div className="h-10 bg-gray-200 dark:bg-dark-700 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {services.map((service, index) => {
                  const IconComponent = courseIconMap[service.courseType] || MessageCircle;
                  const bgClass = courseBgMap[service.courseType] || 'bg-primary-100 dark:bg-primary-900/40 border-primary-400';
                  const iconBgClass = courseIconBgMap[service.courseType] || 'bg-primary-500 text-white';
                  
                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -8, rotate: -1 }}
                      className="card-taped group"
                    >
                      <div className={`p-5 sm:p-6 sketch-border-sm ${bgClass}`}>
                        <div className={`w-14 h-14 sm:w-16 sm:h-16 sketch-border-sm ${iconBgClass} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                          <IconComponent className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white font-cairo">
                            {service.nameAr}
                          </h3>
                          {service.level && (
                            <span className="text-xs bg-white/70 dark:bg-dark-600 sketch-border-sm px-2 py-0.5 text-sketch-pencil dark:text-gray-400">
                              {formatLevels(service.level)}
                            </span>
                          )}
                        </div>

                        {service.courseCategory && (
                          <p className="text-xs text-primary-500 dark:text-primary-400 font-medium mb-2">
                            {service.courseCategory}
                          </p>
                        )}
                        
                        <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base mb-3 line-clamp-2">
                          {service.descriptionAr}
                        </p>

                        {service.overview && (
                          <p className="text-xs text-sketch-pencil dark:text-gray-500 mb-3 line-clamp-2 italic">
                            {service.overview}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-4">
                          <div className="flex items-center gap-1.5 bg-white dark:bg-dark-700 sketch-border-sm px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm">
                            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-500" />
                            <span className="text-sketch-ink dark:text-white font-medium">{service.sessionsPerPackage} جلسة</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-white dark:bg-dark-700 sketch-border-sm px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm">
                            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-500" />
                            <span className="text-sketch-ink dark:text-white font-medium">{service.sessionDurationMinutes} دقيقة</span>
                          </div>
                        </div>

                        {service.tags && service.tags.length > 0 && (
                          <div className="mb-4 bg-white/50 dark:bg-dark-800/50 sketch-border-sm p-3">
                            <p className="text-xs font-bold text-sketch-ink dark:text-white mb-2 flex items-center gap-1">
                              <Zap className="w-3 h-3 text-gold-500" />
                              ماذا ستتعلم؟
                            </p>
                            <div className="space-y-1.5">
                              {service.tags.slice(0, 3).map((tag, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                                  <CheckCircle className="w-3.5 h-3.5 text-success-500 mt-0.5 flex-shrink-0" />
                                  <span>{tag}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {service.valueBreakdown && service.valueBreakdown.length > 0 && (
                          <div className="mb-4 bg-success-50 dark:bg-success-900/20 sketch-border-sm border-success-300 p-3">
                            <p className="text-xs font-bold text-success-700 dark:text-success-400 mb-2 flex items-center gap-1">
                              <Gift className="w-3 h-3" />
                              ما تحصل عليه:
                            </p>
                            <div className="space-y-1.5">
                              {service.valueBreakdown.slice(0, 4).map((item, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-xs text-sketch-ink dark:text-gray-300">
                                  <CheckCircle className="w-3.5 h-3.5 text-success-500 mt-0.5 flex-shrink-0" />
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t-2 border-dashed border-sketch-border dark:border-dark-600">
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-success-500" />
                            <span className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo">
                              {service.individualPrice}
                            </span>
                          </div>
                          
                          <Link to="/register">
                            <motion.button
                              whileHover={{ x: -3, y: -3 }}
                              whileTap={{ x: 2, y: 2 }}
                              className="sketch-button text-xs sm:text-sm py-2 sm:py-2.5 px-3 sm:px-5"
                            >
                              <span>سجل الآن</span>
                              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </motion.button>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {!loading && services.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-dark-700 sketch-border-sm flex items-center justify-center">
                  <GraduationCap className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-lg text-sketch-pencil dark:text-gray-400">لا توجد خدمات متاحة حالياً</p>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 sm:mt-16"
            >
              <div className="sketch-card p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-gold-50 to-primary-50 dark:from-dark-800 dark:to-dark-700 border-gold-400 max-w-4xl mx-auto relative overflow-hidden">
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 text-4xl sm:text-5xl opacity-20">🎁</div>
                <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 text-3xl sm:text-4xl opacity-20">✨</div>
                
                <div className="text-center relative z-10">
                  <div className="inline-flex items-center gap-2 bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400 sketch-border-sm border-gold-400 px-4 py-1.5 text-sm font-bold mb-4">
                    <Award className="w-4 h-4" />
                    عرض حصري
                  </div>
                  
                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                    خصم 40% للمسجلين المبكرين! 🎯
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

        <footer className="py-6 sm:py-8 border-t-2 border-dashed border-sketch-border dark:border-dark-700 relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-sketch-pencil dark:text-gray-400">
              © 2026 عربي مع إنجليزي. جميع الحقوق محفوظة. ❤️
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Services;
