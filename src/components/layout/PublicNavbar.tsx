import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Users, Pencil, Home, Type, Plus, Minus, RotateCcw, Palette, Settings, BookOpen, Clock, Plane, LayoutDashboard, Building2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useStudentAuth } from '../../context/StudentAuthContext';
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
  const { isAuthenticated: isStudent } = useStudentAuth();
  const location = useLocation();
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [showMobileCurrencyMenu, setShowMobileCurrencyMenu] = useState(false);
  const mobileSettingsRef = useRef<HTMLDivElement>(null);
  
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
    if (!showMobileSettings) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileSettingsRef.current && !mobileSettingsRef.current.contains(e.target as Node)) {
        setShowMobileSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMobileSettings]);

  const btnBase = `bg-gray-50 dark:bg-dark-800 border flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-all duration-300 box-border`;
  const btnBorder = isSketch
    ? 'rounded border-[2px] border-gray-300 dark:border-dark-600 shadow-[2px_2px_0_rgba(44,62,80,0.08)]'
    : 'rounded-xl border-gray-200/60 dark:border-dark-600';

  return (
    <header role="banner" style={{ top: 'var(--coupon-banner-h, 0px)' }} className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
      isSketch 
        ? 'bg-white dark:bg-dark-900 border-b-[2.5px] border-gray-300 dark:border-dark-600' 
        : 'bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-dark-700/50'
    }`}>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-4 focus:z-[100] focus:bg-primary-500 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-bold focus:shadow-lg">
        تخطي إلى المحتوى الرئيسي
      </a>
      <nav aria-label="القائمة الرئيسية" className="max-w-7xl mx-auto px-[8px] sm:px-4 py-[8px] sm:py-2.5 flex items-center justify-between" style={{ WebkitTextSizeAdjust: '100%' }}>
        <Link to="/" className="flex items-center gap-[8px] sm:gap-3 shrink-0">
          <div style={{ width: 32, height: 32, maxHeight: 32, overflow: 'hidden' }} className={`sm:!w-10 sm:!h-10 sm:!max-h-10 bg-white dark:bg-dark-800 flex items-center justify-center shadow-sm border p-[4px] sm:p-1.5 box-border shrink-0 transition-all duration-300 ${
            isSketch 
              ? 'rounded border-gray-300 dark:border-dark-600 border-[2px]' 
              : 'rounded-xl border-gray-100 dark:border-dark-600'
          }`}>
            <Logo size="md" className="w-full h-full" />
          </div>
          <span className="font-bold text-lg sm:text-xl text-sketch-ink dark:text-white font-cairo hidden sm:inline">عربي مع إنجليزي</span>
        </Link>

        {readingTimeLeft != null && readingTimeLeft > 0 && (
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium mr-auto ml-2 sm:ml-4">
            <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-primary-400/70" />
            <span className="hidden sm:inline">باقي {readingTimeLeft} د</span>
            <span className="sm:hidden">{readingTimeLeft} د</span>
          </div>
        )}

        <div style={{ height: 32, maxHeight: 32, WebkitTextSizeAdjust: '100%' }} className="flex items-stretch gap-[3px] sm:gap-2 sm:!h-10 sm:!max-h-10 flex-nowrap min-w-0">
          {/* Desktop utility buttons - hidden on mobile */}
          <button
            onClick={toggleDesignStyle}
            className={`hidden sm:flex w-10 h-10 ${btnBase} relative group ${btnBorder}`}
            title={isSketch ? 'التصميم الحالي: سكتش — اضغط للتبديل' : 'التصميم الحالي: عصري — اضغط للتبديل'}
            aria-label={isSketch ? 'تبديل إلى التصميم العصري' : 'تبديل إلى تصميم سكتش'}
          >
            <Palette className={`w-[18px] h-[18px] transition-all duration-300 ${
              isSketch ? 'text-amber-600 dark:text-amber-400' : 'text-primary-500 dark:text-primary-400'
            }`} />
            <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 text-[7px] font-bold flex items-center justify-center transition-all duration-300 ${
              isSketch 
                ? 'bg-amber-500 text-white rounded' 
                : 'bg-primary-500 text-white rounded-full'
            }`}>
              {isSketch ? 'S' : 'P'}
            </span>
          </button>

          <div className="hidden sm:block relative">
            <button
              onClick={() => setShowFontMenu(!showFontMenu)}
              className={`w-10 h-10 ${btnBase} ${btnBorder}`}
              title="حجم الخط"
              aria-label="إعدادات حجم الخط"
              aria-expanded={showFontMenu}
              aria-haspopup="true"
            >
              <Type className="w-[18px] h-[18px] text-sketch-ink dark:text-white" />
            </button>
            {showFontMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowFontMenu(false)} aria-hidden="true" />
                <div role="dialog" aria-label="إعدادات حجم الخط" className={`absolute left-0 sm:right-0 sm:left-auto top-12 bg-white dark:bg-dark-800 border p-3.5 min-w-[180px] z-50 transition-all duration-300 ${
                  isSketch
                    ? 'rounded border-[2.5px] border-gray-300 dark:border-dark-600 shadow-[4px_4px_0_rgba(44,62,80,0.12)]'
                    : 'rounded-2xl border-gray-200/60 dark:border-dark-600 shadow-lg'
                }`}>
                  <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-2 text-center">حجم الخط</div>
                  <div className="flex items-center justify-between gap-2 mb-3">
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
                  <button
                    onClick={() => setFontSize('normal')}
                    aria-label="إعادة تعيين حجم الخط"
                    className={`w-full py-1.5 text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 flex items-center justify-center gap-1 transition-all ${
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
            className={`hidden sm:flex w-10 h-10 ${btnBase} ${btnBorder}`}
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px] text-gold-500" /> : <Moon className="w-[18px] h-[18px] text-sketch-ink" />}
          </button>

          {rates.length > 0 && (
            <div className="hidden sm:block relative">
              <button
                onClick={() => setShowCurrencyMenu(!showCurrencyMenu)}
                className={`h-10 px-2.5 ${btnBase} ${btnBorder} gap-1`}
                title="العملة"
                aria-label="تغيير العملة"
                aria-expanded={showCurrencyMenu}
              >
                <span className="text-sm">{rates.find(r => r.currencyCode === currency)?.flag || '💲'}</span>
                <span className="text-xs font-medium text-sketch-ink dark:text-white">{currency}</span>
              </button>
              {showCurrencyMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowCurrencyMenu(false)} />
                  <div className={`absolute left-0 sm:right-0 sm:left-auto top-12 bg-white dark:bg-dark-800 border min-w-[200px] max-h-[300px] overflow-y-auto z-50 ${
                    isSketch
                      ? 'rounded border-[2.5px] border-gray-300 dark:border-dark-600 shadow-[4px_4px_0_rgba(44,62,80,0.12)]'
                      : 'rounded-2xl border-gray-200/60 dark:border-dark-600 shadow-lg'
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

          {/* Mobile settings button - visible only on mobile */}
          <div className="sm:hidden flex items-stretch" ref={mobileSettingsRef}>
            <button
              onClick={() => setShowMobileSettings(!showMobileSettings)}
              className={`shrink-0 overflow-hidden ${btnBase} ${btnBorder}`}
              style={{ width: 32, height: 32, minWidth: 32, maxWidth: 32, minHeight: 32, maxHeight: 32, fontSize: 0, lineHeight: 1, WebkitTextSizeAdjust: '100%' }}
              aria-label="الإعدادات"
              aria-expanded={showMobileSettings}
              aria-haspopup="true"
            >
              <Settings style={{ width: 14, height: 14 }} className="text-sketch-ink dark:text-white" />
            </button>
            {showMobileSettings && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMobileSettings(false)} aria-hidden="true" />
                <div role="dialog" aria-label="إعدادات العرض" className={`fixed left-3 right-3 sm:absolute sm:left-0 sm:right-auto top-12 sm:top-11 bg-white dark:bg-dark-800 border p-3 sm:min-w-[200px] z-50 transition-all duration-300 ${
                  isSketch
                    ? 'rounded border-[2.5px] border-gray-300 dark:border-dark-600 shadow-[4px_4px_0_rgba(44,62,80,0.12)]'
                    : 'rounded-2xl border-gray-200/60 dark:border-dark-600 shadow-lg'
                }`}>
                  <button
                    onClick={toggleDesignStyle}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                  >
                    <Palette className={`w-4.5 h-4.5 shrink-0 ${isSketch ? 'text-amber-600 dark:text-amber-400' : 'text-primary-500 dark:text-primary-400'}`} />
                    <span className="text-sm text-sketch-ink dark:text-white">
                      {isSketch ? 'تبديل للتصميم العصري' : 'تبديل لتصميم سكتش'}
                    </span>
                  </button>

                  <div className="h-px bg-gray-200 dark:bg-dark-600 my-1.5" />

                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                  >
                    {theme === 'dark' 
                      ? <Sun className="w-4.5 h-4.5 text-gold-500 shrink-0" /> 
                      : <Moon className="w-4.5 h-4.5 text-sketch-ink shrink-0" />
                    }
                    <span className="text-sm text-sketch-ink dark:text-white">
                      {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
                    </span>
                  </button>

                  <div className="h-px bg-gray-200 dark:bg-dark-600 my-1.5" />

                  {rates.length > 0 && (
                    <>
                      <div className="h-px bg-gray-200 dark:bg-dark-600 my-1.5" />
                      <div className="px-3 py-2">
                        <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-2">العملة</div>
                        <div className="relative">
                          <button
                            onClick={() => setShowMobileCurrencyMenu(!showMobileCurrencyMenu)}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-dark-700 border border-gray-200/60 dark:border-dark-600"
                          >
                            <span className="text-base">{rates.find(r => r.currencyCode === currency)?.flag}</span>
                            <span className="text-sm text-sketch-ink dark:text-white flex-1 text-right">{rates.find(r => r.currencyCode === currency)?.currencyNameAr}</span>
                            <span className="text-xs text-sketch-pencil dark:text-gray-400">{currency}</span>
                          </button>
                          {showMobileCurrencyMenu && (
                            <div className="mt-1 max-h-[200px] overflow-y-auto rounded-lg border border-gray-200/60 dark:border-dark-600 bg-white dark:bg-dark-800">
                              {rates.map(rate => (
                                <button
                                  key={rate.currencyCode}
                                  onClick={() => { setCurrency(rate.currencyCode); setShowMobileCurrencyMenu(false); }}
                                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-right hover:bg-primary-50 dark:hover:bg-primary-900/20 ${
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
                      </div>
                    </>
                  )}

                  <div className="h-px bg-gray-200 dark:bg-dark-600 my-1.5" />

                  <div className="px-3 py-2">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-2">حجم الخط</div>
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
                </div>
              </>
            )}
          </div>
          
          {shouldShowHome && !isHomePage && (
            <Link 
              to="/" 
              aria-label="الصفحة الرئيسية"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} text-sketch-ink dark:text-white hover:border-primary-300 hover:text-primary-500 font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder}`}
            >
              <Home style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">الرئيسية</span>
            </Link>
          )}

          {shouldShowGuideLink && (
            <Link 
              to="/guide" 
              aria-label="الدليل الشامل"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} text-sketch-ink dark:text-white hover:border-primary-300 hover:text-primary-500 font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder}`}
            >
              <BookOpen style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">الدليل</span>
            </Link>
          )}
          
          {(ctx === 'home' || ctx === 'default') && (
            <Link 
              to="/centers" 
              aria-label="المراكز التعليمية"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} text-sketch-ink dark:text-white hover:border-primary-300 hover:text-primary-500 font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder}`}
            >
              <Building2 style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">المراكز</span>
            </Link>
          )}

          {(ctx === 'home' || ctx === 'default') && (
            <Link 
              to="/adventure" 
              aria-label="مغامرة 72 ساعة في لندن"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`hidden sm:flex sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} text-primary-600 dark:text-primary-400 hover:border-primary-300 font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder}`}
            >
              <Plane style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">مغامرة لندن</span>
            </Link>
          )}

          {location.pathname !== '/dashboard' && location.pathname !== '/login' && (
            <Link
              to={isStudent ? '/dashboard' : '/login'}
              aria-label="لوحتي التعليمية"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder} ${isStudent ? 'text-emerald-600 dark:text-emerald-400 hover:border-emerald-300' : 'text-sketch-ink dark:text-white hover:border-primary-300 hover:text-primary-500'}`}
              data-testid="link-student-dashboard"
            >
              <LayoutDashboard style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">لوحتي</span>
            </Link>
          )}

          {shouldShowAbout && !isAboutPage && (
            <Link 
              to="/about" 
              aria-label="من نحن"
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`sm:!px-4 sm:!max-h-10 shrink-0 overflow-hidden ${btnBase} text-sketch-ink dark:text-white hover:border-primary-300 hover:text-primary-500 font-medium gap-[2px] sm:gap-1.5 text-[11px] sm:text-sm ${btnBorder}`}
            >
              <Users style={{ width: 14, height: 14 }} className="sm:!w-[18px] sm:!h-[18px] shrink-0" />
              <span className="whitespace-nowrap">من نحن</span>
            </Link>
          )}
          
          {shouldShowRegister && !isRegisterPage && (
            <Link 
              to="/register" 
              style={{ maxHeight: 32, lineHeight: 1, padding: '0 8px' }}
              className={`flex items-center justify-center sm:!px-5 gap-[2px] sm:gap-2 shrink-0 overflow-hidden box-border sm:!max-h-10 text-[11px] sm:text-sm font-semibold text-white leading-none whitespace-nowrap bg-gradient-to-br from-[#3498db] to-[#2e86c1] dark:from-[#3b82f6] dark:to-[#2563eb] shadow-[0_2px_6px_rgba(52,152,219,0.25)] sm:shadow-[0_2px_8px_rgba(52,152,219,0.3),0_4px_16px_rgba(52,152,219,0.15)] hover:from-[#2e86c1] hover:to-[#2874a6] active:translate-y-px transition-all duration-300 cursor-pointer ${
                isSketch
                  ? 'rounded border-[2px] border-[#2874a6] shadow-[2px_2px_0_rgba(44,62,80,0.22)]'
                  : 'rounded-lg sm:rounded-xl border-none'
              }`}
            >
              <Pencil style={{ width: 14, height: 14 }} className="sm:!w-4 sm:!h-4 shrink-0" />
              <span className="sm:hidden">سجل</span>
              <span className="hidden sm:inline">سجل الآن</span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default PublicNavbar;
