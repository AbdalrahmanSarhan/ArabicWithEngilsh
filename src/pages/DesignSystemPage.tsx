import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Sun, Moon, Download, CheckCircle, XCircle, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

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
  const [contrastFg, setContrastFg] = useState('#ffffff');
  const [contrastBg, setContrastBg] = useState('#3498db');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    document.title = 'Design System — Brand Guidelines';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', 'Complete design system and brand guidelines including colors, typography, components, and usage rules.');
    } else {
      const newMeta = document.createElement('meta');
      newMeta.name = 'description';
      newMeta.content = 'Complete design system and brand guidelines including colors, typography, components, and usage rules.';
      document.head.appendChild(newMeta);
    }
  }, []);

  useEffect(() => {
    fetch('/api/design-system')
      .then(res => res.json())
      .then(data => { setContent(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['brand', 'colors', 'dark-colors', 'typography', 'components', 'contrast-checker', 'backgrounds', 'dos-donts', 'imagery'];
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
          ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800' 
          : primary 
            ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 hover:bg-primary-100 dark:hover:bg-primary-900/30' 
            : 'bg-sketch-paper dark:bg-dark-700 text-dark-500 dark:text-dark-300 border border-dark-200 dark:border-dark-600 hover:bg-dark-100 dark:hover:bg-dark-600'
      }`}
    >
      {downloading === id ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
      {downloading === id ? 'Done!' : label}
    </button>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper dark:bg-dark-900">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sketch-paper dark:bg-dark-900">
        <p className="text-dark-400 dark:text-dark-300 text-lg">Unable to load design system data.</p>
      </div>
    );
  }

  const navItems = [
    { id: 'brand', label: 'Brand & Logo' },
    { id: 'colors', label: 'Light Colors' },
    { id: 'dark-colors', label: 'Dark Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'components', label: 'Components' },
    { id: 'contrast-checker', label: 'Contrast' },
    { id: 'backgrounds', label: 'Backgrounds' },
    { id: 'dos-donts', label: "Do's & Don'ts" },
    { id: 'imagery', label: 'Imagery' },
  ];

  return (
    <div className="min-h-screen bg-sketch-paper dark:bg-dark-900" dir="ltr">
      <header className="bg-white/90 dark:bg-dark-900/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-dark-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <img src={theme === 'dark' ? content.logoDarkUrl : content.logoLightUrl} alt={content.brandNameEn} className="h-8 sm:h-10 flex-shrink-0" />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-xl font-bold text-sketch-ink dark:text-white truncate">{content.brandNameEn} — Design System</h1>
              <p className="text-xs sm:text-sm text-dark-400 dark:text-dark-300 truncate hidden sm:block">v{content.version} · {content.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              to="/design-system/marketing"
              className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors text-[10px] sm:text-xs font-medium"
            >
              <Megaphone className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Marketing & Media</span>
              <span className="sm:hidden">Marketing</span>
            </Link>
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 bg-dark-100 dark:bg-dark-700 rounded-lg hover:bg-dark-200 dark:hover:bg-dark-600 transition-colors cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dark-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white/90 dark:bg-dark-900/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-dark-700/50 sticky top-[49px] sm:top-[65px] z-40 overflow-x-auto scrollbar-hide scroll-smooth">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex gap-1 sm:gap-4">
          {navItems.map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`py-2.5 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeNav === section.id
                  ? 'text-primary-500 dark:text-primary-400 border-primary-500'
                  : 'text-dark-400 dark:text-dark-300 border-transparent hover:text-primary-500 dark:hover:text-primary-400 hover:border-primary-300'
              }`}
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12">
        <motion.section id="brand" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Brand & Logo</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="sketch-card p-4 sm:p-8 flex flex-col items-center justify-center">
              <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-300 uppercase tracking-widest mb-3 sm:mb-4">Light Background</p>
              <div className="bg-white dark:bg-dark-50 p-6 sm:p-8 rounded-xl border border-dark-100 dark:border-dark-200 w-full flex items-center justify-center">
                <img src={content.logoLightUrl} alt="Logo Light" className="max-h-16 sm:max-h-24" />
              </div>
            </div>
            <div className="bg-dark-900 rounded-2xl border border-dark-700 p-4 sm:p-8 flex flex-col items-center justify-center">
              <p className="text-[10px] sm:text-xs text-dark-400 uppercase tracking-widest mb-3 sm:mb-4">Dark Background</p>
              <div className="bg-dark-900 p-6 sm:p-8 rounded-xl border border-dark-800 w-full flex items-center justify-center">
                <img src={content.logoDarkUrl} alt="Logo Dark" className="max-h-16 sm:max-h-24" />
              </div>
            </div>
          </div>

          <div className="mt-4 sm:mt-6 sketch-card p-4 sm:p-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-4 flex items-center gap-2 text-sm sm:text-base">
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500" />
              Download Logo Assets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <p className="text-xs sm:text-sm font-medium text-dark-500 dark:text-dark-200 mb-2 sm:mb-3">Blue Logo (Light Background)</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  <DownloadBtn id="blue-svg" label="SVG" primary onClick={() => downloadSvgFile(content.logoLightUrl, 'arwithen-logo-blue.svg')} />
                  <DownloadBtn id="blue-png-512" label="PNG 512" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue-512.png', 512, 'png')} />
                  <DownloadBtn id="blue-png-1024" label="PNG 1024" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue-1024.png', 1024, 'png')} />
                  <DownloadBtn id="blue-webp" label="WebP" onClick={() => convertAndDownload(content.logoLightUrl, 'arwithen-logo-blue.webp', 512, 'webp')} />
                </div>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-dark-500 dark:text-dark-200 mb-2 sm:mb-3">White Logo (Dark Background)</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  <DownloadBtn id="white-svg" label="SVG" primary onClick={() => downloadSvgFile(content.logoDarkUrl, 'arwithen-logo-white.svg')} />
                  <DownloadBtn id="white-png-512" label="PNG 512" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white-512.png', 512, 'png', '#0f172a')} />
                  <DownloadBtn id="white-png-1024" label="PNG 1024" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white-1024.png', 1024, 'png', '#0f172a')} />
                  <DownloadBtn id="white-webp" label="WebP" onClick={() => convertAndDownload(content.logoDarkUrl, 'arwithen-logo-white.webp', 512, 'webp', '#0f172a')} />
                </div>
              </div>
            </div>
            <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-400 mt-3 sm:mt-4">SVG for web & print. PNG for social media. WebP for optimized web images.</p>
          </div>

          <div className="mt-4 sm:mt-6 sketch-card p-4 sm:p-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 text-sm sm:text-base">Logo Usage Guidelines</h3>
            <ul className="space-y-2">
              {content.logoGuidelines.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-dark-500 dark:text-dark-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                  {g}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 sm:mt-6 sketch-card p-4 sm:p-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 text-sm sm:text-base">Brand Names</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-sketch-paper dark:bg-dark-700 rounded-xl">
                <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-400 uppercase tracking-widest mb-1">Arabic</p>
                <p className="text-lg sm:text-2xl font-bold text-sketch-ink dark:text-white" style={{ fontFamily: "'Cairo', sans-serif" }} dir="rtl">{content.brandNameAr}</p>
              </div>
              <div className="p-3 sm:p-4 bg-sketch-paper dark:bg-dark-700 rounded-xl">
                <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-400 uppercase tracking-widest mb-1">English</p>
                <p className="text-lg sm:text-2xl font-bold text-sketch-ink dark:text-white" style={{ fontFamily: "'Inter', sans-serif" }}>{content.brandNameEn}</p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">
            <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 inline-block mr-2 mb-0.5" />
            Light Mode Colors
          </h2>

          <div className="space-y-4 sm:space-y-6">
            {content.colors.map((color, i) => (
              <div key={i} className="sketch-card p-4 sm:p-6">
                <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex-shrink-0" style={{ background: color.shades['500'] || '#ccc' }} />
                  <div>
                    <h3 className="font-semibold text-sketch-ink dark:text-white text-sm sm:text-base">{color.name}</h3>
                    <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-300" dir="rtl">{color.nameAr}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 min-[400px]:grid-cols-5 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                  {Object.entries(color.shades).map(([shade, hex]) => (
                    <button
                      key={shade}
                      onClick={() => copyToClipboard(hex, `${color.name}-${shade}`)}
                      className="group relative text-center"
                      title={`Copy ${hex}`}
                    >
                      <div
                        className="w-full sm:w-14 md:w-16 aspect-square rounded-lg sm:rounded-xl border border-dark-200 dark:border-dark-600 transition-transform group-hover:scale-105"
                        style={{ background: hex }}
                      >
                        {copied === `${color.name}-${shade}` && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg sm:rounded-xl">
                            <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="text-[8px] sm:text-[10px] text-dark-400 dark:text-dark-300 mt-0.5 sm:mt-1">{shade}</p>
                      <p className="text-[7px] sm:text-[9px] text-dark-400 dark:text-dark-400 font-mono hidden sm:block">{hex}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section id="dark-colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">
            <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 inline-block mr-2 mb-0.5" />
            Dark Mode Colors
          </h2>

          <div className="bg-gradient-to-br from-dark-900 via-slate-900 to-dark-950 rounded-2xl border border-dark-700 p-4 sm:p-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
              {Object.entries(content.darkModeColors).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `dark-${key}`)}
                  className="group p-2.5 sm:p-4 rounded-xl border border-dark-700 text-center hover:border-dark-500 transition-all hover:bg-white/5"
                >
                  <div className="w-full h-10 sm:h-14 rounded-lg mb-2 sm:mb-3 transition-transform group-hover:scale-105" style={{ background: val.value }} />
                  <p className="text-xs sm:text-sm font-medium text-dark-200 truncate">{val.label}</p>
                  <p className="text-[10px] sm:text-xs text-dark-400 mt-0.5 truncate" dir="rtl">{val.labelAr}</p>
                  <p className="text-[9px] sm:text-[10px] text-dark-500 font-mono mt-0.5">{val.value}</p>
                  {copied === `dark-${key}` && (
                    <p className="text-[9px] sm:text-[10px] text-green-400 mt-1 flex items-center justify-center gap-1">
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Copied!
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div className="border-t border-dark-700 pt-4 sm:pt-6">
              <h3 className="text-base sm:text-lg font-semibold text-dark-200 mb-3 sm:mb-4">
                Brand Blue in Dark Mode
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-5 rounded-xl border border-dark-700 bg-white/5">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex-shrink-0" style={{ background: '#3498db' }} />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-dark-200">Primary Blue (Light)</p>
                      <p className="text-[10px] sm:text-xs text-dark-400 font-mono">#3498db</p>
                    </div>
                    <button onClick={() => copyToClipboard('#3498db', 'blue-light')} className="ml-auto p-1 sm:p-1.5 rounded-lg hover:bg-white/10 flex-shrink-0">
                      {copied === 'blue-light' ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dark-500" />}
                    </button>
                  </div>
                  <p className="text-[10px] sm:text-xs text-dark-400">For light backgrounds — links, buttons, brand elements</p>
                </div>
                <div className="p-3 sm:p-5 rounded-xl border border-blue-500/30 bg-blue-500/10">
                  <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex-shrink-0" style={{ background: '#2968ed' }} />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-dark-200">Adjusted Blue (Dark)</p>
                      <p className="text-[10px] sm:text-xs text-dark-400 font-mono">#2968ed</p>
                    </div>
                    <button onClick={() => copyToClipboard('#2968ed', 'blue-dark')} className="ml-auto p-1 sm:p-1.5 rounded-lg hover:bg-white/10 flex-shrink-0">
                      {copied === 'blue-dark' ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dark-500" />}
                    </button>
                  </div>
                  <p className="text-[10px] sm:text-xs text-dark-400">Vibrant blue for dark backgrounds — better contrast</p>
                </div>
              </div>
              <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 rounded-xl bg-white border border-dark-200">
                  <p className="text-[10px] sm:text-xs text-dark-400 uppercase tracking-widest mb-2">Light Mode Preview</p>
                  <p className="text-base sm:text-lg font-bold" style={{ color: '#3498db' }}>عربي مع إنجليزي</p>
                  <div className="mt-2 flex gap-2">
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs text-white rounded-lg" style={{ background: '#3498db' }}>Button</span>
                    <span className="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs rounded-lg border" style={{ color: '#3498db', borderColor: '#3498db' }}>Outline</span>
                  </div>
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-dark-900 border border-dark-700">
                  <p className="text-[10px] sm:text-xs text-dark-500 uppercase tracking-widest mb-2">Dark Mode Preview</p>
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
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Typography</h2>

          <div className="space-y-4 sm:space-y-6">
            {content.fonts.map((font, i) => (
              <div key={i} className="sketch-card p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sketch-ink dark:text-white text-sm sm:text-base truncate">{font.name} — <span dir="rtl">{font.nameAr}</span></h3>
                    <p className="text-xs sm:text-sm text-dark-400 dark:text-dark-300 truncate">{font.usage} · <span dir="rtl">{font.usageAr}</span></p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(font.family, `font-${font.name}`)}
                    className="p-1.5 sm:p-2 rounded-lg border border-dark-200 dark:border-dark-600 hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors flex-shrink-0 ml-2"
                    title="Copy font family"
                  >
                    {copied === `font-${font.name}` ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dark-400 dark:text-dark-400" />}
                  </button>
                </div>
                <div className="p-3 sm:p-4 bg-sketch-paper dark:bg-dark-700 rounded-xl mb-3 sm:mb-4" dir="rtl">
                  <p style={{ fontFamily: font.family }} className="text-lg sm:text-2xl text-sketch-ink dark:text-white">{font.sampleAr}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                  {font.weights.map(w => (
                    <span key={w} className="px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs bg-dark-100 dark:bg-dark-700 text-dark-500 dark:text-dark-300 rounded-full">{w}</span>
                  ))}
                </div>
                <code className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-300 font-mono bg-dark-100 dark:bg-dark-700 px-2 sm:px-3 py-1 rounded-lg block overflow-x-auto">{font.family}</code>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section id="components" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Components & Spacing</h2>

          <div className="sketch-card p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Border Radius</h3>
            <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
              {Object.entries(content.borderRadii).map(([key, val]) => (
                <div key={key} className="text-center p-2 sm:p-4 bg-sketch-paper dark:bg-dark-700 rounded-xl">
                  <div
                    className="w-12 h-12 sm:w-20 sm:h-20 mx-auto bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-300 dark:border-primary-700 mb-2 sm:mb-3"
                    style={{ borderRadius: val.value }}
                  />
                  <p className="text-[10px] sm:text-sm font-medium text-sketch-ink dark:text-white">{val.label}</p>
                  <p className="text-[9px] sm:text-xs text-dark-400 dark:text-dark-300 hidden sm:block" dir="rtl">{val.labelAr}</p>
                  <code className="text-[8px] sm:text-[10px] text-dark-400 dark:text-dark-400 font-mono">{val.value}</code>
                </div>
              ))}
            </div>
          </div>

          <div className="sketch-card p-4 sm:p-6 mb-4 sm:mb-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Shadows</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {Object.entries(content.shadows).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `shadow-${key}`)}
                  className="p-4 sm:p-6 bg-white dark:bg-dark-800 rounded-xl border border-dark-100 dark:border-dark-600 text-left hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
                  style={{ boxShadow: val.value }}
                >
                  <div className="flex items-center justify-between mb-1 sm:mb-2">
                    <p className="text-xs sm:text-sm font-medium text-sketch-ink dark:text-white">{val.label}</p>
                    {copied === `shadow-${key}` ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-dark-400" />}
                  </div>
                  <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-300" dir="rtl">{val.labelAr}</p>
                  <code className="text-[8px] sm:text-[9px] text-dark-400 dark:text-dark-400 font-mono mt-1 sm:mt-2 block break-all">{val.value}</code>
                </button>
              ))}
            </div>
          </div>

          <div className="sketch-card p-4 sm:p-6">
            <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Breakpoints</h3>
            <div className="space-y-2 sm:space-y-3">
              {Object.entries(content.breakpoints).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2 sm:gap-4">
                  <span className="text-xs sm:text-sm font-mono text-primary-600 dark:text-primary-400 w-7 sm:w-8 flex-shrink-0">{key}</span>
                  <code className="text-xs sm:text-sm text-dark-500 dark:text-dark-300 font-mono w-14 sm:w-20 flex-shrink-0">{val.value}</code>
                  <span className="text-xs sm:text-sm text-dark-400 dark:text-dark-300 hidden sm:inline">{val.label}</span>
                  <div className="flex-1 min-w-0">
                    <div className="h-2 sm:h-3 bg-dark-100 dark:bg-dark-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full"
                        style={{ width: `${Math.min(100, (parseInt(val.value) / 1536) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section id="contrast-checker" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Contrast Checker</h2>

          {(() => {
            const hexToRgb = (hex: string) => {
              const h = hex.replace('#', '');
              return [parseInt(h.substring(0, 2), 16), parseInt(h.substring(2, 4), 16), parseInt(h.substring(4, 6), 16)];
            };
            const luminance = (hex: string) => {
              const [r, g, b] = hexToRgb(hex).map(c => {
                const s = c / 255;
                return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
              });
              return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            const l1 = luminance(contrastFg);
            const l2 = luminance(contrastBg);
            const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            const ratioStr = ratio.toFixed(2);
            const aaNormal = ratio >= 4.5;
            const aaLarge = ratio >= 3;
            const aaaNormal = ratio >= 7;
            const aaaLarge = ratio >= 4.5;

            const quickPicks = [
              { fg: '#ffffff', bg: '#3498db', label: 'White on Blue' },
              { fg: '#0f172a', bg: '#ffffff', label: 'Dark on White' },
              { fg: '#ffffff', bg: '#0f172a', label: 'White on Dark' },
              { fg: '#ffffff', bg: '#e74c3c', label: 'White on Red' },
              { fg: '#0f172a', bg: '#f39c12', label: 'Dark on Yellow' },
              { fg: '#2968ed', bg: '#ebf5fb', label: 'Blue on Light' },
            ];

            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="sketch-card p-4 sm:p-6">
                  <h3 className="font-semibold text-sketch-ink dark:text-white mb-4 text-sm sm:text-base">Color Inputs</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs sm:text-sm font-medium text-dark-500 dark:text-dark-200 mb-1.5 block">Text Color</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={contrastFg} onChange={e => setContrastFg(e.target.value)} className="w-10 h-10 rounded-lg border border-dark-200 dark:border-dark-600 cursor-pointer" />
                        <input type="text" value={contrastFg} onChange={e => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) setContrastFg(e.target.value); else if (e.target.value.length <= 7) setContrastFg(e.target.value); }} className="flex-1 px-3 py-2 text-sm font-mono border border-dark-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs sm:text-sm font-medium text-dark-500 dark:text-dark-200 mb-1.5 block">Background Color</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={contrastBg} onChange={e => setContrastBg(e.target.value)} className="w-10 h-10 rounded-lg border border-dark-200 dark:border-dark-600 cursor-pointer" />
                        <input type="text" value={contrastBg} onChange={e => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) setContrastBg(e.target.value); else if (e.target.value.length <= 7) setContrastBg(e.target.value); }} className="flex-1 px-3 py-2 text-sm font-mono border border-dark-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 p-4 bg-sketch-paper dark:bg-dark-700 rounded-xl">
                    <p className="text-xs text-dark-400 dark:text-dark-400 uppercase tracking-widest mb-2">Contrast Ratio</p>
                    <p className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white">{ratioStr}:1</p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className={`p-3 rounded-xl text-center ${aaNormal ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                      <p className={`text-xs font-bold ${aaNormal ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{aaNormal ? 'PASS' : 'FAIL'}</p>
                      <p className="text-[10px] sm:text-xs text-dark-500 dark:text-dark-300 mt-0.5">AA Normal Text</p>
                      <p className="text-[9px] text-dark-400">≥ 4.5:1</p>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${aaLarge ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                      <p className={`text-xs font-bold ${aaLarge ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{aaLarge ? 'PASS' : 'FAIL'}</p>
                      <p className="text-[10px] sm:text-xs text-dark-500 dark:text-dark-300 mt-0.5">AA Large Text</p>
                      <p className="text-[9px] text-dark-400">≥ 3:1</p>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${aaaNormal ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                      <p className={`text-xs font-bold ${aaaNormal ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{aaaNormal ? 'PASS' : 'FAIL'}</p>
                      <p className="text-[10px] sm:text-xs text-dark-500 dark:text-dark-300 mt-0.5">AAA Normal Text</p>
                      <p className="text-[9px] text-dark-400">≥ 7:1</p>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${aaaLarge ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'}`}>
                      <p className={`text-xs font-bold ${aaaLarge ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{aaaLarge ? 'PASS' : 'FAIL'}</p>
                      <p className="text-[10px] sm:text-xs text-dark-500 dark:text-dark-300 mt-0.5">AAA Large Text</p>
                      <p className="text-[9px] text-dark-400">≥ 4.5:1</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <div className="sketch-card p-4 sm:p-6">
                    <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 text-sm sm:text-base">Live Preview</h3>
                    <div className="rounded-xl p-6 sm:p-8" style={{ backgroundColor: contrastBg }}>
                      <p className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: contrastFg }}>Sample Heading</p>
                      <p className="text-sm sm:text-base mb-3" style={{ color: contrastFg }}>This is body text to demonstrate how your color combination looks in practice.</p>
                      <p className="text-xs sm:text-sm" style={{ color: contrastFg, fontFamily: "'Cairo', sans-serif" }} dir="rtl">هذا نص تجريبي لعرض مدى وضوح الألوان المختارة</p>
                    </div>
                  </div>

                  <div className="sketch-card p-4 sm:p-6">
                    <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 text-sm sm:text-base">Quick Pick</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {quickPicks.map((qp, i) => (
                        <button
                          key={i}
                          onClick={() => { setContrastFg(qp.fg); setContrastBg(qp.bg); }}
                          className="p-3 rounded-xl border border-dark-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 transition-all text-left"
                        >
                          <div className="w-full h-8 rounded-lg mb-2 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: qp.bg, color: qp.fg }}>Aa</div>
                          <p className="text-[10px] sm:text-xs text-dark-500 dark:text-dark-300 truncate">{qp.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </motion.section>

        <motion.section id="backgrounds" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Backgrounds</h2>

          {(() => {
            const backgrounds = [
              { name: 'Primary Gradient', nameAr: 'تدرج أساسي', css: 'linear-gradient(135deg, #3498db 0%, #2968ed 100%)', style: { background: 'linear-gradient(135deg, #3498db 0%, #2968ed 100%)' } },
              { name: 'Hero Gradient', nameAr: 'تدرج الهيرو', css: 'linear-gradient(135deg, #ebf5fb 0%, #d6eaf8 50%, #aed6f1 100%)', style: { background: 'linear-gradient(135deg, #ebf5fb 0%, #d6eaf8 50%, #aed6f1 100%)' } },
              { name: 'Dark Gradient', nameAr: 'تدرج داكن', css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', style: { background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' } },
              { name: 'Warm Accent', nameAr: 'تدرج دافئ', css: 'linear-gradient(135deg, #f39c12 0%, #e74c3c 100%)', style: { background: 'linear-gradient(135deg, #f39c12 0%, #e74c3c 100%)' } },
              { name: 'Subtle Light', nameAr: 'خلفية فاتحة', css: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)', style: { background: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)' } },
              { name: 'Dot Grid', nameAr: 'شبكة نقطية', css: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px); background-size: 20px 20px; background-color: #f8fafc', style: { backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px', backgroundColor: '#f8fafc' } },
              { name: 'Paper Texture', nameAr: 'ورق مسطر', css: 'repeating-linear-gradient(0deg, transparent, transparent 24px, #e2e8f0 24px, #e2e8f0 25px); background-color: #fefce8', style: { backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 24px, #e2e8f0 24px, #e2e8f0 25px)', backgroundColor: '#fefce8' } },
              { name: 'Brand Mesh', nameAr: 'شبكة ملونة', css: 'radial-gradient(at 20% 80%, #ebf5fb 0%, transparent 50%), radial-gradient(at 80% 20%, #d6eaf8 0%, transparent 50%), radial-gradient(at 50% 50%, #f4ecf7 0%, transparent 70%); background-color: #f8fafc', style: { backgroundImage: 'radial-gradient(at 20% 80%, #ebf5fb 0%, transparent 50%), radial-gradient(at 80% 20%, #d6eaf8 0%, transparent 50%), radial-gradient(at 50% 50%, #f4ecf7 0%, transparent 70%)', backgroundColor: '#f8fafc' } },
            ];

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {backgrounds.map((bg, i) => (
                  <div key={i} className="sketch-card overflow-hidden">
                    <div className="h-[140px] sm:h-[200px] w-full" style={bg.style} />
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-sketch-ink dark:text-white text-sm">{bg.name}</h3>
                          <p className="text-xs text-dark-400 dark:text-dark-300" dir="rtl">{bg.nameAr}</p>
                        </div>
                        <button
                          onClick={() => copyToClipboard(bg.css, `bg-${i}`)}
                          className="p-1.5 sm:p-2 rounded-lg border border-dark-200 dark:border-dark-600 hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors flex-shrink-0"
                          title="Copy CSS"
                        >
                          {copied === `bg-${i}` ? <Check className="w-3.5 h-3.5 text-green-500 dark:text-green-400" /> : <Copy className="w-3.5 h-3.5 text-dark-400" />}
                        </button>
                      </div>
                      <code className="text-[9px] sm:text-[10px] text-dark-400 dark:text-dark-400 font-mono bg-sketch-paper dark:bg-dark-700 px-2 py-1.5 rounded-lg block break-all leading-relaxed">{bg.css}</code>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </motion.section>

        <motion.section id="dos-donts" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Do's & Don'ts</h2>

          {(() => {
            const categories = [
              {
                title: 'Logo Usage',
                items: [
                  {
                    type: 'do' as const,
                    label: 'Logo with proper clear space',
                    render: (
                      <div className="bg-white dark:bg-dark-50 rounded-xl p-8 flex items-center justify-center h-24 sm:h-32">
                        <img src={content.logoLightUrl} alt="Logo" className="max-h-12" />
                      </div>
                    ),
                  },
                  {
                    type: 'dont' as const,
                    label: 'Logo stretched horizontally',
                    render: (
                      <div className="bg-white dark:bg-dark-50 rounded-xl p-8 flex items-center justify-center h-24 sm:h-32">
                        <img src={content.logoLightUrl} alt="Logo stretched" className="max-h-12" style={{ transform: 'scaleX(1.5)' }} />
                      </div>
                    ),
                  },
                  {
                    type: 'do' as const,
                    label: 'Blue logo on white background',
                    render: (
                      <div className="bg-white dark:bg-dark-50 rounded-xl p-8 flex items-center justify-center h-24 sm:h-32 border border-dark-100 dark:border-dark-200">
                        <img src={content.logoLightUrl} alt="Logo on white" className="max-h-12" />
                      </div>
                    ),
                  },
                  {
                    type: 'dont' as const,
                    label: 'Blue logo on dark background',
                    render: (
                      <div className="bg-dark-800 rounded-xl p-8 flex items-center justify-center h-24 sm:h-32">
                        <img src={content.logoLightUrl} alt="Logo on dark" className="max-h-12 opacity-30" />
                      </div>
                    ),
                  },
                ],
              },
              {
                title: 'Color Usage',
                items: [
                  {
                    type: 'do' as const,
                    label: 'Brand blue (#3498db) for primary actions',
                    render: (
                      <div className="bg-sketch-paper dark:bg-dark-700 rounded-xl p-6 flex items-center justify-center h-24 sm:h-32">
                        <button className="px-6 py-2.5 text-white rounded-xl font-medium text-sm" style={{ backgroundColor: '#3498db' }}>Primary Action</button>
                      </div>
                    ),
                  },
                  {
                    type: 'dont' as const,
                    label: 'Random blues for actions',
                    render: (
                      <div className="bg-sketch-paper dark:bg-dark-700 rounded-xl p-6 flex items-center justify-center h-24 sm:h-32">
                        <button className="px-6 py-2.5 text-white rounded-xl font-medium text-sm" style={{ backgroundColor: '#0000ff' }}>Primary Action</button>
                      </div>
                    ),
                  },
                  {
                    type: 'do' as const,
                    label: 'Sufficient contrast for text',
                    render: (
                      <div className="rounded-xl p-6 flex items-center justify-center h-24 sm:h-32" style={{ backgroundColor: '#3498db' }}>
                        <p className="text-white font-medium text-sm">White text on brand blue</p>
                      </div>
                    ),
                  },
                  {
                    type: 'dont' as const,
                    label: 'Low contrast text',
                    render: (
                      <div className="bg-white dark:bg-dark-50 rounded-xl p-6 flex items-center justify-center h-24 sm:h-32 border border-dark-100 dark:border-dark-200">
                        <p className="font-medium text-sm" style={{ color: '#d1d5db' }}>Light gray text on white</p>
                      </div>
                    ),
                  },
                ],
              },
              {
                title: 'Typography',
                items: [
                  {
                    type: 'do' as const,
                    label: 'Cairo/Tajawal for Arabic text',
                    render: (
                      <div className="bg-sketch-paper dark:bg-dark-700 rounded-xl p-6 flex items-center justify-center h-24 sm:h-32">
                        <p className="text-lg font-bold text-sketch-ink dark:text-white" style={{ fontFamily: "'Cairo', sans-serif" }} dir="rtl">عربي مع إنجليزي</p>
                      </div>
                    ),
                  },
                  {
                    type: 'dont' as const,
                    label: 'Generic sans-serif for Arabic',
                    render: (
                      <div className="bg-sketch-paper dark:bg-dark-700 rounded-xl p-6 flex items-center justify-center h-24 sm:h-32">
                        <p className="text-lg font-bold text-sketch-ink dark:text-white" style={{ fontFamily: 'Arial, sans-serif' }} dir="rtl">عربي مع إنجليزي</p>
                      </div>
                    ),
                  },
                ],
              },
            ];

            return (
              <div className="space-y-6 sm:space-y-8">
                {categories.map((cat, ci) => (
                  <div key={ci}>
                    <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">{cat.title}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                      {cat.items.map((item, ii) => (
                        <div key={ii} className={`rounded-2xl border overflow-hidden ${item.type === 'do' ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800'}`}>
                          <div className={`px-4 py-2 flex items-center gap-2 ${item.type === 'do' ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                            {item.type === 'do' ? <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" /> : <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />}
                            <span className={`text-xs sm:text-sm font-semibold ${item.type === 'do' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                              {item.type === 'do' ? '✓ DO' : '✗ DON\'T'}
                            </span>
                          </div>
                          <div className="p-3 sm:p-4 bg-white dark:bg-dark-800">
                            {item.render}
                            <p className="text-xs sm:text-sm text-dark-500 dark:text-dark-300 mt-3">{item.label}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </motion.section>

        <motion.section id="imagery" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 pb-3 border-b border-dark-200/50 dark:border-dark-700/50">Imagery Guidelines</h2>

          <div className="space-y-6 sm:space-y-8">
            <div>
              <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Photography Style</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                {[
                  { icon: '☀️', title: 'Warm & Natural Lighting', desc: 'Use natural light, avoid harsh shadows' },
                  { icon: '🌍', title: 'Authentic & Diverse', desc: 'Show real people from diverse backgrounds' },
                  { icon: '📚', title: 'Education Focus', desc: 'Include learning contexts, classrooms, books' },
                  { icon: '🔵', title: 'Blue Tint Overlay', desc: 'Apply brand blue (#3498db) at 10-15% opacity on hero images' },
                ].map((item, i) => (
                  <div key={i} className="sketch-card p-4 sm:p-5">
                    <span className="text-2xl sm:text-3xl mb-3 block">{item.icon}</span>
                    <h4 className="font-semibold text-sketch-ink dark:text-white text-sm mb-1">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-dark-400 dark:text-dark-300">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Color Filters</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { name: 'Brand Blue Overlay', color: 'rgba(52,152,219,0.15)', base: '#e2e8f0' },
                  { name: 'Warm Tint', color: 'rgba(243,156,18,0.1)', base: '#e2e8f0' },
                  { name: 'Cool Tone', color: 'rgba(41,104,237,0.1)', base: '#e2e8f0' },
                  { name: 'No Filter', color: 'transparent', base: '#e2e8f0' },
                ].map((filter, i) => (
                  <div key={i} className="sketch-card overflow-hidden">
                    <div className="h-20 sm:h-36 relative" style={{ backgroundColor: filter.base }}>
                      <div className="absolute inset-0" style={{ backgroundColor: filter.color }} />
                    </div>
                    <div className="p-3 sm:p-4">
                      <h4 className="font-medium text-sketch-ink dark:text-white text-xs sm:text-sm">{filter.name}</h4>
                      <code className="text-[9px] sm:text-[10px] text-dark-400 dark:text-dark-400 font-mono mt-1 block">{filter.color}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sketch-card p-4 sm:p-6">
              <h3 className="font-semibold text-sketch-ink dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Image Selection Rules</h3>
              <ul className="space-y-2">
                {[
                  { ok: true, text: 'High resolution (min 1200px width)' },
                  { ok: true, text: 'Consistent warm color temperature' },
                  { ok: true, text: 'People showing positive engagement' },
                  { ok: false, text: 'Stock photos with obvious posing' },
                  { ok: false, text: 'Low quality or pixelated images' },
                  { ok: false, text: 'Images with competing brand colors' },
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm">
                    <span className={`mt-0.5 flex-shrink-0 ${rule.ok ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                      {rule.ok ? '✓' : '✗'}
                    </span>
                    <span className="text-dark-500 dark:text-dark-300">{rule.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.section>
      </main>

      <footer className="bg-white/90 dark:bg-dark-900/90 backdrop-blur-xl border-t border-gray-200/50 dark:border-dark-700/50 py-4 sm:py-6 mt-8 sm:mt-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 text-center">
          <p className="text-xs sm:text-sm text-dark-400 dark:text-dark-300">{content.brandNameEn} Design System · v{content.version}</p>
          <p className="text-[10px] sm:text-xs text-dark-400 dark:text-dark-400 mt-1" dir="rtl">{content.taglineAr}</p>
        </div>
      </footer>
    </div>
  );
};

export default DesignSystemPage;
