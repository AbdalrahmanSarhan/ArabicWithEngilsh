# Overview

عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It offers a public website for course access and an admin dashboard for platform management. The project aims to provide a comprehensive and engaging learning experience, leveraging modern web technologies to serve the educational needs of Arabic speakers learning English.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
The frontend is a React + TypeScript SPA built with Vite, using React Router DOM for routing, Framer Motion for animations, and Tailwind CSS for styling with full RTL/LTR support. It features a component-based structure, Context API for state management, and a custom internationalization solution. Performance optimizations include code splitting, vendor chunking, lazy PDF loading, and memoization. The platform supports a dual design identity ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light mode, and a mobile-first responsive design. A public `/design-system` page and an admin editor manage the brand's visual identity.

## Backend
The backend is an Express.js + TypeScript API server.

## Database
PostgreSQL is used with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) provides authentication supporting Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform offers course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, and an integrated dictionary. Admins manage courses, lessons, and content display. A "Course Display System" dynamically orders courses, and an "Interactive Previews system" provides database-driven demos. A "Free Ebooks System" markets educational PDFs with interactive previews.

### Guide Articles (`/guide`)
Rich article pages with enhanced reading experience in `src/pages/GuideArticlePage.tsx`. Content uses custom `:::block` syntax (quiz, audio, dialogue, example, tip, rule, warning, exercise, table). Quiz answer parsing supports both leading (`* answer`) and trailing (`- answer*`) asterisk formats. Reading engagement features: numbered section badges (①②③), decorative section dividers (✦), remaining reading time indicator, motivational milestone toasts at 50%/90%, and a back-to-top button. Text rendering supports headings (#/##/###), bullet lists, numbered lists, blockquotes (>), and inline bold (**text**). Typography optimized for Arabic with word-spacing and line-height adjustments in `.article-content` CSS class.

### User Engagement
Features include a gamified points system, progress tracking, community functionalities, and achievement certifications.

### Marketing & CRM
A comprehensive marketing plan system at `/admin/marketing` supports campaign management, content creation, and multi-file uploads with persistent object storage. A built-in CRM system at `/admin/crm` manages student leads, logs interactions, sets reminders, and integrates all website forms with UTM tracking. An analytics page at `/admin/utm` tracks visitor sources and marketing performance.

### File Storage
All file uploads (marketing, payment proofs, course/ebook PDFs) use Replit's persistent Object Storage.

### Email Management
A robust email system allows customizable templates, recipient filtering, and tracking using Resend for delivery.

### Dynamic Services
A dynamic service page system enables creation and management of SEO-friendly service pages (`/services/{slug}`) via an admin panel, automatically updating the sitemap.

### Text-to-Speech Audio
Professional English pronunciation audio is provided via the Web Speech API.

### Content Protection
A database-driven system with 16 admin-controllable toggles across 4 categories. **Browser Protection**: right-click, copy, text selection, keyboard shortcuts, image drag, print, screenshot protections. **Bot & Scraper Protection**: AI crawler blocking (GPTBot, ClaudeBot, etc.) and scraping tool blocking via `server/middleware/botProtection.ts`. **Advanced Server/Browser Protection**: dynamic CSP headers, iframe embedding prevention (`X-Frame-Options: DENY`, `frame-ancestors 'none'`), cross-origin access blocking (`COOP: same-origin`, `CORP: same-origin`), headless browser detection (WebDriver, Playwright, Puppeteer, PhantomJS), and DOM integrity verification. **Watermark & Notices**: invisible watermarks and copyright notices. All headers are set dynamically based on admin settings via `getProtectionSettings()` in `server/index.ts`. Settings are cached 60s server-side and cleared on admin save. API: `GET /api/content-protection` (public, merged with defaults), `GET/PUT /api/admin/content-protection` (admin). Client-side enforcement in `src/components/ContentProtection.tsx` waits for settings to load before applying protections. `robots.txt` includes AI bot disallow rules; `X-Robots-Tag: noai, noimageai` always set.

### Site Settings
Admin-controllable site settings stored in `site_settings` DB table with JSON `settings` column. Currently supports `showScrollCTA` toggle to show/hide the "انضم إلينا" scroll-triggered CTA bar on public pages. Managed via Admin > الإعدادات > عام tab. API: `GET /api/site-settings` (public), `GET/PUT /api/admin/site-settings` (admin, requires `settings` permission). Client `ScrollTriggeredCTA.tsx` fetches setting on mount and disables itself when `showScrollCTA` is false.

### Trainer Registration
A public multi-step application form at `/trainers` and an admin panel at `/admin/trainers` for managing applications.

### Educational Guide System
A comprehensive educational articles/guide system at `/guide` with smart content rendering for interactive elements like example boxes, grammar rules, quizzes, and audio pronunciation. Admin panels allow full CRUD operations for articles and categories, with robust SEO features. Articles have a `level` field (beginner/elementary/intermediate/advanced/all) and a tag system (`article_tags`, `article_tag_links` tables) with 12 skill-based tags seeded from `server/data/articleTags.json`. The Guide page includes a level filter bar. Article cards display level badges. 18 articles total across 6 categories covering all levels. Tags are linked to discovery quiz skill categories for smart recommendations.

### Conversion Optimization
Smart floating UI components (WhatsApp button, scroll-triggered CTA bar) optimize user engagement. Welcome page comparison and situation sections are database-driven.

### Welcome Page Structure
The Welcome page (`/`) is structured into 9 consolidated sections: Hero, Why Us, Interactive Previews, Educational Services, Life Situations, Free Learning, Start Your Journey, FAQ, and a final CTA/Footer.

### Built-in Analytics System
A comprehensive, built-in analytics system at `/admin/analytics` tracks website visits and visitor behavior without external services. It includes automatic page view tracking, session management, and dashboard tabs for Overview, Conversion Funnel, Page Flow, Period Comparison, and Visitor Behavior, complete with data visualizations and time filters.

### AI Admin Assistant
An AI-powered assistant at `/admin/ai-assistant` provides data analysis, marketing ideas, and student reply suggestions. It features a chat interface with streaming responses, conversation persistence, quick action prompts, and context-aware insights, utilizing OpenAI's gpt-5-mini via Replit AI Integrations.

### Student Feedback Survey System
A public multi-step feedback form at `/feedback` where students rate their experience (overall, teaching, content, platform, support, value) with star ratings and text feedback. On completion, students receive a unique coupon code (40% discount + $10 voucher) sent to their email. Admin dashboard at `/admin/feedback` shows survey stats, averages, recommendation rate, and CSV export. Backend validates ratings (1-5 range), email format, and coupon uniqueness. Rate-limited with formLimiter.

### Discovery Form ("اكتشف مسارك")
An interactive 5-step discovery quiz at `/discover` with an adaptive level assessment. Steps: user type → goal → self-assessed level → 8-question adaptive quiz → preferences + contact info. The quiz draws from a bank of 80+ questions (`src/data/quizQuestions.ts`) across 4 skill categories (Grammar, Vocabulary, Reading, Expressions) × 4 difficulty levels. Each question has 4 options, Arabic hints, and explanations. `calculateDetailedScore()` returns per-category breakdown, strong/weak areas, confidence %, and a determined level using both ratio thresholds and per-level performance. Backend accepts `quizDetails` array for accurate level determination (backward-compatible with old `quizScore`). After submission, users are redirected to a permanent results page at `/discover/results/:id` (`src/pages/DiscoveryResults.tsx`) which fetches stored recommendations from `GET /api/discovery/:id`. The full recommendations object is persisted in the submission's `metadata.recommendations` field. Results page shows skill breakdown bars, improvement tips, recommended course, guide articles (with matchReason badges and level indicators), free ebooks, share button (with permanent URL), and CTA buttons. The permanent URL can be bookmarked and shared. Auto-adds users to CRM with tags. Admin dashboard at `/admin/discovery` with stats, table view, and CSV export. Rate-limited with formLimiter. **Smart Recommendations**: Article recommendations use level-aware scoring (+5 exact match, +2 adjacent), weakness-aware scoring (+6 tag match, +4 category match), goal-based scoring (+3), category diversification, and up to 5 articles with `matchReason` labels. Maps in `discovery.ts`: `quizCategoryToTagSlugs`, `quizCategoryToArticleCategory`, `goalToTagSlugs`.

### Smart RTL/LTR Text Direction
A helper function `isEnglishText()` detects text direction for proper bidirectional rendering across content blocks.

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

# Performance Optimizations

## Frontend
- Route-based code splitting with React.lazy for all 20+ pages (Welcome is eager-loaded as entry point)
- Vite manualChunks for vendor libraries (react, framer-motion, recharts, pdfjs-dist, @tanstack/react-query)
- Dynamic import for pdfjs-dist in PdfFirstPage.tsx (only loads when PDF preview mounts)
- useMemo/useCallback in heavy components (Welcome.tsx, BusinessModel.tsx)
- Context Providers memoized: LanguageContext (useCallback for `t()`, useMemo for value), ThemeContext (useCallback for all handlers, useMemo for value), AdminContext (useMemo for value)
- Marketing image compressed from 7.4MB PNG to 260KB JPG

## Backend
- Admin stats queries parallelized with Promise.all (7 concurrent queries)
- Admin activity endpoint parallelized (registrations + payments concurrent)
- Startup tasks: seedDefaultAdmin runs first, then seedAllData + updateEmailTemplatesDesign in parallel
- Static assets served with 1-year cache headers; HTML with no-cache
- Database indexes: page_views(created_at, session_id), payments(registration_id), articles(category_id)

## Tablet Responsiveness
- All public-facing page grids use `md:` (768px) breakpoint for tablet optimization
- Pattern: `grid-cols-1 sm:grid-cols-2 md:grid-cols-3` instead of skipping to `lg:grid-cols-3`
- CSS `.grid-responsive-3` switches to 3 columns at 768px (not 1024px)
- TrainerRegistration hero: 2-column layout starts at `md:` (tablets)
- Register page: level selection (4-col) and course grid (3-col) start at `md:`
- Contact page: 2-column layout starts at `md:`

## SEO
- `src/utils/seo.ts` provides reusable SEO helpers: `setPageSEO()`, `cleanupSEO()`, `setMetaTag()`, `setJsonLd()`, `setCanonical()`
- All dynamic SEO tags are marked with `data-dynamic-seo` attribute for clean unmount cleanup
- `index.html` has default meta description, OG tags, Twitter Cards, and canonical link
- `public/robots.txt` allows all crawlers, disallows `/admin/` and `/api/`
- Sitemap (`/sitemap.xml`) includes: static pages (/, /services, /ebooks, /guide, /about, /contact, /register, /trainers, /business-model, /terms, /privacy, /marketing-plan), dynamic services, ebooks, courses, guide categories, and published articles
- SEO implemented on ALL public pages: Welcome, Register, About, Contact, Services, ServicePage, CoursePage, EbookPage, BusinessModel, MarketingPlan, Terms, Privacy, Trainers, GuidePage, GuideCategoryPage, GuideArticlePage
- Welcome page: EducationalOrganization + WebSite JSON-LD schemas
- GuidePage: CollectionPage JSON-LD schema
- GuideCategoryPage: dynamic CollectionPage JSON-LD with category metadata
- GuideArticlePage: Article + BreadcrumbList JSON-LD schemas with dateModified, inLanguage, canonical URL

## Security
- `helmet` middleware adds security headers (X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security, etc.)
- `express-rate-limit` with 3 tiers: general API (100/15min), auth (5/15min), forms (10/15min)
- All admin state-changing endpoints (POST/PUT/DELETE) protected with `requireAdminAuth` middleware
- Protected routes: courses, coupons, paymentSettings, registrations (PUT/DELETE), payments (PUT), users (PUT), admin stats/activity
- Public submission endpoints (registration POST, payment POST) remain open
- `robots.txt` blocks `/admin/` and `/api/` from crawlers

## Toast Notification System
- `src/components/ui/Toast.tsx` and `ToastContainer.tsx` provide a global toast system
- `useToast()` hook with `showToast({ type, title, message })` — types: 'success', 'error', 'warning'
- All `alert()` calls across admin and public pages replaced with showToast()
- All silent `console.error` catch blocks in admin pages now also show user-facing toast notifications
- Files using toasts: Register, Services, Ebooks, Emails, Articles, ArticleCategories, CRM, TrainerApplications, AdminUsers, WelcomeContent, ContentProtection

## Hero Section Design
- Centered layout with badge, headline, description, CTA, and waitlist info
- Goals card section below as a separate centered block (max-w-3xl)
- 4-column grid on md+ for learning goals, 2-column on mobile
- Spacious padding and vertical rhythm for comfortable reading