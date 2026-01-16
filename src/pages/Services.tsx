import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, BookOpen, Target, Star, Building, 
  Clock, Users, DollarSign, CheckCircle, ArrowLeft,
  Sparkles, GraduationCap
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface CourseService {
  id: string;
  nameAr: string;
  descriptionAr: string;
  courseType: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  tags: string[];
  overview?: string;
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

  const courseColorMap: Record<string, string> = {
    conversation: 'from-primary-500 to-primary-600',
    foundation: 'from-secondary-500 to-secondary-600',
    ielts: 'from-gold-500 to-gold-600',
    kids: 'from-accent-400 to-accent-500',
    embassy: 'from-success-500 to-success-600',
    exam: 'from-purple-500 to-purple-600',
    business: 'from-indigo-500 to-indigo-600',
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
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-dark-900' : 'bg-sketch-paper'}`}>
      <PublicNavbar />
      
      <main className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              خدماتنا التعليمية
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-4">
              دورات متخصصة لتعلم الإنجليزية
            </h1>
            <p className="text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
              اختر الدورة المناسبة لك وابدأ رحلتك في تعلم اللغة الإنجليزية مع أفضل المدربين
            </p>
          </motion.div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="sketch-card p-6 animate-pulse">
                  <div className="h-12 w-12 bg-gray-200 dark:bg-dark-700 rounded-xl mb-4"></div>
                  <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-4"></div>
                  <div className="h-10 bg-gray-200 dark:bg-dark-700 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => {
                const IconComponent = courseIconMap[service.courseType] || MessageCircle;
                const colorClass = courseColorMap[service.courseType] || 'from-primary-500 to-primary-600';
                
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="sketch-card p-6 hover:shadow-sketch-lg transition-all duration-300 group"
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    
                    <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">
                      {service.nameAr}
                    </h3>
                    
                    <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-4 line-clamp-2">
                      {service.descriptionAr}
                    </p>

                    <div className="flex items-center gap-4 mb-4 text-sm">
                      <div className="flex items-center gap-1 text-sketch-pencil dark:text-gray-400">
                        <Clock className="w-4 h-4 text-primary-500" />
                        <span>{service.sessionsPerPackage} جلسة</span>
                      </div>
                      <div className="flex items-center gap-1 text-sketch-pencil dark:text-gray-400">
                        <Users className="w-4 h-4 text-gold-500" />
                        <span>{service.sessionDurationMinutes} دقيقة</span>
                      </div>
                    </div>

                    {service.tags && service.tags.length > 0 && (
                      <div className="mb-4 space-y-2">
                        <p className="text-xs font-medium text-sketch-ink dark:text-white">ماذا ستتعلم؟</p>
                        <div className="space-y-1">
                          {service.tags.slice(0, 3).map((tag, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                              <CheckCircle className="w-3 h-3 text-success-500 mt-0.5 flex-shrink-0" />
                              <span>{tag}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-dashed border-sketch-border dark:border-dark-600">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-5 h-5 text-success-500" />
                        <span className="text-xl font-bold text-sketch-ink dark:text-white">
                          ${service.individualPrice}
                        </span>
                      </div>
                      
                      <Link
                        to="/register"
                        className="sketch-button-primary px-4 py-2 flex items-center gap-2 text-sm group-hover:scale-105 transition-transform"
                      >
                        سجل الآن
                        <ArrowLeft className="w-4 h-4" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {!loading && services.length === 0 && (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 text-gray-300 dark:text-dark-600 mx-auto mb-4" />
              <p className="text-sketch-pencil dark:text-gray-400">لا توجد خدمات متاحة حالياً</p>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16 text-center"
          >
            <div className="sketch-card p-8 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-dark-800 dark:to-dark-700 max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4">
                🎯 عرض خاص للمسجلين الجدد!
              </h2>
              <p className="text-sketch-pencil dark:text-gray-400 mb-6">
                احصل على خصم 40% على جميع الدورات عند التسجيل المبكر. استخدم كود PRELAUNCH40
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 sketch-button-primary px-8 py-3 text-lg"
              >
                <Sparkles className="w-5 h-5" />
                سجل الآن واحصل على الخصم
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="py-8 border-t-2 border-dashed border-sketch-border dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-sketch-pencil dark:text-gray-400">
          <p>© 2026 عربي مع إنجليزي. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
};

export default Services;
