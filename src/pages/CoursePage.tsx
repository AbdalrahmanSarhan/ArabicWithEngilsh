import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Check, Clock, Users, User, UsersRound,
  BookOpen, GraduationCap, MessageCircle, Baby, Briefcase, Building,
  Star, DollarSign, AlertCircle, Sparkles
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface PricingPackage {
  planType: string;
  sessions: number;
  duration: number;
  priceUSD: number;
  priceJOD: number;
}

interface CourseData {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  courseType: string;
  level: string;
  icon: string;
  iconColor: string;
  tags: string[];
  allowedPlans: string[];
  pricingPackages: PricingPackage[];
  individualPrice: number;
  duoPrice: number;
  groupPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  isActive: boolean;
  overview: string;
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

const CoursePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { } = useTheme();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>('individual');

  useEffect(() => {
    const fetchCourse = async () => {
      if (!slug) {
        setError('الدورة غير موجودة');
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/courses/slug/${slug}`);
        if (!res.ok) {
          setError('الدورة غير موجودة');
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (!data.isActive) {
          setError('هذه الدورة غير متاحة حالياً');
          setLoading(false);
          return;
        }
        setCourse(data);
        if (data.allowedPlans?.length > 0) {
          setSelectedPlan(data.allowedPlans[0]);
        }
      } catch (e) {
        setError('حدث خطأ في تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-900 flex items-center justify-center" dir="rtl">
        <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-900" dir="rtl">
        <PublicNavbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
          <h1 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-2">{error || 'الدورة غير موجودة'}</h1>
          <Link to="/courses" className="text-primary-500 hover:underline mt-4 flex items-center gap-2">
            <ArrowRight className="w-4 h-4" />
            العودة للدورات
          </Link>
        </div>
      </div>
    );
  }

  const IconComponent = iconMap[course.icon] || BookOpen;
  const filteredPackages = (course.pricingPackages || []).filter(p => p.planType === selectedPlan);

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900" dir="rtl">
      <PublicNavbar />

      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-72 h-72 rounded-full blur-3xl" style={{ backgroundColor: course.iconColor }} />
          <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: course.iconColor, opacity: 0.5 }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-12">
          <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 mb-8">
            <ArrowRight className="w-4 h-4" />
            جميع الدورات
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: course.iconColor }}
                >
                  <IconComponent className="w-8 h-8 text-white" />
                </motion.div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{course.nameAr}</h1>
                  {course.nameEn && course.nameEn !== course.nameAr && (
                    <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">{course.nameEn}</p>
                  )}
                </div>
              </div>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8">{course.descriptionAr}</p>

              <div className="flex flex-wrap gap-3 mb-8">
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-dark-700 rounded-xl">
                  <Clock className="w-4 h-4 text-primary-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{course.sessionDurationMinutes} دقيقة للحصة</span>
                </div>
                {course.allowedPlans?.map(plan => {
                  const PlanIcon = planIcons[plan] || User;
                  return (
                    <div key={plan} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-dark-700 rounded-xl">
                      <PlanIcon className="w-4 h-4 text-primary-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{planLabels[plan] || plan}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {course.tags && course.tags.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-primary-500" />
                محتوى الدورة
              </h2>
              <div className="grid md:grid-cols-2 gap-3">
                {course.tags.map((tag, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-start gap-3 p-4 bg-white dark:bg-dark-800 rounded-xl border-2 border-dashed border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                  >
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{tag}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {course.pricingPackages && course.pricingPackages.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-12">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <DollarSign className="w-6 h-6 text-green-500" />
                الأسعار والباقات
              </h2>

              {course.allowedPlans && course.allowedPlans.length > 1 && (
                <div className="flex gap-2 mb-6 p-1 bg-gray-100 dark:bg-dark-700 rounded-xl w-fit">
                  {course.allowedPlans.map(plan => {
                    const PlanIcon = planIcons[plan] || User;
                    return (
                      <button
                        key={plan}
                        onClick={() => setSelectedPlan(plan)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          selectedPlan === plan
                            ? 'bg-white dark:bg-dark-600 text-primary-600 shadow-md'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                        }`}
                      >
                        <PlanIcon className="w-4 h-4" />
                        {planLabels[plan]}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className={`grid gap-4 ${filteredPackages.length === 1 ? 'max-w-sm' : filteredPackages.length === 2 ? 'md:grid-cols-2 max-w-2xl' : 'md:grid-cols-3'}`}>
                {filteredPackages.map((pkg, i) => (
                  <motion.div
                    key={`${pkg.planType}-${pkg.sessions}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className={`relative p-6 rounded-2xl border-2 transition-all ${
                      i === Math.floor(filteredPackages.length / 2) && filteredPackages.length > 1
                        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 shadow-lg scale-105'
                        : 'border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800'
                    }`}
                  >
                    {i === Math.floor(filteredPackages.length / 2) && filteredPackages.length > 1 && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-500 text-white text-xs px-3 py-1 rounded-full">
                        الأكثر طلباً
                      </div>
                    )}
                    <div className="text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{pkg.sessions} حصة</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">{pkg.duration} دقيقة للحصة</p>
                      <div className="mb-4">
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">${pkg.priceUSD}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{pkg.priceJOD} د.أ</p>
                      </div>
                      <Link
                        to="/register"
                        className="block w-full py-3 rounded-xl text-white font-medium text-center transition-all hover:opacity-90"
                        style={{ backgroundColor: course.iconColor }}
                      >
                        سجّل الآن
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>

              {selectedPlan === 'duo' && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">* السعر للشخص الواحد</p>
              )}
              {selectedPlan === 'group' && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">* مجموعات ٥-٦ طلاب - السعر للشخص الواحد</p>
              )}
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-12 text-center">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-800 dark:to-dark-700 border-2 border-dashed border-gray-200 dark:border-dark-600">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">هل أنت مستعد للبدء؟</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">سجّل الآن واحصل على خصم خاص للطلاب الجدد!</p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-medium hover:opacity-90 transition-all"
                style={{ backgroundColor: course.iconColor }}
              >
                ابدأ رحلة التعلم
                <ArrowRight className="w-5 h-5 rotate-180" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
