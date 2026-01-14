import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Globe, Image, Palette, Shield, Key, Bell, CreditCard, Save } from 'lucide-react';

const Settings: React.FC = () => {
  const [settingsTab, setSettingsTab] = useState<'general' | 'payment' | 'notifications' | 'security' | 'branding'>('general');

  const settingsTabs = [
    { id: 'general', label: 'عام', icon: Globe },
    { id: 'payment', label: 'الدفع', icon: CreditCard },
    { id: 'notifications', label: 'الإشعارات', icon: Bell },
    { id: 'security', label: 'الأمان', icon: Shield },
    { id: 'branding', label: 'الهوية', icon: Palette },
  ];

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
              <input type="tel" defaultValue="+962791234567" className="sketch-input w-full py-2" dir="ltr" />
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
          </div>
        )}

        {settingsTab === 'payment' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">العملة الافتراضية</label>
              <select className="sketch-input w-full py-2">
                <option value="USD">USD - دولار أمريكي</option>
                <option value="JOD">JOD - دينار أردني</option>
                <option value="EUR">EUR - يورو</option>
              </select>
            </div>
            <div className="p-4 sketch-border-sm bg-gray-50 dark:bg-dark-700">
              <h4 className="font-bold text-sketch-ink dark:text-white mb-3">طرق الدفع المفعلة</h4>
              <div className="space-y-2">
                {['بطاقة ائتمان', 'محفظة إلكترونية', 'تحويل بنكي', 'الدفع نقداً'].map(method => (
                  <label key={method} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-primary-500" />
                    <span className="text-sm text-sketch-ink dark:text-white">{method}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">الضريبة (%)</label>
              <input type="number" defaultValue="0" className="sketch-input w-full py-2" />
            </div>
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
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">اللون الرئيسي</label>
              <div className="flex items-center gap-3">
                <input type="color" defaultValue="#3498db" className="w-12 h-10 sketch-border cursor-pointer" />
                <input type="text" defaultValue="#3498db" className="sketch-input py-2 w-32 font-mono" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">النمط</label>
              <select className="sketch-input w-full py-2">
                <option value="sketch">مرسوم باليد (Sketch)</option>
                <option value="modern">عصري</option>
                <option value="minimal">بسيط</option>
              </select>
            </div>
          </div>
        )}

        <div className="flex justify-end mt-6 pt-4 border-t-2 border-dashed border-sketch-border dark:border-dark-600">
          <button className="sketch-button-primary flex items-center gap-2 px-6 py-2">
            <Save className="w-4 h-4" />
            حفظ التغييرات
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
