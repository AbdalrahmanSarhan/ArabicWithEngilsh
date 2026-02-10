import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, GraduationCap, MessageCircle, Baby, Briefcase, Building,
  Star, Sparkles, Clock, Users, User, UsersRound, ArrowLeft, Check
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface CourseData {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  icon: string;
  iconColor: string;
  tags: string[];
  allowedPlans: string[];
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  courseType: string;
}

const iconMap: Record<string, any> = {
  BookOpen, GraduationCap, MessageCircle, Baby, Briefcase, Building, Star, Sparkles,
};

const planLabels: Record<string, string> = {
  individual: 'فردي',
  duo: 'شخصين',
  group: 'جماعي',
};

const planIcons: Record<string, any> = {
  individual: User,
  duo: UsersRound,
  group: Users,
};

const CoursesPublic: React.FC = () => {
  const { } = useTheme();
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses/active');
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        }
      } catch (e) {
        console.error('Error fetching courses:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900" dir="rtl">
      <PublicNavbar />

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 right-20 w-96 h-96 bg-primary-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              الدورات والخدمات
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              اختر الدورة المناسبة لك وابدأ رحلة تعلم اللغة الإنجليزية مع مدربين محترفين
            </p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course, i) => {
                const IconComponent = iconMap[course.icon] || BookOpen;
                return (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link
                      to={`/courses/${course.slug}`}
                      className="block h-full group"
                    >
                      <div className="h-full p-6 bg-white dark:bg-dark-800 rounded-2xl border-2 border-dashed border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 transition-all hover:shadow-xl hover:-translate-y-1">
                        <div className="flex items-start gap-4 mb-4">
                          <div
                            className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md flex-shrink-0 group-hover:scale-110 transition-transform"
                            style={{ backgroundColor: course.iconColor }}
                          >
                            <IconComponent className="w-7 h-7 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                              {course.nameAr}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">{course.descriptionAr}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="flex items-center gap-1 text-xs px-2.5 py-1 bg-gray-100 dark:bg-dark-700 rounded-lg text-gray-600 dark:text-gray-300">
                            <Clock className="w-3 h-3" />
                            {course.sessionDurationMinutes} دقيقة
                          </span>
                          {course.allowedPlans?.map(plan => {
                            const PlanIcon = planIcons[plan] || User;
                            return (
                              <span key={plan} className="flex items-center gap-1 text-xs px-2.5 py-1 bg-gray-100 dark:bg-dark-700 rounded-lg text-gray-600 dark:text-gray-300">
                                <PlanIcon className="w-3 h-3" />
                                {planLabels[plan]}
                              </span>
                            );
                          })}
                        </div>

                        {course.tags && course.tags.length > 0 && (
                          <div className="space-y-1.5 mb-4">
                            {course.tags.slice(0, 3).map((tag, j) => (
                              <div key={j} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                <span className="line-clamp-1">{tag}</span>
                              </div>
                            ))}
                            {course.tags.length > 3 && (
                              <p className="text-xs text-primary-500 mr-6">+{course.tags.length - 3} المزيد...</p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t border-dashed border-gray-200 dark:border-dark-600">
                          <div>
                            <span className="text-sm text-gray-400">تبدأ من</span>
                            <p className="text-xl font-bold" style={{ color: course.iconColor }}>${course.individualPrice}</p>
                          </div>
                          <span className="flex items-center gap-1 text-sm font-medium text-primary-500 group-hover:gap-2 transition-all">
                            عرض التفاصيل
                            <ArrowLeft className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}

          {!loading && courses.length === 0 && (
            <div className="text-center py-20">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-500">لا توجد دورات متاحة حالياً</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoursesPublic;
