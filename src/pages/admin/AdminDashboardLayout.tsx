import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { 
  BarChart3, UserPlus, CreditCard, Tag, Users, BookOpen, 
  PieChart, Settings, Bell, Moon, Sun, Home, RefreshCw, Shield, LogOut, Mail, Layers, Sparkles, Percent, FileText, Palette, GraduationCap, Megaphone, Contact, Target, Newspaper, FolderOpen, LayoutDashboard, ClipboardCheck, Compass, MessageSquare, Rocket, DollarSign, Menu, X, Building2, CalendarCheck
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Logo from '../../components/ui/Logo';
import { useAdmin } from './AdminContext';

interface AdminPermissions {
  dashboard: boolean;
  registrations: boolean;
  users: boolean;
  courses: boolean;
  coupons: boolean;
  payments: boolean;
  paymentSettings: boolean;
  reports: boolean;
  settings: boolean;
  adminUsers: boolean;
  emails: boolean;
  services: boolean;
  previews: boolean;
  discounts: boolean;
  ebooks: boolean;
  designSystem: boolean;
  contentProtection: boolean;
  trainers: boolean;
  marketing: boolean;
  crm: boolean;
  articles: boolean;
  centers: boolean;
}

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: AdminPermissions;
}

const AdminDashboardLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { notifications } = useAdmin();
  const [showNotifications, setShowNotifications] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => { setMobileNavOpen(false); }, [location.pathname]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/admin/auth/me', { credentials: 'include' });
      if (res.ok) {
        const text = await res.text();
        if (text) {
          const data = JSON.parse(text);
          setAdminUser(data.user);
          localStorage.setItem('adminUser', JSON.stringify(data.user));
        } else {
          localStorage.removeItem('adminUser');
          setAdminUser(null);
          navigate('/admin/login');
        }
      } else {
        localStorage.removeItem('adminUser');
        setAdminUser(null);
        navigate('/admin/login');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('adminUser');
      setAdminUser(null);
      navigate('/admin/login');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (error) {
      console.error('Logout failed:', error);
    }
    localStorage.removeItem('adminUser');
    setAdminUser(null);
    navigate('/admin/login');
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const allTabs = [
    { id: 'overview', path: '/admin/dashboard', label: 'نظرة عامة', icon: BarChart3, permission: 'dashboard' as keyof AdminPermissions },
    { id: 'registrations', path: '/admin/registrations', label: 'التسجيلات', icon: UserPlus, permission: 'registrations' as keyof AdminPermissions },
    { id: 'payments', path: '/admin/payments', label: 'المدفوعات', icon: CreditCard, permission: 'payments' as keyof AdminPermissions },
    { id: 'coupons', path: '/admin/coupons', label: 'الكوبونات', icon: Tag, permission: 'coupons' as keyof AdminPermissions },
    { id: 'users', path: '/admin/users', label: 'المستخدمين', icon: Users, permission: 'users' as keyof AdminPermissions },
    { id: 'courses', path: '/admin/courses', label: 'الدورات', icon: BookOpen, permission: 'courses' as keyof AdminPermissions },
    { id: 'centers', path: '/admin/centers', label: 'المراكز التعليمية', icon: Building2, permission: 'centers' as keyof AdminPermissions },
    { id: 'reports', path: '/admin/reports', label: 'التقارير', icon: PieChart, permission: 'reports' as keyof AdminPermissions },
    { id: 'settings', path: '/admin/settings', label: 'الإعدادات', icon: Settings, permission: 'settings' as keyof AdminPermissions },
    { id: 'admin-users', path: '/admin/admin-users', label: 'المستخدمين الإداريين', icon: Shield, permission: 'adminUsers' as keyof AdminPermissions },
    { id: 'emails', path: '/admin/emails', label: 'البريد الإلكتروني', icon: Mail, permission: 'emails' as keyof AdminPermissions },
    { id: 'services', path: '/admin/services', label: 'الخدمات', icon: Layers, permission: 'services' as keyof AdminPermissions },
    { id: 'previews', path: '/admin/previews', label: 'المقتطفات التفاعلية', icon: Sparkles, permission: 'previews' as keyof AdminPermissions },
    { id: 'ebooks', path: '/admin/ebooks', label: 'الكتب التفاعلية', icon: FileText, permission: 'ebooks' as keyof AdminPermissions },
    { id: 'discounts', path: '/admin/discounts', label: 'الخصومات العامة', icon: Percent, permission: 'discounts' as keyof AdminPermissions },
    { id: 'design-system', path: '/admin/design-system', label: 'الهوية البصرية', icon: Palette, permission: 'designSystem' as keyof AdminPermissions },
    { id: 'content-protection', path: '/admin/content-protection', label: 'حماية الملكية', icon: Shield, permission: 'contentProtection' as keyof AdminPermissions },
    { id: 'trainers', path: '/admin/trainers', label: 'طلبات المدربين', icon: GraduationCap, permission: 'trainers' as keyof AdminPermissions },
    { id: 'trainer-profiles', path: '/admin/trainer-profiles', label: 'المدربون', icon: Users, permission: 'trainers' as keyof AdminPermissions },
    { id: 'trainer-bookings', path: '/admin/trainer-bookings', label: 'حجوزات المدربين', icon: CalendarCheck, permission: 'trainers' as keyof AdminPermissions },
    { id: 'marketing', path: '/admin/marketing', label: 'الخطة التسويقية', icon: Megaphone, permission: 'marketing' as keyof AdminPermissions },
    { id: 'crm', path: '/admin/crm', label: 'إدارة العملاء', icon: Contact, permission: 'crm' as keyof AdminPermissions },
    { id: 'utm', path: '/admin/utm', label: 'تحليلات المصادر', icon: Target, permission: 'crm' as keyof AdminPermissions },
    { id: 'articles', path: '/admin/articles', label: 'الدليل الشامل', icon: Newspaper, permission: 'articles' as keyof AdminPermissions },
    { id: 'article-categories', path: '/admin/article-categories', label: 'تصنيفات المقالات', icon: FolderOpen, permission: 'articles' as keyof AdminPermissions },
    { id: 'welcome-content', path: '/admin/welcome-content', label: 'محتوى الرئيسية', icon: LayoutDashboard, permission: 'services' as keyof AdminPermissions },
    { id: 'analytics', path: '/admin/analytics', label: 'تحليلات الموقع', icon: BarChart3, permission: 'reports' as keyof AdminPermissions },
    { id: 'ai-assistant', path: '/admin/ai-assistant', label: 'المساعد الذكي', icon: Sparkles, permission: 'dashboard' as keyof AdminPermissions },
    { id: 'feedback', path: '/admin/feedback', label: 'تقييمات الطلاب', icon: ClipboardCheck, permission: 'dashboard' as keyof AdminPermissions },
    { id: 'discovery', path: '/admin/discovery', label: 'اكتشف مسارك', icon: Compass, permission: 'dashboard' as keyof AdminPermissions },
    { id: 'adventure', path: '/admin/adventure', label: 'المغامرات', icon: Rocket, permission: 'dashboard' as keyof AdminPermissions },
    { id: 'messaging', path: '/admin/messaging', label: 'الرسائل التلقائية', icon: MessageSquare, permission: 'messaging' as keyof AdminPermissions },
    { id: 'landing-pages', path: '/admin/landing-pages', label: 'صفحات الهبوط', icon: Rocket, permission: 'marketing' as keyof AdminPermissions },
    { id: 'exchange-rates', path: '/admin/exchange-rates', label: 'أسعار العملات', icon: DollarSign, permission: 'settings' as keyof AdminPermissions },
  ];

  const tabs = adminUser 
    ? allTabs.filter(tab => adminUser.permissions[tab.permission])
    : [];

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') {
      return location.pathname === '/admin/dashboard' || location.pathname === '/admin/dashboard/';
    }
    return location.pathname.startsWith(path);
  };

  if (authLoading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper dark:bg-dark-900 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return null;
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg overflow-x-hidden" dir="rtl">
        <header className="fixed top-0 left-0 right-0 z-50 bg-sketch-paper/95 dark:bg-dark-900/95 backdrop-blur-sm border-b-2 border-sketch-border dark:border-dark-700">
          <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden w-9 h-9 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors shrink-0"
                aria-label="القائمة"
              >
                <Menu className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
              </button>
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white dark:bg-dark-800 sketch-border flex items-center justify-center shadow-sketch p-1 sm:p-1.5 shrink-0">
                <Logo size="md" className="w-full h-full" />
              </div>
              <div className="min-w-0 hidden xs:block">
                <span className="font-bold text-sm sm:text-lg text-sketch-ink dark:text-white font-cairo block truncate leading-tight">لوحة التحكم</span>
                <span className="text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-400 hidden sm:block truncate">{adminUser.name}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Link to="/" className="w-8 h-8 sm:w-9 sm:h-9 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sketch-pencil dark:text-gray-400" />
              </Link>
              <button onClick={() => window.location.reload()} className="w-8 h-8 sm:w-9 sm:h-9 sketch-border-sm hidden sm:flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sketch-pencil dark:text-gray-400" />
              </button>
              <div className="relative">
                <button onClick={() => setShowNotifications(!showNotifications)} className="w-8 h-8 sm:w-9 sm:h-9 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors relative">
                  <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sketch-pencil dark:text-gray-400" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-accent-500 text-white text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute left-0 top-full mt-2 w-72 sm:w-80 bg-white dark:bg-dark-800 sketch-border shadow-sketch z-50">
                      <div className="p-3 border-b-2 border-dashed border-sketch-border dark:border-dark-600">
                        <span className="font-bold text-sketch-ink dark:text-white">الإشعارات</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.map(n => (
                          <div key={n.id} className={`p-3 border-b border-dashed border-sketch-border/50 dark:border-dark-600/50 ${!n.read ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
                            <p className="text-sm text-sketch-ink dark:text-white">{n.message}</p>
                            <span className="text-xs text-sketch-pencil dark:text-gray-400">{n.time}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button onClick={toggleTheme} className="w-8 h-8 sm:w-9 sm:h-9 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-500" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sketch-pencil" />}
              </button>
              <button onClick={handleLogout} className="w-8 h-8 sm:w-9 sm:h-9 sketch-border-sm flex items-center justify-center hover:bg-accent-100 dark:hover:bg-accent-900/30 transition-colors" title="تسجيل الخروج">
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-500" />
              </button>
            </div>
          </div>
        </header>

        <main className="pt-16 sm:pt-20 pb-8 px-2 sm:px-4 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full min-w-0">
            <div className="lg:hidden mb-4 flex items-center gap-2 p-2 bg-white dark:bg-dark-800 sketch-border shadow-sketch">
              <button
                onClick={() => setMobileNavOpen(true)}
                className="flex-1 flex items-center gap-2 px-3 py-2 sketch-border-sm bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
              >
                <Menu className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                <span className="text-sm font-bold text-primary-700 dark:text-primary-300 truncate">
                  {tabs.find(t => isActive(t.path))?.label || 'القائمة'}
                </span>
              </button>
            </div>

            <nav className="hidden lg:flex gap-2 mb-6 p-2 bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-x-auto scrollbar-hide">
              {tabs.map(tab => (
                <Link
                  key={tab.id}
                  to={tab.path}
                  title={tab.label}
                  className={`flex items-center gap-2 px-3 md:px-4 py-2 text-xs sm:text-sm font-medium transition-all sketch-border-sm shrink-0 whitespace-nowrap ${
                    isActive(tab.path)
                      ? 'bg-primary-500 text-white border-primary-600'
                      : 'bg-gray-50 dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              ))}
            </nav>

            <Outlet />
          </div>
        </main>

        <AnimatePresence>
          {mobileNavOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] lg:hidden"
                onClick={() => setMobileNavOpen(false)}
              />
              <motion.aside
                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                transition={{ type: 'tween', duration: 0.25 }}
                className="fixed top-0 right-0 bottom-0 z-[70] w-[85vw] max-w-sm bg-sketch-paper dark:bg-dark-900 shadow-2xl flex flex-col lg:hidden"
                dir="rtl"
              >
                <div className="flex items-center justify-between gap-3 p-4 border-b-2 border-sketch-border dark:border-dark-700">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 bg-white dark:bg-dark-800 sketch-border flex items-center justify-center shadow-sketch p-1 shrink-0">
                      <Logo size="md" className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-sketch-ink dark:text-white block truncate">لوحة التحكم</span>
                      <span className="text-[11px] text-sketch-pencil dark:text-gray-400 block truncate">{adminUser.name}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileNavOpen(false)}
                    className="w-9 h-9 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors shrink-0"
                    aria-label="إغلاق"
                  >
                    <X className="w-4 h-4 text-sketch-pencil dark:text-gray-400" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                  {tabs.map(tab => (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all sketch-border-sm ${
                        isActive(tab.path)
                          ? 'bg-primary-500 text-white border-primary-600'
                          : 'bg-gray-50 dark:bg-dark-700 text-sketch-ink dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600'
                      }`}
                    >
                      <tab.icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </Link>
                  ))}
                </nav>
                <div className="p-3 border-t-2 border-sketch-border dark:border-dark-700">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 sketch-border-sm bg-accent-50 dark:bg-accent-900/20 hover:bg-accent-100 dark:hover:bg-accent-900/30 text-accent-600 dark:text-accent-400 text-sm font-bold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {location.pathname !== '/admin/ai-assistant' && (
          <Link
            to="/admin/ai-assistant"
            className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110 group"
            title="المساعد الذكي"
          >
            <Sparkles className="w-5 h-5 text-white" />
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-[10px] font-bold text-white bg-gray-800 dark:bg-gray-700 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              المساعد الذكي
            </span>
          </Link>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardLayout;
