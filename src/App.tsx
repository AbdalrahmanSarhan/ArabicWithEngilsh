import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
import DesignSystemPage from './pages/DesignSystemPage';
import DesignSystemMarketingPage from './pages/DesignSystemMarketingPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardLayout from './pages/admin/AdminDashboardLayout';
import { AdminProvider } from './pages/admin/AdminContext';
import { Overview, Registrations, Courses as AdminCourses, Payments as AdminPayments, Coupons, Users, Reports, Settings as AdminSettings, Services as AdminServices, Previews as AdminPreviews, GlobalDiscounts as AdminDiscounts, Ebooks as AdminEbooks, DesignSystem as AdminDesignSystem, ContentProtection as AdminContentProtection, TrainerApplications as AdminTrainers, Marketing as AdminMarketing, CRM as AdminCRM, UTMAnalytics as AdminUTM, Articles as AdminArticles, ArticleCategories as AdminArticleCategories, WelcomeContent as AdminWelcomeContent, Analytics as AdminAnalytics, AIAssistant as AdminAIAssistant } from './pages/admin/pages';
import GuidePage from './pages/GuidePage';
import GuideArticlePage from './pages/GuideArticlePage';
import GuideCategoryPage from './pages/GuideCategoryPage';
import TrainerRegistration from './pages/TrainerRegistration';
import BusinessModel from './pages/BusinessModel';
import MarketingPlan from './pages/MarketingPlan';
import AdminUsers from './pages/admin/pages/AdminUsers';
import AdminEmails from './pages/admin/pages/Emails';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/ui/ToastContainer';
import ContentProtection from './components/ContentProtection';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import ScrollTriggeredCTA from './components/ScrollTriggeredCTA';
import { captureUtmParams } from './utils/utm';
import { trackPageView } from './utils/analytics';

captureUtmParams();

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageTracker: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);
  return null;
};

const AppContent: React.FC = () => {
  const { dir } = useLanguage();
  const location = useLocation();
  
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
              <Route path="design-system" element={<AdminDesignSystem />} />
              <Route path="content-protection" element={<AdminContentProtection />} />
              <Route path="trainers" element={<AdminTrainers />} />
              <Route path="marketing" element={<AdminMarketing />} />
              <Route path="crm" element={<AdminCRM />} />
              <Route path="utm" element={<AdminUTM />} />
              <Route path="articles" element={<AdminArticles />} />
              <Route path="article-categories" element={<AdminArticleCategories />} />
              <Route path="welcome-content" element={<AdminWelcomeContent />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="ai-assistant" element={<AdminAIAssistant />} />
            </Route>
          </Routes>
        </AdminProvider>
      </div>
    );
  }

  return (
    <div dir={dir} className="font-tajawal">
      <ContentProtection>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/ebooks/:slug" element={<EbookPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/trainers" element={<TrainerRegistration />} />
          <Route path="/business-model" element={<BusinessModel />} />
          <Route path="/marketing-plan" element={<MarketingPlan />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="/design-system/marketing" element={<DesignSystemMarketingPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/guide/category/:slug" element={<GuideCategoryPage />} />
          <Route path="/guide/:slug" element={<GuideArticlePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <FloatingWhatsApp />
        <ScrollTriggeredCTA />
      </ContentProtection>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <Router>
            <ScrollToTop />
            <PageTracker />
            <AppContent />
          </Router>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
