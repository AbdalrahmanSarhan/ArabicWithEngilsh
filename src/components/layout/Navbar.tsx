import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Menu, 
  Bell, 
  Search, 
  Sun, 
  Moon, 
  Globe,
  User,
  Star
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import NotificationDropdown from '../ui/NotificationDropdown';
import ProfileDropdown from '../ui/ProfileDropdown';
import PointsDropdown from '../ui/PointsDropdown';

interface NavbarProps {
  userName: string;
  points: number;
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  userName, 
  points, 
  toggleSidebar, 
  isSidebarOpen 
}) => {
  const { language, setLanguage, t, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPointsOpen, setIsPointsOpen] = useState(false);
  
  // Mock data
  const notifications = [
    {
      id: 1,
      title: 'درس جديد متاح',
      message: 'تم إضافة درس جديد في قواعد اللغة الإنجليزية',
      type: 'info' as const,
      time: '10 دقائق',
      isNew: true
    },
    {
      id: 2,
      title: 'تهانينا!',
      message: 'لقد أكملت 5 دروس هذا الأسبوع',
      type: 'success' as const,
      time: '1 ساعة',
      isNew: true
    },
    {
      id: 3,
      title: 'تذكير',
      message: 'لا تنس إكمال تمرين اليوم',
      type: 'warning' as const,
      time: '3 ساعات',
      isNew: false
    }
  ];
  
  const recentPointsActivity = [
    {
      id: 1,
      type: 'earned' as const,
      points: 50,
      reason: 'إكمال درس القواعد',
      date: '2024-01-15'
    },
    {
      id: 2,
      type: 'bonus' as const,
      points: 25,
      reason: 'مكافأة يومية',
      date: '2024-01-15'
    },
    {
      id: 3,
      type: 'earned' as const,
      points: 30,
      reason: 'إنهاء اختبار',
      date: '2024-01-14'
    }
  ];
  
  const userStats = {
    level: 'متوسط',
    completedCourses: 12,
    certificates: 3
  };
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-dropdown]')) {
        setIsNotificationOpen(false);
        setIsProfileOpen(false);
        setIsPointsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const navigate = useNavigate();
  
  const handleNavigate = (path: string) => {
    navigate(path);
  };
  
  const handleLogout = () => {
    // Handle logout logic here
    console.log('Logout');
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white dark:bg-dark-900 border-b border-gray-200 dark:border-dark-700 px-4 py-3 sticky top-0 z-30 w-full"
    >
      <div className="flex items-center justify-between">
        {/* Right Side */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search */}
          <div className="hidden md:flex items-center bg-light-500 dark:bg-dark-800 rounded-lg px-4 py-2 min-w-[300px]">
            <Search className="w-4 h-4 text-gray-500 ml-2" />
            <input
              type="text"
              placeholder={t('search')}
              className="bg-transparent border-none outline-none flex-1 text-sm"
            />
          </div>
        </div>

        {/* Left Side */}
        <div className="flex items-center gap-4">
          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors"
            title={language === 'ar' ? 'English' : 'العربية'}
          >
            <Globe className="w-5 h-5" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>

          {/* Notifications */}
          <div className="relative" data-dropdown="notifications">
            <motion.button
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800 transition-colors relative"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            >
              <Bell className="w-5 h-5" />
              {notifications.filter(n => n.isNew).length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                  {notifications.filter(n => n.isNew).length}
                </span>
              )}
            </motion.button>
            
            <NotificationDropdown
              isOpen={isNotificationOpen}
              onClose={() => setIsNotificationOpen(false)}
              notifications={notifications}
            />
          </div>

          {/* Points */}
          <div className="relative" data-dropdown="points">
            <motion.div
              className="bg-amber-400 dark:bg-amber-500/90 text-gray-800 dark:text-gray-900 px-3 py-2 rounded-full flex items-center gap-2 shadow-md cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPointsOpen(!isPointsOpen)}
            >
              <Star size={16} className="text-amber-700" />
              <span className="text-sm font-bold">{points}</span>
              <span className="text-sm font-medium hidden sm:inline">
                {t('points')}
              </span>
            </motion.div>
            
            <PointsDropdown
              isOpen={isPointsOpen}
              onClose={() => setIsPointsOpen(false)}
              totalPoints={points}
              recentActivity={recentPointsActivity}
              onViewAll={() => handleNavigate('/points')}
            />
          </div>

          {/* User Profile */}
          <div className="relative" data-dropdown="profile">
            <motion.div
              className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-800 rounded-lg p-2 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsProfileOpen(!isProfileOpen)}
            >
              <div className="w-8 h-8 bg-primary-400 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{userName}</p>
                <p className="text-xs text-gray-500">{t('welcome')}</p>
              </div>
            </motion.div>
            
            <ProfileDropdown
              isOpen={isProfileOpen}
              onClose={() => setIsProfileOpen(false)}
              userName={userName}
              userStats={userStats}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;