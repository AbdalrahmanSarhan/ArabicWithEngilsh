import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Users, Pencil, Home } from 'lucide-react';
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
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  
  const isHomePage = location.pathname === '/' || location.pathname === '/welcome';
  const isAboutPage = location.pathname === '/about';
  const isRegisterPage = location.pathname === '/register';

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
              <span className="hidden sm:inline">سجل مجاناً</span>
              <span className="sm:hidden">سجل</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default PublicNavbar;
