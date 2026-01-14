import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Users, Pencil, Home, Type, Plus, Minus, RotateCcw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../ui/Logo';

interface PublicNavbarProps {
  showRegisterButton?: boolean;
  showAboutButton?: boolean;
  showHomeButton?: boolean;
}

const PublicNavbar: React.FC<PublicNavbarProps> = ({ 
  showRegisterButton = true, 
  showAboutButton = true,
  showHomeButton = false 
}) => {
  const { theme, toggleTheme, fontSize, increaseFontSize, decreaseFontSize, setFontSize } = useTheme();
  const location = useLocation();
  const [showFontMenu, setShowFontMenu] = useState(false);
  
  const isHomePage = location.pathname === '/' || location.pathname === '/welcome';
  const isAboutPage = location.pathname === '/about';
  const isRegisterPage = location.pathname === '/register';

  const fontSizeLabels: Record<string, string> = {
    small: 'صغير',
    normal: 'عادي',
    large: 'كبير',
    xlarge: 'كبير جداً'
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-sketch-paper/95 dark:bg-dark-900/95 backdrop-blur-sm border-b-2 border-sketch-border dark:border-dark-700">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 sm:gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white dark:bg-dark-800 sketch-border flex items-center justify-center shadow-sketch p-1.5">
            <Logo size="md" className="w-full h-full" />
          </div>
          <span className="font-bold text-lg sm:text-xl text-sketch-ink dark:text-white font-cairo hidden sm:inline">عربي مع إنجليزي</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              onClick={() => setShowFontMenu(!showFontMenu)}
              className="w-9 h-9 sm:w-10 sm:h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
              title="حجم الخط"
            >
              <Type className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-ink dark:text-white" />
            </button>
            {showFontMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowFontMenu(false)} />
                <div className="absolute left-0 sm:right-0 sm:left-auto top-12 bg-white dark:bg-dark-800 sketch-border shadow-sketch p-3 min-w-[180px] z-50">
                  <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-2 text-center">حجم الخط</div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <button
                      onClick={decreaseFontSize}
                      disabled={fontSize === 'small'}
                      className="w-8 h-8 sketch-border-sm bg-gray-50 dark:bg-dark-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      <Minus className="w-4 h-4 text-sketch-ink dark:text-white" />
                    </button>
                    <span className="text-sm font-bold text-sketch-ink dark:text-white flex-1 text-center">
                      {fontSizeLabels[fontSize]}
                    </span>
                    <button
                      onClick={increaseFontSize}
                      disabled={fontSize === 'xlarge'}
                      className="w-8 h-8 sketch-border-sm bg-gray-50 dark:bg-dark-700 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                      <Plus className="w-4 h-4 text-sketch-ink dark:text-white" />
                    </button>
                  </div>
                  <button
                    onClick={() => setFontSize('normal')}
                    className="w-full py-1.5 text-xs sketch-border-sm bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 flex items-center justify-center gap-1 transition-all"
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
            className="w-9 h-9 sm:w-10 sm:h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-gold-500" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-ink" />}
          </button>
          
          {showHomeButton && !isHomePage && (
            <Link 
              to="/" 
              className="w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 sketch-border-sm bg-white dark:bg-dark-800 text-sketch-ink dark:text-white hover:border-primary-500 hover:text-primary-500 font-medium transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">الرئيسية</span>
            </Link>
          )}
          
          {showAboutButton && !isAboutPage && !showHomeButton && (
            <Link 
              to="/about" 
              className="w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 sketch-border-sm bg-white dark:bg-dark-800 text-sketch-ink dark:text-white hover:border-primary-500 hover:text-primary-500 font-medium transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">من نحن</span>
            </Link>
          )}
          
          {showRegisterButton && !isRegisterPage && (
            <Link 
              to="/register" 
              className="sketch-button text-xs sm:text-sm py-2 px-3 sm:py-2.5 sm:px-4"
            >
              <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">سجل الآن</span>
              <span className="sm:hidden">سجل</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default PublicNavbar;
