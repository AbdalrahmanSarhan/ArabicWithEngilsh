import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Globe, Image, Palette, Shield, Key, Bell, CreditCard, Save, Type, Layers, Check, Loader2, Link2, Plus, Trash2, Percent } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useToast } from '../../../components/ui/ToastContainer';
import PaymentSettings from './PaymentSettings';
import { invalidateSiteSettingsCache } from '../../../hooks/useSiteSettings';

interface SocialLinks {
  instagram: string;
  facebook: string;
  twitter: string;
  youtube: string;
  tiktok: string;
  linkedin: string;
  telegram: string;
  whatsapp: string;
  whatsappMessage: string;
}

interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}

interface ExternalLinks {
  website: string;
  custom: { label: string; url: string; icon: string }[];
}

interface RegistrationSettings {
  assessmentFee: number;
  assessmentDuration: number;
  durationDiscounts: { months: number; discount: number }[];
}

interface SiteSettingsData {
  showScrollCTA: boolean;
  socialLinks: SocialLinks;
  contactInfo: ContactInfo;
  externalLinks: ExternalLinks;
  registrationSettings: RegistrationSettings;
}

const defaultSocialLinks: SocialLinks = {
  instagram: '', facebook: '', twitter: '', youtube: '', tiktok: '',
  linkedin: '', telegram: '', whatsapp: '962776812429',
  whatsappMessage: 'مرحباً، عندي استفسار عن دورات تعلم الإنجليزية',
};

const defaultContactInfo: ContactInfo = {
  phone: '+962 77 681 2429', email: 'support@arabicwithenglish.com', address: 'عمان، الأردن',
};

const defaultExternalLinks: ExternalLinks = { website: '', custom: [] };

const defaultRegistrationSettings: RegistrationSettings = {
  assessmentFee: 25,
  assessmentDuration: 45,
  durationDiscounts: [
    { months: 1, discount: 0 },
    { months: 2, discount: 5 },
    { months: 3, discount: 10 },
    { months: 12, discount: 25 },
  ],
};

const Settings: React.FC = () => {
  const { fontFamily, setFontFamily, shadowLevel, setShadowLevel, primaryColor, setPrimaryColor, fontSize, setFontSize } = useTheme();
  const { showToast } = useToast();
  const [settingsTab, setSettingsTab] = useState<'general' | 'payment' | 'notifications' | 'security' | 'branding' | 'links' | 'registration'>('branding');
  const [colorInput, setColorInput] = useState(primaryColor);
  const [saved, setSaved] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>({
    showScrollCTA: true,
    socialLinks: defaultSocialLinks,
    contactInfo: defaultContactInfo,
    externalLinks: defaultExternalLinks,
    registrationSettings: defaultRegistrationSettings,
  });
  const [siteSettingsLoading, setSiteSettingsLoading] = useState(true);
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);

  useEffect(() => {
    fetch('/api/admin/site-settings', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        const s = data.settings || data;
        setSiteSettings({
          showScrollCTA: s.showScrollCTA ?? true,
          socialLinks: { ...defaultSocialLinks, ...(s.socialLinks || {}) },
          contactInfo: { ...defaultContactInfo, ...(s.contactInfo || {}) },
          externalLinks: { ...defaultExternalLinks, ...(s.externalLinks || {}) },
          registrationSettings: { ...defaultRegistrationSettings, ...(s.registrationSettings || {}) },
        });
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
        invalidateSiteSettingsCache();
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
    { id: 'registration', label: 'التسجيل', icon: Layers },
    { id: 'links', label: 'الروابط', icon: Link2 },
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

        {settingsTab === 'registration' && (
          <div className="space-y-6">
            <div className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary-500" />
                إعدادات حصة تحديد المستوى
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رسوم حصة تحديد المستوى ($)</label>
                  <input
                    type="number"
                    min={0}
                    value={siteSettings.registrationSettings.assessmentFee}
                    onChange={(e) => setSiteSettings(prev => ({
                      ...prev,
                      registrationSettings: { ...prev.registrationSettings, assessmentFee: parseInt(e.target.value) || 0 }
                    }))}
                    className="sketch-input w-full py-2"
                    dir="ltr"
                  />
                  <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">مجانية عند التسجيل مع دورة</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">مدة الحصة (دقيقة)</label>
                  <input
                    type="number"
                    min={15}
                    max={120}
                    value={siteSettings.registrationSettings.assessmentDuration}
                    onChange={(e) => setSiteSettings(prev => ({
                      ...prev,
                      registrationSettings: { ...prev.registrationSettings, assessmentDuration: parseInt(e.target.value) || 45 }
                    }))}
                    className="sketch-input w-full py-2"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Percent className="w-5 h-5 text-primary-500" />
                خصومات مدة الاشتراك
              </h3>
              <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">نسبة الخصم التي يحصل عليها الطالب عند الاشتراك لمدة أطول</p>
              <div className="space-y-3">
                {siteSettings.registrationSettings.durationDiscounts.map((dd, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 sketch-border-sm bg-white dark:bg-dark-600">
                    <div className="flex-1">
                      <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">المدة (أشهر)</label>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        value={dd.months}
                        onChange={(e) => {
                          const updated = [...siteSettings.registrationSettings.durationDiscounts];
                          updated[idx] = { ...updated[idx], months: parseInt(e.target.value) || 1 };
                          setSiteSettings(prev => ({
                            ...prev,
                            registrationSettings: { ...prev.registrationSettings, durationDiscounts: updated }
                          }));
                        }}
                        className="sketch-input w-full py-1.5 text-sm"
                        dir="ltr"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">نسبة الخصم (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={dd.discount}
                        onChange={(e) => {
                          const updated = [...siteSettings.registrationSettings.durationDiscounts];
                          updated[idx] = { ...updated[idx], discount: parseInt(e.target.value) || 0 };
                          setSiteSettings(prev => ({
                            ...prev,
                            registrationSettings: { ...prev.registrationSettings, durationDiscounts: updated }
                          }));
                        }}
                        className="sketch-input w-full py-1.5 text-sm"
                        dir="ltr"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = siteSettings.registrationSettings.durationDiscounts.filter((_, i) => i !== idx);
                        setSiteSettings(prev => ({
                          ...prev,
                          registrationSettings: { ...prev.registrationSettings, durationDiscounts: updated }
                        }));
                      }}
                      className="mt-5 p-1.5 text-accent-500 hover:bg-accent-50 dark:hover:bg-accent-900/20 sketch-border-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSiteSettings(prev => ({
                      ...prev,
                      registrationSettings: {
                        ...prev.registrationSettings,
                        durationDiscounts: [...prev.registrationSettings.durationDiscounts, { months: 6, discount: 15 }]
                      }
                    }));
                  }}
                  className="sketch-button-secondary text-sm py-2 px-4 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  إضافة مدة جديدة
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={saveSiteSettings}
              disabled={savingSiteSettings}
              className="sketch-button text-sm py-2 px-6 justify-center"
            >
              {savingSiteSettings ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Save className="w-4 h-4" /> حفظ إعدادات التسجيل</>
              )}
            </button>
          </div>
        )}

        {settingsTab === 'links' && (
          <div className="space-y-6">
            <div className="p-4 sketch-border-sm bg-primary-50 dark:bg-primary-900/20">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-primary-500" />
                معلومات التواصل
              </h3>
              <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">هذه البيانات تظهر في صفحة التواصل وأماكن أخرى في الموقع</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رقم الهاتف</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={siteSettings?.contactInfo?.phone || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, contactInfo: { ...(prev.contactInfo || {}), phone: e.target.value } }))}
                    className="sketch-input w-full py-2 text-left"
                    placeholder="+962 77 681 2429"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={siteSettings?.contactInfo?.email || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, contactInfo: { ...(prev.contactInfo || {}), email: e.target.value } }))}
                    className="sketch-input w-full py-2 text-left"
                    placeholder="support@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العنوان</label>
                  <input
                    type="text"
                    value={siteSettings?.contactInfo?.address || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, contactInfo: { ...(prev.contactInfo || {}), address: e.target.value } }))}
                    className="sketch-input w-full py-2"
                    placeholder="عمان، الأردن"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-green-500" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                واتساب
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رقم واتساب (بدون + أو مسافات)</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={siteSettings?.socialLinks?.whatsapp || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, socialLinks: { ...(prev.socialLinks || {}), whatsapp: e.target.value } }))}
                    className="sketch-input w-full py-2 text-left"
                    placeholder="962776812429"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رسالة واتساب التلقائية</label>
                  <input
                    type="text"
                    value={siteSettings?.socialLinks?.whatsappMessage || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, socialLinks: { ...(prev.socialLinks || {}), whatsappMessage: e.target.value } }))}
                    className="sketch-input w-full py-2"
                    placeholder="مرحباً، عندي استفسار..."
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-gold-600" />
                حسابات التواصل الاجتماعي
              </h3>
              <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">أضف روابط حساباتك. الحسابات الفارغة لن تظهر في الموقع</p>
              <div className="space-y-3">
                {[
                  { key: 'instagram' as const, label: 'Instagram', placeholder: 'https://instagram.com/yourpage', color: 'text-pink-500' },
                  { key: 'facebook' as const, label: 'Facebook', placeholder: 'https://facebook.com/yourpage', color: 'text-blue-600' },
                  { key: 'twitter' as const, label: 'X (Twitter)', placeholder: 'https://x.com/yourhandle', color: 'text-gray-800 dark:text-gray-300' },
                  { key: 'youtube' as const, label: 'YouTube', placeholder: 'https://youtube.com/@yourchannel', color: 'text-red-500' },
                  { key: 'tiktok' as const, label: 'TikTok', placeholder: 'https://tiktok.com/@yourpage', color: 'text-gray-900 dark:text-gray-200' },
                  { key: 'linkedin' as const, label: 'LinkedIn', placeholder: 'https://linkedin.com/company/yourpage', color: 'text-blue-700' },
                  { key: 'telegram' as const, label: 'Telegram', placeholder: 'https://t.me/yourchannel', color: 'text-sky-500' },
                ].map(social => (
                  <div key={social.key} className="flex items-center gap-3">
                    <span className={`text-sm font-medium w-24 flex-shrink-0 ${social.color}`}>{social.label}</span>
                    <input
                      type="url"
                      dir="ltr"
                      value={(siteSettings?.socialLinks as any)?.[social.key] || ''}
                      onChange={(e) => setSiteSettings(prev => ({
                        ...prev,
                        socialLinks: { ...(prev.socialLinks || {}), [social.key]: e.target.value }
                      }))}
                      className="sketch-input flex-1 py-2 text-left text-sm"
                      placeholder={social.placeholder}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h3 className="text-base font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                <Link2 className="w-5 h-5 text-sketch-pencil" />
                روابط إضافية
              </h3>
              <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">أضف روابط خارجية إضافية تظهر في الفوتر</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الموقع الخارجي</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={siteSettings?.externalLinks?.website || ''}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, externalLinks: { ...(prev.externalLinks || {}), website: e.target.value } }))}
                    className="sketch-input w-full py-2 text-left text-sm"
                    placeholder="https://yourwebsite.com"
                  />
                </div>

                {(siteSettings?.externalLinks?.custom || []).map((link, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={link.label || ''}
                      onChange={(e) => {
                        const custom = [...(siteSettings?.externalLinks?.custom || [])];
                        custom[index] = { ...custom[index], label: e.target.value };
                        setSiteSettings(prev => ({ ...prev, externalLinks: { ...(prev.externalLinks || {}), custom } }));
                      }}
                      className="sketch-input py-2 w-32 text-sm"
                      placeholder="الاسم"
                    />
                    <input
                      type="url"
                      dir="ltr"
                      value={link.url || ''}
                      onChange={(e) => {
                        const custom = [...(siteSettings?.externalLinks?.custom || [])];
                        custom[index] = { ...custom[index], url: e.target.value };
                        setSiteSettings(prev => ({ ...prev, externalLinks: { ...(prev.externalLinks || {}), custom } }));
                      }}
                      className="sketch-input flex-1 py-2 text-left text-sm"
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const custom = (siteSettings?.externalLinks?.custom || []).filter((_, i) => i !== index);
                        setSiteSettings(prev => ({ ...prev, externalLinks: { ...(prev.externalLinks || {}), custom } }));
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    const custom = [...(siteSettings?.externalLinks?.custom || []), { label: '', url: '', icon: 'link' }];
                    setSiteSettings(prev => ({ ...prev, externalLinks: { ...(prev.externalLinks || {}), custom } }));
                  }}
                  className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  إضافة رابط
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={saveSiteSettings}
              disabled={savingSiteSettings}
              className="sketch-button text-sm py-2 px-6 justify-center"
            >
              {savingSiteSettings ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Save className="w-4 h-4" /> حفظ الروابط</>
              )}
            </button>
          </div>
        )}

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
