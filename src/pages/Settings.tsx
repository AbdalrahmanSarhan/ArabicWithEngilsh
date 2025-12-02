import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Moon, 
  Sun, 
  Bell, 
  Shield, 
  Volume2, 
  VolumeX,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Upload,
  Key,
  Smartphone
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import Select from '../components/ui/Select';

const Settings: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sound: true,
      lessonReminders: true,
      achievementAlerts: true
    },
    privacy: {
      profileVisibility: 'public',
      showProgress: true,
      showAchievements: true
    },
    learning: {
      autoplay: true,
      subtitles: true,
      playbackSpeed: 1.0,
      dailyGoal: 30
    }
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSettingChange = (category: string, setting: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }));
  };

  const SettingCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {title}
      </h3>
      <div className="space-y-4">
        {children}
      </div>
    </motion.div>
  );

  const ToggleSwitch: React.FC<{ 
    checked: boolean; 
    onChange: (checked: boolean) => void;
    label: string;
    description?: string;
  }> = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <label className="text-sm font-medium text-gray-900 dark:text-white">
          {label}
        </label>
        {description && (
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {description}
          </p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('settings')}
        </h1>
      </div>

      {/* Language & Theme */}
      <SettingCard title="المظهر واللغة">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <div>
              <label className="text-sm font-medium text-gray-900 dark:text-white">
                اللغة
              </label>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                اختر لغة واجهة التطبيق
              </p>
            </div>
          </div>
          <Select
            options={[
              { value: 'ar', label: 'العربية' },
              { value: 'en', label: 'English' }
            ]}
            value={language}
            onChange={(value) => setLanguage(value as 'ar' | 'en')}
            className="w-32"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            ) : (
              <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            )}
            <div>
              <label className="text-sm font-medium text-gray-900 dark:text-white">
                الوضع الليلي
              </label>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                تفعيل الثيم المظلم
              </p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              theme === 'dark' ? 'bg-primary-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </SettingCard>

      {/* Notifications */}
      <SettingCard title="الإشعارات">
        <ToggleSwitch
          checked={settings.notifications.email}
          onChange={(checked) => handleSettingChange('notifications', 'email', checked)}
          label="إشعارات البريد الإلكتروني"
          description="تلقي الإشعارات عبر البريد الإلكتروني"
        />
        
        <ToggleSwitch
          checked={settings.notifications.push}
          onChange={(checked) => handleSettingChange('notifications', 'push', checked)}
          label="الإشعارات الفورية"
          description="تلقي الإشعارات على الجهاز"
        />
        
        <ToggleSwitch
          checked={settings.notifications.sound}
          onChange={(checked) => handleSettingChange('notifications', 'sound', checked)}
          label="أصوات الإشعارات"
          description="تشغيل الأصوات مع الإشعارات"
        />
        
        <ToggleSwitch
          checked={settings.notifications.lessonReminders}
          onChange={(checked) => handleSettingChange('notifications', 'lessonReminders', checked)}
          label="تذكير الدروس"
          description="تذكيرات يومية لمتابعة التعلم"
        />
        
        <ToggleSwitch
          checked={settings.notifications.achievementAlerts}
          onChange={(checked) => handleSettingChange('notifications', 'achievementAlerts', checked)}
          label="تنبيهات الإنجازات"
          description="إشعارات عند تحقيق إنجازات جديدة"
        />
      </SettingCard>

      {/* Learning Preferences */}
      <SettingCard title="تفضيلات التعلم">
        <ToggleSwitch
          checked={settings.learning.autoplay}
          onChange={(checked) => handleSettingChange('learning', 'autoplay', checked)}
          label="التشغيل التلقائي"
          description="تشغيل الفيديوهات والصوتيات تلقائياً"
        />
        
        <ToggleSwitch
          checked={settings.learning.subtitles}
          onChange={(checked) => handleSettingChange('learning', 'subtitles', checked)}
          label="الترجمة"
          description="عرض الترجمة في الفيديوهات"
        />

        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-900 dark:text-white">
              سرعة التشغيل
            </label>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              سرعة تشغيل الفيديوهات والصوتيات
            </p>
          </div>
          <Select
            options={[
              { value: '0.5', label: '0.5x' },
              { value: '0.75', label: '0.75x' },
              { value: '1', label: '1x' },
              { value: '1.25', label: '1.25x' },
              { value: '1.5', label: '1.5x' },
              { value: '2', label: '2x' }
            ]}
            value={settings.learning.playbackSpeed.toString()}
            onChange={(value) => handleSettingChange('learning', 'playbackSpeed', parseFloat(value))}
            className="w-24"
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-900 dark:text-white">
              الهدف اليومي
            </label>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              عدد الدقائق المستهدفة يومياً
            </p>
          </div>
          <Select
            options={[
              { value: '15', label: '15 د' },
              { value: '30', label: '30 د' },
              { value: '45', label: '45 د' },
              { value: '60', label: '60 د' },
              { value: '90', label: '90 د' }
            ]}
            value={settings.learning.dailyGoal.toString()}
            onChange={(value) => handleSettingChange('learning', 'dailyGoal', parseInt(value))}
            className="w-24"
          />
        </div>
      </SettingCard>

      {/* Privacy */}
      <SettingCard title="الخصوصية">
        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-900 dark:text-white">
              رؤية الملف الشخصي
            </label>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              من يمكنه رؤية ملفك الشخصي
            </p>
          </div>
          <Select
            options={[
              { value: 'public', label: 'عام' },
              { value: 'friends', label: 'الأصدقاء' },
              { value: 'private', label: 'خاص' }
            ]}
            value={settings.privacy.profileVisibility}
            onChange={(value) => handleSettingChange('privacy', 'profileVisibility', value)}
            className="w-32"
          />
        </div>
        
        <ToggleSwitch
          checked={settings.privacy.showProgress}
          onChange={(checked) => handleSettingChange('privacy', 'showProgress', checked)}
          label="إظهار التقدم"
          description="السماح للآخرين برؤية تقدمك"
        />
        
        <ToggleSwitch
          checked={settings.privacy.showAchievements}
          onChange={(checked) => handleSettingChange('privacy', 'showAchievements', checked)}
          label="إظهار الإنجازات"
          description="السماح للآخرين برؤية إنجازاتك"
        />
      </SettingCard>

      {/* Account Actions */}
      <SettingCard title="إجراءات الحساب">
        <div className="space-y-3">
          <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
            <Download className="w-5 h-5" />
            تصدير البيانات
          </button>
          
          <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
            <Upload className="w-5 h-5" />
            استيراد البيانات
          </button>
          
          <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors">
            <Key className="w-5 h-5" />
            تغيير كلمة المرور
          </button>
          
          <button 
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            حذف الحساب
          </button>
        </div>
      </SettingCard>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-dark-800 rounded-lg p-6 max-w-md mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              تأكيد حذف الحساب
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              هذا الإجراء لا يمكن التراجع عنه. سيتم حذف جميع بياناتك وتقدمك نهائياً.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                إلغاء
              </button>
              <button className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                حذف الحساب
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Settings;