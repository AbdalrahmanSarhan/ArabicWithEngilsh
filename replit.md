# Overview
عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It offers a public website for course access and an admin dashboard for platform management. The project aims to provide a comprehensive and engaging learning experience, leveraging modern web technologies to serve the educational needs of Arabic speakers learning English. The platform focuses on rich, interactive content, user engagement through gamification and community features, and robust administrative tools for content, marketing, and user management.

# User Preferences
Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
A React + TypeScript SPA built with Vite, using React Router DOM for routing, Framer Motion for animations, and Tailwind CSS for styling with full RTL/LTR support. It features a component-based structure, Context API for state management, and a custom internationalization solution. Performance is optimized with code splitting, vendor chunking, lazy loading, and memoization. The platform supports a dual design identity ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light mode, and a mobile-first responsive design. A public `/design-system` page and an admin editor manage the brand's visual identity.

## Backend
An Express.js + TypeScript API server.

## Database
PostgreSQL is used with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) provides authentication supporting Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform provides course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, and an integrated dictionary. Content is managed via an admin panel, including dynamic course ordering and an interactive preview system for demos. A "Free Ebooks System" markets educational PDFs with interactive previews. Rich article pages (`/guide`) use custom `:::block` syntax for interactive elements and offer an enhanced reading experience with engagement features.

### User Engagement
Features include a gamified points system, progress tracking, community functionalities, and achievement certifications. A multi-step discovery quiz (`/discover`) assesses user level and preferences, providing smart recommendations for courses, articles, and ebooks on a permanent results page.

### Registration & Lead Capture
A unified 5-step registration flow (`src/pages/Register.tsx`) with smart branching and a **condensed mode**:
- **Normal Flow (5 steps or 3 for "wait")**:
  - **Step 1** (بيانات التواصل): Name, Phone (with country code selector), Email. Contact data is saved as a lead quietly when advancing to Step 2.
  - **Step 2** (مستواك وهدفك): English level selection + learning dream/goal.
  - **Step 3** (تفاصيل الدورة): Course type + study time + trainer preference (`now` or `wait`). If `wait`, submits immediately as lead (3 total steps). If `now`, continues to Steps 4-5.
  - **Step 4** (الباقة والمدة): Package type (individual/duo/group) + duration + friends info if duo/group.
  - **Step 5** (الدفع والتأكيد): Coupon code + payment method + price summary + terms acceptance.
- **Condensed Flow (4 steps or 2 for "wait")**: Activated when arriving via `/register?course={slug}` (e.g., from CoursePage). Course is pre-selected, so course selection is skipped.
  - **Condensed Step 1**: Same as normal Step 1 (contact info).
  - **Condensed Step 2**: Merged — level + dream + study time + trainer preference (no course grid). If `wait`, submits immediately (2 total steps). If `now`, continues.
  - **Condensed Step 3**: Same as normal Step 4 (package/duration).
  - **Condensed Step 4**: Same as normal Step 5 (payment).
  - A **course context banner** shows the pre-selected course name/icon at the top, with a "تغيير" link to switch back to normal flow (navigates to normal Step 3 for course selection).
  - Invalid course slugs automatically fall back to normal mode.
  - `condensedMode` state: `useState(!!courseSlugParam)`. `prefilledCourse` useMemo resolves the course from `courseTypes`.
  - `canProceedCondensedStep2` requires: (level OR wantsAssessment) AND dream AND studyTime AND trainerPreference AND courseType.
  - localStorage is bypassed when `courseSlugParam` is present (fresh form data).
- **Success page**: Tailored per path — "wait" shows 24hr contact promise + WhatsApp CTA; "now" shows payment confirmation + next steps.
- **localStorage persistence**: Key `register_form_draft` with `_version: 'v2'` for draft recovery. Step stored separately.
- **URL param prefill**: `/register?step=2&name=...&email=...&phone=...&countryCode=...` for continuing from QuickRegisterModal. Also supports `course` (courseType slug like `conversation`, `ielts`), `level`, and `dream` params. Course slug is resolved to DB course ID after courses load. Smart auto-jump: skips to the earliest incomplete step when prior steps have valid data (validates email/phone format, requires both level AND dream for Step 2 completeness).
- **Context-aware registration links**: CoursePage CTAs link to `/register?course={courseType}` to pre-select the course and trigger condensed mode. DiscoveryResults passes `level` and `course` params.
- **QuickRegisterModal** (`src/components/QuickRegisterModal.tsx`): Lightweight 3-field modal (name, phone, email). After submit, shows "أكمل تفاصيل التسجيل" button navigating to `/register?step=2` with prefilled data. Tracks source via `registrationSource` param.
- **WhatsApp Registration**: Alternative path via pre-filled WhatsApp message. Uses WhatsApp number from site settings.
- **ScrollTriggeredCTA** opens QuickRegisterModal for frictionless capture.
- **Admin Registrations** (`src/pages/admin/pages/Registrations.tsx`): Full edit capabilities for all registration fields including goals, wantsAssessment, assessmentPaid, and registrationPath. Arabic-normalized search (أ/إ/آ equivalence, diacritics stripping, Arabic-Indic digit conversion), sortable columns (date/name/amount), quick actions (WhatsApp/approve/reject) in table rows, course visible on mobile with assessment indicator, grouped detail modal sections (contact/course details with goals and assessment status/financial), registration path/source visibility. CSV export includes all fields.
- Registration API endpoints (`GET /api/registrations`, `GET /api/registrations/:id`) are admin-auth protected.

### Marketing & CRM
A comprehensive marketing plan system (`/admin/marketing`) supports campaign management and multi-file uploads. A built-in CRM system (`/admin/crm`) manages student leads, logs interactions, sets reminders, and integrates all website forms with UTM tracking. An analytics page (`/admin/utm`) tracks visitor sources and marketing performance. Conversion optimization is achieved through smart floating UI components and database-driven welcome page content.

### File Storage
All file uploads (marketing, payment proofs, course/ebook PDFs) use Replit's persistent Object Storage.

### Email Management
A robust email system allows customizable templates, recipient filtering, and tracking using Resend for delivery.

### Dynamic Services & Site Settings
A dynamic service page system enables creation and management of SEO-friendly service pages via an admin panel. Admin-controllable site settings are stored in the database (JSONB in `site_settings` table), allowing dynamic control over features like a scroll-triggered CTA bar, social media links (Instagram, Facebook, Twitter/X, YouTube, TikTok, LinkedIn, Telegram), WhatsApp number/message, contact info (phone, email, address), custom external links, and **registration settings** (assessment fee, assessment duration, duration discount percentages). The "الروابط" (Links) tab in admin Settings manages social/contact values, while the "التسجيل" tab manages registration-related configuration. All values are reflected dynamically across the public site via the `useSiteSettings` hook (`src/hooks/useSiteSettings.ts`) with shared caching. Registration page reads `registrationSettings` for dynamic assessment fee ($), assessment session duration (minutes), and subscription duration discounts.

### Content Protection
A database-driven system with 16 admin-controllable toggles across categories for browser protection (right-click, copy, etc.), bot/scraper protection (AI crawler blocking), advanced server/browser protection (CSP, iframe prevention, headless browser detection), and watermarking. Settings are enforced client-side and server-side with dynamic headers and `robots.txt` rules.

### Admin & AI Tools
Admin panels facilitate management of trainer registrations, educational guides (with CRUD and SEO features), and student feedback surveys. An AI-powered assistant (`/admin/ai-assistant`) provides data analysis, marketing ideas, and student reply suggestions using OpenAI's gpt-5-mini via Replit AI Integrations.

### Analytics
A comprehensive, built-in analytics system (`/admin/analytics`) tracks website visits and visitor behavior without external services, including page view tracking, session management, and dashboard visualizations.

### Text Direction
A helper function `isEnglishText()` detects text direction for proper bidirectional rendering across content blocks.

## Performance Optimizations
Frontend optimizations include route-based code splitting, vendor chunking, dynamic imports, and memoization. Backend performance is enhanced by parallelized queries and efficient caching. Static assets are served with aggressive caching, and database queries utilize indexes.

## Navigation & Layout
PublicNavbar uses a `pageContext` prop (`'home'|'guide'|'article'|'register'|'about'|'utility'|'course'|'discovery'|'default'`) to show contextual navigation items per page. Accepts optional `readingTimeLeft` prop for inline reading time display (compact "X د" on mobile, "باقي X د" on desktop). Register button shows "سجل" on mobile, "سجل الآن" on desktop. Navbar height is controlled at the **parent container level**: the items wrapper div has `style={{ height: 32 }}` + `items-stretch` on mobile (forces all children to 32px), `sm:!h-10` for desktop (40px). Individual items do NOT set their own height — they inherit from the parent via flexbox stretch. Each item has `overflow-hidden` to prevent Chrome Android font boosting from causing visual overflow. The register button does NOT use the `sketch-button` CSS class — styled purely with Tailwind. CSS includes `-webkit-text-size-adjust: 100%` on nav elements as additional Chrome mobile protection. Icons are w-4 h-4 mobile, w-[18px] h-[18px] desktop. The `<header>` has `role="banner"` with a semantic `<nav aria-label>` inside. A skip-to-content link targets `#main-content` on all pages. Article pages have fixed elements layered: progress bar at z-[60] (top-0, pointer-events-none), milestone toast at bottom-[70px] z-[55] with `aria-live="polite"`, and back-to-top at bottom-4 right-3 z-40 with `.back-to-top-float` class (CSS in index.css shifts it when CTA visible). WhatsApp at bottom-4 left-3 with `.whatsapp-float` class. Both shift upward via `.cta-bar-visible` parent class when ScrollTriggeredCTA is active.

## SEO
Comprehensive SEO implementation:
- **Server-side meta injection** (`server/seoMeta.ts`): Detects bot user agents and injects page-specific `<title>`, meta description, OG tags, Twitter cards, canonical URLs, and JSON-LD into the HTML before sending. Supports both static page mapping and dynamic DB lookups for courses, services, articles, ebooks, and categories.
- **Dynamic XML sitemap** (`server/routes/sitemap.ts`): `GET /sitemap.xml` generates a valid sitemap with all static pages + dynamic DB content (courses, services, ebooks, articles, categories). Cached for 1 hour.
- **Client-side SEO** (`src/utils/seo.ts`): `setPageSEO()` utility updates document head dynamically on route changes. Every public page calls this with page-specific title, description, OG tags, canonical, and JSON-LD.
- **Structured data (JSON-LD)**: EducationalOrganization + WebSite (home), Course (course pages), Service (service pages), Article (guide articles), Book (ebooks), ContactPage + FAQPage (contact), AboutPage (about), ItemList (list pages), BreadcrumbList (all inner pages).
- **Breadcrumbs component** (`src/components/ui/Breadcrumbs.tsx`): Reusable visual breadcrumb nav with auto-generated BreadcrumbList JSON-LD. Used on all inner public pages.
- **OG image**: Proper 1200x630 PNG at `public/images/og-image.png` with og:image:width/height/type meta tags.
- **Font optimization**: Google Fonts loaded non-blocking via `media="print" onload` pattern with `<noscript>` fallbacks. Preconnect and dns-prefetch hints for fonts.googleapis.com.
- **robots.txt**: Allows all crawlers except AI bots (GPTBot, ClaudeBot, etc.). Blocks /admin/ and /api/. References sitemap. Crawl-delay directive.
- **Security headers**: X-Robots-Tag (noai), X-Content-Type-Options (nosniff), X-XSS-Protection, Referrer-Policy.
- **Accessibility**: All images have Arabic alt text, aria-labels on icon-only links, single H1 per page, proper heading hierarchy, `lang="en"` on English text spans, `<noscript>` fallback content.

## Security
`helmet` middleware for security headers, `express-rate-limit` for API rate limiting, `requireAdminAuth` middleware for administrative endpoints, and robust validation for form submissions.

# External Dependencies

## Core Technologies
- React
- React DOM
- React Router DOM
- TypeScript

## UI & Styling
- Tailwind CSS
- Framer Motion
- Lucide React

## HTTP & API
- Axios

## Build Tools
- Vite

## Backend & Database
- Express.js
- PostgreSQL
- Drizzle ORM

## Authentication
- Replit Auth (OpenID Connect)

## Email Service
- Resend

## AI/LLM
- OpenAI (via Replit AI Integrations)

## Data Visualization
- Recharts