import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Sun, Moon, Download } from 'lucide-react';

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

const DesignSystemPage: React.FC = () => {
  const [content, setContent] = useState<DesignSystemContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState('');
  const [activeNav, setActiveNav] = useState('brand');

  useEffect(() => {
    fetch('/api/design-system')
      .then(res => res.json())
      .then(data => { setContent(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['brand', 'colors', 'dark-colors', 'typography', 'components'];
      for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActiveNav(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const downloadSvgFile = useCallback(async (svgUrl: string, filename: string) => {
    setDownloading(filename);
    try {
      const res = await fetch(svgUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download failed:', e);
    }
    setTimeout(() => setDownloading(''), 1500);
  }, []);

  const convertAndDownload = useCallback(async (svgUrl: string, filename: string, size: number, format: 'png' | 'webp', bgColor?: string) => {
    setDownloading(filename);
    try {
      const res = await fetch(svgUrl);
      const svgText = await res.text();
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);
      
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        if (bgColor) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, size, size);
        }
        const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight) * 0.65;
        const x = (size - img.naturalWidth * scale) / 2;
        const y = (size - img.naturalHeight * scale) / 2;
        ctx.drawImage(img, x, y, img.naturalWidth * scale, img.naturalHeight * scale);
        
        canvas.toBlob((resultBlob) => {
          if (!resultBlob) return;
          const downloadUrl = URL.createObjectURL(resultBlob);
          const a = document.createElement('a');
          a.href = downloadUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(downloadUrl);
          URL.revokeObjectURL(objectUrl);
        }, format === 'webp' ? 'image/webp' : 'image/png', format === 'webp' ? 0.95 : undefined);
      };
      img.src = objectUrl;
    } catch (e) {
      console.error('Convert failed:', e);
    }
    setTimeout(() => setDownloading(''), 2000);
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const DownloadBtn: React.FC<{ label: string; onClick: () => void; primary?: boolean; id: string }> = ({ label, onClick, primary, id }) => (
    <button
      onClick={onClick}
      disabled={downloading === id}
      className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm rounded-xl transition-all active:scale-95 ${
        downloading === id 
          ? 'bg-green-50 text-green-600 border border-green-200' 
          : primary 
            ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100' 
            : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
      }`}
    >
      {downloading === id ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
      {downloading === id ? 'Done!' : label}
    </button>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 text-lg">Unable to load design system data.</p>
      </div>
    );
  }

  const navItems = [
    { id: 'brand', label: 'Brand & Logo' },
    { id: 'colors', label: 'Light Colors' },
    { id: 'dark-colors', label: 'Dark Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'components', label: 'Components' },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="ltr">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <img src={content.logoLightUrl} alt={content.brandNameEn} className="h-8 sm:h-10 flex-shrink-0" />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-xl font-bold text-gray-900 truncate">{content.brandNameEn} — Design System</h1>
              <p className="text-xs sm:text-sm text-gray-500 truncate hidden sm:block">v{content.version} · {content.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 bg-gray-100 rounded-lg">
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-500" />
              <span className="text-xs text-gray-400">/</span>
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-100 sticky top-[53px] sm:top-[65px] z-40 overflow-x-auto scrollbar-hide">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex gap-1 sm:gap-4">
          {navItems.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`py-2.5 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeNav === section.id
                  ? 'text-blue-600 border-blue-500'
                  : 'text-gray-500 border-transparent hover:text-blue-600 hover:border-blue-300'
              }`}
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12">
        <motion.section id="brand" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pb-3 border-b border-gray-200">Brand & Logo</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-8 flex flex-col items-center justify-center">
              <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">Light Background</p>
              <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 w-full flex items-center justify-center">
                <img src={content.logoLightUrl} alt="Logo Light" className="max-h-16 sm:max-h-24" />
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-700 p-4 sm:p-8 flex flex-col items-center justify-center">
              <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">Dark Background</p>
              <div className="bg-gray-900 p-6 sm:p-8 rounded-xl border border-gray-800 w-full flex items-center justify-center">
                <img src={content.logoDarkUrl} alt="Logo Dark" className="max-h-16 sm:max-h-24" />
              </div>
            </div>
          </div>

          <div className="mt-4 sm:mt-6 bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2 text-sm sm:text-base">
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
              Download Logo Assets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2 sm:mb-3">Blue Logo (Light Background)</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  <DownloadBtn id="blue-svg" label="SVG" primary onClick={() => downloadSvgFile(content.logoLightUrl, 'arwithen-logo-blue.svg')} />
                  <DownloadBtn id="blue-png-512" label="PNG 512" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue-512.png', 512, 'png')} />
                  <DownloadBtn id="blue-png-1024" label="PNG 1024" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue-1024.png', 1024, 'png')} />
                  <DownloadBtn id="blue-webp" label="WebP" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue.webp', 512, 'webp')} />
                </div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-700 mb-2 sm:mb-3">White Logo (Dark Background)</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  <DownloadBtn id="white-svg" label="SVG" primary onClick={() => downloadSvgFile(content.logoDarkUrl, 'arwithen-logo-white.svg')} />
                  <DownloadBtn id="white-png-512" label="PNG 512" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white-512.png', 512, 'png', '#0f172a')} />
                  <DownloadBtn id="white-png-1024" label="PNG 1024" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white-1024.png', 1024, 'png', '#0f172a')} />
                  <DownloadBtn id="white-webp" label="WebP" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white.webp', 512, 'webp', '#0f172a')} />
                </div>
              </div>
            </div>
            <p className="text-[10px] sm:text-xs text-gray-400 mt-3 sm:mt-4">SVG for web & print. PNG for social media. WebP for optimized web images.</p>
          </div>

          <div className="mt-4 sm:mt-6 bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Logo Usage Guidelines</h3>
            <ul className="space-y-2">
              {content.logoGuidelines.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  {g}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 sm:mt-6 bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Brand Names</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-gray-50 rounded-xl">
                <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest mb-1">Arabic</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900" style={{ fontFamily: "'Cairo', sans-serif" }} dir="rtl">{content.brandNameAr}</p>
              </div>
              <div className="p-3 sm:p-4 bg-gray-50 rounded-xl">
                <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest mb-1">English</p>
                <p className="text-lg sm:text-2xl font-bold text-gray-900" style={{ fontFamily: "'Inter', sans-serif" }}>{content.brandNameEn}</p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pb-3 border-b border-gray-200">
            <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 inline-block mr-2 mb-0.5" />
            Light Mode Colors
          </h2>

          <div className="space-y-4 sm:space-y-6">
            {content.colors.map((color, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex-shrink-0" style={{ background: color.shades['500'] || '#ccc' }} />
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{color.name}</h3>
                    <p className="text-[10px] sm:text-xs text-gray-500" dir="rtl">{color.nameAr}</p>
                  </div>
                </div>
                <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                  {Object.entries(color.shades).map(([shade, hex]) => (
                    <button
                      key={shade}
                      onClick={() => copyToClipboard(hex, `${color.name}-${shade}`)}
                      className="group relative text-center"
                      title={`Copy ${hex}`}
                    >
                      <div
                        className="w-full sm:w-14 md:w-16 aspect-square rounded-lg sm:rounded-xl border border-gray-200 transition-transform group-hover:scale-105"
                        style={{ background: hex }}
                      >
                        {copied === `${color.name}-${shade}` && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg sm:rounded-xl">
                            <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="text-[8px] sm:text-[10px] text-gray-500 mt-0.5 sm:mt-1">{shade}</p>
                      <p className="text-[7px] sm:text-[9px] text-gray-400 font-mono hidden sm:block">{hex}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section id="dark-colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pb-3 border-b border-gray-200">
            <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 inline-block mr-2 mb-0.5" />
            Dark Mode Colors
          </h2>

          <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-950 rounded-2xl border border-gray-700 p-4 sm:p-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
              {Object.entries(content.darkModeColors).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `dark-${key}`)}
                  className="group p-2.5 sm:p-4 rounded-xl border border-gray-700 text-center hover:border-gray-500 transition-all hover:bg-white/5"
                >
                  <div className="w-full h-10 sm:h-14 rounded-lg mb-2 sm:mb-3 transition-transform group-hover:scale-105" style={{ background: val.value }} />
                  <p className="text-xs sm:text-sm font-medium text-gray-200 truncate">{val.label}</p>
                  <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 truncate" dir="rtl">{val.labelAr}</p>
                  <p className="text-[9px] sm:text-[10px] text-gray-500 font-mono mt-0.5">{val.value}</p>
                  {copied === `dark-${key}` && (
                    <p className="text-[9px] sm:text-[10px] text-green-400 mt-1 flex items-center justify-center gap-1">
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Copied!
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-4 sm:pt-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-200 mb-3 sm:mb-4">
                Brand Blue in Dark Mode
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-5 rounded-xl border border-gray-700 bg-white/5">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex-shrink-0" style={{ background: '#3498db' }} />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-gray-200">Primary Blue (Light)</p>
                      <p className="text-[10px] sm:text-xs text-gray-400 font-mono">#3498db</p>
                    </div>
                    <button onClick={() => copyToClipboard('#3498db', 'blue-light')} className="ml-auto p-1 sm:p-1.5 rounded-lg hover:bg-white/10 flex-shrink-0">
                      {copied === 'blue-light' ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />}
                    </button>
                  </div>
                  <p className="text-[10px] sm:text-xs text-gray-400">For light backgrounds — links, buttons, brand elements</p>
                </div>
                <div className="p-3 sm:p-5 rounded-xl border border-blue-500/30 bg-blue-500/10">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex-shrink-0" style={{ background: '#2968ed' }} />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-gray-200">Adjusted Blue (Dark)</p>
                      <p className="text-[10px] sm:text-xs text-gray-400 font-mono">#2968ed</p>
                    </div>
                    <button onClick={() => copyToClipboard('#2968ed', 'blue-dark')} className="ml-auto p-1 sm:p-1.5 rounded-lg hover:bg-white/10 flex-shrink-0">
                      {copied === 'blue-dark' ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />}
                    </button>
                  </div>
                  <p className="text-[10px] sm:text-xs text-gray-400">Vibrant blue for dark backgrounds — better contrast</p>
                </div>
              </div>
              <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 rounded-xl bg-white border border-gray-200">
                  <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest mb-2">Light Mode Preview</p>
                  <p className="text-base sm:text-lg font-bold" style={{ color: '#3498db' }}>عربي مع إنجليزي</p>
                  <div className="mt-2 flex gap-2">
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs text-white rounded-lg" style={{ background: '#3498db' }}>Button</span>
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs rounded-lg border" style={{ color: '#3498db', borderColor: '#3498db' }}>Outline</span>
                  </div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-gray-900 border border-gray-700">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-widest mb-2">Dark Mode Preview</p>
                  <p className="text-base sm:text-lg font-bold" style={{ color: '#2968ed' }}>عربي مع إنجليزي</p>
                  <div className="mt-2 flex gap-2">
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs text-white rounded-lg" style={{ background: '#2968ed' }}>Button</span>
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs rounded-lg border" style={{ color: '#2968ed', borderColor: '#2968ed' }}>Outline</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="typography" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pb-3 border-b border-gray-200">Typography</h2>

          <div className="space-y-4 sm:space-y-6">
            {content.fonts.map((font, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{font.name} — <span dir="rtl">{font.nameAr}</span></h3>
                    <p className="text-xs sm:text-sm text-gray-500 truncate">{font.usage} · <span dir="rtl">{font.usageAr}</span></p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(font.family, `font-${font.name}`)}
                    className="p-1.5 sm:p-2 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors flex-shrink-0 ml-2"
                    title="Copy font family"
                  >
                    {copied === `font-${font.name}` ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />}
                  </button>
                </div>
                <div className="p-3 sm:p-4 bg-gray-50 rounded-xl mb-3 sm:mb-4" dir="rtl">
                  <p style={{ fontFamily: font.family }} className="text-lg sm:text-2xl text-gray-900">{font.sampleAr}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                  {font.weights.map(w => (
                    <span key={w} className="px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs bg-gray-100 text-gray-600 rounded-full">{w}</span>
                  ))}
                </div>
                <code className="text-[10px] sm:text-xs text-gray-500 font-mono bg-gray-100 px-2 sm:px-3 py-1 rounded-lg block overflow-x-auto">{font.family}</code>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section id="components" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pb-3 border-b border-gray-200">Components & Spacing</h2>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Border Radius</h3>
            <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
              {Object.entries(content.borderRadii).map(([key, val]) => (
                <div key={key} className="text-center p-2 sm:p-4 bg-gray-50 rounded-xl">
                  <div
                    className="w-12 h-12 sm:w-20 sm:h-20 mx-auto bg-blue-100 border-2 border-blue-300 mb-2 sm:mb-3"
                    style={{ borderRadius: val.value }}
                  />
                  <p className="text-[10px] sm:text-sm font-medium text-gray-900">{val.label}</p>
                  <p className="text-[9px] sm:text-xs text-gray-500 hidden sm:block" dir="rtl">{val.labelAr}</p>
                  <code className="text-[8px] sm:text-[10px] text-gray-400 font-mono">{val.value}</code>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Shadows</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {Object.entries(content.shadows).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `shadow-${key}`)}
                  className="p-4 sm:p-6 bg-white rounded-xl border border-gray-100 text-left hover:border-blue-200 transition-colors"
                  style={{ boxShadow: val.value }}
                >
                  <div className="flex items-center justify-between mb-1 sm:mb-2">
                    <p className="text-xs sm:text-sm font-medium text-gray-900">{val.label}</p>
                    {copied === `shadow-${key}` ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />}
                  </div>
                  <p className="text-[10px] sm:text-xs text-gray-500" dir="rtl">{val.labelAr}</p>
                  <code className="text-[8px] sm:text-[9px] text-gray-400 font-mono mt-1 sm:mt-2 block break-all">{val.value}</code>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Breakpoints</h3>
            <div className="space-y-2 sm:space-y-3">
              {Object.entries(content.breakpoints).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2 sm:gap-4">
                  <span className="text-xs sm:text-sm font-mono text-blue-600 w-7 sm:w-8 flex-shrink-0">{key}</span>
                  <code className="text-xs sm:text-sm text-gray-600 font-mono w-14 sm:w-20 flex-shrink-0">{val.value}</code>
                  <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">{val.label}</span>
                  <div className="flex-1 min-w-0">
                    <div className="h-2 sm:h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                        style={{ width: `${Math.min(100, (parseInt(val.value) / 1536) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="bg-white border-t border-gray-200 py-4 sm:py-6 mt-8 sm:mt-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 text-center">
          <p className="text-xs sm:text-sm text-gray-500">{content.brandNameEn} Design System · v{content.version}</p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-1" dir="rtl">{content.taglineAr}</p>
        </div>
      </footer>
    </div>
  );
};

export default DesignSystemPage;
