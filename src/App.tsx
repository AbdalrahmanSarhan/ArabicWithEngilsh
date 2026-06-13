import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AdminProvider } from './pages/admin/AdminContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { StudentAuthProvider } from './context/StudentAuthContext';
import { CenterAuthProvider } from './context/CenterAuthContext';
import { TrainerAuthProvider } from './context/TrainerAuthContext';
import { ToastProvider } from './components/ui/ToastContainer';
import ContentProtection from './components/ContentProtection';
import ErrorBoundary from './components/ErrorBoundary';
import { captureUtmParams } from './utils/utm';
import { trackPageView } from './utils/analytics';
import CouponCatcher from './components/CouponCatcher';
import CouponBanner from './components/CouponBanner';

const Welcome = React.lazy(() => import('./pages/Welcome'));
const FloatingWhatsApp = React.lazy(() => import('./components/FloatingWhatsApp'));
const ScrollTriggeredCTA = React.lazy(() => import('./components/ScrollTriggeredCTA'));

const Register = React.lazy(() => import('./pages/Register'));
const Terms = React.lazy(() => import('./pages/Terms'));
const Privacy = React.lazy(() => import('./pages/Privacy'));
const Contact = React.lazy(() => import('./pages/Contact'));
const About = React.lazy(() => import('./pages/About'));
const Services = React.lazy(() => import('./pages/Services'));
const ServicePage = React.lazy(() => import('./pages/ServicePage'));
const EbookPage = React.lazy(() => import('./pages/EbookPage'));
const CoursePage = React.lazy(() => import('./pages/CoursePage'));
const CentersPage = React.lazy(() => import('./pages/CentersPage'));
const CategoriesPage = React.lazy(() => import('./pages/CategoriesPage'));
const CategoryOverviewPage = React.lazy(() => import('./pages/CategoryOverviewPage'));
const CategoryTrainersPage = React.lazy(() => import('./pages/CategoryTrainersPage'));
const CategoryCentersPage = React.lazy(() => import('./pages/CategoryCentersPage'));
const CenterProfilePage = React.lazy(() => import('./pages/CenterProfilePage'));
const TrainerProfilePage = React.lazy(() => import('./pages/TrainerProfilePage'));
const DesignSystemPage = React.lazy(() => import('./pages/DesignSystemPage'));
const DesignSystemMarketingPage = React.lazy(() => import('./pages/DesignSystemMarketingPage'));
const GuidePage = React.lazy(() => import('./pages/GuidePage'));
const GuideArticlePage = React.lazy(() => import('./pages/GuideArticlePage'));
const GuideCategoryPage = React.lazy(() => import('./pages/GuideCategoryPage'));
const TrainerRegistration = React.lazy(() => import('./pages/TrainerRegistration'));
const BusinessModel = React.lazy(() => import('./pages/BusinessModel'));
const MarketingPlan = React.lazy(() => import('./pages/MarketingPlan'));
const Feedback = React.lazy(() => import('./pages/Feedback'));
const Discovery = React.lazy(() => import('./pages/Discovery'));
const DiscoveryResults = React.lazy(() => import('./pages/DiscoveryResults'));
const AdventurePage = React.lazy(() => import('./pages/Adventure'));
const AdventureResultsPage = React.lazy(() => import('./pages/AdventureResults'));
const StudentLogin = React.lazy(() => import('./pages/StudentLogin'));
const StudentDashboard = React.lazy(() => import('./pages/StudentDashboard'));
const StudentPassport = React.lazy(() => import('./pages/StudentPassport'));
const CenterLogin = React.lazy(() => import('./pages/center/CenterLogin'));
const CenterDashboard = React.lazy(() => import('./pages/center/CenterDashboard'));
const TrainerLogin = React.lazy(() => import('./pages/trainer/TrainerLogin'));
const TrainerDashboard = React.lazy(() => import('./pages/trainer/TrainerDashboard'));

const AdminLoginPage = React.lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardLayout = React.lazy(() => import('./pages/admin/AdminDashboardLayout'));
const Overview = React.lazy(() => import('./pages/admin/pages/Overview'));
const Registrations = React.lazy(() => import('./pages/admin/pages/Registrations'));
const AdminCourses = React.lazy(() => import('./pages/admin/pages/Courses'));
const AdminCenters = React.lazy(() => import('./pages/admin/pages/Centers'));
const AdminPayments = React.lazy(() => import('./pages/admin/pages/Payments'));
const Coupons = React.lazy(() => import('./pages/admin/pages/Coupons'));
const Users = React.lazy(() => import('./pages/admin/pages/Users'));
const Reports = React.lazy(() => import('./pages/admin/pages/Reports'));
const AdminSettings = React.lazy(() => import('./pages/admin/pages/Settings'));
const AdminServices = React.lazy(() => import('./pages/admin/pages/Services'));
const AdminPreviews = React.lazy(() => import('./pages/admin/pages/Previews'));
const AdminDiscounts = React.lazy(() => import('./pages/admin/pages/GlobalDiscounts'));
const AdminEbooks = React.lazy(() => import('./pages/admin/pages/Ebooks'));
const AdminDesignSystem = React.lazy(() => import('./pages/admin/pages/DesignSystem'));
const AdminContentProtection = React.lazy(() => import('./pages/admin/pages/ContentProtection'));
const AdminTrainers = React.lazy(() => import('./pages/admin/pages/TrainerApplications'));
const AdminTrainerProfiles = React.lazy(() => import('./pages/admin/pages/Trainers'));
const AdminTrainerBookings = React.lazy(() => import('./pages/admin/pages/TrainerBookings'));
const AdminMarketing = React.lazy(() => import('./pages/admin/pages/Marketing'));
const AdminCRM = React.lazy(() => import('./pages/admin/pages/CRM'));
const AdminUTM = React.lazy(() => import('./pages/admin/pages/UTMAnalytics'));
const AdminArticles = React.lazy(() => import('./pages/admin/pages/Articles'));
const AdminArticleCategories = React.lazy(() => import('./pages/admin/pages/ArticleCategories'));
const AdminWelcomeContent = React.lazy(() => import('./pages/admin/pages/WelcomeContent'));
const AdminAnalytics = React.lazy(() => import('./pages/admin/pages/Analytics'));
const AdminAIAssistant = React.lazy(() => import('./pages/admin/pages/AIAssistant'));
const AdminFeedback = React.lazy(() => import('./pages/admin/pages/FeedbackSurveys'));
const AdminDiscovery = React.lazy(() => import('./pages/admin/pages/DiscoverySubmissions'));
const AdminAdventure = React.lazy(() => import('./pages/admin/pages/Adventure'));
const AdminUsers = React.lazy(() => import('./pages/admin/pages/AdminUsers'));
const AdminEmails = React.lazy(() => import('./pages/admin/pages/Emails'));
const AdminMessaging = React.lazy(() => import('./pages/admin/pages/Messaging'));
const AdminLandingPages = React.lazy(() => import('./pages/admin/pages/LandingPages'));
const AdminExchangeRates = React.lazy(() => import('./pages/admin/pages/ExchangeRates'));
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const MarketingContentShare = React.lazy(() => import('./pages/MarketingContentShare'));

captureUtmParams();

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      <span className="text-sm text-sketch-pencil dark:text-gray-400 font-cairo">جاري التحميل...</span>
    </div>
  </div>
);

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
  const isCenterPage =
    location.pathname === '/center' || location.pathname.startsWith('/center/');
  const isTrainerPage =
    location.pathname === '/trainer' || location.pathname.startsWith('/trainer/');
  const isStudentArea = location.pathname === '/dashboard' || location.pathname === '/passport' || location.pathname === '/login';

  if (isCenterPage) {
    return (
      <div dir={dir} className="font-tajawal">
        <CenterAuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/center" element={<Navigate to="/center/login" replace />} />
              <Route path="/center/login" element={<CenterLogin />} />
              <Route path="/center/dashboard" element={<CenterDashboard />} />
              <Route path="/center/*" element={<Navigate to="/center/login" replace />} />
            </Routes>
          </Suspense>
        </CenterAuthProvider>
      </div>
    );
  }

  if (isTrainerPage) {
    return (
      <div dir={dir} className="font-tajawal">
        <TrainerAuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/trainer" element={<Navigate to="/trainer/login" replace />} />
              <Route path="/trainer/login" element={<TrainerLogin />} />
              <Route path="/trainer/dashboard" element={<TrainerDashboard />} />
              <Route path="/trainer/*" element={<Navigate to="/trainer/login" replace />} />
            </Routes>
          </Suspense>
        </TrainerAuthProvider>
      </div>
    );
  }

  if (isAdminPage) {
    return (
      <div dir={dir} className="font-tajawal">
        <AdminProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/*" element={<AdminDashboardLayout />}>
                <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><Overview /></Suspense>} />
                <Route path="registrations" element={<Suspense fallback={<PageLoader />}><Registrations /></Suspense>} />
                <Route path="courses" element={<Suspense fallback={<PageLoader />}><AdminCourses /></Suspense>} />
                <Route path="centers" element={<Suspense fallback={<PageLoader />}><AdminCenters /></Suspense>} />
                <Route path="payments" element={<Suspense fallback={<PageLoader />}><AdminPayments /></Suspense>} />
                <Route path="coupons" element={<Suspense fallback={<PageLoader />}><Coupons /></Suspense>} />
                <Route path="users" element={<Suspense fallback={<PageLoader />}><Users /></Suspense>} />
                <Route path="reports" element={<Suspense fallback={<PageLoader />}><Reports /></Suspense>} />
                <Route path="settings" element={<Suspense fallback={<PageLoader />}><AdminSettings /></Suspense>} />
                <Route path="admin-users" element={<Suspense fallback={<PageLoader />}><AdminUsers /></Suspense>} />
                <Route path="emails" element={<Suspense fallback={<PageLoader />}><AdminEmails /></Suspense>} />
                <Route path="services" element={<Suspense fallback={<PageLoader />}><AdminServices /></Suspense>} />
                <Route path="previews" element={<Suspense fallback={<PageLoader />}><AdminPreviews /></Suspense>} />
                <Route path="discounts" element={<Suspense fallback={<PageLoader />}><AdminDiscounts /></Suspense>} />
                <Route path="ebooks" element={<Suspense fallback={<PageLoader />}><AdminEbooks /></Suspense>} />
                <Route path="design-system" element={<Suspense fallback={<PageLoader />}><AdminDesignSystem /></Suspense>} />
                <Route path="content-protection" element={<Suspense fallback={<PageLoader />}><AdminContentProtection /></Suspense>} />
                <Route path="trainers" element={<Suspense fallback={<PageLoader />}><AdminTrainers /></Suspense>} />
                <Route path="trainer-profiles" element={<Suspense fallback={<PageLoader />}><AdminTrainerProfiles /></Suspense>} />
                <Route path="trainer-bookings" element={<Suspense fallback={<PageLoader />}><AdminTrainerBookings /></Suspense>} />
                <Route path="marketing" element={<Suspense fallback={<PageLoader />}><AdminMarketing /></Suspense>} />
                <Route path="crm" element={<Suspense fallback={<PageLoader />}><AdminCRM /></Suspense>} />
                <Route path="utm" element={<Suspense fallback={<PageLoader />}><AdminUTM /></Suspense>} />
                <Route path="articles" element={<Suspense fallback={<PageLoader />}><AdminArticles /></Suspense>} />
                <Route path="article-categories" element={<Suspense fallback={<PageLoader />}><AdminArticleCategories /></Suspense>} />
                <Route path="welcome-content" element={<Suspense fallback={<PageLoader />}><AdminWelcomeContent /></Suspense>} />
                <Route path="analytics" element={<Suspense fallback={<PageLoader />}><AdminAnalytics /></Suspense>} />
                <Route path="ai-assistant" element={<Suspense fallback={<PageLoader />}><AdminAIAssistant /></Suspense>} />
                <Route path="feedback" element={<Suspense fallback={<PageLoader />}><AdminFeedback /></Suspense>} />
                <Route path="discovery" element={<Suspense fallback={<PageLoader />}><AdminDiscovery /></Suspense>} />
                <Route path="adventure" element={<Suspense fallback={<PageLoader />}><AdminAdventure /></Suspense>} />
                <Route path="messaging" element={<Suspense fallback={<PageLoader />}><AdminMessaging /></Suspense>} />
                <Route path="landing-pages" element={<Suspense fallback={<PageLoader />}><AdminLandingPages /></Suspense>} />
                <Route path="exchange-rates" element={<Suspense fallback={<PageLoader />}><AdminExchangeRates /></Suspense>} />
              </Route>
            </Routes>
          </Suspense>
        </AdminProvider>
      </div>
    );
  }

  return (
    <div dir={dir} className="font-tajawal">
      <CouponCatcher />
      <CouponBanner />
      <ContentProtection>
        <Suspense fallback={<PageLoader />}>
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
            <Route path="/centers" element={<CentersPage />} />
            <Route path="/centers/:slug" element={<CenterProfilePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:category" element={<CategoryOverviewPage />} />
            <Route path="/categories/:category/trainers" element={<CategoryTrainersPage />} />
            <Route path="/categories/:category/centers" element={<CategoryCentersPage />} />
            <Route path="/trainers" element={<TrainerRegistration />} />
            <Route path="/trainers/:slug" element={<TrainerProfilePage />} />
            <Route path="/business-model" element={<BusinessModel />} />
            <Route path="/marketing-plan" element={<MarketingPlan />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/discover" element={<Discovery />} />
            <Route path="/discover/results/:id" element={<DiscoveryResults />} />
            <Route path="/adventure" element={<AdventurePage />} />
            <Route path="/adventure/results/:id" element={<AdventureResultsPage />} />
            <Route path="/adventure/:slug" element={<AdventurePage />} />
            <Route path="/login" element={<StudentLogin />} />
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/passport" element={<StudentPassport />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="/design-system/marketing" element={<DesignSystemMarketingPage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/guide/category/:slug" element={<GuideCategoryPage />} />
            <Route path="/guide/:slug" element={<GuideArticlePage />} />
            <Route path="/l/:slug" element={<LandingPage />} />
            <Route path="/m/c/:id" element={<Suspense fallback={<PageLoader />}><MarketingContentShare /></Suspense>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        {!isStudentArea && (
          <Suspense fallback={null}>
            <FloatingWhatsApp />
            <ScrollTriggeredCTA />
          </Suspense>
        )}
      </ContentProtection>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <CurrencyProvider>
            <StudentAuthProvider>
              <ToastProvider>
                <Router>
                  <ScrollToTop />
                  <PageTracker />
                  <AppContent />
                </Router>
              </ToastProvider>
            </StudentAuthProvider>
          </CurrencyProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
