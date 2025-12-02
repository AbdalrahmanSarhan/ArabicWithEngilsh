import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Home, 
  BookOpen, 
  GraduationCap, 
  PenTool, 
  CreditCard, 
  Star,
  X,
  FileText,
  MessageCircle,
  Book,
  TrendingUp,
  Users,
  Award,
  Shield
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../ui/Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activePage, onNavigate }) => {
  const { t, dir } = useLanguage();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', icon: Home, label: t('dashboard'), path: '/' },
    { id: 'courses', icon: BookOpen, label: t('courses'), path: '/courses' },
    { id: 'lessons', icon: GraduationCap, label: t('lessons'), path: '/lessons' },
    { id: 'exercises', icon: PenTool, label: t('exercises'), path: '/exercises' },
    { id: 'tests', icon: FileText, label: 'الاختبارات', path: '/tests' },
    { id: 'conversation', icon: MessageCircle, label: 'المحادثة', path: '/conversation' },
    { id: 'dictionary', icon: Book, label: 'القاموس', path: '/dictionary' },
    { id: 'progress', icon: TrendingUp, label: 'التقدم', path: '/progress' },
    { id: 'community', icon: Users, label: 'المجتمع', path: '/community' },
    { id: 'certificates', icon: Award, label: 'الشهادات', path: '/certificates' },
    { id: 'payments', icon: CreditCard, label: t('payments'), path: '/payments' },
    { id: 'points', icon: Star, label: t('points'), path: '/points' },
    { id: 'admin', icon: Shield, label: 'الإدارة', path: '/admin' },
  ];



  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: dir === 'rtl' ? 256 : -256 }}
            animate={{ x: 0 }}
            exit={{ x: dir === 'rtl' ? 256 : -256 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed ${dir === 'rtl' ? 'right-0' : 'left-0'} top-0 h-screen w-64 bg-white dark:bg-dark-900 ${dir === 'rtl' ? 'border-l' : 'border-r'} border-gray-200 dark:border-dark-700 z-50 md:z-auto`}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-dark-700 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <Logo size="md" />
                  <h2 className="text-xl font-bold text-primary-400">عربي مع إنجليزي</h2>
                </div>
                <button
                  onClick={onClose}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto sidebar-scroll">
                {/* Main Menu */}
                <nav className="p-4 space-y-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          navigate(item.path);
                          onNavigate(item.id);
                        }}
                        className={`sidebar-item w-full ${isActive ? 'active' : ''}`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>


            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;