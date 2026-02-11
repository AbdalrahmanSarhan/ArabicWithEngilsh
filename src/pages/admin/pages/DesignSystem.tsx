import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Palette, Save, Eye, RefreshCw, Plus, Trash2, 
  Type, Layers, Moon, Image, AlertCircle, Check, ExternalLink, Copy
} from 'lucide-react';

interface DesignSystemColor {
  name: string;
  nameAr: string;
  shades: Record<string, string>;
}

interface DesignSystemFont {
  name: string;
  nameAr: string;
  family: string;
  weights: string[];
  usage: string;
  usageAr: string;
  sample: string;
  sampleAr: string;
}

interface DesignSystemContent {
  brandNameAr: string;
  brandNameEn: string;
  tagline: string;
  taglineAr: string;
  version: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  logoGuidelines: string[];
  colors: DesignSystemColor[];
  darkModeColors: Record<string, { label: string; labelAr: string; value: string }>;
  fonts: DesignSystemFont[];
  borderRadii: Record<string, { value: string; label: string; labelAr: string }>;
  shadows: Record<string, { label: string; labelAr: string; value: string }>;
  breakpoints: Record<string, { value: string; label: string }>;
}

type TabId = 'brand' | 'colors' | 'typography' | 'components';

const DesignSystem: React.FC = () => {
  const [content, setContent] = useState<DesignSystemContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('brand');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/design-system', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setContent(data.content);
      } else {
        const pubRes = await fetch('/api/design-system');
        if (pubRes.ok) {
          const data = await pubRes.json();
          setContent(data);
        }
      }
    } catch (err) {
      setError('خطأ في تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!content) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/design-system', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        const data = await res.json();
        setError(data.message || 'خطأ في الحفظ');
      }
    } catch (err) {
      setError('خطأ في الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const updateContent = (updates: Partial<DesignSystemContent>) => {
    if (!content) return;
    setContent({ ...content, ...updates });
  };

  const tabs: { id: TabId; label: string; icon: React.FC<any> }[] = [
    { id: 'brand', label: 'الهوية والشعار', icon: Image },
    { id: 'colors', label: 'الألوان', icon: Palette },
    { id: 'typography', label: 'الخطوط', icon: Type },
    { id: 'components', label: 'المكونات والظلال', icon: Layers },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-accent-500 mx-auto mb-4" />
        <p className="text-sketch-ink dark:text-white">خطأ في تحميل بيانات الهوية البصرية</p>
        <button onClick={fetchContent} className="mt-4 sketch-button text-sm">إعادة المحاولة</button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary-500" />
          الهوية البصرية (Design System)
        </h2>
        <div className="flex items-center gap-2">
          <a
            href="/design-system"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 text-sm sketch-border-sm bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">معاينة الصفحة</span>
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm sketch-button"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? 'تم الحفظ' : 'حفظ التغييرات'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 p-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm sketch-border-sm transition-all ${
              activeTab === tab.id
                ? 'bg-primary-500 text-white border-primary-600'
                : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'brand' && (
        <div className="space-y-4">
          <div className="sketch-card p-5 space-y-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Image className="w-4 h-4 text-primary-500" />
              معلومات العلامة التجارية
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">اسم العلامة (عربي)</label>
                <input
                  value={content.brandNameAr}
                  onChange={e => updateContent({ brandNameAr: e.target.value })}
                  className="sketch-input w-full"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">Brand Name (English)</label>
                <input
                  value={content.brandNameEn}
                  onChange={e => updateContent({ brandNameEn: e.target.value })}
                  className="sketch-input w-full"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">الوصف (عربي)</label>
                <input
                  value={content.taglineAr}
                  onChange={e => updateContent({ taglineAr: e.target.value })}
                  className="sketch-input w-full"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">Tagline (English)</label>
                <input
                  value={content.tagline}
                  onChange={e => updateContent({ tagline: e.target.value })}
                  className="sketch-input w-full"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">رقم الإصدار</label>
                <input
                  value={content.version}
                  onChange={e => updateContent({ version: e.target.value })}
                  className="sketch-input w-full"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          <div className="sketch-card p-5 space-y-4">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Image className="w-4 h-4 text-primary-500" />
              الشعار (Logo)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">شعار الوضع الفاتح (رابط SVG)</label>
                <input
                  value={content.logoLightUrl}
                  onChange={e => updateContent({ logoLightUrl: e.target.value })}
                  className="sketch-input w-full"
                  dir="ltr"
                  placeholder="/ازرق.svg"
                />
                <div className="mt-3 p-6 bg-white rounded-xl border border-gray-200 flex items-center justify-center">
                  <img src={content.logoLightUrl} alt="Logo Light" className="max-h-20" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-sketch-pencil dark:text-gray-400 mb-1">شعار الوضع الداكن (رابط SVG)</label>
                <input
                  value={content.logoDarkUrl}
                  onChange={e => updateContent({ logoDarkUrl: e.target.value })}
                  className="sketch-input w-full"
                  dir="ltr"
                  placeholder="/ابيض.svg"
                />
                <div className="mt-3 p-6 bg-dark-900 rounded-xl border border-dark-700 flex items-center justify-center">
                  <img src={content.logoDarkUrl} alt="Logo Dark" className="max-h-20" />
                </div>
              </div>
            </div>
          </div>

          <div className="sketch-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sketch-ink dark:text-white">إرشادات استخدام الشعار</h3>
              <button
                onClick={() => updateContent({ logoGuidelines: [...content.logoGuidelines, ''] })}
                className="flex items-center gap-1 text-sm text-primary-500 hover:text-primary-600"
              >
                <Plus className="w-4 h-4" /> إضافة
              </button>
            </div>
            {content.logoGuidelines.map((g, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={g}
                  onChange={e => {
                    const updated = [...content.logoGuidelines];
                    updated[i] = e.target.value;
                    updateContent({ logoGuidelines: updated });
                  }}
                  className="sketch-input w-full text-sm"
                  dir="ltr"
                />
                <button
                  onClick={() => updateContent({ logoGuidelines: content.logoGuidelines.filter((_, idx) => idx !== i) })}
                  className="text-accent-500 hover:text-accent-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'colors' && (
        <div className="space-y-4">
          {content.colors.map((color, colorIndex) => (
            <div key={colorIndex} className="sketch-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg" style={{ background: color.shades['500'] || '#ccc' }} />
                  <div>
                    <input
                      value={color.name}
                      onChange={e => {
                        const updated = [...content.colors];
                        updated[colorIndex] = { ...updated[colorIndex], name: e.target.value };
                        updateContent({ colors: updated });
                      }}
                      className="font-bold text-sketch-ink dark:text-white bg-transparent border-none outline-none text-sm"
                      dir="ltr"
                    />
                    <input
                      value={color.nameAr}
                      onChange={e => {
                        const updated = [...content.colors];
                        updated[colorIndex] = { ...updated[colorIndex], nameAr: e.target.value };
                        updateContent({ colors: updated });
                      }}
                      className="block text-xs text-sketch-pencil dark:text-gray-400 bg-transparent border-none outline-none"
                      dir="rtl"
                    />
                  </div>
                </div>
                <button
                  onClick={() => updateContent({ colors: content.colors.filter((_, i) => i !== colorIndex) })}
                  className="text-accent-500 hover:text-accent-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(color.shades).map(([shade, hex]) => (
                  <div key={shade} className="text-center">
                    <button
                      onClick={() => copyToClipboard(hex, `${color.name}-${shade}`)}
                      className="w-12 h-12 rounded-lg border border-gray-200 dark:border-dark-600 transition-transform hover:scale-110 relative"
                      style={{ background: hex }}
                      title={`${shade}: ${hex}`}
                    >
                      {copied === `${color.name}-${shade}` && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </button>
                    <div className="text-[10px] text-sketch-pencil dark:text-gray-400 mt-1">{shade}</div>
                    <input
                      value={hex}
                      onChange={e => {
                        const updated = [...content.colors];
                        updated[colorIndex] = {
                          ...updated[colorIndex],
                          shades: { ...updated[colorIndex].shades, [shade]: e.target.value }
                        };
                        updateContent({ colors: updated });
                      }}
                      className="text-[9px] w-16 text-center bg-transparent border-none outline-none text-sketch-pencil dark:text-gray-500 font-mono"
                      dir="ltr"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={() => updateContent({
              colors: [...content.colors, {
                name: 'New Color',
                nameAr: 'لون جديد',
                shades: { '50': '#ffffff', '100': '#f0f0f0', '200': '#d0d0d0', '300': '#b0b0b0', '400': '#909090', '500': '#707070', '600': '#606060', '700': '#505050', '800': '#404040', '900': '#303030' }
              }]
            })}
            className="flex items-center gap-2 px-4 py-2 text-sm sketch-border-sm bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600"
          >
            <Plus className="w-4 h-4" /> إضافة لوحة ألوان
          </button>

          <div className="sketch-card p-5 space-y-3">
            <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-primary-500" />
              ألوان الوضع الداكن (Dark Mode)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(content.darkModeColors).map(([key, val]) => (
                <div key={key} className="p-3 bg-dark-900 rounded-xl border border-dark-700">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-6 h-6 rounded" style={{ background: val.value }} />
                    <input
                      value={val.labelAr}
                      onChange={e => {
                        const updated = { ...content.darkModeColors };
                        updated[key] = { ...updated[key], labelAr: e.target.value };
                        updateContent({ darkModeColors: updated });
                      }}
                      className="text-xs text-gray-300 bg-transparent border-none outline-none w-full"
                      dir="rtl"
                    />
                  </div>
                  <input
                    value={val.value}
                    onChange={e => {
                      const updated = { ...content.darkModeColors };
                      updated[key] = { ...updated[key], value: e.target.value };
                      updateContent({ darkModeColors: updated });
                    }}
                    className="text-[11px] font-mono text-gray-400 bg-transparent border-none outline-none w-full"
                    dir="ltr"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'typography' && (
        <div className="space-y-4">
          {content.fonts.map((font, fontIndex) => (
            <div key={fontIndex} className="sketch-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">{font.name} — {font.nameAr}</h3>
                <button
                  onClick={() => updateContent({ fonts: content.fonts.filter((_, i) => i !== fontIndex) })}
                  className="text-accent-500 hover:text-accent-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">Font Name</label>
                  <input
                    value={font.name}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], name: e.target.value };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">اسم الخط</label>
                  <input
                    value={font.nameAr}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], nameAr: e.target.value };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">Font Family</label>
                  <input
                    value={font.family}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], family: e.target.value };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm font-mono"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">الاستخدام</label>
                  <input
                    value={font.usageAr}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], usageAr: e.target.value };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm"
                    dir="rtl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">نموذج النص</label>
                  <input
                    value={font.sampleAr}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], sampleAr: e.target.value, sample: e.target.value };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm"
                    dir="rtl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">Weights (comma separated)</label>
                  <input
                    value={font.weights.join(', ')}
                    onChange={e => {
                      const updated = [...content.fonts];
                      updated[fontIndex] = { ...updated[fontIndex], weights: e.target.value.split(',').map(w => w.trim()) };
                      updateContent({ fonts: updated });
                    }}
                    className="sketch-input w-full text-sm font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-800 rounded-xl">
                <p style={{ fontFamily: font.family }} className="text-xl text-sketch-ink dark:text-white" dir="rtl">{font.sampleAr}</p>
              </div>
            </div>
          ))}

          <button
            onClick={() => updateContent({
              fonts: [...content.fonts, {
                name: 'New Font', nameAr: 'خط جديد', family: "'Arial', sans-serif",
                weights: ['400', '700'], usage: 'Body', usageAr: 'النص',
                sample: 'Sample text', sampleAr: 'نص تجريبي'
              }]
            })}
            className="flex items-center gap-2 px-4 py-2 text-sm sketch-border-sm bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600"
          >
            <Plus className="w-4 h-4" /> إضافة خط
          </button>
        </div>
      )}

      {activeTab === 'components' && (
        <div className="space-y-4">
          <div className="sketch-card p-5 space-y-3">
            <h3 className="font-bold text-sketch-ink dark:text-white">Border Radius</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {Object.entries(content.borderRadii).map(([key, val]) => (
                <div key={key} className="text-center p-3 bg-gray-50 dark:bg-dark-800 rounded-xl">
                  <div
                    className="w-16 h-16 mx-auto bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-300 dark:border-primary-700 mb-2"
                    style={{ borderRadius: val.value }}
                  />
                  <input
                    value={val.value}
                    onChange={e => {
                      const updated = { ...content.borderRadii };
                      updated[key] = { ...updated[key], value: e.target.value };
                      updateContent({ borderRadii: updated });
                    }}
                    className="text-xs font-mono text-center bg-transparent border-none outline-none text-sketch-ink dark:text-white w-full"
                    dir="ltr"
                  />
                  <input
                    value={val.labelAr}
                    onChange={e => {
                      const updated = { ...content.borderRadii };
                      updated[key] = { ...updated[key], labelAr: e.target.value };
                      updateContent({ borderRadii: updated });
                    }}
                    className="text-[10px] text-center bg-transparent border-none outline-none text-sketch-pencil dark:text-gray-400 w-full"
                    dir="rtl"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="sketch-card p-5 space-y-3">
            <h3 className="font-bold text-sketch-ink dark:text-white">Shadows</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(content.shadows).map(([key, val]) => (
                <div key={key} className="p-4 bg-white dark:bg-dark-800 rounded-xl" style={{ boxShadow: val.value }}>
                  <div className="flex items-center justify-between mb-2">
                    <input
                      value={val.labelAr}
                      onChange={e => {
                        const updated = { ...content.shadows };
                        updated[key] = { ...updated[key], labelAr: e.target.value };
                        updateContent({ shadows: updated });
                      }}
                      className="text-sm font-bold bg-transparent border-none outline-none text-sketch-ink dark:text-white"
                      dir="rtl"
                    />
                    <button onClick={() => copyToClipboard(val.value, `shadow-${key}`)} className="text-gray-400 hover:text-primary-500">
                      {copied === `shadow-${key}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <input
                    value={val.value}
                    onChange={e => {
                      const updated = { ...content.shadows };
                      updated[key] = { ...updated[key], value: e.target.value };
                      updateContent({ shadows: updated });
                    }}
                    className="text-[10px] font-mono bg-transparent border-none outline-none text-sketch-pencil dark:text-gray-400 w-full"
                    dir="ltr"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="sketch-card p-5 space-y-3">
            <h3 className="font-bold text-sketch-ink dark:text-white">Breakpoints</h3>
            <div className="space-y-2">
              {Object.entries(content.breakpoints).map(([key, val]) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-sm font-mono text-primary-500 w-12">{key}</span>
                  <input
                    value={val.value}
                    onChange={e => {
                      const updated = { ...content.breakpoints };
                      updated[key] = { ...updated[key], value: e.target.value };
                      updateContent({ breakpoints: updated });
                    }}
                    className="sketch-input text-sm w-24 font-mono"
                    dir="ltr"
                  />
                  <input
                    value={val.label}
                    onChange={e => {
                      const updated = { ...content.breakpoints };
                      updated[key] = { ...updated[key], label: e.target.value };
                      updateContent({ breakpoints: updated });
                    }}
                    className="sketch-input text-sm flex-1"
                    dir="ltr"
                  />
                  <div className="hidden sm:block flex-1">
                    <div className="h-3 bg-primary-100 dark:bg-primary-900/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-primary-400 to-primary-600 rounded-full"
                        style={{ width: `${Math.min(100, (parseInt(val.value) / 1536) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sketch-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-primary-500" />
                رابط الصفحة العامة
              </h3>
            </div>
            <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-2">
              يمكنك مشاركة هذا الرابط مع فريق التسويق والمصممين:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 p-2 bg-gray-100 dark:bg-dark-800 rounded-lg text-sm font-mono text-sketch-ink dark:text-white overflow-x-auto">
                {window.location.origin}/design-system
              </code>
              <button
                onClick={() => copyToClipboard(`${window.location.origin}/design-system`, 'url')}
                className="p-2 sketch-border-sm hover:bg-gray-100 dark:hover:bg-dark-600"
              >
                {copied === 'url' ? <Check className="w-4 h-4 text-success-500" /> : <Copy className="w-4 h-4 text-sketch-pencil" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default DesignSystem;
