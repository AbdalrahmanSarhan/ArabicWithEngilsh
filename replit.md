# Overview

This is an Arabic-English language learning platform ("عربي مع إنجليزي") built as a progressive web application. The platform provides comprehensive English language courses for Arabic speakers with interactive lessons, exercises, tests, and gamification features including points, achievements, and certificates. The application supports both Arabic (RTL) and English (LTR) interfaces with light/dark theme modes.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Framework Stack:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool for fast development and optimized production builds
- React Router DOM v7 for client-side routing with nested route support

**State Management:**
- React Context API for global state (Language, Theme)
- Local component state with useState/useEffect hooks
- No external state management library (Redux/Zustand) currently implemented

**UI/UX Design:**
- Tailwind CSS for utility-first styling with custom color palette
- Framer Motion for smooth animations and page transitions
- Lucide React for consistent iconography
- Custom component library built in `src/components/ui/`
- Responsive design with mobile-first approach

**Internationalization:**
- Custom LanguageContext supporting Arabic (RTL) and English (LTR)
- Direction-aware layouts with `dir` attribute switching
- Translation dictionary pattern in `src/context/LanguageContext.tsx`

**Theme System:**
- Dark/light mode toggle via ThemeContext
- Tailwind dark mode class strategy
- Dynamic logo switching based on theme (ازرق.svg/ابيض.svg)
- Persistent theme preference in localStorage

**Routing Structure:**
- Public routes: Login, Register, Terms, Privacy
- Protected routes: Dashboard, Courses, Lessons, Exercises, Tests, etc.
- Admin routes: Course Management, Lesson Management, User Management
- Layout wrapper component (DashboardLayout) with Navbar and Sidebar

## Component Architecture

**Layout Components:**
- `Navbar`: Top navigation with notifications, points display, profile menu
- `Sidebar`: Collapsible navigation menu with route-based active states
- Responsive sidebar behavior (drawer on mobile, persistent on desktop)

**UI Components:**
- `Modal`: Reusable dialog with size variants
- `Toast`: Notification system with success/error/warning states
- `ConfirmDialog`: Confirmation prompts for destructive actions
- `Select`: Custom dropdown with keyboard navigation
- `StatsCard`: Dashboard metric cards with trend indicators
- `Logo`: Theme-aware SVG logo component

**Feature Components:**
- `CourseCard`: Course listing with enrollment actions
- Various dropdown menus (Notifications, Profile, Points)

## Data Model

**Core Entities (TypeScript interfaces in `src/types/index.ts`):**

- **Course**: Learning course with multilingual content, difficulty levels, pricing
- **Lesson**: Individual lessons with video/audio/text content types
- **Exercise**: Interactive exercises (multiple choice, fill blank, translation, listening)
- **Payment**: Transaction records with status tracking
- **User**: Student profiles with progress tracking

**Current Data Source:**
- Mock data arrays in component files
- No backend API integration yet
- No database layer implemented

**Expected Backend Integration:**
- RESTful API endpoints for CRUD operations
- Authentication/authorization system needed
- File storage for media content (videos, audio, images)

## Navigation Flow

**User Journey:**
1. Landing → Login/Register (Multi-step wizard with 3 stages)
2. Dashboard (overview of progress)
3. Course catalog → Course details → Lessons
4. Lesson content → Exercises → Tests
5. Progress tracking, Points accumulation
6. Certificates upon completion

**Enhanced Registration Flow (Updated Dec 2025):**
- Step 1: Level selection (Beginner, Elementary, Intermediate, Advanced)
- Step 2: Learning goals (Travel, Work, Study, Personal) + Daily study hours
- Step 3: Personal info with password strength indicator
- Features: Progress bar, animated transitions, sidebar with platform benefits

**Admin Journey:**
1. Admin dashboard
2. Course management (CRUD operations)
3. Lesson management per course
4. User management and monitoring

# External Dependencies

## NPM Packages

**Core Framework:**
- `react` (^18.3.1): UI library
- `react-dom` (^18.3.1): React DOM renderer
- `react-router-dom` (^7.6.3): Client-side routing

**UI/Animation:**
- `framer-motion` (^11.5.4): Animation library for smooth transitions
- `lucide-react` (^0.441.0): Icon library
- `tailwindcss` (3.4.17): Utility-first CSS framework

**HTTP Client:**
- `axios` (^1.11.0): HTTP client (not actively used yet)

**Development Tools:**
- `vite` (^5.2.0): Build tool and dev server
- `typescript` (^5.5.4): Type checking
- `@vitejs/plugin-react` (^4.2.1): React plugin for Vite
- ESLint with TypeScript and React plugins for code quality

## Required External Services (Not Yet Implemented)

**Authentication:**
- User registration and login system needed
- JWT or session-based authentication
- Password reset functionality

**Database:**
- User data persistence
- Course and lesson content storage
- Progress tracking and analytics
- Payment transaction records

**Media Storage:**
- Video hosting for lesson content
- Audio file storage for pronunciation guides
- Image storage for course thumbnails and user avatars

**Payment Gateway:**
- Integration with payment processor (not specified which provider)
- Subscription management
- Transaction tracking

**Potential Services:**
- Email service for notifications and password resets
- Analytics platform for usage tracking
- CDN for static asset delivery

## Build Configuration

**Vite Config:**
- Custom asset alias: `@assets` → `attached_assets` directory
- Dev server on port 5000 with host `0.0.0.0`
- React plugin for JSX transformation

**PostCSS:**
- Tailwind CSS processing
- Autoprefixer for browser compatibility

**TypeScript:**
- Strict mode enabled
- ES2020 target
- React JSX transform
- Bundler module resolution