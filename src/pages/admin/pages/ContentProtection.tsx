import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, Save, RefreshCw, MousePointer, Copy, Type, 
  Keyboard, Image, Printer, Droplets, MessageSquare, Loader2,
  CheckCircle2, XCircle, ToggleLeft, ToggleRight, Monitor,
  Bot, Globe, Shield, AppWindow, Link2, Laptop, FileCode
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface ProtectionSettings {
  disableRightClick: boolean;
  disableCopy: boolean;
  disableTextSelection: boolean;
  disableKeyboardShortcuts: boolean;
  disableImageDrag: boolean;
  disablePrint: boolean;
  disableScreenshot: boolean;
  showWatermark: boolean;
  watermarkText: string;
  showNotice: boolean;
  noticeText: string;
  blockAIBots: boolean;
  blockScrapers: boolean;
  enableCSP: boolean;
  blockIframeEmbed: boolean;
  blockCrossOriginAccess: boolean;
  blockHeadlessBrowsers: boolean;
  enableDOMIntegrity: boolean;
}

const defaultSettings: ProtectionSettings = {
  disableRightClick: true,
  disableCopy: true,
  disableTextSelection: true,
  disableKeyboardShortcuts: true,
  disableImageDrag: true,
  disablePrint: true,
  disableScreenshot: true,
  showWatermark: true,
  watermarkText: "© عربي مع إنجليزي — جميع الحقوق محفوظة",
  showNotice: true,
  noticeText: "هذا المحتوى محمي بحقوق الملكية الفكرية",
  blockAIBots: true,
  blockScrapers: true,
  enableCSP: true,
  blockIframeEmbed: true,
  blockCrossOriginAccess: true,
  blockHeadlessBrowsers: true,
  enableDOMIntegrity: true,
};

interface ToggleCardProps {
  icon: React.ElementType;
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}

const ToggleCard: React.FC<ToggleCardProps> = ({ icon: Icon, label, description, checked, onChange }) => (
  <motion.div
    whileHover={{ scale: 1.01 }}
    className={`sketch-card p-5 cursor-pointer transition-all ${
      checked 
        ? 'bg-success-50/50 dark:bg-success-900/10 border-success-300 dark:border-success-700' 
        : 'bg-gray-50/50 dark:bg-dark-700/50 border-gray-200 dark:border-dark-600'
    }`}
    onClick={() => onChange(!checked)}
  >
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          checked 
            ? 'bg-success-100 dark:bg-success-900/30' 
            : 'bg-gray-100 dark:bg-dark-600'
        }`}>
          <Icon className={`w-5 h-5 ${checked ? 'text-success-600 dark:text-success-400' : 'text-gray-400 dark:text-gray-500'}`} />
        </div>
        <div className="min-w-0">
          <p className={`font-bold text-sm ${checked ? 'text-success-700 dark:text-success-300' : 'text-gray-500 dark:text-gray-400'}`}>
            {label}
          </p>
          <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-0.5 truncate">{description}</p>
        </div>
      </div>
      <div className="flex-shrink-0">
        {checked ? (
          <ToggleRight className="w-8 h-8 text-success-500" />
        ) : (
          <ToggleLeft className="w-8 h-8 text-gray-300 dark:text-gray-600" />
        )}
      </div>
    </div>
  </motion.div>
);

export default function ContentProtectionAdmin() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<ProtectionSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [hasChanges, setHasChanges] = useState(false);
  const [originalSettings, setOriginalSettings] = useState<ProtectionSettings>(defaultSettings);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/content-protection', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        setOriginalSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      showToast({ type: 'error', title: 'فشل في تحميل إعدادات الحماية' });
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = (key: keyof ProtectionSettings, value: boolean | string) => {
    setSettings(prev => {
      const updated = { ...prev, [key]: value };
      setHasChanges(JSON.stringify(updated) !== JSON.stringify(originalSettings));
      return updated;
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch('/api/admin/content-protection', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        setOriginalSettings(data.settings);
        setHasChanges(false);
        setSaveStatus('success');
        showToast({ type: 'success', title: 'تم حفظ إعدادات الحماية بنجاح' });
      } else {
        setSaveStatus('error');
        showToast({ type: 'error', title: 'فشل في حفظ الإعدادات' });
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
      showToast({ type: 'error', title: 'فشل في حفظ إعدادات الحماية' });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    setHasChanges(JSON.stringify(defaultSettings) !== JSON.stringify(originalSettings));
  };

  const enableAll = () => {
    const allEnabled: ProtectionSettings = {
      ...settings,
      disableRightClick: true,
      disableCopy: true,
      disableTextSelection: true,
      disableKeyboardShortcuts: true,
      disableImageDrag: true,
      disablePrint: true,
      disableScreenshot: true,
      showWatermark: true,
      showNotice: true,
      blockAIBots: true,
      blockScrapers: true,
      enableCSP: true,
      blockIframeEmbed: true,
      blockCrossOriginAccess: true,
      blockHeadlessBrowsers: true,
      enableDOMIntegrity: true,
    };
    setSettings(allEnabled);
    setHasChanges(JSON.stringify(allEnabled) !== JSON.stringify(originalSettings));
  };

  const disableAll = () => {
    const allDisabled: ProtectionSettings = {
      ...settings,
      disableRightClick: false,
      disableCopy: false,
      disableTextSelection: false,
      disableKeyboardShortcuts: false,
      disableImageDrag: false,
      disablePrint: false,
      disableScreenshot: false,
      showWatermark: false,
      showNotice: false,
      blockAIBots: false,
      blockScrapers: false,
      enableCSP: false,
      blockIframeEmbed: false,
      blockCrossOriginAccess: false,
      blockHeadlessBrowsers: false,
      enableDOMIntegrity: false,
    };
    setSettings(allDisabled);
    setHasChanges(JSON.stringify(allDisabled) !== JSON.stringify(originalSettings));
  };

  const activeCount = [
    settings.disableRightClick,
    settings.disableCopy,
    settings.disableTextSelection,
    settings.disableKeyboardShortcuts,
    settings.disableImageDrag,
    settings.disablePrint,
    settings.disableScreenshot,
    settings.showWatermark,
    settings.showNotice,
    settings.blockAIBots,
    settings.blockScrapers,
    settings.enableCSP,
    settings.blockIframeEmbed,
    settings.blockCrossOriginAccess,
    settings.blockHeadlessBrowsers,
    settings.enableDOMIntegrity,
  ].filter(Boolean).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-sketch-ink dark:text-white font-cairo">حماية الملكية الفكرية</h1>
            <p className="text-sm text-sketch-pencil dark:text-gray-400">
              تحكم في إعدادات حماية محتوى الموقع
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-3 py-1.5 rounded-lg ${
            activeCount === 16 
              ? 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-300' 
              : activeCount === 0 
                ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300' 
                : 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-300'
          }`}>
            {activeCount}/16 مفعّل
          </span>
        </div>
      </div>

      <div className="sketch-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={enableAll}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-success-500 hover:bg-success-600 text-white rounded-lg transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            تفعيل الكل
          </button>
          <button
            onClick={disableAll}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-accent-500 hover:bg-accent-600 text-white rounded-lg transition-colors"
          >
            <XCircle className="w-4 h-4" />
            إلغاء الكل
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-gray-200 hover:bg-gray-300 dark:bg-dark-600 dark:hover:bg-dark-500 text-sketch-ink dark:text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            استعادة الافتراضي
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mb-3">التحكم بالتفاعل</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleCard
            icon={MousePointer}
            label="منع الكليك اليمين"
            description="يمنع قائمة الكليك اليمين (حفظ الصور، نسخ الروابط)"
            checked={settings.disableRightClick}
            onChange={(v) => updateSetting('disableRightClick', v)}
          />
          <ToggleCard
            icon={Copy}
            label="منع النسخ"
            description="يمنع نسخ النصوص والمحتوى من الموقع"
            checked={settings.disableCopy}
            onChange={(v) => updateSetting('disableCopy', v)}
          />
          <ToggleCard
            icon={Type}
            label="منع تحديد النص"
            description="يمنع تحديد وتظليل النصوص على الصفحة"
            checked={settings.disableTextSelection}
            onChange={(v) => updateSetting('disableTextSelection', v)}
          />
          <ToggleCard
            icon={Keyboard}
            label="منع اختصارات لوحة المفاتيح"
            description="يمنع Ctrl+S, Ctrl+U, Ctrl+P, F12 وغيرها"
            checked={settings.disableKeyboardShortcuts}
            onChange={(v) => updateSetting('disableKeyboardShortcuts', v)}
          />
          <ToggleCard
            icon={Image}
            label="منع سحب الصور"
            description="يمنع سحب الصور لحفظها أو نقلها"
            checked={settings.disableImageDrag}
            onChange={(v) => updateSetting('disableImageDrag', v)}
          />
          <ToggleCard
            icon={Printer}
            label="منع الطباعة"
            description="يخفي المحتوى عند محاولة طباعة الصفحة"
            checked={settings.disablePrint}
            onChange={(v) => updateSetting('disablePrint', v)}
          />
          <ToggleCard
            icon={Monitor}
            label="منع تصوير الشاشة"
            description="يطمس المحتوى عند محاولة أخذ سكرين شوت أو تبديل التطبيقات"
            checked={settings.disableScreenshot}
            onChange={(v) => updateSetting('disableScreenshot', v)}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mb-3">حماية من البوتات والأدوات الخارجية</h2>
        <p className="text-xs text-sketch-pencil dark:text-gray-500 mb-3">
          يمنع وصول أدوات الذكاء الاصطناعي (مثل ChatGPT) وأدوات تنزيل الصفحات إلى محتوى الموقع من جانب السيرفر
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleCard
            icon={Bot}
            label="حظر بوتات الذكاء الاصطناعي"
            description="يمنع GPTBot, ClaudeBot, وبوتات AI الأخرى من الوصول للمحتوى"
            checked={settings.blockAIBots}
            onChange={(v) => updateSetting('blockAIBots', v)}
          />
          <ToggleCard
            icon={Globe}
            label="حظر أدوات تنزيل الصفحات"
            description="يمنع أدوات مثل HTTrack, wget وأدوات HTML to Design من تنزيل الموقع"
            checked={settings.blockScrapers}
            onChange={(v) => updateSetting('blockScrapers', v)}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mb-3">حماية متقدمة من السيرفر والمتصفح</h2>
        <p className="text-xs text-sketch-pencil dark:text-gray-500 mb-3">
          حماية على مستوى السيرفر والمتصفح لمنع أدوات تنزيل الصفحات وتحويلها مثل html.to.design
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleCard
            icon={Shield}
            label="سياسة أمان المحتوى (CSP)"
            description="يمنع تضمين الموقع في إطارات خارجية ويحمي من هجمات XSS"
            checked={settings.enableCSP}
            onChange={(v) => updateSetting('enableCSP', v)}
          />
          <ToggleCard
            icon={AppWindow}
            label="منع تضمين الموقع (iframe)"
            description="يمنع فتح الموقع داخل أي موقع آخر مثل أدوات html.to.design"
            checked={settings.blockIframeEmbed}
            onChange={(v) => updateSetting('blockIframeEmbed', v)}
          />
          <ToggleCard
            icon={Link2}
            label="منع الوصول من مصادر خارجية"
            description="يمنع المواقع الأخرى من تحميل موارد الموقع (صور، ملفات)"
            checked={settings.blockCrossOriginAccess}
            onChange={(v) => updateSetting('blockCrossOriginAccess', v)}
          />
          <ToggleCard
            icon={Laptop}
            label="كشف المتصفحات الآلية"
            description="يكتشف ويحظر Puppeteer, Playwright, Selenium وأدوات الأتمتة"
            checked={settings.blockHeadlessBrowsers}
            onChange={(v) => updateSetting('blockHeadlessBrowsers', v)}
          />
          <ToggleCard
            icon={FileCode}
            label="التحقق من سلامة الصفحة"
            description="يراقب تعديلات خارجية على كود الصفحة ويحذف المحتوى عند الاكتشاف"
            checked={settings.enableDOMIntegrity}
            onChange={(v) => updateSetting('enableDOMIntegrity', v)}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mb-3">العلامة المائية والإشعارات</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleCard
            icon={Droplets}
            label="العلامة المائية"
            description="تظهر علامة مائية شفافة على المحتوى"
            checked={settings.showWatermark}
            onChange={(v) => updateSetting('showWatermark', v)}
          />
          <ToggleCard
            icon={MessageSquare}
            label="إشعار الحماية"
            description="يظهر رسالة تنبيه عند محاولة النسخ أو الكليك اليمين"
            checked={settings.showNotice}
            onChange={(v) => updateSetting('showNotice', v)}
          />
        </div>
      </div>

      {settings.showWatermark && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="sketch-card p-5"
        >
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
            نص العلامة المائية
          </label>
          <input
            type="text"
            value={settings.watermarkText}
            onChange={(e) => updateSetting('watermarkText', e.target.value)}
            className="w-full px-4 py-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm focus:ring-2 focus:ring-primary-300 outline-none"
            dir="rtl"
            data-no-protect
          />
          <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-2">
            يظهر هذا النص بشكل شفاف جداً فوق المحتوى لحماية الملكية
          </p>
        </motion.div>
      )}

      {settings.showNotice && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="sketch-card p-5"
        >
          <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-2">
            نص إشعار الحماية
          </label>
          <input
            type="text"
            value={settings.noticeText}
            onChange={(e) => updateSetting('noticeText', e.target.value)}
            className="w-full px-4 py-3 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm focus:ring-2 focus:ring-primary-300 outline-none"
            dir="rtl"
            data-no-protect
          />
          <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-2">
            يظهر هذا النص عند محاولة الزائر نسخ المحتوى أو استخدام الكليك اليمين
          </p>
        </motion.div>
      )}

      <div className="flex items-center justify-between sketch-card p-4">
        <div className="flex items-center gap-2">
          {saveStatus === 'success' && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-1 text-sm font-bold text-success-600 dark:text-success-400"
            >
              <CheckCircle2 className="w-4 h-4" />
              تم الحفظ بنجاح
            </motion.span>
          )}
          {saveStatus === 'error' && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-1 text-sm font-bold text-accent-600 dark:text-accent-400"
            >
              <XCircle className="w-4 h-4" />
              فشل الحفظ - حاول مرة أخرى
            </motion.span>
          )}
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-lg transition-all ${
            hasChanges
              ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-lg'
              : 'bg-gray-200 dark:bg-dark-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
          }`}
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  );
}
