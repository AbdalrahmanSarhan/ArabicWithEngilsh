import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  Edit3, 
  Camera,
  Award,
  BookOpen,
  Star,
  Clock,
  Target,
  Flame
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import StatsCard from '../components/ui/StatsCard';

const Profile: React.FC = () => {
  const { t, dir } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: 'أحمد محمد',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    birthDate: '1995-05-15',
    location: 'الرياض، السعودية',
    bio: 'متعلم شغوف باللغة الإنجليزية، أسعى لتطوير مهاراتي اللغوية والوصول للطلاقة.'
  });

  const stats = [
    { title: 'الكورسات المكتملة', value: 12, icon: BookOpen, color: 'primary' as const },
    { title: 'النقاط المكتسبة', value: 1250, icon: Star, color: 'warning' as const },
    { title: 'الشهادات', value: 5, icon: Award, color: 'success' as const },
    { title: 'ساعات التعلم', value: 48, icon: Clock, color: 'info' as const }
  ];

  const achievements = [
    { title: 'أول كورس', description: 'أكمل أول كورس بنجاح', date: '2024-01-15', iconComponent: Target, color: 'text-primary-500', bgColor: 'bg-primary-100' },
    { title: 'متعلم نشط', description: '7 أيام متتالية من التعلم', date: '2024-02-01', iconComponent: Flame, color: 'text-primary-500', bgColor: 'bg-primary-100' },
    { title: 'جامع النقاط', description: 'حصل على 1000 نقطة', date: '2024-02-15', iconComponent: Star, color: 'text-gold-500', bgColor: 'bg-gold-100' },
    { title: 'خبير القواعد', description: 'أكمل جميع تمارين القواعد', date: '2024-03-01', iconComponent: BookOpen, color: 'text-primary-500', bgColor: 'bg-primary-100' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('profile')}
        </h1>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="btn-primary flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          {isEditing ? 'حفظ' : 'تعديل'}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-4xl font-bold">
                {userInfo.name.charAt(0)}
              </div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 bg-primary-500 text-white p-2 rounded-full hover:bg-primary-600 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="text-center mt-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {userInfo.name}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">متعلم متقدم</p>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Mail className="w-4 h-4" />
                  البريد الإلكتروني
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => setUserInfo({...userInfo, email: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">{userInfo.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Phone className="w-4 h-4" />
                  رقم الهاتف
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={userInfo.phone}
                    onChange={(e) => setUserInfo({...userInfo, phone: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">{userInfo.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Calendar className="w-4 h-4" />
                  تاريخ الميلاد
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={userInfo.birthDate}
                    onChange={(e) => setUserInfo({...userInfo, birthDate: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">{userInfo.birthDate}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  <MapPin className="w-4 h-4" />
                  الموقع
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={userInfo.location}
                    onChange={(e) => setUserInfo({...userInfo, location: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">{userInfo.location}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                <User className="w-4 h-4" />
                نبذة شخصية
              </label>
              {isEditing ? (
                <textarea
                  value={userInfo.bio}
                  onChange={(e) => setUserInfo({...userInfo, bio: e.target.value})}
                  rows={3}
                  className="input-field resize-none"
                />
              ) : (
                <p className="text-gray-900 dark:text-white">{userInfo.bio}</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>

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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          الإنجازات
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-lg bg-gray-50 dark:bg-dark-800 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
            >
              <div className={`w-12 h-12 ${achievement.bgColor} dark:bg-opacity-30 rounded-lg flex items-center justify-center`}>
                <achievement.iconComponent className={`w-6 h-6 ${achievement.color}`} />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  {achievement.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {achievement.description}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {achievement.date}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;