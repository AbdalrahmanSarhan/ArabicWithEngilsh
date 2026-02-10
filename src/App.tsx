import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Lessons from './pages/Lessons';
import Exercises from './pages/Exercises';
import Tests from './pages/Tests';
import Conversation from './pages/Conversation';
import Dictionary from './pages/Dictionary';
import Progress from './pages/Progress';
import Community from './pages/Community';
import Certificates from './pages/Certificates';
import Payments from './pages/Payments';
import { ToastProvider } from './components/ui/ToastContainer';
import Points from './pages/Points';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Contact from './pages/Contact';
import Welcome from './pages/Welcome';
import About from './pages/About';
import Services from './pages/Services';
import ServicePage from './pages/ServicePage';
import EbookPage from './pages/EbookPage';
import CoursePage from './pages/CoursePage';
import CoursesPublic from './pages/CoursesPublic';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardLayout from './pages/admin/AdminDashboardLayout';
import { AdminProvider } from './pages/admin/AdminContext';
import { Overview, Registrations, Courses as AdminCourses, Payments as AdminPayments, Coupons, Users, Reports, Settings as AdminSettings, Services as AdminServices, Previews as AdminPreviews, GlobalDiscounts as AdminDiscounts, Ebooks as AdminEbooks } from './pages/admin/pages';
import AdminUsers from './pages/admin/pages/AdminUsers';
import AdminEmails from './pages/admin/pages/Emails';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dir } = useLanguage();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState('dashboard');
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 0
  );

  useEffect(() => {
    const path = location.pathname;
    if (path === '/' || path === '/dashboard') {
      setActivePage('dashboard');
    } else {
      setActivePage(path.substring(1));
    }
  }, [location.pathname]);

  const isMobile = windowWidth < 768;

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      if (width < 768) {
        setIsSidebarOpen(false);
      } else if (width >= 1024) {
        setIsSidebarOpen(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleNavigate = (page: string) => {
    setActivePage(page);
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  const getMainStyles = () => {
    if (isMobile) return {};
    
    const sidebarWidth = isSidebarOpen ? '16rem' : '0';
    return {
      [dir === 'rtl' ? 'marginRight' : 'marginLeft']: sidebarWidth,
      transition: 'margin 0.3s ease',
    };
  };

  return (
    <div 
      dir={dir} 
      className="min-h-screen bg-light-500 dark:bg-dark-900 text-dark-900 dark:text-white font-tajawal"
    >
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activePage={activePage}
        onNavigate={handleNavigate}
      />
      
      <div className="min-h-screen" style={getMainStyles()}>
        <Navbar
          userName="أحمد محمد"
          points={1250}
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
        />
        
        <motion.main
          className="p-4 md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { dir } = useLanguage();
  const location = useLocation();
  
  const isPublicPage = ['/', '/login', '/register', '/terms', '/privacy', '/contact', '/about', '/services', '/courses'].includes(location.pathname) || location.pathname.startsWith('/services/') || location.pathname.startsWith('/ebooks/') || location.pathname.startsWith('/courses/');
  const isAdminPage = location.pathname.startsWith('/admin');

  if (isAdminPage) {
    return (
      <div dir={dir} className="font-tajawal">
        <AdminProvider>
          <Routes>
            <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/*" element={<AdminDashboardLayout />}>
              <Route path="dashboard" element={<Overview />} />
              <Route path="registrations" element={<Registrations />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="users" element={<Users />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="admin-users" element={<AdminUsers />} />
              <Route path="emails" element={<AdminEmails />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="previews" element={<AdminPreviews />} />
              <Route path="discounts" element={<AdminDiscounts />} />
              <Route path="ebooks" element={<AdminEbooks />} />
            </Route>
          </Routes>
        </AdminProvider>
      </div>
    );
  }

  if (isPublicPage) {
    return (
      <div dir={dir} className="font-tajawal">
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/ebooks/:slug" element={<EbookPage />} />
          <Route path="/courses" element={<CoursesPublic />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
        </Routes>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/conversation" element={<Conversation />} />
        <Route path="/dictionary" element={<Dictionary />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/community" element={<Community />} />
        <Route path="/certificates" element={<Certificates />} />
                <Route path="/payments" element={<Payments />} />
        <Route path="/points" element={<Points />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </DashboardLayout>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <Router>
            <AppContent />
          </Router>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;