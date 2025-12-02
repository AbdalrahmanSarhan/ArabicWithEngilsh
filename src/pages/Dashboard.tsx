import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  GraduationCap, 
  Star, 
  TrendingUp,
  Clock,
  Award,
  Users,
  Target
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import StatsCard from '../components/ui/StatsCard';

const Dashboard: React.FC = () => {
  const { t } = useLanguage();

  const stats = [
    {
      title: t('totalCourses'),
      value: 12,
      icon: BookOpen,
      color: 'primary' as const,
      trend: { value: 8, isPositive: true }
    },
    {
      title: t('completedLessons'),
      value: 45,
      icon: GraduationCap,
      color: 'success' as const,
      trend: { value: 12, isPositive: true }
    },
    {
      title: t('earnedPoints'),
      value: 1250,
      icon: Star,
      color: 'warning' as const,
      trend: { value: 15, isPositive: true }
    },
    {
      title: 'معدل التقدم',
      value: '78%',
      icon: TrendingUp,
      color: 'info' as const,
      trend: { value: 5, isPositive: true }
    }
  ];

  const recentCourses = [
    {
      id: 1,
      title: 'أساسيات اللغة الإنجليزية',
      titleEn: 'English Basics',
      progress: 75,
      lastAccessed: '2024-01-15',
      image: '/api/placeholder/300/200',
      lessonsCount: 20,
      completedLessons: 15
    },
    {
      id: 2,
      title: 'المحادثة اليومية',
      titleEn: 'Daily Conversation',
      progress: 45,
      lastAccessed: '2024-01-14',
      image: '/api/placeholder/300/200',
      lessonsCount: 18,
      completedLessons: 8
    },
    {
      id: 3,
      title: 'قواعد اللغة المتقدمة',
      titleEn: 'Advanced Grammar',
      progress: 30,
      lastAccessed: '2024-01-13',
      image: '/api/placeholder/300/200',
      lessonsCount: 25,
      completedLessons: 7
    }
  ];

  const achievements = [
    { icon: Award, title: 'أول كورس مكتمل', date: '2024-01-10' },
    { icon: Target, title: '100 نقطة', date: '2024-01-08' },
    { icon: Clock, title: '7 أيام متتالية', date: '2024-01-05' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-400 to-primary-600 rounded-2xl p-8 text-white"
      >
        <h1 className="text-3xl font-bold mb-2">مرحباً بك في منصة عربي مع إنجليزي</h1>
        <p className="text-primary-100 text-lg">استمر في رحلتك التعليمية وحقق أهدافك</p>
        <div className="flex items-center gap-4 mt-6">
          <button className="bg-white text-primary-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            {t('continue')} {t('startLearning')}
          </button>
          <button className="border border-white/30 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors">
            استكشف الكورسات
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <StatsCard {...stat} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Courses */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">{t('coursesProgress')}</h2>
              <button className="text-primary-400 hover:text-primary-500 text-sm font-medium">
                {t('viewAll')}
              </button>
            </div>
            <div className="space-y-4">
              {recentCourses.map((course) => (
                <div key={course.id} className="flex items-center gap-4 p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors cursor-pointer">
                  <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-primary-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">{course.title}</h3>
                    <p className="text-sm text-gray-500 mb-1">{course.titleEn}</p>
                    <p className="text-xs text-gray-400 mb-2">{course.completedLessons}/{course.lessonsCount} درس مكتمل</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                        <div 
                          className="bg-primary-400 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-500">{course.progress}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Achievements & Activity */}
        <div className="space-y-6">
          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">الإنجازات الأخيرة</h2>
            <div className="space-y-3">
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                return (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-dark-800">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{achievement.title}</p>
                      <p className="text-xs text-gray-500">{achievement.date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">إجراءات سريعة</h2>
            <div className="space-y-2">
              <button className="w-full text-right p-3 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors">
                ابدأ درس جديد
              </button>
              <button className="w-full text-right p-3 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors">
                مراجعة التمارين
              </button>
              <button className="w-full text-right p-3 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors">
                عرض النقاط
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;