import React from 'react';
import { motion } from 'framer-motion';
import { Star, Trophy, Target, Gift, TrendingUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import StatsCard from '../components/ui/StatsCard';

const Points: React.FC = () => {
  const { t } = useLanguage();

  const pointsStats = [
    {
      title: 'إجمالي النقاط',
      value: 1250,
      icon: Star,
      color: 'primary' as const,
      trend: { value: 15, isPositive: true }
    },
    {
      title: 'نقاط هذا الشهر',
      value: 320,
      icon: TrendingUp,
      color: 'success' as const,
      trend: { value: 25, isPositive: true }
    },
    {
      title: 'المستوى الحالي',
      value: 8,
      icon: Trophy,
      color: 'warning' as const
    },
    {
      title: 'نقاط للمستوى التالي',
      value: 150,
      icon: Target,
      color: 'info' as const
    }
  ];

  const pointsHistory = [
    { id: 1, source: 'إكمال درس', points: 50, date: '2024-01-15', type: 'earned' },
    { id: 2, source: 'إنجاز تمرين', points: 25, date: '2024-01-15', type: 'earned' },
    { id: 3, source: 'إكمال كورس', points: 200, date: '2024-01-14', type: 'earned' },
    { id: 4, source: 'مكافأة يومية', points: 10, date: '2024-01-14', type: 'bonus' },
    { id: 5, source: 'استبدال جائزة', points: -100, date: '2024-01-13', type: 'spent' }
  ];

  const rewards = [
    { id: 1, title: 'كورس مجاني', points: 500, image: '🎓', available: true },
    { id: 2, title: 'شهادة إنجاز', points: 300, image: '📜', available: true },
    { id: 3, title: 'درس خاص', points: 200, image: '👨‍🏫', available: true },
    { id: 4, title: 'كتاب إلكتروني', points: 150, image: '📚', available: false }
  ];

  const achievements = [
    { title: 'أول 100 نقطة', icon: Star, completed: true, points: 100 },
    { title: 'أسبوع متواصل', icon: Target, completed: true, points: 50 },
    { title: '10 دروس مكتملة', icon: Trophy, completed: false, points: 200 },
    { title: 'أول كورس مكتمل', icon: Gift, completed: true, points: 300 }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">نظام النقاط</h1>
        <p className="text-gray-600 dark:text-gray-400">اكسب النقاط واستبدلها بجوائز رائعة</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {pointsStats.map((stat, index) => (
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
        {/* Points History */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-6">سجل النقاط</h2>
            <div className="space-y-4">
              {pointsHistory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-dark-800">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      item.type === 'earned' ? 'bg-green-100 dark:bg-green-900/20' :
                      item.type === 'bonus' ? 'bg-blue-100 dark:bg-blue-900/20' :
                      'bg-red-100 dark:bg-red-900/20'
                    }`}>
                      <Star className={`w-5 h-5 ${
                        item.type === 'earned' ? 'text-green-600 dark:text-green-400' :
                        item.type === 'bonus' ? 'text-blue-600 dark:text-blue-400' :
                        'text-red-600 dark:text-red-400'
                      }`} />
                    </div>
                    <div>
                      <p className="font-medium">{item.source}</p>
                      <p className="text-sm text-gray-500">{item.date}</p>
                    </div>
                  </div>
                  <div className={`font-bold ${
                    item.points > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {item.points > 0 ? '+' : ''}{item.points}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="space-y-6">
          {/* Rewards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">الجوائز المتاحة</h2>
            <div className="space-y-3">
              {rewards.map((reward) => (
                <div key={reward.id} className={`p-3 rounded-lg border-2 transition-all ${
                  reward.available 
                    ? 'border-primary-200 dark:border-primary-800 hover:border-primary-400 cursor-pointer' 
                    : 'border-gray-200 dark:border-dark-700 opacity-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{reward.image}</div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{reward.title}</p>
                      <p className="text-xs text-primary-400">{reward.points} نقطة</p>
                    </div>
                    {reward.available && (
                      <button className="text-xs bg-primary-400 text-white px-3 py-1 rounded-full hover:bg-primary-500 transition-colors">
                        استبدال
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">الإنجازات</h2>
            <div className="space-y-3">
              {achievements.map((achievement, index) => {
                const Icon = achievement.icon;
                return (
                  <div key={index} className={`p-3 rounded-lg ${
                    achievement.completed 
                      ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                      : 'bg-gray-50 dark:bg-dark-800'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        achievement.completed 
                          ? 'bg-green-100 dark:bg-green-900/20' 
                          : 'bg-gray-200 dark:bg-dark-700'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          achievement.completed 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{achievement.title}</p>
                        <p className="text-xs text-gray-500">{achievement.points} نقطة</p>
                      </div>
                      {achievement.completed && (
                        <div className="text-green-600 dark:text-green-400 text-xs font-medium">
                          مكتمل ✓
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Points;