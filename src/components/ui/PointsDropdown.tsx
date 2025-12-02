import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, TrendingUp, Gift, Clock, X, Zap } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PointsActivity {
  id: number;
  type: 'earned' | 'bonus' | 'spent';
  points: number;
  reason: string;
  date: string;
}

interface PointsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  totalPoints: number;
  recentActivity: PointsActivity[];
  onViewAll: () => void;
}

const PointsDropdown: React.FC<PointsDropdownProps> = ({
  isOpen,
  onClose,
  totalPoints,
  recentActivity,
  onViewAll
}) => {
  const { t, dir } = useLanguage();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'earned':
        return <TrendingUp size={14} className="text-green-500" />;
      case 'bonus':
        return <Gift size={14} className="text-blue-500" />;
      case 'spent':
        return <Zap size={14} className="text-orange-500" />;
      default:
        return <Star size={14} className="text-gray-500" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'earned':
        return 'bg-green-100 dark:bg-green-900/30';
      case 'bonus':
        return 'bg-blue-100 dark:bg-blue-900/30';
      case 'spent':
        return 'bg-orange-100 dark:bg-orange-900/30';
      default:
        return 'bg-gray-100 dark:bg-gray-700';
    }
  };

  const earnedPoints = recentActivity
    .filter(a => a.type === 'earned')
    .reduce((sum, a) => sum + a.points, 0);

  const bonusPoints = recentActivity
    .filter(a => a.type === 'bonus')
    .reduce((sum, a) => sum + a.points, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`absolute top-full mt-2 ${dir === 'rtl' ? 'left-0' : 'right-0'} bg-white dark:bg-dark-900 border border-gray-200 dark:border-dark-700 shadow-xl rounded-xl overflow-hidden z-50 w-80`}
          style={{ transformOrigin: dir === 'rtl' ? 'top left' : 'top right' }}
        >
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-dark-700 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500 text-white">
                  <Star size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-xl">
                    {totalPoints.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t('totalPoints')}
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
                  <TrendingUp size={16} className="text-green-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  +{earnedPoints}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('earned')}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-1">
                  <Gift size={16} className="text-blue-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  +{bonusPoints}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('bonus')}
                </p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-1">
                  <Clock size={16} className="text-primary-500" />
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  7
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('dayStreak')}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">
              {t('recentActivity')}
            </h4>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {recentActivity.slice(0, 4).map((activity) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: dir === 'rtl' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3"
                >
                  <div className={`p-1.5 rounded-full ${getActivityColor(activity.type)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {activity.reason}
                      </p>
                      <span className={`text-sm font-bold ${
                        activity.type === 'spent' ? 'text-red-500' : 'text-green-500'
                      }`}>
                        {activity.type === 'spent' ? '-' : '+'}{activity.points}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(activity.date).toLocaleDateString(
                        dir === 'rtl' ? 'ar-SA' : 'en-US'
                      )}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* View All Button */}
            <button
              onClick={() => {
                onViewAll();
                onClose();
              }}
              className="w-full mt-4 py-2 px-4 bg-primary-400 hover:bg-primary-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {t('viewAllPoints')}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PointsDropdown;