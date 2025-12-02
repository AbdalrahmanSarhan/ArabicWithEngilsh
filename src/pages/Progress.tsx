import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Target, Award, BarChart3, Clock, Flame, Trophy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Progress: React.FC = () => {
  const { t } = useLanguage();
  const [timeRange, setTimeRange] = useState('week');

  const progressStats = [
    { title: 'الهدف اليومي', value: '45/60', unit: 'دقيقة', icon: Target, color: 'primary', progress: 75 },
    { title: 'أيام متتالية', value: 12, unit: 'يوم', icon: Flame, color: 'warning', progress: 100 },
    { title: 'الدروس المكتملة', value: 28, unit: 'درس', icon: Award, color: 'success', progress: 85 },
    { title: 'متوسط الوقت', value: 42, unit: 'دقيقة/يوم', icon: Clock, color: 'info', progress: 90 }
  ];

  const weeklyData = [
    { day: 'السبت', minutes: 45, lessons: 3, points: 120 },
    { day: 'الأحد', minutes: 60, lessons: 4, points: 180 },
    { day: 'الاثنين', minutes: 30, lessons: 2, points: 90 },
    { day: 'الثلاثاء', minutes: 75, lessons: 5, points: 220 },
    { day: 'الأربعاء', minutes: 40, lessons: 3, points: 140 },
    { day: 'الخميس', minutes: 55, lessons: 4, points: 200 },
    { day: 'الجمعة', minutes: 35, lessons: 2, points: 110 }
  ];

  const skillsProgress = [
    { skill: 'القراءة', level: 85, change: +5 },
    { skill: 'الكتابة', level: 72, change: +8 },
    { skill: 'الاستماع', level: 90, change: +3 },
    { skill: 'المحادثة', level: 68, change: +12 },
    { skill: 'القواعد', level: 78, change: +6 },
    { skill: 'المفردات', level: 82, change: +4 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">التقدم والتحليلات</h1>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="input-field w-32"
        >
          <option value="week">هذا الأسبوع</option>
          <option value="month">هذا الشهر</option>
          <option value="year">هذا العام</option>
        </select>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {progressStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{stat.unit}</p>
                </div>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">{stat.title}</span>
                  <span className="text-gray-900 dark:text-white">{stat.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                  <div
                    className={`bg-${stat.color}-500 h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${stat.progress}%` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            النشاط الأسبوعي
          </h3>
          <div className="space-y-4">
            {weeklyData.map((day, index) => (
              <div key={day.day} className="flex items-center gap-4">
                <div className="w-16 text-sm text-gray-600 dark:text-gray-400">{day.day}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-3">
                      <div
                        className="bg-primary-500 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${(day.minutes / 90) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12">{day.minutes}د</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{day.lessons} دروس</span>
                    <span>{day.points} نقطة</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Skills Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            تقدم المهارات
          </h3>
          <div className="space-y-4">
            {skillsProgress.map((skill, index) => (
              <div key={skill.skill} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{skill.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      skill.change > 0 ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                    }`}>
                      {skill.change > 0 ? '+' : ''}{skill.change}%
                    </span>
                    <span className="text-sm font-bold">{skill.level}%</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary-400 to-primary-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Learning Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h3 className="text-lg font-semibold mb-6">رؤى التعلم</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <TrendingUp className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <h4 className="font-semibold text-blue-700 dark:text-blue-300">أفضل وقت للتعلم</h4>
            <p className="text-sm text-blue-600 dark:text-blue-400">المساء (7-9 مساءً)</p>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Award className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <h4 className="font-semibold text-green-700 dark:text-green-300">المهارة الأقوى</h4>
            <p className="text-sm text-green-600 dark:text-green-400">الاستماع (90%)</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <Target className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            <h4 className="font-semibold text-yellow-700 dark:text-yellow-300">يحتاج تحسين</h4>
            <p className="text-sm text-yellow-600 dark:text-yellow-400">المحادثة (68%)</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Progress;