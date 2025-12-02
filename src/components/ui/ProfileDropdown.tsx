import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Settings, LogOut, Star, BookOpen, Trophy, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userStats: {
    level: string;
    completedCourses: number;
    certificates: number;
  };
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  userName,
  userStats,
  onNavigate,
  onLogout
}) => {
  const { t, dir } = useLanguage();
  const navigate = useNavigate();

  const menuItems = [
    {
      icon: User,
      label: t('profile'),
      path: '/profile',
      color: 'text-primary-500'
    },
    {
      icon: Settings,
      label: t('settings'),
      path: '/settings',
      color: 'text-gray-500'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`absolute top-full mt-2 ${dir === 'rtl' ? 'left-0' : 'right-0'} bg-white dark:bg-dark-900 border border-gray-200 dark:border-dark-700 shadow-xl rounded-xl overflow-hidden z-50 w-72`}
          style={{ transformOrigin: dir === 'rtl' ? 'top left' : 'top right' }}
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-dark-700 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {userName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">
                    {userName}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {userStats.level}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-dark-800 transition-colors"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="p-4 border-b border-gray-200 dark:border-dark-700">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="flex items-center justify-center mb-1">
                  <Star size={16} className="text-amber-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {userStats.level}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('level')}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-1">
                  <BookOpen size={16} className="text-green-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {userStats.completedCourses}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('courses')}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-1">
                  <Trophy size={16} className="text-purple-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {userStats.certificates}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('certificates')}
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  className="w-full px-4 py-3 flex items-center gap-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors text-left"
                  whileHover={{ x: dir === 'rtl' ? -3 : 3 }}
                >
                  <Icon size={18} className={item.color} />
                  <span className="font-medium">{item.label}</span>
                </motion.button>
              );
            })}
            
            {/* Logout */}
            <div className="border-t border-gray-200 dark:border-dark-700 mt-2 pt-2">
              <motion.button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full px-4 py-3 flex items-center gap-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
                whileHover={{ x: dir === 'rtl' ? -3 : 3 }}
              >
                <LogOut size={18} />
                <span className="font-medium">{t('logout')}</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProfileDropdown;