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
import Admin from './pages/Admin';
import CourseManagement from './pages/admin/CourseManagement';
import LessonManagement from './pages/admin/LessonManagement';
import UserManagement from './pages/admin/UserManagement';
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
import FAQ from './pages/FAQ';
import HowToStart from './pages/HowToStart';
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
  
  const isPublicPage = ['/', '/login', '/register', '/terms', '/privacy', '/contact', '/about', '/faq', '/how-to-start'].includes(location.pathname);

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
          <Route path="/faq" element={<FAQ />} />
          <Route path="/how-to-start" element={<HowToStart />} />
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
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/courses" element={<CourseManagement />} />
        <Route path="/admin/courses/:courseId/lessons" element={<LessonManagement />} />
        <Route path="/admin/users" element={<UserManagement />} />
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