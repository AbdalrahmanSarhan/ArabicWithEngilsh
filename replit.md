# Overview

عربي مع إنجليزي (Arabic with English) is an advanced educational platform for teaching English to Arabic speakers. The platform is built with modern web technologies and features a responsive design with dark/light theme support. It provides a comprehensive learning system including courses, lessons, interactive exercises, tests, conversation practice, a dictionary, progress tracking, community features, certificates, and payment management.

The application is a single-page application (SPA) built with React and TypeScript, using Vite as the build tool. It features a bilingual interface (Arabic/English) with RTL/LTR support, animations powered by Framer Motion, and a modern UI built with Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

## January 2026
- **Professional Responsive System**: Comprehensive responsive design utilities:
  - **Fluid Typography**: text-responsive-xs to text-responsive-5xl using CSS clamp()
  - **Fluid Spacing**: gap-responsive, p-responsive, m-responsive utilities
  - **Responsive Grids**: grid-responsive-2/3/4, grid-auto-fit for automatic columns
  - **Touch Targets**: 44px minimum touch-friendly buttons and links
  - **Container System**: container-responsive with adaptive max-widths
  - **Visibility Helpers**: show-mobile, hide-mobile, show-desktop classes
  - **Responsive Cards**: sketch-card-responsive with adaptive borders/shadows
  - **Safe Area Support**: iOS notch and safe-area-inset support
  - **Scroll Snap**: Horizontal carousel support for mobile

- **Unified Public Navbar**: Reusable navigation component:
  - **Fixed positioning**: Always visible with backdrop blur
  - **Smart buttons**: Context-aware button visibility per page
  - **Responsive design**: Icon-only on mobile, text+icon on desktop
  - **Consistent spacing**: Standardized px-4, pt-20/24 system

- **Hand-Drawn Sketch Design System**: Applied a unique sketch/doodle style across the platform:
  - **Irregular borders**: CSS border-radius technique for hand-drawn look
  - **Solid shadows**: Box shadows that look hand-drawn (4px 4px 0 #2c3e50)
  - **Dashed progress lines**: Step indicators with dotted/dashed lines
  - **Paper-like background**: Cream colored with subtle dot pattern
  - **Unified color palette**: Primary blue (#3498db), Success green (#27ae60), Gold (#f39c12), Accent red (#e74c3c)
  - **Sketch CSS classes**: .sketch-card, .sketch-button, .sketch-border, .option-sketch
  - **Applied to**: Welcome, Register, Terms, Privacy, Contact pages

- **Dark Mode Implementation**: Full dark mode support with theme toggle:
  - **Theme toggle button**: Added to all public pages (Welcome, Register, Terms, Privacy, Contact)
  - **CSS dark mode classes**: .dark .doodle-bg, .dark .sketch-card, .dark .sketch-input, .dark .option-sketch
  - **Proper DOM structure**: Dark class on parent wrapper for CSS selector targeting
  - **Color scheme**: Dark backgrounds (#1a1a2e, #1e293b), adjusted borders (#475569)

- **New Contact Page**: Contact information and form:
  - **Contact form**: Name, email, phone, subject dropdown, message textarea
  - **Contact info**: Phone, WhatsApp, email, address
  - **Working hours**: Saturday-Thursday 9AM-9PM, Friday 2PM-8PM
  - **FAQ section**: Common questions about booking, payment, refunds

- **Updated Terms & Conditions Page**: 8 comprehensive sections:
  - Acceptance, Services, User Account, Payments, IP Rights, Conduct Rules, Termination, Contact

- **Updated Privacy Policy Page**: 8 comprehensive sections:
  - Data Collection, Usage, Sharing, Security, User Rights, Cookies, Retention, Updates

- **Streamlined Registration System**: Optimized wizard with reduced steps:
  - **6-Step Flow for "Now" Path**: Profile & Goals → Preferences → Assessment Offer → Package & Duration → Discount → Payment & Confirmation
  - **4-Step Flow for "Wait" Path**: Profile & Goals → Preferences → Personal Info → Confirmation
  - **Electronic Payment Options**: Credit card, E-wallet (Orange Money, Zain Cash), Bank transfer, Cash
  - **Card Payment UI**: Secure form with card number, expiry, CVV validation
  - **Assessment Offer**: 5 JOD symbolic price (was 25 JOD) with 80% discount
  - **Package Options**: Individual (150 JOD), Duo (125 JOD), Group (100 JOD) per 12 sessions
  - **Duration Discounts**: 1 month (0%), 2 months (5%), 3 months (10%)
  - **Coupon Codes**: EARLY50, WELCOME20, FRIEND15, START10
  - **Course Types**: Conversation (most popular), IELTS, TOEFL, Business English, General

## January 2025
- **Advanced Pre-Launch Registration System**: Expanded registration wizard with conditional navigation:
  - **10-Step Flow for Trainer Path**: Level → Study Times → Dreams → Trainer Preference → Plan Selection → Duration → Friends → Coupon → Payment → Policy
  - **6-Step Flow for Wait Path**: Level → Study Times → Dreams → Trainer Preference → Personal Info → Policy
  - **Package Duration**: 1, 2, or 3 months with progressive discounts (0%, 5%, 10%)
  - **Friends Feature**: Add friends for Duo/Group plans with validation
  - **Coupon System**: Support for discount codes (EARLY50, WELCOME20, FRIEND15)
  - **Payment Methods**: Cash or "Contact Us" options
  - **Differentiated Policies**: Separate policies for trainer registration vs early membership
  - **Dynamic Price Calculation**: Base price × duration - duration discount - coupon discount

## December 2024
- **Enhanced Student Registration Page**: Redesigned the registration flow with a 3-step wizard:
  - Step 1: Level selection (Beginner, Elementary, Intermediate, Advanced)
  - Step 2: Learning goals and daily study time preferences
  - Step 3: Personal information with password strength indicator
  - Added animated transitions between steps
  - Added side panel with platform features and social proof
  - Improved form validation with real-time feedback

# System Architecture

## Frontend Architecture

### Core Technologies
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server
- **React Router DOM v7** for client-side routing
- **Framer Motion** for animations and transitions
- **Tailwind CSS** for utility-first styling with custom theme configuration
- **Lucide React** for consistent iconography

### Application Structure
The application follows a component-based architecture with:
- **Pages**: Route-level components in `src/pages/`
- **Components**: Reusable UI components organized by feature (`layout/`, `courses/`, `ui/`)
- **Context Providers**: Global state management for language, theme, and toast notifications
- **TypeScript Types**: Centralized type definitions in `src/types/`

### State Management
- **Context API** for global state (LanguageContext, ThemeContext)
- **Local State** with React hooks for component-level state
- No external state management library (Redux, Zustand) is currently used

### Routing Strategy
- Client-side routing with React Router DOM
- Dashboard layout wrapper for authenticated routes
- Separate public routes for login, register, terms, and privacy pages
- Navigation managed through sidebar component with route protection logic

### Internationalization (i18n)
- Custom LanguageContext providing Arabic/English support
- Translation keys stored in context with `t()` function
- RTL/LTR direction handling based on selected language
- Bilingual content stored with separate Arabic and English fields

## Styling & Theming

### Design System
- **Color Palette**:
  - Primary: #41a0d8 (Blue) with shade variations
  - Dark theme colors: Dark grays (#16171b base)
  - Light theme colors: Light grays (#f8f8f8 base)
- **Typography**: 
  - Arabic: Tajawal and Cairo fonts
  - English: Inter font
- **Theme Switching**: Dark/light mode with localStorage persistence

### Responsive Design
- Mobile-first approach with Tailwind breakpoints
- Responsive sidebar (collapsible on mobile)
- Adaptive layouts for different screen sizes
- Window width tracking for conditional rendering

## Component Architecture

### Layout Components
- **Navbar**: Top navigation with notifications, profile, points, theme toggle, and language switcher
- **Sidebar**: Side navigation with menu items and active state management
- **DashboardLayout**: Wrapper component managing sidebar state and page layout

### UI Components
- **Reusable Components**: Modal, Toast, Select, StatsCard, Logo, ConfirmDialog
- **Dropdown Components**: NotificationDropdown, ProfileDropdown, PointsDropdown
- **Form Elements**: Custom styled inputs with error handling
- **Animation**: Framer Motion variants for consistent transitions

### Page Components
Each major feature has a dedicated page component with:
- Tab-based navigation for complex features
- Mock data structures (ready for backend integration)
- Loading states and error handling
- Responsive layouts with card-based designs

## Data Models

### Core Entities (TypeScript Interfaces)
- **Course**: Educational courses with levels, pricing, and metadata
- **Lesson**: Individual lessons within courses with content types (video, audio, text, quiz)
- **Exercise**: Interactive practice with multiple types (multiple choice, fill blank, translation, listening)
- **Payment**: Payment transactions with status tracking
- **User Data**: Profile information, progress, points, achievements

### Content Types
- Video lessons with URLs
- Audio content for listening practice
- Text-based lessons
- Quiz/test components
- Conversation scenarios

## Authentication & Authorization

### Current State
- Mock authentication (no real backend integration yet)
- Login/Register pages with form validation
- Protected routes concept in DashboardLayout
- Role-based access control structure (student, instructor, admin)

### Planned Implementation
- JWT token-based authentication
- Session management with localStorage
- Protected route guards
- Role-based component rendering

## Features & Modules

### Learning Management
- **Courses**: Browse, enroll, and track course progress
- **Lessons**: Video, audio, text, and quiz-based lessons
- **Exercises**: Multiple exercise types with scoring
- **Tests**: Comprehensive testing system with results tracking
- **Conversation**: Scenario-based conversation practice
- **Dictionary**: Word lookup with pronunciation and examples

### User Engagement
- **Points System**: Gamification with points for activities
- **Progress Tracking**: Analytics and statistics dashboard
- **Community**: Leaderboards, challenges, and social features
- **Certificates**: Achievement certification system
- **Achievements**: Badge and milestone tracking

### Administration
- **Course Management**: CRUD operations for courses
- **Lesson Management**: Content management for lessons
- **User Management**: User administration and role management
- **Analytics**: Platform statistics and insights

### Payment System
- **Subscription Plans**: Multiple pricing tiers
- **Payment History**: Transaction tracking
- **Payment Methods**: Support for multiple payment methods
- **Status Tracking**: Payment status management (completed, pending, failed)

## Performance Optimizations

### Current Optimizations
- Code splitting by route with React.lazy (potential)
- Framer Motion animations with GPU acceleration
- Tailwind CSS purging for smaller bundle sizes
- Vite's fast HMR for development

### Recommended Optimizations
- Implement React.memo for expensive components
- Add virtual scrolling for long lists
- Lazy load images and media content
- Implement service workers for offline support

# External Dependencies

## Core Libraries
- **react** (v18.3.1): UI library
- **react-dom** (v18.3.1): React DOM renderer
- **react-router-dom** (v7.6.3): Client-side routing
- **typescript** (v5.5.4): Type safety and development tooling

## UI & Styling
- **tailwindcss** (v3.4.17): Utility-first CSS framework
- **framer-motion** (v11.5.4): Animation library
- **lucide-react** (v0.441.0): Icon library
- **autoprefixer**: CSS vendor prefixing
- **postcss**: CSS processing

## HTTP & API Integration
- **axios** (v1.11.0): HTTP client for API requests (currently unused, ready for backend integration)

## Build & Development Tools
- **vite** (v5.2.0): Build tool and dev server
- **@vitejs/plugin-react** (v4.2.1): React plugin for Vite
- **eslint**: Code linting
- **@typescript-eslint/eslint-plugin** & **@typescript-eslint/parser**: TypeScript linting

## Future Integrations (Not Yet Implemented)

### Backend/Database
The application is currently frontend-only with mock data. Integration points are prepared for:
- REST API or GraphQL backend
- Database for user data, courses, progress tracking
- File storage for media content (videos, audio, images)
- Real-time features for chat/community

### Payment Processing
- Payment gateway integration (Stripe, PayPal, or local payment providers)
- Subscription management system
- Invoice generation

### Media Delivery
- CDN for video/audio content
- Image optimization service
- Video streaming platform integration

### Communication
- Email service for notifications
- SMS service for phone verification
- Push notification service

### Analytics & Monitoring
- Analytics platform integration
- Error tracking service
- Performance monitoring