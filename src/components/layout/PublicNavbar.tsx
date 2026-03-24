import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Users, Pencil, Home, Type, Plus, Minus, RotateCcw, Palette, Settings, BookOpen, Clock, ChevronDown, Globe, Menu, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import Logo from '../ui/Logo';

type PageContext = 'home' | 'guide' | 'article' | 'register' | 'about' | 'utility' | 'course' | 'discovery' | 'default';

interface PublicNavbarProps {
  showRegisterButton?: boolean;
  showAboutButton?: boolean;
  showHomeButton?: boolean;
  pageContext?: PageContext;
  readingTimeLeft?: number | null;
}

const PublicNavbar: React.FC<PublicNavbarProps> = ({ 
  showRegisterButton,
  showAboutButton,
  showHomeButton,
  pageContext,
  readingTimeLeft
}) => {
  const { theme, toggleTheme, fontSize, increaseFontSize, decreaseFontSize, setFontSize, designStyle, toggleDesignStyle } = useTheme();
  const { currency, setCurrency, rates } = useCurrency();
  const location = useLocation();
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [showMobileCurrencyMenu, setShowMobileCurrencyMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  
  const isHomePage = location.pathname === '/' || location.pathname === '/welcome';
  const isAboutPage = location.pathname === '/about';
  const isRegisterPage = location.pathname === '/register';

  const ctx = pageContext || (isHomePage ? 'home' : isRegisterPage ? 'register' : isAboutPage ? 'about' : 'default');

  const shouldShowRegister = showRegisterButton ?? (ctx !== 'register');
  const shouldShowAbout = showAboutButton ?? (ctx === 'home' || ctx === 'default');
  const shouldShowHome = showHomeButton ?? (ctx === 'utility' || ctx === 'register' || ctx === 'about' || ctx === 'discovery');
  const shouldShowGuideLink = ctx === 'article' || ctx === 'course';

  const fontSizeLabels: Record<string, string> = {
    small: 'صغير',
    normal: 'عادي',
    large: 'كبير',
    xlarge: 'كبير جداً'
  };

  const isSketch = designStyle === 'sketch';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!showMobileMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMobileMenu]);

  useEffect(() => {
    setShowMobileMenu(false);
  }, [location.pathname]);

  const navLinks = [
    shouldShowHome && !isHomePage && { to: '/', label: 'الرئيسية', icon: Home },
    shouldShowGuideLink && { to: '/guide', label: 'الدليل', icon: BookOpen },
    shouldShowAbout && !isAboutPage && { to: '/about', label: 'من نحن', icon: Users },
  ].filter(Boolean) as { to: string; label: string; icon: React.FC<any> }[];

  return (
    <header 
      role="banner" 
      style={{ top: 'var(--coupon-banner-h, 0px)' }} 
      className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? isSketch 
            ? 'bg-white dark:bg-dark-900 border-b-[2.5px] border-gray-300 dark:border-dark-600 shadow-[0_2px_8px_rgba(0,0,0,0.06)]' 
            : 'bg-white/90 dark:bg-dark-900/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-dark-700/50 shadow-sm'
          : isSketch
            ? 'bg-white dark:bg-dark-900 border-b-[2.5px] border-gray-300 dark:border-dark-600'
            : 'bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border-b border-gray-200/30 dark:border-dark-700/30'
      }`}
    >
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-4 focus:z-[100] focus:bg-primary-500 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-bold focus:shadow-lg">
        تخطي إلى المحتوى الرئيسي
      </a>

      <nav aria-label="القائمة الرئيسية" className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8" style={{ WebkitTextSizeAdjust: '100%' }}>
        <div className="flex items-center justify-between h-14 sm:h-16">

          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className={`relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0 transition-all duration-300 overflow-hidden ${
              isSketch 
                ? 'bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/30 dark:to-blue-900/20 rounded-lg border-[2px] border-primary-200 dark:border-primary-700 shadow-[2px_2px_0_rgba(52,152,219,0.12)] group-hover:shadow-[3px_3px_0_rgba(52,152,219,0.18)]' 
                : 'bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/40 dark:to-blue-900/20 rounded-xl border border-primary-100/80 dark:border-primary-800/40 shadow-[0_1px_3px_rgba(52,152,219,0.1)] group-hover:shadow-[0_2px_8px_rgba(52,152,219,0.15)]'
            }`}>
              <Logo size="md" className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[15px] sm:text-lg text-sketch-ink dark:text-white font-cairo leading-tight tracking-tight">
                عربي مع إنجليزي
              </span>
              <span className="hidden sm:block text-[9px] font-medium text-primary-500/70 dark:text-primary-400/60 leading-none mt-0.5 tracking-wide">
                ARABIC WITH ENGLISH
              </span>
            </div>
          </Link>

          {readingTimeLeft != null && readingTimeLeft > 0 && (
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium mr-auto ml-3 sm:ml-5">
              <Clock className="w-3 h-3 text-primary-400/60" />
              <span className="hidden sm:inline">باقي {readingTimeLeft} دقيقة</span>
              <span className="sm:hidden">{readingTimeLeft} د</span>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                  isSketch
                    ? 'rounded-md text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400'
                    : 'rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 hover:text-primary-600 dark:hover:text-primary-400'
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden md:flex items-center gap-1 border-l border-gray-200/60 dark:border-dark-600 pl-2 ml-1">
              <button
                onClick={toggleDesignStyle}
                className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                  isSketch
                    ? 'rounded-md hover:bg-amber-50 dark:hover:bg-amber-900/20'
                    : 'rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700'
                }`}
                title={isSketch ? 'تبديل للتصميم العصري' : 'تبديل لتصميم سكتش'}
                aria-label={isSketch ? 'تبديل إلى التصميم العصري' : 'تبديل إلى تصميم سكتش'}
              >
                <Palette className={`w-4 h-4 ${isSketch ? 'text-amber-600 dark:text-amber-400' : 'text-gray-500 dark:text-gray-400'}`} />
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowFontMenu(!showFontMenu)}
                  className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                    isSketch ? 'rounded-md hover:bg-gray-100 dark:hover:bg-dark-700' : 'rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700'
                  }`}
                  title="حجم الخط"
                  aria-label="إعدادات حجم الخط"
                  aria-expanded={showFontMenu}
                  aria-haspopup="true"
                >
                  <Type className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
                {showFontMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowFontMenu(false)} aria-hidden="true" />
                    <div role="dialog" aria-label="إعدادات حجم الخط" className={`absolute left-0 sm:right-0 sm:left-auto top-10 bg-white dark:bg-dark-800 border p-3 min-w-[170px] z-50 transition-all duration-300 ${
                      isSketch
                        ? 'rounded-lg border-[2px] border-gray-300 dark:border-dark-600 shadow-[3px_3px_0_rgba(44,62,80,0.1)]'
                        : 'rounded-xl border-gray-200/60 dark:border-dark-600 shadow-lg'
                    }`}>
                      <div className="text-[11px] text-sketch-pencil dark:text-gray-400 mb-2 text-center font-medium">حجم الخط</div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <button
                          onClick={decreaseFontSize}
                          disabled={fontSize === 'small'}
                          aria-label="تصغير الخط"
                          className={`w-7 h-7 bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}
                        >
                          <Minus className="w-3.5 h-3.5 text-sketch-ink dark:text-white" />
                        </button>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white flex-1 text-center">
                          {fontSizeLabels[fontSize]}
                        </span>
                        <button
                          onClick={increaseFontSize}
                          disabled={fontSize === 'xlarge'}
                          aria-label="تكبير الخط"
                          className={`w-7 h-7 bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 text-sketch-ink dark:text-white" />
                        </button>
                      </div>
                      <button
                        onClick={() => setFontSize('normal')}
                        aria-label="إعادة تعيين حجم الخط"
                        className={`w-full py-1.5 text-[11px] bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 flex items-center justify-center gap-1 transition-all ${
                          isSketch ? 'rounded-md' : 'rounded-lg'
                        }`}
                      >
                        <RotateCcw className="w-3 h-3" />
                        إعادة تعيين
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'تبديل إلى الوضع الفاتح' : 'تبديل إلى الوضع الداكن'}
                className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                  isSketch ? 'rounded-md hover:bg-gray-100 dark:hover:bg-dark-700' : 'rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700'
                }`}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-500" />}
              </button>

              {rates.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
                    className={`h-8 px-2 flex items-center gap-1 transition-all duration-200 ${
                      isSketch ? 'rounded-md hover:bg-gray-100 dark:hover:bg-dark-700' : 'rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700'
                    }`}
                    title="العملة"
                    aria-label="تغيير العملة"
                    aria-expanded={showCurrencyMenu}
                  >
                    <span className="text-sm">{rates.find(r => r.currencyCode === currency)?.flag || '💲'}</span>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{currency}</span>
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  </button>
                  {showCurrencyMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowCurrencyMenu(false)} />
                      <div className={`absolute left-0 sm:right-0 sm:left-auto top-10 bg-white dark:bg-dark-800 border min-w-[200px] max-h-[300px] overflow-y-auto z-50 ${
                        isSketch
                          ? 'rounded-lg border-[2px] border-gray-300 dark:border-dark-600 shadow-[3px_3px_0_rgba(44,62,80,0.1)]'
                          : 'rounded-xl border-gray-200/60 dark:border-dark-600 shadow-lg'
                      }`}>
                        {rates.map(rate => (
                          <button
                            key={rate.currencyCode}
                            onClick={() => { setCurrency(rate.currencyCode); setShowCurrencyMenu(false); }}
                            className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-right hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors ${
                              currency === rate.currencyCode
                                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                                : 'text-sketch-ink dark:text-gray-300'
                            }`}
                          >
                            <span className="text-base">{rate.flag}</span>
                            <span className="flex-1">{rate.currencyNameAr}</span>
                            <span className="text-xs text-sketch-pencil dark:text-gray-400">{rate.symbol}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {shouldShowRegister && !isRegisterPage && (
              <Link 
                to="/register" 
                className={`hidden md:flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white transition-all duration-300 ${
                  isSketch
                    ? 'bg-gradient-to-br from-primary-500 to-primary-600 rounded-md border-[2px] border-primary-700 shadow-[2px_2px_0_rgba(44,62,80,0.2)] hover:shadow-[3px_3px_0_rgba(44,62,80,0.25)] active:shadow-[1px_1px_0_rgba(44,62,80,0.2)] active:translate-x-[1px] active:translate-y-[1px]'
                    : 'bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow-md shadow-primary-500/20 hover:shadow-lg hover:shadow-primary-500/30 hover:from-primary-600 hover:to-primary-700 active:scale-[0.98]'
                }`}
              >
                <Pencil className="w-4 h-4" />
                سجل الآن
              </Link>
            )}

            <div className="md:hidden flex items-center gap-1.5" ref={mobileMenuRef}>
              {shouldShowRegister && !isRegisterPage && (
                <Link 
                  to="/register" 
                  style={{ height: 34, lineHeight: 1, padding: '0 10px' }}
                  className={`flex items-center justify-center gap-1.5 shrink-0 text-[12px] font-semibold text-white whitespace-nowrap transition-all duration-300 ${
                    isSketch
                      ? 'bg-gradient-to-br from-primary-500 to-primary-600 rounded border-[2px] border-primary-700 shadow-[2px_2px_0_rgba(44,62,80,0.2)]'
                      : 'bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg shadow-sm shadow-primary-500/20'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  سجل
                </Link>
              )}

              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className={`w-9 h-9 flex items-center justify-center transition-all duration-200 ${
                  isSketch
                    ? 'rounded-md border-[2px] border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700'
                    : 'rounded-lg border border-gray-200/60 dark:border-dark-600 bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700'
                }`}
                aria-label={showMobileMenu ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={showMobileMenu}
              >
                {showMobileMenu 
                  ? <X className="w-4.5 h-4.5 text-sketch-ink dark:text-white" />
                  : <Menu className="w-4.5 h-4.5 text-sketch-ink dark:text-white" />
                }
              </button>

              {showMobileMenu && (
                <>
                  <div className="fixed inset-0 z-40 bg-black/10 dark:bg-black/30" onClick={() => setShowMobileMenu(false)} aria-hidden="true" />
                  <div 
                    role="dialog" 
                    aria-label="القائمة" 
                    className={`fixed left-3 right-3 z-50 bg-white dark:bg-dark-800 border overflow-hidden transition-all duration-300 ${
                      isSketch
                        ? 'rounded-lg border-[2.5px] border-gray-300 dark:border-dark-600 shadow-[4px_4px_0_rgba(44,62,80,0.12)] top-[calc(var(--coupon-banner-h,0px)+60px)]'
                        : 'rounded-2xl border-gray-200/60 dark:border-dark-600 shadow-xl top-[calc(var(--coupon-banner-h,0px)+60px)]'
                    }`}
                  >
                    {navLinks.length > 0 && (
                      <div className="p-2 border-b border-gray-100 dark:border-dark-700">
                        {navLinks.map(link => (
                          <Link
                            key={link.to}
                            to={link.to}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sketch-ink dark:text-gray-200 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          >
                            <link.icon className="w-4.5 h-4.5 text-primary-500/70" />
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )}

                    <div className="p-2 space-y-0.5">
                      <button
                        onClick={toggleDesignStyle}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        <Palette className={`w-4.5 h-4.5 shrink-0 ${isSketch ? 'text-amber-600 dark:text-amber-400' : 'text-primary-500 dark:text-primary-400'}`} />
                        <span className="text-sm text-sketch-ink dark:text-white">
                          {isSketch ? 'تبديل للتصميم العصري' : 'تبديل لتصميم سكتش'}
                        </span>
                      </button>

                      <button
                        onClick={toggleTheme}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        {theme === 'dark' 
                          ? <Sun className="w-4.5 h-4.5 text-amber-400 shrink-0" /> 
                          : <Moon className="w-4.5 h-4.5 text-gray-500 shrink-0" />
                        }
                        <span className="text-sm text-sketch-ink dark:text-white">
                          {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
                        </span>
                      </button>
                    </div>

                    <div className="border-t border-gray-100 dark:border-dark-700 p-3">
                      <div className="text-[11px] text-sketch-pencil dark:text-gray-400 mb-2 font-medium">حجم الخط</div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={decreaseFontSize}
                          disabled={fontSize === 'small'}
                          aria-label="تصغير الخط"
                          className={`w-8 h-8 bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}
                        >
                          <Minus className="w-4 h-4 text-sketch-ink dark:text-white" />
                        </button>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white flex-1 text-center">
                          {fontSizeLabels[fontSize]}
                        </span>
                        <button
                          onClick={increaseFontSize}
                          disabled={fontSize === 'xlarge'}
                          aria-label="تكبير الخط"
                          className={`w-8 h-8 bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}
                        >
                          <Plus className="w-4 h-4 text-sketch-ink dark:text-white" />
                        </button>
                      </div>
                    </div>

                    {rates.length > 0 && (
                      <div className="border-t border-gray-100 dark:border-dark-700 p-3">
                        <div className="text-[11px] text-sketch-pencil dark:text-gray-400 mb-2 font-medium">العملة</div>
                        <button
                          onClick={() => setShowMobileCurrencyMenu(!showMobileCurrencyMenu)}
                          aria-expanded={showMobileCurrencyMenu}
                          aria-haspopup="listbox"
                          aria-label="تغيير العملة"
                          className={`w-full flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600 transition-colors ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}
                        >
                          <span className="text-base">{rates.find(r => r.currencyCode === currency)?.flag}</span>
                          <span className="text-sm text-sketch-ink dark:text-white flex-1 text-right">{rates.find(r => r.currencyCode === currency)?.currencyNameAr}</span>
                          <span className="text-xs text-sketch-pencil dark:text-gray-400">{currency}</span>
                          <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${showMobileCurrencyMenu ? 'rotate-180' : ''}`} />
                        </button>
                        {showMobileCurrencyMenu && (
                          <div className={`mt-1.5 max-h-[200px] overflow-y-auto border border-gray-200/60 dark:border-dark-600 bg-white dark:bg-dark-800 ${
                            isSketch ? 'rounded-md' : 'rounded-lg'
                          }`}>
                            {rates.map(rate => (
                              <button
                                key={rate.currencyCode}
                                onClick={() => { setCurrency(rate.currencyCode); setShowMobileCurrencyMenu(false); }}
                                className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-right hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors ${
                                  currency === rate.currencyCode ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-medium' : 'text-sketch-ink dark:text-gray-300'
                                }`}
                              >
                                <span>{rate.flag}</span>
                                <span className="flex-1">{rate.currencyNameAr}</span>
                                <span className="text-xs text-sketch-pencil dark:text-gray-400">{rate.symbol}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default PublicNavbar;
