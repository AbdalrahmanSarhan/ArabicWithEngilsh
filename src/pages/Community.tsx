import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Trophy, MessageSquare, Crown, Medal, Star, Zap, Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Community: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('leaderboard');

  const leaderboard = [
    { rank: 1, name: 'سارة أحمد', points: 2850, streak: 45, avatar: '👩', level: 'متقدم', badge: 'crown' },
    { rank: 2, name: 'محمد علي', points: 2720, streak: 38, avatar: '👨', level: 'متقدم', badge: 'medal' },
    { rank: 3, name: 'فاطمة خالد', points: 2650, streak: 42, avatar: '👩', level: 'متوسط', badge: 'medal' },
    { rank: 4, name: 'أحمد محمد', points: 1250, streak: 12, avatar: '👨', level: 'متوسط', badge: 'star' }
  ];

  const challenges = [
    {
      id: 1,
      title: 'تحدي الأسبوع',
      description: 'أكمل 7 دروس في أسبوع واحد',
      reward: 500,
      participants: 234,
      timeLeft: '3 أيام',
      progress: 4,
      total: 7
    },
    {
      id: 2,
      title: 'ماراثون المفردات',
      description: 'تعلم 100 كلمة جديدة',
      reward: 1000,
      participants: 156,
      timeLeft: '10 أيام',
      progress: 67,
      total: 100
    }
  ];

  const getBadgeIcon = (badge: string) => {
    switch (badge) {
      case 'crown': return <Crown className="w-5 h-5 text-yellow-500" />;
      case 'medal': return <Medal className="w-5 h-5 text-gray-400" />;
      default: return <Star className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">المجتمع</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
          <Users className="w-8 h-8 text-primary-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">1,247</h3>
          <p className="text-gray-600 dark:text-gray-400">متعلم نشط</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card text-center">
          <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">15</h3>
          <p className="text-gray-600 dark:text-gray-400">تحدي نشط</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card text-center">
          <MessageSquare className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">342</h3>
          <p className="text-gray-600 dark:text-gray-400">مناقشة</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card text-center">
          <Zap className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">4</h3>
          <p className="text-gray-600 dark:text-gray-400">ترتيبك</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-dark-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'leaderboard' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          لوحة المتصدرين
        </button>
        <button
          onClick={() => setActiveTab('challenges')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'challenges' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          التحديات
        </button>
      </div>

      {/* Leaderboard */}
      {activeTab === 'leaderboard' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
          <h3 className="text-lg font-semibold mb-6">المتصدرون هذا الأسبوع</h3>
          <div className="space-y-4">
            {leaderboard.map((user) => (
              <div key={user.rank} className={`flex items-center gap-4 p-4 rounded-lg ${
                user.rank <= 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10' :
                user.name === 'أحمد محمد' ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800' :
                'hover:bg-gray-50 dark:hover:bg-dark-800'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    user.rank === 1 ? 'bg-yellow-500 text-white' :
                    user.rank === 2 ? 'bg-gray-400 text-white' :
                    user.rank === 3 ? 'bg-orange-500 text-white' :
                    'bg-gray-200 dark:bg-dark-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {user.rank}
                  </div>
                  <div className="text-2xl">{user.avatar}</div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{user.name}</h4>
                    {getBadgeIcon(user.badge)}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{user.level}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary-600 dark:text-primary-400">{user.points.toLocaleString()}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{user.streak} يوم متتالي</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Challenges */}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((challenge, index) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{challenge.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{challenge.description}</p>
                </div>
                <Target className="w-6 h-6 text-primary-500" />
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">التقدم</span>
                  <span className="font-medium">{challenge.progress}/{challenge.total}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(challenge.progress / challenge.total) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">المكافأة</span>
                  <span className="font-bold text-yellow-600">{challenge.reward} نقطة</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">الوقت المتبقي</span>
                  <span className="text-red-500">{challenge.timeLeft}</span>
                </div>
              </div>
              
              <button className="w-full btn-primary">
                {challenge.progress > 0 ? 'متابعة' : 'انضم للتحدي'}
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Community;