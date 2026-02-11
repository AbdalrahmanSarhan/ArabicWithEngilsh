import React, { useState, useEffect } from 'react';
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

  useEffect(() => {
    fetch('/api/design-system')
      .then(res => res.json())
      .then(data => { setContent(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const downloadFile = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadSvgAsPng = (svgUrl: string, filename: string, size: number, bgColor?: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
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
      const scale = Math.min(size / img.width, size / img.height) * 0.7;
      const x = (size - img.width * scale) / 2;
      const y = (size - img.height * scale) / 2;
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      const pngUrl = canvas.toDataURL('image/png');
      downloadFile(pngUrl, filename);
    };
    img.src = svgUrl;
  };

  const downloadSvgAsWebp = (svgUrl: string, filename: string, size: number, bgColor?: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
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
      const scale = Math.min(size / img.width, size / img.height) * 0.7;
      const x = (size - img.width * scale) / 2;
      const y = (size - img.height * scale) / 2;
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
      const webpUrl = canvas.toDataURL('image/webp', 0.95);
      downloadFile(webpUrl, filename);
    };
    img.src = svgUrl;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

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

  return (
    <div className="min-h-screen bg-gray-50" dir="ltr">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={content.logoLightUrl} alt={content.brandNameEn} className="h-10" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">{content.brandNameEn} — Design System</h1>
              <p className="text-sm text-gray-500">v{content.version} · {content.tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
              <Sun className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-gray-500">/</span>
              <Moon className="w-4 h-4 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-100 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-6">
          {[
            { id: 'brand', label: 'Brand & Logo' },
            { id: 'colors', label: 'Light Mode Colors' },
            { id: 'dark-colors', label: 'Dark Mode Colors' },
            { id: 'typography', label: 'Typography' },
            { id: 'components', label: 'Components' },
          ].map(section => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="py-3 px-2 text-sm font-medium text-gray-600 hover:text-blue-600 border-b-2 border-transparent hover:border-blue-500 transition-colors whitespace-nowrap"
            >
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <motion.section id="brand" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Brand & Logo</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col items-center justify-center">
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-4">Light Background</p>
              <div className="bg-white p-8 rounded-xl border border-gray-100 w-full flex items-center justify-center">
                <img src={content.logoLightUrl} alt="Logo Light" className="max-h-24" />
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl border border-gray-700 p-8 flex flex-col items-center justify-center">
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-4">Dark Background</p>
              <div className="bg-gray-900 p-8 rounded-xl border border-gray-800 w-full flex items-center justify-center">
                <img src={content.logoDarkUrl} alt="Logo Dark" className="max-h-24" />
              </div>
            </div>
          </div>

          <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Download className="w-5 h-5 text-blue-500" />
              Download Logo Assets
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Blue Logo (Light Background)</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => downloadFile(content.logoLightUrl, 'arwithen-logo-blue.svg')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> SVG
                  </button>
                  <button
                    onClick={() => downloadSvgAsPng(content.logoLightUrl, 'arwithen-logo-blue-512.png', 512)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> PNG 512px
                  </button>
                  <button
                    onClick={() => downloadSvgAsPng(content.logoLightUrl, 'arwithen-logo-blue-1024.png', 1024)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> PNG 1024px
                  </button>
                  <button
                    onClick={() => downloadSvgAsWebp(content.logoLightUrl, 'arwithen-logo-blue-512.webp', 512)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> WebP
                  </button>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">White Logo (Dark Background)</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => downloadFile(content.logoDarkUrl, 'arwithen-logo-white.svg')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> SVG
                  </button>
                  <button
                    onClick={() => downloadSvgAsPng(content.logoDarkUrl, 'arwithen-logo-white-512.png', 512, '#0f172a')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> PNG 512px
                  </button>
                  <button
                    onClick={() => downloadSvgAsPng(content.logoDarkUrl, 'arwithen-logo-white-1024.png', 1024, '#0f172a')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> PNG 1024px
                  </button>
                  <button
                    onClick={() => downloadSvgAsWebp(content.logoDarkUrl, 'arwithen-logo-white-512.webp', 512, '#0f172a')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <Download className="w-4 h-4" /> WebP
                  </button>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4">SVG is recommended for web use. PNG files include padding for social media. WebP for optimized web images.</p>
          </div>

          <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Logo Usage Guidelines</h3>
            <ul className="space-y-2">
              {content.logoGuidelines.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  {g}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Brand Names</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Arabic</p>
                <p className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Cairo', sans-serif" }} dir="rtl">{content.brandNameAr}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">English</p>
                <p className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Inter', sans-serif" }}>{content.brandNameEn}</p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">
            <Sun className="w-6 h-6 text-yellow-500 inline-block mr-2 mb-1" />
            Light Mode Colors
          </h2>
          
          <div className="space-y-6">
            {content.colors.map((color, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg" style={{ background: color.shades['500'] || '#ccc' }} />
                  <div>
                    <h3 className="font-semibold text-gray-900">{color.name}</h3>
                    <p className="text-xs text-gray-500" dir="rtl">{color.nameAr}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(color.shades).map(([shade, hex]) => (
                    <button
                      key={shade}
                      onClick={() => copyToClipboard(hex, `${color.name}-${shade}`)}
                      className="group relative text-center"
                      title={`Click to copy ${hex}`}
                    >
                      <div
                        className="w-16 h-16 rounded-xl border border-gray-200 transition-transform group-hover:scale-110"
                        style={{ background: hex }}
                      >
                        {copied === `${color.name}-${shade}` && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1">{shade}</p>
                      <p className="text-[9px] text-gray-400 font-mono">{hex}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </motion.section>

        <motion.section id="dark-colors" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">
            <Moon className="w-6 h-6 text-indigo-500 inline-block mr-2 mb-1" />
            Dark Mode Colors
          </h2>

          <div className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-950 rounded-2xl border border-gray-700 p-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {Object.entries(content.darkModeColors).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `dark-${key}`)}
                  className="group p-4 rounded-xl border border-gray-700 text-center hover:border-gray-500 transition-all hover:bg-white/5"
                >
                  <div className="w-full h-14 rounded-lg mb-3 transition-transform group-hover:scale-105" style={{ background: val.value }} />
                  <p className="text-sm font-medium text-gray-200">{val.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5" dir="rtl">{val.labelAr}</p>
                  <p className="text-[10px] text-gray-500 font-mono mt-1">{val.value}</p>
                  {copied === `dark-${key}` && (
                    <p className="text-[10px] text-green-400 mt-1 flex items-center justify-center gap-1">
                      <Check className="w-3 h-3" /> Copied!
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
                Brand Blue in Dark Mode
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl border border-gray-700 bg-white/5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl" style={{ background: '#3498db' }} />
                    <div>
                      <p className="text-sm font-medium text-gray-200">Primary Blue (Light)</p>
                      <p className="text-xs text-gray-400 font-mono">#3498db</p>
                    </div>
                    <button onClick={() => copyToClipboard('#3498db', 'blue-light')} className="ml-auto p-1.5 rounded-lg hover:bg-white/10">
                      {copied === 'blue-light' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-500" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">Used on light backgrounds for brand elements, links, and buttons</p>
                </div>
                <div className="p-5 rounded-xl border border-blue-500/30 bg-blue-500/10">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl" style={{ background: '#2968ed' }} />
                    <div>
                      <p className="text-sm font-medium text-gray-200">Adjusted Blue (Dark)</p>
                      <p className="text-xs text-gray-400 font-mono">#2968ed</p>
                    </div>
                    <button onClick={() => copyToClipboard('#2968ed', 'blue-dark')} className="ml-auto p-1.5 rounded-lg hover:bg-white/10">
                      {copied === 'blue-dark' ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-500" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">Vibrant blue for dark backgrounds — better contrast and readability</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-gray-200">
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Light Mode Preview</p>
                  <p className="text-lg font-bold" style={{ color: '#3498db' }}>عربي مع إنجليزي</p>
                  <div className="mt-2 flex gap-2">
                    <span className="px-3 py-1 text-xs text-white rounded-lg" style={{ background: '#3498db' }}>Button</span>
                    <span className="px-3 py-1 text-xs rounded-lg border" style={{ color: '#3498db', borderColor: '#3498db' }}>Outline</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-gray-900 border border-gray-700">
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Dark Mode Preview</p>
                  <p className="text-lg font-bold" style={{ color: '#2968ed' }}>عربي مع إنجليزي</p>
                  <div className="mt-2 flex gap-2">
                    <span className="px-3 py-1 text-xs text-white rounded-lg" style={{ background: '#2968ed' }}>Button</span>
                    <span className="px-3 py-1 text-xs rounded-lg border" style={{ color: '#2968ed', borderColor: '#2968ed' }}>Outline</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section id="typography" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Typography</h2>
          
          <div className="space-y-6">
            {content.fonts.map((font, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{font.name} — <span dir="rtl">{font.nameAr}</span></h3>
                    <p className="text-sm text-gray-500">{font.usage} · <span dir="rtl">{font.usageAr}</span></p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(font.family, `font-${font.name}`)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                    title="Copy font family"
                  >
                    {copied === `font-${font.name}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </button>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl mb-4" dir="rtl">
                  <p style={{ fontFamily: font.family }} className="text-2xl text-gray-900">{font.sampleAr}</p>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {font.weights.map(w => (
                    <span key={w} className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">{w}</span>
                  ))}
                </div>
                <code className="text-xs text-gray-500 font-mono bg-gray-100 px-3 py-1 rounded-lg">{font.family}</code>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section id="components" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Components & Spacing</h2>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Border Radius</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(content.borderRadii).map(([key, val]) => (
                <div key={key} className="text-center p-4 bg-gray-50 rounded-xl">
                  <div
                    className="w-20 h-20 mx-auto bg-blue-100 border-2 border-blue-300 mb-3"
                    style={{ borderRadius: val.value }}
                  />
                  <p className="text-sm font-medium text-gray-900">{val.label}</p>
                  <p className="text-xs text-gray-500" dir="rtl">{val.labelAr}</p>
                  <code className="text-[10px] text-gray-400 font-mono">{val.value}</code>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Shadows</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(content.shadows).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => copyToClipboard(val.value, `shadow-${key}`)}
                  className="p-6 bg-white rounded-xl border border-gray-100 text-left hover:border-blue-200 transition-colors"
                  style={{ boxShadow: val.value }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-900">{val.label}</p>
                    {copied === `shadow-${key}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </div>
                  <p className="text-xs text-gray-500" dir="rtl">{val.labelAr}</p>
                  <code className="text-[9px] text-gray-400 font-mono mt-2 block break-all">{val.value}</code>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Breakpoints</h3>
            <div className="space-y-3">
              {Object.entries(content.breakpoints).map(([key, val]) => (
                <div key={key} className="flex items-center gap-4">
                  <span className="text-sm font-mono text-blue-600 w-8">{key}</span>
                  <code className="text-sm text-gray-600 font-mono w-20">{val.value}</code>
                  <span className="text-sm text-gray-500">{val.label}</span>
                  <div className="flex-1">
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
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

      <footer className="bg-white border-t border-gray-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-gray-500">{content.brandNameEn} Design System · v{content.version}</p>
          <p className="text-xs text-gray-400 mt-1" dir="rtl">{content.taglineAr}</p>
        </div>
      </footer>
    </div>
  );
};

export default DesignSystemPage;
