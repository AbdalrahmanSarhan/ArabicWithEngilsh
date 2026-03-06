import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Globe, Image, Palette, Shield, Key, Bell, CreditCard, Save, Type, Layers, Check, Loader2 } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useToast } from '../../../components/ui/ToastContainer';
import PaymentSettings from './PaymentSettings';

interface SiteSettingsData {
  showScrollCTA: boolean;
}

const Settings: React.FC = () => {
  const { fontFamily, setFontFamily, shadowLevel, setShadowLevel, primaryColor, setPrimaryColor, fontSize, setFontSize } = useTheme();
  const { showToast } = useToast();
  const [settingsTab, setSettingsTab] = useState<'general' | 'payment' | 'notifications' | 'security' | 'branding'>('branding');
  const [colorInput, setColorInput] = useState(primaryColor);
  const [saved, setSaved] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>({ showScrollCTA: true });
  const [siteSettingsLoading, setSiteSettingsLoading] = useState(true);
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);

  useEffect(() => {
    fetch('/api/admin/site-settings', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.settings) setSiteSettings(data.settings);
        else if (data.showScrollCTA !== undefined) setSiteSettings(data);
      })
      .catch(() => {})
      .finally(() => setSiteSettingsLoading(false));
  }, []);

  const saveSiteSettings = async () => {
    setSavingSiteSettings(true);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ settings: siteSettings }),
      });
      if (res.ok) {
        showToast('تم حفظ الإعدادات بنجاح', 'success');
      } else {
        showToast('فشل حفظ الإعدادات', 'error');
      }
    } catch {
      showToast('فشل حفظ الإعدادات', 'error');
    } finally {
      setSavingSiteSettings(false);
    }
  };

  const settingsTabs = [
    { id: 'general', label: 'عام', icon: Globe },
    { id: 'payment', label: 'الدفع', icon: CreditCard },
    { id: 'notifications', label: 'الإشعارات', icon: Bell },
    { id: 'security', label: 'الأمان', icon: Shield },
    { id: 'branding', label: 'الهوية', icon: Palette },
  ];

  const fontOptions = [
    { id: 'default', label: 'الافتراضي (Tajawal + Cairo)', preview: 'عربي مع إنجليزي' },
    { id: 'aref', label: 'عريف رقعة (Aref Ruqaa Ink)', preview: 'عربي مع إنجليزي' },
    { id: 'cairo', label: 'القاهرة (Cairo)', preview: 'عربي مع إنجليزي' },
    { id: 'tajawal', label: 'تجول (Tajawal)', preview: 'عربي مع إنجليزي' },
    { id: 'noto', label: 'نوتو (Noto Sans Arabic)', preview: 'عربي مع إنجليزي' },
  ];

  const shadowOptions = [
    { id: 'none', label: 'بدون ظل', description: 'تصميم مسطح بالكامل' },
    { id: 'minimal', label: 'خفيف', description: 'ظل بسيط وناعم' },
    { id: 'normal', label: 'عادي', description: 'الظل المرسوم الافتراضي' },
    { id: 'strong', label: 'قوي', description: 'ظل بارز وواضح' },
  ];

  const fontSizeOptions = [
    { id: 'small', label: 'صغير', size: '14px' },
    { id: 'normal', label: 'عادي', size: '16px' },
    { id: 'large', label: 'كبير', size: '18px' },
    { id: 'xlarge', label: 'كبير جداً', size: '20px' },
  ];

  const colorPresets = [
    { color: '#3498db', label: 'أزرق' },
    { color: '#27ae60', label: 'أخضر' },
    { color: '#9b59b6', label: 'بنفسجي' },
    { color: '#e74c3c', label: 'أحمر' },
    { color: '#f39c12', label: 'ذهبي' },
    { color: '#1abc9c', label: 'فيروزي' },
    { color: '#34495e', label: 'رمادي داكن' },
    { color: '#e91e63', label: 'وردي' },
  ];

  const handleSave = () => {
    setPrimaryColor(colorInput);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
        <SettingsIcon className="w-5 h-5 text-primary-500" />
        الإعدادات
      </h2>

      <div className="flex flex-wrap gap-2 mb-4">
        {settingsTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setSettingsTab(tab.id as typeof settingsTab)}
            className={`flex items-center gap-2 px-4 py-2 text-sm sketch-border-sm transition-all ${
              settingsTab === tab.id
                ? 'bg-primary-500 text-white border-primary-600'
                : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="sketch-card p-6">
        {settingsTab === 'general' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">اسم المنصة</label>
              <input type="text" defaultValue="عربي مع إنجليزي" className="sketch-input w-full py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">البريد الإلكتروني</label>
              <input type="email" defaultValue="info@arabicwithenglish.com" className="sketch-input w-full py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">رقم الهاتف</label>
              <input type="tel" defaultValue="+962776812429" className="sketch-input w-full py-2" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">العنوان</label>
              <textarea defaultValue="عمان، الأردن" className="sketch-input w-full py-2" rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">اللغة الافتراضية</label>
              <select className="sketch-input w-full py-2">
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="border-t border-gray-200 dark:border-dark-600 pt-6">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4">عناصر الصفحة الرئيسية</h3>
              <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm font-medium text-sketch-ink dark:text-white">شريط "انضم إلينا"</span>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-0.5">الشريط المتحرك الذي يظهر أسفل الصفحة عند التمرير ويدعو الزائر للتسجيل</p>
                  </div>
                  {siteSettingsLoading ? (
                    <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSiteSettings(prev => ({ ...prev, showScrollCTA: !prev.showScrollCTA }))}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                        siteSettings.showScrollCTA
                          ? 'bg-primary-500'
                          : 'bg-gray-300 dark:bg-dark-500'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                        siteSettings.showScrollCTA ? 'right-0.5' : 'left-0.5'
                      }`} />
                    </button>
                  )}
                </label>
              </div>
              <button
                type="button"
                onClick={saveSiteSettings}
                disabled={savingSiteSettings}
                className="mt-4 sketch-button text-sm py-2 px-6 justify-center"
              >
                {savingSiteSettings ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
                ) : (
                  <><Save className="w-4 h-4" /> حفظ إعدادات الصفحة</>
                )}
              </button>
            </div>
          </div>
        )}

        {settingsTab === 'payment' && <PaymentSettings />}

        {settingsTab === 'notifications' && (
          <div className="space-y-6">
            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h4 className="font-bold text-sketch-ink dark:text-white mb-3">إشعارات البريد الإلكتروني</h4>
              <div className="space-y-2">
                {['تسجيل جديد', 'دفعة جديدة', 'استخدام كوبون', 'تقارير أسبوعية'].map(item => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-primary-500" />
                    <span className="text-sm text-sketch-ink dark:text-white">{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h4 className="font-bold text-sketch-ink dark:text-white mb-3">إشعارات النظام</h4>
              <div className="space-y-2">
                {['تنبيهات الأمان', 'تحديثات النظام', 'تذكيرات المهام'].map(item => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-primary-500" />
                    <span className="text-sm text-sketch-ink dark:text-white">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {settingsTab === 'security' && (
          <div className="space-y-6">
            <div className="p-4 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
              <div className="flex items-center gap-3 mb-3">
                <Key className="w-5 h-5 text-gold-600" />
                <h4 className="font-bold text-sketch-ink dark:text-white">تغيير كلمة المرور</h4>
              </div>
              <div className="space-y-3">
                <input type="password" placeholder="كلمة المرور الحالية" className="sketch-input w-full py-2" />
                <input type="password" placeholder="كلمة المرور الجديدة" className="sketch-input w-full py-2" />
                <input type="password" placeholder="تأكيد كلمة المرور" className="sketch-input w-full py-2" />
              </div>
            </div>
            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h4 className="font-bold text-sketch-ink dark:text-white mb-3">إعدادات الأمان</h4>
              <div className="space-y-2">
                {['المصادقة الثنائية', 'تسجيل الخروج التلقائي', 'إشعارات تسجيل الدخول'].map(item => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-primary-500" />
                    <span className="text-sm text-sketch-ink dark:text-white">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {settingsTab === 'branding' && (
          <div className="space-y-6">
            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <div className="flex items-center gap-3 mb-3">
                <Image className="w-5 h-5 text-primary-500" />
                <h4 className="font-bold text-sketch-ink dark:text-white">الشعار</h4>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 sketch-border bg-white dark:bg-dark-800 flex items-center justify-center">
                  <span className="text-3xl">📚</span>
                </div>
                <button className="sketch-button-secondary px-4 py-2">تغيير الشعار</button>
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
              <div className="flex items-center gap-3 mb-4">
                <Type className="w-5 h-5 text-primary-600" />
                <h4 className="font-bold text-sketch-ink dark:text-white">نوع الخط العربي</h4>
              </div>
              <div className="grid gap-2">
                {fontOptions.map(font => (
                  <button
                    key={font.id}
                    onClick={() => setFontFamily(font.id as typeof fontFamily)}
                    className={`p-3 sketch-border-sm text-right transition-all ${
                      fontFamily === font.id
                        ? 'bg-primary-100 dark:bg-primary-900/40 border-primary-400'
                        : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-sketch-ink dark:text-white">{font.label}</span>
                      {fontFamily === font.id && <Check className="w-4 h-4 text-primary-500" />}
                    </div>
                    <div 
                      className="text-lg mt-1 text-sketch-pencil dark:text-gray-400"
                      style={{ fontFamily: font.id === 'aref' ? "'Aref Ruqaa Ink', serif" : font.id === 'cairo' ? "'Cairo', sans-serif" : font.id === 'tajawal' ? "'Tajawal', sans-serif" : font.id === 'noto' ? "'Noto Sans Arabic', sans-serif" : "'Tajawal', 'Cairo', sans-serif" }}
                    >
                      {font.preview}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
              <div className="flex items-center gap-3 mb-4">
                <Type className="w-5 h-5 text-gold-600" />
                <h4 className="font-bold text-sketch-ink dark:text-white">حجم الخط</h4>
              </div>
              <div className="flex gap-2">
                {fontSizeOptions.map(size => (
                  <button
                    key={size.id}
                    onClick={() => setFontSize(size.id as typeof fontSize)}
                    className={`flex-1 p-3 sketch-border-sm text-center transition-all ${
                      fontSize === size.id
                        ? 'bg-gold-100 dark:bg-gold-900/40 border-gold-400'
                        : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'
                    }`}
                  >
                    <div className="text-sm font-medium text-sketch-ink dark:text-white">{size.label}</div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400">{size.size}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <div className="flex items-center gap-3 mb-4">
                <Layers className="w-5 h-5 text-sketch-pencil" />
                <h4 className="font-bold text-sketch-ink dark:text-white">مستوى الظل</h4>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {shadowOptions.map(shadow => (
                  <button
                    key={shadow.id}
                    onClick={() => setShadowLevel(shadow.id as typeof shadowLevel)}
                    className={`p-3 text-center transition-all ${
                      shadowLevel === shadow.id
                        ? 'bg-primary-100 dark:bg-primary-900/40 border-primary-400'
                        : 'bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-600'
                    }`}
                    style={{
                      border: '2px solid',
                      borderColor: shadowLevel === shadow.id ? '#3498db' : '#ccc',
                      borderRadius: '8px 2px 8px 2px',
                      boxShadow: shadow.id === 'none' ? 'none' : shadow.id === 'minimal' ? '2px 2px 0 rgba(44,62,80,0.15)' : shadow.id === 'normal' ? '4px 4px 0 rgba(44,62,80,0.25)' : '6px 6px 0 rgba(44,62,80,0.35)'
                    }}
                  >
                    <div className="text-sm font-bold text-sketch-ink dark:text-white">{shadow.label}</div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">{shadow.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
              <div className="flex items-center gap-3 mb-4">
                <Palette className="w-5 h-5 text-success-600" />
                <h4 className="font-bold text-sketch-ink dark:text-white">اللون الرئيسي</h4>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {colorPresets.map(preset => (
                  <button
                    key={preset.color}
                    onClick={() => { setColorInput(preset.color); setPrimaryColor(preset.color); }}
                    className={`w-10 h-10 sketch-border-sm transition-transform hover:scale-110 ${colorInput === preset.color ? 'ring-2 ring-offset-2 ring-primary-500' : ''}`}
                    style={{ backgroundColor: preset.color }}
                    title={preset.label}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={colorInput} 
                  onChange={e => setColorInput(e.target.value)}
                  className="w-12 h-10 sketch-border cursor-pointer" 
                />
                <input 
                  type="text" 
                  value={colorInput} 
                  onChange={e => setColorInput(e.target.value)}
                  className="sketch-input py-2 w-32 font-mono" 
                />
                <span className="text-sm text-sketch-pencil dark:text-gray-400">لون مخصص</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end mt-6 pt-4 border-t-2 border-dashed border-sketch-border dark:border-dark-600">
          <button onClick={handleSave} className="sketch-button-primary flex items-center gap-2 px-6 py-2">
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'تم الحفظ!' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
